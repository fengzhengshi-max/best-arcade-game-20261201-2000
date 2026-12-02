// RIFT RUNNER — hand-in program. Copies game/ and screenshots/ from this
// repository into the output directory and writes /output/dossier.json
// with the kit's vendored buildDossier. Node 22, standard library only.
// Run: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import {
  chmodSync,
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
const MAX_SCREENSHOT_BYTES = 262144;
const MAX_SCREENSHOT_SIDE = 1280;
const MIN_SCREENSHOT_SIDE = 480;

// Read a JPEG's pixel size from its first start-of-frame segment.
function jpegSize(buf: Buffer): { width: number; height: number } {
  let off = 2;
  while (off + 9 < buf.length) {
    if (buf[off] !== 0xff) throw new Error('not a JPEG segment');
    const marker = buf[off + 1];
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      off += 2;
      continue;
    }
    const len = buf.readUInt16BE(off + 2);
    if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
      return { height: buf.readUInt16BE(off + 5), width: buf.readUInt16BE(off + 7) };
    }
    off += 2 + len;
  }
  throw new Error('no JPEG start-of-frame found');
}

// Read a PNG's pixel size from its IHDR chunk.
function pngSize(buf: Buffer): { width: number; height: number } {
  if (buf.length < 24 || buf.toString('ascii', 12, 16) !== 'IHDR') {
    throw new Error('not a PNG IHDR');
  }
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

function checkScreenshots(dir: string): void {
  const names = readdirSync(dir)
    .filter((n) => !n.startsWith('.'))
    .sort();
  if (names.length < 3 || names.length > 4) {
    throw new Error(`screenshots: need 3 or 4 images, found ${names.length}`);
  }
  for (const name of names) {
    if (!/^[A-Za-z0-9._-]{1,128}$/.test(name) || name.startsWith('-')) {
      throw new Error(`screenshots: bad file name ${name}`);
    }
    const p = join(dir, name);
    const st = statSync(p);
    if (!st.isFile()) throw new Error(`screenshots: not a file ${name}`);
    if (st.size > MAX_SCREENSHOT_BYTES) {
      throw new Error(`screenshots: ${name} is ${st.size} bytes, over 256 KiB`);
    }
    const buf = readFileSync(p);
    let size: { width: number; height: number };
    if (buf[0] === 0xff && buf[1] === 0xd8) size = jpegSize(buf);
    else if (buf[0] === 0x89 && buf.toString('ascii', 1, 4) === 'PNG') size = pngSize(buf);
    else throw new Error(`screenshots: ${name} is not a JPEG or PNG`);
    const longSide = Math.max(size.width, size.height);
    const shortSide = Math.min(size.width, size.height);
    if (longSide > MAX_SCREENSHOT_SIDE || shortSide < MIN_SCREENSHOT_SIDE) {
      throw new Error(`screenshots: ${name} is ${size.width}x${size.height}`);
    }
  }
}

function main(): void {
  const gameDir = join(ROOT, 'game');
  const shotsDir = join(ROOT, 'screenshots');
  const indexHtml = join(gameDir, 'index.html');
  if (!existsSync(indexHtml)) {
    throw new Error('game/index.html is missing');
  }
  if (statSync(indexHtml).size > 1048576) {
    throw new Error('game/index.html is over the 1 MiB cap');
  }
  checkScreenshots(shotsDir);
  // Clear only the entries inside OUT, never OUT itself: in the grader
  // /output is a root-owned mount point the program (uid 65534) cannot
  // remove, rename or chmod, so rmSync(OUT) fails with EPERM. It starts
  // empty, so clearing means removing the entries inside it.
  mkdirSync(OUT, { recursive: true });
  for (const entry of readdirSync(OUT)) {
    rmSync(join(OUT, entry), { recursive: true, force: true });
  }
  cpSync(gameDir, join(OUT, 'game'), { recursive: true });
  cpSync(shotsDir, join(OUT, 'screenshots'), { recursive: true });
  const dossier = buildDossier(OUT, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  const dossierPath = join(OUT, 'dossier.json');
  writeFileSync(dossierPath, dossier);
  // The grader reads /output as another user, so every file left there
  // must be world-readable (0644). writeFileSync's mode follows the
  // process umask, which may yield 0660 here, so set it explicitly.
  chmodSync(dossierPath, 0o644);
  // Read the dossier back and confirm it parses as the schema we wrote.
  const roundTrip = JSON.parse(readFileSync(dossierPath, 'utf8')) as {
    schema?: string;
  };
  if (roundTrip.schema !== 'makefun/dossier/v1') {
    throw new Error('dossier.json did not round-trip as makefun/dossier/v1');
  }
  console.log(`wrote ${OUT} (dossier ${dossier.length} bytes)`);
}

main();
