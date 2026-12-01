// RIFT RUNNER — tuning constants. One place for every number the game
// balances on, so a wave or a speed change never means hunting through
// the world or render code.
var CFG = {
  // Canvas and tunnel geometry.
  W: 1280,
  H: 720,
  CX: 640,
  CY: 360,
  SHIP_RANGE: 300, // how far the ship may drift from the tunnel centre
  SHIP_RADIUS: 14,
  RING_ARRIVE_R: 300, // ring outer radius the moment it reaches the ship
  RING_THICK: 34, // band-ring stroke width at arrival
  RING_START_R: 24, // ring radius when it spawns far away

  // Ship handling.
  SHIP_SPEED: 460, // px per second on keys
  MOUSE_FOLLOW: 10, // lerp rate toward the mouse target
  BOOST_SPEED: 1.4, // ship and world speed multiplier while boosting
  BOOST_SCORE: 2, // score multiplier while boosting

  // Rings.
  RING_TRAVEL: 2.4, // seconds a ring takes to fly in, wave 1
  RING_TRAVEL_WAVE: 0.92, // travel time factor per wave (faster)
  SPAWN_INTERVAL: 1.25, // seconds between rings, wave 1
  SPAWN_INTERVAL_WAVE: 0.94, // spawn interval factor per wave
  SPAWN_MIN: 0.55, // fastest spawn interval allowed
  GAP_BASE: 1.25, // gap half-width in radians, wave 1
  GAP_WAVE: 0.05, // gap shrink per wave
  GAP_MIN: 0.6, // narrowest gap allowed
  DISC_FROM_WAVE: 2, // solid disc rings appear from this wave
  DOUBLE_FROM_WAVE: 5, // paired rings appear from this wave
  RINGS_PER_WAVE: 12, // rings passed to raise the wave

  // Scoring and lives.
  SCORE_RING: 50, // points per ring passed
  SCORE_CORE: 100, // points per energy core collected
  SCORE_CORE_FULL: 250, // points instead of a life when already full
  COMBO_MAX: 5, // combo multiplier caps here
  LIVES_START: 3,
  LIVES_MAX: 5,
  INVINCIBLE_TIME: 1.6, // seconds of mercy after a hit

  // Energy cores.
  CORE_CHANCE: 0.16, // chance a ring spawn also spawns a core
  CORE_COLLECT_R: 52, // ship-to-core distance that collects it

  // Look and feel.
  STAR_COUNT: 130, // background starfield particles
  TRAIL_COUNT: 10, // engine trail dots behind the ship
  COLORS: {
    bg: '#05010f',
    ringBand: '#22e6ff',
    ringDisc: '#ff2fb3',
    ringCore: '#ffd23f',
    ship: '#eafcff',
    shipGlow: '#39c6ff',
    hud: '#eafcff',
    dim: '#8f7fd6',
    danger: '#ff3b5c'
  }
};
