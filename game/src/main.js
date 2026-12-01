// RIFT RUNNER — boot and game loop. Wires input to the state machine,
// runs the fixed frame loop, and exposes the world for play-testing.
(function () {
  var canvas = document.getElementById('game');
  Input.init(canvas);
  Render.init(canvas);
  World.init();

  // Screenshot mode stages one frozen frame and never runs the loop's
  // updates; the page still paints so the shot is a live render.
  var shot = Shots.detect();
  if (shot) {
    Shots.stage(shot);
    Render.draw();
    window.__world = World;
    return;
  }

  var last = performance.now();

  function frame(now) {
    var dt = (now - last) / 1000;
    last = now;

    // State keys, polled once per frame.
    if (Input.pressed('KeyM')) {
      AudioFX.unlock();
      AudioFX.toggleMute();
    }
    if (World.state === 'title') {
      if (
        Input.pressed('Enter') ||
        Input.pressed('Space') ||
        Input.mouseDown
      ) {
        AudioFX.unlock();
        AudioFX.click();
        World.newGame();
      }
    } else if (World.state === 'play') {
      if (Input.pressed('KeyP')) World.togglePause();
      if (Input.pressed('KeyR')) World.newGame();
    } else if (World.state === 'pause') {
      if (Input.pressed('KeyP')) World.togglePause();
      if (Input.pressed('KeyR')) World.newGame();
    } else if (World.state === 'over') {
      if (Input.pressed('KeyR') || Input.pressed('Enter') || Input.mouseDown) {
        AudioFX.unlock();
        AudioFX.click();
        World.newGame();
      }
    }
    // Any click also unlocks audio (browsers require a gesture).
    if (Input.mouseDown) AudioFX.unlock();

    World.update(dt);
    Render.draw();
    requestAnimationFrame(frame);
  }

  window.__world = World;
  requestAnimationFrame(frame);
})();
