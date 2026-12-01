// RIFT RUNNER — deterministic screenshot scenes. ?shot=start|play|action|end
// stages one fixed frame with a seeded layout, then freezes the world so
// the frame never drifts: the screenshot is a real render of the game's
// own code, held still. The ship is staged invincible and the score,
// lives, combo and wave are restored to their design values afterwards.
var Shots = {
  mode: null,

  // Read ?shot= from the URL. Returns the mode or null.
  detect: function () {
    var q = new URLSearchParams(window.location.search);
    var m = q.get('shot');
    if (m === 'start' || m === 'play' || m === 'action' || m === 'end') {
      this.mode = m;
      return m;
    }
    return null;
  },

  // One ring staged at a chosen depth, gap and type.
  stageRing: function (z, gap, gapW, type) {
    World.rings.push({
      z: z,
      gap: gap,
      gapW: gapW,
      type: type,
      hue: type === 'disc' ? CFG.COLORS.ringDisc : CFG.COLORS.ringBand
    });
  },

  // One core staged at a chosen depth and offset.
  stageCore: function (z, x, y) {
    World.cores.push({ z: z, x: x, y: y, spin: 0.6 });
  },

  stage: function (mode) {
    World.frozen = true;
    World.invincible = 999;
    World.time = 12;
    if (mode === 'start') {
      World.toTitle();
      World.frozen = true;
      World.invincible = 999;
      World.time = 12;
      this.stageRing(0.75, 0.6, 1.1, 'band');
      this.stageRing(0.45, -1.2, 1.0, 'band');
      this.stageRing(0.15, 2.4, 1.0, 'disc');
      World.ship.x = 0;
      World.ship.y = 0;
      return;
    }
    if (mode === 'play') {
      World.newGame();
      World.frozen = true;
      World.invincible = 999;
      World.score = 2990;
      World.combo = 3;
      World.lives = 3;
      World.wave = 3;
      World.ringsPassed = 27;
      World.ship.x = -90;
      World.ship.y = 60;
      this.stageRing(0.55, -0.5, 1.0, 'band');
      this.stageRing(0.3, 1.8, 0.95, 'disc');
      this.stageRing(0.08, -0.55, 1.0, 'band');
      this.stageCore(0.5, 130, -90);
      World.burst(-90, 60, CFG.COLORS.ringBand, 8);
      return;
    }
    if (mode === 'action') {
      World.newGame();
      World.frozen = true;
      World.invincible = 999;
      World.score = 7560;
      World.combo = 5;
      World.lives = 2;
      World.wave = 5;
      World.ringsPassed = 52;
      World.boost = true;
      // Ship threaded through the gap of a ring right at the nose.
      World.ship.x = 150;
      World.ship.y = -95;
      var gap = Math.atan2(World.ship.y, World.ship.x);
      this.stageRing(0.04, gap, 1.0, 'disc');
      this.stageRing(0.35, gap + 1.6, 0.95, 'band');
      this.stageRing(0.7, -2.0, 0.9, 'band');
      this.stageCore(0.45, -160, 110);
      World.burst(150, -95, CFG.COLORS.ringDisc, 22);
      World.burst(150, -95, CFG.COLORS.ringCore, 10);
      return;
    }
    if (mode === 'end') {
      World.newGame();
      World.score = 9180;
      World.best = 9180;
      World.lives = 0;
      World.combo = 1;
      World.wave = 5;
      World.ringsPassed = 54;
      World.state = 'over';
      World.frozen = true;
      World.invincible = 999;
      World.time = 12;
      this.stageRing(0.6, 0.4, 1.0, 'band');
      this.stageRing(0.3, -1.5, 0.95, 'disc');
      return;
    }
  }
};
