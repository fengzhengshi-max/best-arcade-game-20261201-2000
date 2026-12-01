// RIFT RUNNER — keyboard and mouse. The ship answers in the same frame:
// keys set a direction, the mouse pulls the ship toward the pointer, and
// holding Space or the mouse button boosts. Mouse steering works from the
// first move, with no key press needed first.
var Input = {
  keys: {},
  queue: [], // keydown edges, consumed by pressed() — a quick tap is never
  // lost between frames, even if keyup lands before the next frame
  mouseX: CFG.CX,
  mouseY: CFG.CY,
  mouseDown: false,
  mouseSeen: false,

  init: function (canvas) {
    var self = this;
    window.addEventListener('keydown', function (e) {
      if (!e.repeat && self.queue.length < 8 && self.queue.indexOf(e.code) < 0) {
        self.queue.push(e.code);
      }
      self.keys[e.code] = true;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].indexOf(e.code) >= 0) {
        e.preventDefault();
      }
    });
    window.addEventListener('keyup', function (e) {
      self.keys[e.code] = false;
    });
    canvas.addEventListener('mousemove', function (e) {
      var rect = canvas.getBoundingClientRect();
      self.mouseX = (e.clientX - rect.left) * (CFG.W / rect.width);
      self.mouseY = (e.clientY - rect.top) * (CFG.H / rect.height);
      self.mouseSeen = true;
    });
    canvas.addEventListener('mousedown', function (e) {
      if (e.button === 0) self.mouseDown = true;
    });
    window.addEventListener('mouseup', function () {
      self.mouseDown = false;
    });
    window.addEventListener('blur', function () {
      self.keys = {};
      self.queue = [];
      self.mouseDown = false;
    });
  },

  // Held keys: arrows or WASD.
  axis: function () {
    var x = 0;
    var y = 0;
    if (this.keys.ArrowLeft || this.keys.KeyA) x -= 1;
    if (this.keys.ArrowRight || this.keys.KeyD) x += 1;
    if (this.keys.ArrowUp || this.keys.KeyW) y -= 1;
    if (this.keys.ArrowDown || this.keys.KeyS) y += 1;
    if (x !== 0 && y !== 0) {
      x *= Math.SQRT1_2;
      y *= Math.SQRT1_2;
    }
    return { x: x, y: y };
  },

  // True while Space or the mouse button is held.
  boosting: function () {
    return !!this.keys.Space || this.mouseDown;
  },

  // Edge-triggered keys: true once per physical press, from the queue.
  pressed: function (code) {
    var i = this.queue.indexOf(code);
    if (i >= 0) {
      this.queue.splice(i, 1);
      return true;
    }
    return false;
  }
};
