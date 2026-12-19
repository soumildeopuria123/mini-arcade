(function (G) {
  var SIZE = 4, TOTAL = SIZE * SIZE, ROUND_TIME = 30;
  G.define('odd-one-out', 'Odd One Out', function (root) {
    var game = G.el('<div class="game">' +
      '<div class="hud"><div class="stat">Score<b id="od-s">0</b></div><div class="stat">Time<b id="od-t">30</b></div><div class="stat">Best<b id="od-b">0</b></div></div>' +
      '<div class="od-grid" id="od-g" role="group" aria-label="Odd One Out tiles"></div>' +
      '<p class="msg" id="od-m">Find the tile with a slightly different shade. You have 30 seconds.</p>' +
      '<div class="row"><button class="btn sm" id="od-start" type="button">Start</button></div></div>');
    root.appendChild(game);
    var gridEl = game.querySelector('#od-g'), msg = game.querySelector('#od-m');
    var sEl = game.querySelector('#od-s'), tEl = game.querySelector('#od-t'), bEl = game.querySelector('#od-b');
    var startBtn = game.querySelector('#od-start');
    var tiles = [], odd, score, time, running, locked;

    for (var i = 0; i < TOTAL; i++) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'od-tile';
      b.setAttribute('aria-label', 'Tile ' + (i + 1));
      (function (idx) { b.addEventListener('click', function () { tap(idx); }); })(i);
      tiles.push(b);
      gridEl.appendChild(b);
    }

    function newRound() {
      odd = G.rand(TOTAL);
      locked = false;
      var hue = G.rand(360);
      var diff = Math.max(5, 15 - Math.floor(score / 2));
      var shift = Math.random() < 0.5 ? diff : -diff;
      for (var k = 0; k < TOTAL; k++) {
        var light = 55 + (k === odd ? shift : 0);
        tiles[k].style.background = 'hsl(' + hue + ', 62%, ' + light + '%)';
        tiles[k].className = 'od-tile';
      }
    }
    function start() {
      running = true; score = 0; time = ROUND_TIME;
      sEl.textContent = '0'; tEl.textContent = String(time);
      bEl.textContent = G.best('odd-one-out');
      msg.className = 'msg'; msg.textContent = 'Go! Click the tile that looks different.';
      startBtn.disabled = true; startBtn.textContent = 'Playing…';
      newRound();
      G.sound('flip');
    }
    function end() {
      running = false;
      var better = G.record('odd-one-out', score);
      bEl.textContent = G.best('odd-one-out');
      msg.className = 'msg ok';
      msg.textContent = 'Time is up! You found ' + score + (score === 1 ? ' tile' : ' tiles') + (better ? ' — new best' : '') + '.';
      G.sound('win');
      startBtn.disabled = false; startBtn.textContent = 'Play again';
    }
    function tap(idx) {
      if (!running || locked) return;
      if (idx === odd) {
        score++; sEl.textContent = score;
        G.sound('pop');
        msg.className = 'msg'; msg.textContent = 'Found it. Next one…';
        newRound();
      } else {
        locked = true;
        tiles[idx].classList.add('bad');
        msg.className = 'msg bad'; msg.textContent = 'Not that one. Look again.';
        G.sound('hit');
        G.timeout(function () { locked = false; if (tiles[idx]) tiles[idx].classList.remove('bad'); }, 280);
      }
    }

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
