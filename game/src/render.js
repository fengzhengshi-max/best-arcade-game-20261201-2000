// RIFT RUNNER — everything the player sees: the neon tunnel, the ship,
// the particles and the HUD. Reads World state, draws one frame, keeps no
// game state of its own.
var Render = {
  ctx: null,

  init: function (canvas) {
    this.ctx = canvas.getContext('2d');
  },

  // Ring radius on screen from its depth (1 = far away, 0 = at the ship).
  ringRadius: function (z) {
    return CFG.RING_START_R + (1 - z) * (CFG.RING_ARRIVE_R - CFG.RING_START_R);
  },

  ringThick: function (z) {
    return 5 + (1 - z) * (CFG.RING_THICK - 5);
  },

  draw: function () {
    var ctx = this.ctx;
    var W = World;
    ctx.fillStyle = CFG.COLORS.bg;
    ctx.fillRect(0, 0, CFG.W, CFG.H);
    this.drawStars(ctx);
    this.drawTunnel(ctx);
    this.drawCores(ctx);
    this.drawRings(ctx);
    this.drawBursts(ctx);
    this.drawShip(ctx);
    this.drawHud(ctx);
    if (W.state === 'title') this.drawTitle(ctx);
    if (W.state === 'pause') this.drawPause(ctx);
    if (W.state === 'over') this.drawOver(ctx);
  },

  drawStars: function (ctx) {
    for (var i = 0; i < World.stars.length; i++) {
      var s = World.stars[i];
      var x = CFG.CX + Math.cos(s.a) * s.r;
      var y = CFG.CY + Math.sin(s.a) * s.r;
      var a = Math.max(0.15, Math.min(0.9, s.r / 560));
      ctx.globalAlpha = a * s.w;
      ctx.fillStyle = i % 5 === 0 ? '#ffd23f' : '#cfe8ff';
      ctx.fillRect(x, y, 2.4, 2.4);
    }
    ctx.globalAlpha = 1;
  },

  drawTunnel: function (ctx) {
    // Receding guide circles give the tunnel its depth.
    ctx.lineWidth = 2;
    for (var i = 1; i <= 5; i++) {
      var r = i * 62 + ((World.time * 40) % 62);
      ctx.globalAlpha = 0.16 - i * 0.02;
      ctx.strokeStyle = '#5b4fd8';
      ctx.beginPath();
      ctx.arc(CFG.CX, CFG.CY, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Radial spokes.
    ctx.globalAlpha = 0.1;
    ctx.strokeStyle = '#5b4fd8';
    for (var k = 0; k < 12; k++) {
      var a = (k / 12) * Math.PI * 2 + World.time * 0.02;
      ctx.beginPath();
      ctx.moveTo(CFG.CX + Math.cos(a) * 60, CFG.CY + Math.sin(a) * 60);
      ctx.lineTo(CFG.CX + Math.cos(a) * 560, CFG.CY + Math.sin(a) * 560);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  },

  drawRings: function (ctx) {
    // Far rings first so near ones paint over them.
    var rings = World.rings.slice().sort(function (a, b) { return b.z - a.z; });
    for (var i = 0; i < rings.length; i++) {
      var ring = rings[i];
      var r = this.ringRadius(ring.z);
      var t = this.ringThick(ring.z);
      var g0 = ring.gap - ring.gapW / 2;
      var g1 = ring.gap + ring.gapW / 2;
      var alpha = 0.35 + (1 - ring.z) * 0.65;
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = ring.hue;
      ctx.fillStyle = ring.hue;
      ctx.shadowColor = ring.hue;
      ctx.shadowBlur = 18 * (1 - ring.z) + 4;
      if (ring.type === 'disc') {
        // Solid disc with one wedge cut out: only the gap saves you.
        ctx.beginPath();
        ctx.moveTo(CFG.CX, CFG.CY);
        ctx.arc(CFG.CX, CFG.CY, r, g1, g0 + Math.PI * 2);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.lineWidth = t;
        ctx.beginPath();
        ctx.arc(CFG.CX, CFG.CY, r, g1, g0 + Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  },

  drawCores: function (ctx) {
    for (var i = 0; i < World.cores.length; i++) {
      var c = World.cores[i];
      var r = this.ringRadius(c.z);
      var x = CFG.CX + c.x * (r / CFG.RING_ARRIVE_R);
      var y = CFG.CY + c.y * (r / CFG.RING_ARRIVE_R);
      var s = 10 + (1 - c.z) * 12;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(c.spin);
      ctx.globalAlpha = 0.5 + (1 - c.z) * 0.5;
      ctx.fillStyle = CFG.COLORS.ringCore;
      ctx.shadowColor = CFG.COLORS.ringCore;
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.lineTo(s * 0.7, 0);
      ctx.lineTo(0, s);
      ctx.lineTo(-s * 0.7, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  },

  drawBursts: function (ctx) {
    for (var i = 0; i < World.bursts.length; i++) {
      var b = World.bursts[i];
      ctx.globalAlpha = Math.max(0, b.life / b.max);
      ctx.fillStyle = b.color;
      ctx.fillRect(CFG.CX + b.x - b.size / 2, CFG.CY + b.y - b.size / 2, b.size, b.size);
    }
    ctx.globalAlpha = 1;
  },

  drawShip: function (ctx) {
    var W = World;
    var x = CFG.CX + W.ship.x;
    var y = CFG.CY + W.ship.y;
    // Blink while invincible — but never in a frozen screenshot frame,
    // where the blink would hide the ship from the staged shot.
    if (W.invincible > 0 && W.state === 'play' && !W.frozen && Math.floor(W.time * 12) % 2 === 0) {
      return;
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(W.ship.tilt);
    // Engine flame.
    var flame = 10 + Math.sin(W.time * 30) * 4 + (W.boost ? 12 : 0);
    ctx.fillStyle = W.boost ? '#ff9f1c' : '#39c6ff';
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.moveTo(-12, 5);
    ctx.lineTo(-12 - flame, 0);
    ctx.lineTo(-12, -5);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
    // Hull: a sleek dart.
    ctx.fillStyle = CFG.COLORS.ship;
    ctx.shadowColor = CFG.COLORS.shipGlow;
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.moveTo(20, 0);
    ctx.lineTo(-12, -11);
    ctx.lineTo(-6, 0);
    ctx.lineTo(-12, 11);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ff2fb3';
    ctx.beginPath();
    ctx.arc(2, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  },

  drawHud: function (ctx) {
    var W = World;
    if (W.state === 'title') return;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    // Score, top centre, big and mono.
    ctx.font = 'bold 44px "Courier New", monospace';
    ctx.fillStyle = CFG.COLORS.hud;
    ctx.shadowColor = '#22e6ff';
    ctx.shadowBlur = 12;
    ctx.fillText(String(W.score).padStart(6, '0'), CFG.CX, 18);
    ctx.shadowBlur = 0;
    // Combo under the score.
    if (W.combo > 1) {
      ctx.font = 'bold 22px "Courier New", monospace';
      ctx.fillStyle = '#ffd23f';
      ctx.fillText('COMBO x' + W.combo, CFG.CX, 70);
    }
    if (W.boost && W.state === 'play') {
      ctx.font = 'bold 22px "Courier New", monospace';
      ctx.fillStyle = '#ff9f1c';
      ctx.fillText('BOOST x2', CFG.CX, W.combo > 1 ? 98 : 70);
    }
    // Lives, top left, as small ships.
    ctx.textAlign = 'left';
    ctx.font = 'bold 20px "Courier New", monospace';
    ctx.fillStyle = CFG.COLORS.hud;
    ctx.fillText('SHIPS', 24, 24);
    for (var i = 0; i < W.lives; i++) {
      var x = 110 + i * 30;
      ctx.fillStyle = '#39c6ff';
      ctx.beginPath();
      ctx.moveTo(x + 14, 30);
      ctx.lineTo(x, 22);
      ctx.lineTo(x + 5, 30);
      ctx.lineTo(x, 38);
      ctx.closePath();
      ctx.fill();
    }
    // Wave, top right.
    ctx.textAlign = 'right';
    ctx.font = 'bold 24px "Courier New", monospace';
    ctx.fillStyle = CFG.COLORS.hud;
    ctx.fillText('WAVE ' + W.wave, CFG.W - 24, 24);
    ctx.font = '16px "Courier New", monospace';
    ctx.fillStyle = CFG.COLORS.dim;
    ctx.fillText('RINGS ' + W.ringsPassed, CFG.W - 24, 54);
  },

  drawTitle: function (ctx) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(5, 1, 15, 0.45)';
    ctx.fillRect(0, 0, CFG.W, CFG.H);
    ctx.font = 'bold 96px "Courier New", monospace';
    ctx.fillStyle = '#22e6ff';
    ctx.shadowColor = '#ff2fb3';
    ctx.shadowBlur = 30;
    ctx.fillText('RIFT RUNNER', CFG.CX, 250);
    ctx.shadowBlur = 0;
    ctx.font = 'bold 26px "Courier New", monospace';
    ctx.fillStyle = '#ffd23f';
    ctx.fillText('FLY THE NEON RIFT — THREAD THE RINGS', CFG.CX, 320);
    ctx.font = '20px "Courier New", monospace';
    ctx.fillStyle = CFG.COLORS.hud;
    ctx.fillText('MOUSE / ARROWS / WASD TO STEER  ·  HOLD SPACE OR MOUSE TO BOOST (x2)', CFG.CX, 400);
    ctx.fillText('THREAD A GAP +50  ·  COMBO TO x5  ·  CORES +100 AND RESTORE A SHIP', CFG.CX, 432);
    ctx.fillText('3 SHIPS — P PAUSE — M MUTE — R RESTART', CFG.CX, 464);
    ctx.font = 'bold 28px "Courier New", monospace';
    ctx.fillStyle = '#ffffff';
    if (Math.floor(World.time * 2) % 2 === 0) {
      ctx.fillText('CLICK OR PRESS ENTER TO FLY', CFG.CX, 540);
    }
  },

  drawPause: function (ctx) {
    ctx.fillStyle = 'rgba(5, 1, 15, 0.6)';
    ctx.fillRect(0, 0, CFG.W, CFG.H);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 56px "Courier New", monospace';
    ctx.fillStyle = CFG.COLORS.hud;
    ctx.fillText('PAUSED', CFG.CX, CFG.CY - 20);
    ctx.font = '22px "Courier New", monospace';
    ctx.fillText('PRESS P TO RESUME', CFG.CX, CFG.CY + 40);
  },

  drawOver: function (ctx) {
    var W = World;
    ctx.fillStyle = 'rgba(5, 1, 15, 0.72)';
    ctx.fillRect(0, 0, CFG.W, CFG.H);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 72px "Courier New", monospace';
    ctx.fillStyle = CFG.COLORS.danger;
    ctx.shadowColor = CFG.COLORS.danger;
    ctx.shadowBlur = 24;
    ctx.fillText('SIGNAL LOST', CFG.CX, 250);
    ctx.shadowBlur = 0;
    ctx.font = 'bold 30px "Courier New", monospace';
    ctx.fillStyle = CFG.COLORS.hud;
    ctx.fillText('FINAL SCORE  ' + String(W.score).padStart(6, '0'), CFG.CX, 340);
    ctx.font = '24px "Courier New", monospace';
    ctx.fillStyle = '#ffd23f';
    ctx.fillText('BEST  ' + String(W.best).padStart(6, '0'), CFG.CX, 388);
    if (W.score > 0 && W.score >= W.best) {
      ctx.fillStyle = '#ff2fb3';
      ctx.font = 'bold 26px "Courier New", monospace';
      ctx.fillText('★ NEW BEST ★', CFG.CX, 432);
    }
    ctx.font = 'bold 26px "Courier New", monospace';
    ctx.fillStyle = '#ffffff';
    if (Math.floor(W.time * 2) % 2 === 0) {
      ctx.fillText('PRESS R OR CLICK TO FLY AGAIN', CFG.CX, 500);
    }
  }
};
