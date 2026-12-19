(function (G) {
  var ROUND_TIME = 20;
  G.define('aim-trainer', 'Aim Trainer', function (root) {
    var game = G.el('<div class="game">' +
      '<div class="hud"><div class="stat">Score<b id="at-s">0</b></div><div class="stat">Time<b id="at-t">20</b></div><div class="stat">Best<b id="at-b">0</b></div></div>' +
      '<div class="at-field" id="at-field"><button class="at-target" id="at-target" type="button" aria-label="Target" hidden></button></div>' +
      '<p class="msg" id="at-m">Hit as many targets as you can in 20 seconds.</p>' +
      '<div class="row"><button class="btn sm" id="at-start" type="button">Start</button></div></div>');
    root.appendChild(game);
    var field = game.querySelector('#at-field'), target = game.querySelector('#at-target'), msg = game.querySelector('#at-m');
    var sEl = game.querySelector('#at-s'), tEl = game.querySelector('#at-t'), bEl = game.querySelector('#at-b');
    var startBtn = game.querySelector('#at-start');
    var score, time, running;

    function moveTarget() {
      target.style.left = (12 + Math.random() * 76) + '%';
      target.style.top = (18 + Math.random() * 64) + '%';
    }
    function start() {
      running = true; score = 0; time = ROUND_TIME;
      sEl.textContent = '0'; tEl.textContent = String(time);
      bEl.textContent = G.best('aim-trainer');
      msg.className = 'msg'; msg.textContent = 'Go! Click every target you see.';
      startBtn.disabled = true; startBtn.textContent = 'Playing…';
      target.hidden = false;
      moveTarget();
      G.sound('flip');
    }
    function end() {
      running = false;
      target.hidden = true;
      var better = G.record('aim-trainer', score);
      bEl.textContent = G.best('aim-trainer');
      msg.className = 'msg ok';
      msg.textContent = 'Time is up! You hit ' + score + (score === 1 ? ' target' : ' targets') + (better ? ' — new best' : '') + '.';
      G.sound('win');
      startBtn.disabled = false; startBtn.textContent = 'Play again';
    }
    target.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      if (!running) return;
      score++; sEl.textContent = score;
      G.sound('pop');
      moveTarget();
    });

    G.interval(function () {
      if (!running) return;
      time--;
      if (time < 0) time = 0;
      tEl.textContent = String(time);
      if (time <= 0) end();
    }, 1000);

    startBtn.addEventListener('click', start);
  });
})(window.GAMESH);
