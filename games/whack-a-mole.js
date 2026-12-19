(function (G) {
  var ROUND_TIME = 20;
  G.define('whack-a-mole', 'Whack-a-Mole', function (root) {
    var game = G.el('<div class="game">' +
      '<div class="hud"><div class="stat">Score<b id="wm-s">0</b></div><div class="stat">Time<b id="wm-t">20</b></div><div class="stat">Best<b id="wm-b">0</b></div></div>' +
      '<div class="wm-grid" id="wm-g" role="group" aria-label="Whack-a-Mole holes"></div>' +
      '<p class="msg" id="wm-m">Tap each mole as soon as it pops up. You have 20 seconds.</p>' +
      '<div class="row"><button class="btn sm" id="wm-start" type="button">Start</button></div></div>');
    root.appendChild(game);
    var gridEl = game.querySelector('#wm-g'), msg = game.querySelector('#wm-m');
    var sEl = game.querySelector('#wm-s'), tEl = game.querySelector('#wm-t'), bEl = game.querySelector('#wm-b');
    var startBtn = game.querySelector('#wm-start');
    var holes = [], active = -1, last = -1, score, time, running, tokens = 0;

    for (var i = 0; i < 9; i++) {
      var h = document.createElement('button');
      h.type = 'button';
      h.className = 'wm-hole';
      h.setAttribute('aria-label', 'Hole ' + (i + 1));
      (function (idx) { h.addEventListener('click', function () { whack(idx); }); })(i);
      holes.push(h);
      gridEl.appendChild(h);
    }

    function hideActive() {
      if (active >= 0) holes[active].classList.remove('up');
      active = -1;
    }
    function spawn() {
      if (!running) return;
      var idx;
      do { idx = G.rand(9); } while (idx === last || idx === active);
      last = idx; active = idx;
      holes[idx].classList.add('up');
      var my = tokens;
      G.timeout(function () {
        if (my !== tokens) return;
        if (active === idx) { holes[idx].classList.remove('up'); active = -1; }
      }, 540);
    }
    function whack(idx) {
      if (!running || active !== idx) return;
      tokens++;
      hideActive();
      score++; sEl.textContent = score;
      G.sound('pop');
    }
    function start() {
      tokens++;
      running = true; score = 0; time = ROUND_TIME; active = -1; last = -1;
      holes.forEach(function (h) { h.classList.remove('up'); });
      sEl.textContent = '0'; tEl.textContent = String(time);
      bEl.textContent = G.best('whack-a-mole');
      msg.className = 'msg'; msg.textContent = 'Go! Tap every mole that pops up.';
      startBtn.disabled = true; startBtn.textContent = 'Playing…';
      G.sound('flip');
    }
    function end() {
      running = false; tokens++;
      hideActive();
      var better = G.record('whack-a-mole', score);
      bEl.textContent = G.best('whack-a-mole');
      msg.className = 'msg ok';
      msg.textContent = 'Time is up! You hit ' + score + (score === 1 ? ' mole' : ' moles') + (better ? ' — new best' : '') + '.';
      G.sound('win');
      startBtn.disabled = false; startBtn.textContent = 'Play again';
    }

    G.interval(function () {
      if (!running) return;
      time--;
      if (time < 0) time = 0;
      tEl.textContent = String(time);
      if (time <= 0) end();
    }, 1000);
    G.interval(spawn, 640);

    startBtn.addEventListener('click', start);
  });
})(window.GAMESH);
