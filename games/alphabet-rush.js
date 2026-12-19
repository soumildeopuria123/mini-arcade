(function (G) {
  var LETTERS = 'abcdefghijklmnop'.split('');
  G.define('alphabet-rush', 'Alphabet Rush', function (root) {
    var game = G.el('<div class="game">' +
      '<div class="hud"><div class="stat">Next<b id="ar-n">A</b></div><div class="stat">Time<b id="ar-t">0.00s</b></div><div class="stat">Best<b id="ar-b">–</b></div></div>' +
      '<div class="ar-grid" id="ar-g" role="group" aria-label="Alphabet tiles"></div>' +
      '<p class="msg" id="ar-m">Click the letters in order, A to P, as fast as you can.</p>' +
      '<div class="row"><button class="btn sm" id="ar-new" type="button">New game</button></div></div>');
    root.appendChild(game);
    var gridEl = game.querySelector('#ar-g'), msg = game.querySelector('#ar-m');
    var nEl = game.querySelector('#ar-n'), tEl = game.querySelector('#ar-t'), bEl = game.querySelector('#ar-b');
    var tiles = [], next, started, t0, done, order;

    for (var i = 0; i < 16; i++) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'ar-key';
      (function (pos) { b.addEventListener('click', function () { tap(pos); }); })(i);
      tiles.push(b);
      gridEl.appendChild(b);
    }

    function paintBest() {
      var b = G.best('alphabet-rush');
      bEl.textContent = b ? (b / 1000).toFixed(2) + 's' : '–';
    }
    function reset() {
      order = G.shuffle(LETTERS.slice());
      for (var k = 0; k < 16; k++) {
        tiles[k].textContent = order[k].toUpperCase();
        tiles[k].className = 'ar-key';
        tiles[k].disabled = false;
        tiles[k].setAttribute('aria-label', 'Letter ' + order[k].toUpperCase());
      }
      next = 0; started = false; done = false; t0 = 0;
      nEl.textContent = 'A'; tEl.textContent = '0.00s';
      msg.className = 'msg'; msg.textContent = 'Click the letters in order, A to P, as fast as you can.';
      paintBest();
    }
    function tap(pos) {
      if (done) return;
      var ch = order[pos];
      var want = LETTERS[next];
      if (ch !== want) {
        msg.className = 'msg bad';
        msg.textContent = 'That is ' + ch.toUpperCase() + '. Find ' + want.toUpperCase() + ' next.';
        G.sound('hit');
        return;
      }
      if (!started) { started = true; t0 = performance.now(); }
      tiles[pos].classList.add('done');
      tiles[pos].disabled = true;
      next++;
      G.sound('pop');
      if (next >= LETTERS.length) {
        done = true;
        var ms = Math.round(performance.now() - t0);
        var secs = ms / 1000;
        nEl.textContent = 'Done';
        tEl.textContent = secs.toFixed(2) + 's';
        var better = G.record('alphabet-rush', ms, true);
        paintBest();
        msg.className = 'msg ok';
        msg.textContent = 'A to P in ' + secs.toFixed(2) + ' s' + (better ? ' — new best' : '') + '. Press New game to try again.';
        G.sound('win');
      } else {
        nEl.textContent = LETTERS[next].toUpperCase();
        msg.className = 'msg'; msg.textContent = 'Good. Next is ' + LETTERS[next].toUpperCase() + '.';
      }
    }

    G.interval(function () {
      if (started && !done) tEl.textContent = ((performance.now() - t0) / 1000).toFixed(2) + 's';
    }, 60);

    game.querySelector('#ar-new').addEventListener('click', reset);
    reset();
  });
})(window.GAMESH);
