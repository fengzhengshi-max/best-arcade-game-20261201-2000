// RIFT RUNNER — synthesized sound effects. WebAudio oscillators only, no
// audio files, no network. The context starts on the first user gesture
// (browsers block audio before one) and stays silent when muted.
var AudioFX = {
  ctx: null,
  muted: false,

  // Call from any click or key press; safe to call often.
  unlock: function () {
    if (!this.ctx) {
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      } catch (e) {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  },

  toggleMute: function () {
    this.muted = !this.muted;
    return this.muted;
  },

  // One short tone that slides from f0 to f1.
  tone: function (f0, f1, dur, type, gain) {
    if (!this.ctx || this.muted) return;
    var t = this.ctx.currentTime;
    var osc = this.ctx.createOscillator();
    var g = this.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(f0, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
    g.gain.setValueAtTime(gain || 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  },

  // Ring passed: a bright rising blip, higher with the combo.
  pass: function (combo) {
    var base = 620 + combo * 60;
    this.tone(base, base * 1.5, 0.12, 'sine', 0.14);
  },

  // Core collected: a two-note chime.
  core: function () {
    this.tone(880, 880, 0.09, 'triangle', 0.14);
    var self = this;
    setTimeout(function () { self.tone(1318, 1318, 0.14, 'triangle', 0.12); }, 70);
  },

  // Ship hit: a low thud.
  hit: function () {
    this.tone(180, 55, 0.28, 'sawtooth', 0.18);
  },

  // Game over: three descending notes.
  over: function () {
    var self = this;
    [392, 311, 233].forEach(function (f, i) {
      setTimeout(function () { self.tone(f, f * 0.94, 0.22, 'triangle', 0.14); }, i * 160);
    });
  },

  // Menu click / start: a short tick.
  click: function () {
    this.tone(520, 780, 0.07, 'sine', 0.1);
  },

  // Wave up: a rising two-note fanfare.
  wave: function () {
    this.tone(523, 523, 0.1, 'square', 0.07);
    var self = this;
    setTimeout(function () { self.tone(784, 784, 0.16, 'square', 0.07); }, 90);
  }
};
