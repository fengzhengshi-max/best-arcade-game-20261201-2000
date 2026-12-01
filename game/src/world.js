// RIFT RUNNER — game state: the state machine, the ship, the rings and
// cores flying at it, collisions, combos, waves and scoring. Nothing here
// draws anything; render.js reads this state and paints it.
var World = {
  state: 'title', // 'title' | 'play' | 'pause' | 'over'
  frozen: false, // screenshot mode: render the staged frame, never update
  score: 0,
  best: 0,
  combo: 1,
  lives: CFG.LIVES_START,
  wave: 1,
  ringsPassed: 0,
  rings: [],
  cores: [],
  stars: [],
  bursts: [],
  ship: { x: 0, y: 0, vx: 0, vy: 0, tilt: 0 },
  invincible: 0,
  boost: false,
  spawnTimer: 0,
  time: 0,

  init: function () {
    this.stars = [];
    for (var i = 0; i < CFG.STAR_COUNT; i++) {
      this.stars.push({
        a: RNG.angle(),
        r: RNG.range(0, 560),
        s: RNG.range(20, 90),
        w: RNG.range(0.5, 1.6)
      });
    }
    this.toTitle();
  },

  toTitle: function () {
    this.state = 'title';
    this.score = 0;
    this.combo = 1;
    this.lives = CFG.LIVES_START;
    this.wave = 1;
    this.ringsPassed = 0;
    this.rings = [];
    this.cores = [];
    this.bursts = [];
    this.ship.x = 0;
    this.ship.y = 0;
    this.ship.vx = 0;
    this.ship.vy = 0;
    this.invincible = 0;
    this.spawnTimer = 0.4;
  },

  newGame: function () {
    this.toTitle();
    this.state = 'play';
    this.spawnTimer = 0.9;
  },

  togglePause: function () {
    if (this.state === 'play') this.state = 'pause';
    else if (this.state === 'pause') this.state = 'play';
  },

  gameOver: function () {
    this.state = 'over';
    if (this.score > this.best) this.best = this.score;
    AudioFX.over();
  },

  ringTravel: function () {
    return CFG.RING_TRAVEL * Math.pow(CFG.RING_TRAVEL_WAVE, this.wave - 1);
  },

  spawnInterval: function () {
    return Math.max(
      CFG.SPAWN_MIN,
      CFG.SPAWN_INTERVAL * Math.pow(CFG.SPAWN_INTERVAL_WAVE, this.wave - 1)
    );
  },

  gapWidth: function () {
    return Math.max(
      CFG.GAP_MIN,
      CFG.GAP_BASE - (this.wave - 1) * CFG.GAP_WAVE
    );
  },

  spawnRing: function (zOffset, gapOffset) {
    var disc = this.wave >= CFG.DISC_FROM_WAVE && RNG.live() < 0.45;
    var gap = RNG.angle();
    if (typeof gapOffset === 'number') gap += gapOffset;
    this.rings.push({
      z: 1 - (zOffset || 0),
      gap: gap,
      gapW: this.gapWidth(),
      type: disc ? 'disc' : 'band',
      hue: disc ? CFG.COLORS.ringDisc : CFG.COLORS.ringBand
    });
    // A second ring, close behind with its gap swung elsewhere.
    if (
      !zOffset &&
      this.wave >= CFG.DOUBLE_FROM_WAVE &&
      RNG.live() < 0.35
    ) {
      this.spawnRing(0.18, RNG.range(1.2, Math.PI));
    }
    // Sometimes a core rides in with the ring.
    if (!zOffset && RNG.live() < CFG.CORE_CHANCE) {
      var a = RNG.angle();
      var r = RNG.range(60, CFG.SHIP_RANGE - 40);
      this.cores.push({
        z: 1,
        x: Math.cos(a) * r,
        y: Math.sin(a) * r,
        spin: 0
      });
    }
  },

  // Angular distance between two angles, in [0, PI].
  angDiff: function (a, b) {
    var d = Math.abs(a - b) % (Math.PI * 2);
    return d > Math.PI ? Math.PI * 2 - d : d;
  },

  resolveRing: function (ring) {
    var shipA = Math.atan2(this.ship.y, this.ship.x);
    var shipR = Math.sqrt(this.ship.x * this.ship.x + this.ship.y * this.ship.y);
    var inGap = this.angDiff(shipA, ring.gap) <= ring.gapW / 2 + 0.1;
    var hit = false;
    if (ring.type === 'disc') {
      hit = !inGap; // a solid disc: only the gap saves you
    } else {
      // A band ring leaves its centre hole open; the edge is the danger.
      hit = !inGap && shipR > CFG.RING_ARRIVE_R - CFG.RING_THICK - CFG.SHIP_RADIUS;
    }
    if (hit) {
      if (this.invincible <= 0) {
        this.lives -= 1;
        this.combo = 1;
        this.invincible = CFG.INVINCIBLE_TIME;
        this.burst(this.ship.x, this.ship.y, CFG.COLORS.danger, 26);
        AudioFX.hit();
        if (this.lives <= 0) this.gameOver();
      }
      return;
    }
    this.ringsPassed += 1;
    var mult = this.boost ? CFG.BOOST_SCORE : 1;
    this.score += CFG.SCORE_RING * this.combo * mult;
    this.combo = Math.min(CFG.COMBO_MAX, this.combo + 1);
    this.burst(this.ship.x, this.ship.y, CFG.COLORS.ringBand, 10);
    AudioFX.pass(this.combo);
    if (this.ringsPassed % CFG.RINGS_PER_WAVE === 0) {
      this.wave += 1;
      AudioFX.wave();
    }
  },

  resolveCore: function (core) {
    var dx = this.ship.x - core.x;
    var dy = this.ship.y - core.y;
    if (Math.sqrt(dx * dx + dy * dy) < CFG.CORE_COLLECT_R) {
      if (this.lives < CFG.LIVES_MAX) {
        this.lives += 1;
        this.score += CFG.SCORE_CORE;
      } else {
        this.score += CFG.SCORE_CORE_FULL;
      }
      this.burst(core.x, core.y, CFG.COLORS.ringCore, 18);
      AudioFX.core();
    }
  },

  burst: function (x, y, color, n) {
    for (var i = 0; i < n; i++) {
      var a = RNG.angle();
      var s = RNG.range(60, 260);
      this.bursts.push({
        x: x, y: y,
        vx: Math.cos(a) * s, vy: Math.sin(a) * s,
        life: RNG.range(0.35, 0.8), max: 0.8,
        color: color, size: RNG.range(2, 4.5)
      });
    }
  },

  moveShip: function (dt) {
    var s = this.ship;
    var ax = Input.axis();
    var sp = CFG.SHIP_SPEED * (this.boost ? CFG.BOOST_SPEED : 1);
    s.vx = ax.x * sp;
    s.vy = ax.y * sp;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    if (Input.mouseSeen) {
      var tx = Input.mouseX - CFG.CX;
      var ty = Input.mouseY - CFG.CY;
      var k = Math.min(1, CFG.MOUSE_FOLLOW * dt);
      var nx = s.x + (tx - s.x) * k;
      var ny = s.y + (ty - s.y) * k;
      s.vx = (nx - s.x) / Math.max(dt, 0.001);
      s.vy = (ny - s.y) / Math.max(dt, 0.001);
      s.x = nx;
      s.y = ny;
    }
    var r = Math.sqrt(s.x * s.x + s.y * s.y);
    if (r > CFG.SHIP_RANGE) {
      s.x *= CFG.SHIP_RANGE / r;
      s.y *= CFG.SHIP_RANGE / r;
    }
    var targetTilt = Math.max(-0.5, Math.min(0.5, s.vx / 900));
    s.tilt += (targetTilt - s.tilt) * Math.min(1, 12 * dt);
  },

  update: function (dt) {
    if (this.frozen) return;
    dt = Math.min(dt, 0.05);
    this.time += dt;
    if (this.invincible > 0) this.invincible -= dt;

    // Starfield always drifts; faster on boost.
    var starSpeed = this.boost ? 2.2 : 1;
    for (var i = 0; i < this.stars.length; i++) {
      var st = this.stars[i];
      st.r += st.s * starSpeed * dt;
      if (st.r > 580) {
        st.r = 20;
        st.a = RNG.angle();
      }
    }
    for (var j = this.bursts.length - 1; j >= 0; j--) {
      var b = this.bursts[j];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      if (b.life <= 0) this.bursts.splice(j, 1);
    }

    if (this.state === 'title') {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnRing();
        this.spawnTimer = this.spawnInterval() * 1.4;
      }
      this.ship.x = Math.sin(this.time * 0.7) * 40;
      this.ship.y = Math.cos(this.time * 0.5) * 26;
      this.advanceRings(dt, false);
      return;
    }
    if (this.state !== 'play') return;

    this.boost = Input.boosting();
    this.moveShip(dt);
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnRing();
      this.spawnTimer = this.spawnInterval();
    }
    this.advanceRings(dt, true);
    this.advanceCores(dt);
  },

  advanceRings: function (dt, collide) {
    var travel = this.ringTravel();
    for (var i = this.rings.length - 1; i >= 0; i--) {
      var ring = this.rings[i];
      ring.z -= (dt / travel) * (this.boost ? CFG.BOOST_SPEED : 1);
      if (ring.z <= 0) {
        this.rings.splice(i, 1);
        if (collide) this.resolveRing(ring);
      }
    }
  },

  advanceCores: function (dt) {
    var travel = this.ringTravel();
    for (var i = this.cores.length - 1; i >= 0; i--) {
      var core = this.cores[i];
      core.z -= (dt / travel) * (this.boost ? CFG.BOOST_SPEED : 1);
      core.spin += dt * 4;
      if (core.z <= 0) {
        this.cores.splice(i, 1);
        this.resolveCore(core);
      }
    }
  }
};
