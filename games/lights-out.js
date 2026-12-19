(function (G) {
  var N = 5, TOTAL = 25;
  G.define('lights-out', 'Lights Out', function (root) {
    var game = G.el('<div class="game">' +
      '<div class="hud"><div class="stat">Lights on<b id="lo-on">0</b></div><div class="stat">Moves<b id="lo-m">0</b></div><div class="stat">Best<b id="lo-b">–</b></div></div>' +
      '<div class="lo-grid" id="lo-g" role="group" aria-label="Lights Out board"></div>' +
      '<p class="msg" id="lo-msg">Clicking a tile flips it and its neighbors. Turn every light off.</p>' +
      '<div class="row"><button class="btn sm" id="lo-new" type="button">New puzzle</button></div></div>');
    root.appendChild(game);
    var gridEl = game.querySelector('#lo-g'), msg = game.querySelector('#lo-msg');
    var onEl = game.querySelector('#lo-on'), mEl = game.querySelector('#lo-m'), bEl = game.querySelector('#lo-b');
    var cells = [], state, moves, over;

    for (var i = 0; i < TOTAL; i++) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lo-cell';
      (function (idx) { btn.addEventListener('click', function () { tap(idx); }); })(i);
      cells.push(btn);
      gridEl.appendChild(btn);
    }

    function around(i) {
      var r = Math.floor(i / N), c = i % N, out = [i];
      if (r > 0) out.push(i - N);
      if (r < N - 1) out.push(i + N);
      if (c > 0) out.push(i - 1);
      if (c < N - 1) out.push(i + 1);
      return out;
    }
    function lightsOn() {
      var n = 0;
      for (var k = 0; k < TOTAL; k++) if (state[k]) n++;
      return n;
    }
    function paintBest() {
      var b = G.best('lights-out');
      bEl.textContent = b ? b : '–';
    }
    function render() {
      for (var k = 0; k < TOTAL; k++) {
        cells[k].className = 'lo-cell' + (state[k] ? ' on' : '');
        cells[k].setAttribute('aria-pressed', state[k] ? 'true' : 'false');
        cells[k].setAttribute('aria-label', 'Row ' + (Math.floor(k / N) + 1) + ', column ' + (k % N + 1) + (state[k] ? ', light on' : ', light off'));
        cells[k].disabled = over;
      }
      onEl.textContent = lightsOn();
      mEl.textContent = moves;
    }
    function flip(i) {
      around(i).forEach(function (k) { state[k] = !state[k]; });
    }
    function tap(i) {
      if (over) return;
      flip(i);
      moves++;
      G.sound('click');
      if (lightsOn() === 0) {
        over = true;
        var better = G.record('lights-out', moves, true);
        paintBest();
        msg.className = 'msg ok';
        msg.textContent = 'All lights off in ' + moves + (moves === 1 ? ' move' : ' moves') + (better ? ' — new best' : '') + '!';
        G.sound('win');
      } else {
        msg.className = 'msg'; msg.textContent = lightsOn() + ' lights still on.';
      }
      render();
    }

    function reset() {
      moves = 0; over = false;
      do {
        state = [];
        for (var k = 0; k < TOTAL; k++) state.push(false);
        var picks = G.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24]).slice(0, 9);
        picks.forEach(flip);
      } while (lightsOn() === 0);
      msg.className = 'msg'; msg.textContent = 'Clicking a tile flips it and its neighbors. Turn every light off.';
      paintBest();
      render();
    }

    game.querySelector('#lo-new').addEventListener('click', reset);
    reset();
  });
})(window.GAMESH);
