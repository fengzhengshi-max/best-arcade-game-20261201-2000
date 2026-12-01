// RIFT RUNNER — seeded random numbers. Gameplay uses a fresh random
// stream; the screenshot scenes seed one so every staged frame is
// identical run after run.
function mulberry32(seed) {
  var a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

var RNG = {
  // Live stream, seeded once from the clock at boot.
  live: mulberry32((Date.now() ^ 0x9e3779b9) >>> 0),

  // A fresh stream for one deterministic scene.
  seeded: function (seed) {
    return mulberry32(seed);
  },

  // Random float in [min, max) from a stream (defaults to live).
  range: function (min, max, stream) {
    var r = stream || this.live;
    return min + r() * (max - min);
  },

  // Random angle in [0, 2π).
  angle: function (stream) {
    var r = stream || this.live;
    return r() * Math.PI * 2;
  },

  // Random pick from an array.
  pick: function (arr, stream) {
    var r = stream || this.live;
    return arr[Math.floor(r() * arr.length)];
  }
};
