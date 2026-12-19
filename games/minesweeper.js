(function (G) {
  var N = 9, MINES = 10, TOTAL = N * N;
  G.define('minesweeper', 'Minesweeper', function (root) {
    var game = G.el('<div class="game">' +
      '<div class="hud"><div class="stat">Mines<b id="ms-m">10</b></div><div class="stat">Time<b id="ms-t">0</b></div><div class="stat">Best<b id="ms-b">–</b></div></div>' +
      '<div class="ms-grid" id="ms-g" role="group" aria-label="Minesweeper field"></div>' +
      '<p class="msg" id="ms-msg">Click a cell to start. Right-click, or turn on Flag mode, to mark a mine.</p>' +
      '<div class="row"><button class="btn sm" id="ms-flag" type="button" aria-pressed="false">Flag mode: off</button><button class="btn sm" id="ms-new" type="button">New game</button></div></div>');
    root.appendChild(game);
    var gridEl = game.querySelector('#ms-g'), msg = game.querySelector('#ms-msg');
    var mEl = game.querySelector('#ms-m'), tEl = game.querySelector('#ms-t'), bEl = game.querySelector('#ms-b');
    var flagBtn = game.querySelector('#ms-flag');
    var cells = [], mines, open, flag, started, over, flagsUsed, openedCount, time, flagMode;

    for (var i = 0; i < TOTAL; i++) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ms-cell';
      (function (idx) { btn.addEventListener('click', function () { clickCell(idx); }); })(i);
      cells.push(btn);
      gridEl.appendChild(btn);
    }

    function neighbors(i) {
      var r = Math.floor(i / N), c = i % N, out = [];
      for (var dr = -1; dr <= 1; dr++) {
        for (var dc = -1; dc <= 1; dc++) {
          if (!dr && !dc) continue;
          var nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < N && nc >= 0 && nc < N) out.push(nr * N + nc);
        }
      }
      return out;
    }
    function count(i) {
      var n = 0, nb = neighbors(i);
      for (var k = 0; k < nb.length; k++) if (mines[nb[k]]) n++;
      return n;
    }
    function placeMines(safe) {
      var blocked = {};
      blocked[safe] = true;
      neighbors(safe).forEach(function (n) { blocked[n] = true; });
      var pool = [];
      for (var k = 0; k < TOTAL; k++) if (!blocked[k]) pool.push(k);
      G.shuffle(pool);
      for (k = 0; k < MINES; k++) mines[pool[k]] = true;
    }

    function paintBest() {
      var b = G.best('minesweeper');
      bEl.textContent = b ? b + 's' : '–';
    }
    function updateHud() {
      mEl.textContent = Math.max(0, MINES - flagsUsed);
      tEl.textContent = time;
    }
    function render() {
      for (var i = 0; i < TOTAL; i++) {
        var el = cells[i], cls = 'ms-cell', text = '';
        if (open[i]) {
          cls += ' open';
          if (mines[i]) { cls += ' mine'; text = '\u2715'; }
          else {
            var n = count(i);
            if (n) { text = String(n); cls += ' n' + n; }
          }
        } else if (flag[i]) {
          cls += ' flag'; text = '\u2691\uFE0E';
        }
        el.className = cls;
        el.textContent = text;
        el.disabled = over;
        el.setAttribute('aria-label', 'Row ' + (Math.floor(i / N) + 1) + ', column ' + (i % N + 1) + ', ' +
          (open[i] ? (mines[i] ? 'mine' : (count(i) ? count(i) + ' nearby' : 'empty')) : flag[i] ? 'flagged' : 'hidden'));
      }
      updateHud();
    }

    function reveal(i) {
      var stack = [i];
      while (stack.length) {
        var idx = stack.pop();
        if (open[idx] || flag[idx]) continue;
        open[idx] = true; openedCount++;
        if (count(idx) === 0) {
          var nb = neighbors(idx);
          for (var k = 0; k < nb.length; k++) if (!open[nb[k]] && !mines[nb[k]]) stack.push(nb[k]);
        }
      }
    }

    function lose() {
      over = true;
      for (var k = 0; k < TOTAL; k++) if (mines[k]) open[k] = true;
      msg.className = 'msg bad'; msg.textContent = 'Boom! You hit a mine. Press New game to try again.';
      G.sound('lose');
      render();
    }

    function clickCell(i) {
      if (over || open[i]) return;
      if (flagMode) { toggleFlag(i); return; }
      if (flag[i]) return;
      if (!started) { placeMines(i); started = true; }
      if (mines[i]) { open[i] = true; return lose(); }
      reveal(i);
      if (openedCount === TOTAL - MINES) {
        over = true;
        var better = G.record('minesweeper', time, true);
        paintBest();
        msg.className = 'msg ok';
        msg.textContent = 'Field cleared in ' + time + (time === 1 ? ' second' : ' seconds') + (better ? ' — new best' : '') + '!';
        G.sound('win');
      } else {
        msg.className = 'msg'; msg.textContent = started ? 'Keep going. Numbers show how many mines touch that cell.' : '';
      }
      render();
    }

    function toggleFlag(i) {
      if (over || open[i]) return;
      flag[i] = !flag[i];
      flagsUsed += flag[i] ? 1 : -1;
      G.sound('click');
      render();
    }

    G.listen(gridEl, 'contextmenu', function (e) {
      e.preventDefault();
      var t = e.target;
      var idx = cells.indexOf(t);
      if (idx >= 0) toggleFlag(idx);
    });
    G.listen(flagBtn, 'click', function () {
      flagMode = !flagMode;
      flagBtn.setAttribute('aria-pressed', flagMode ? 'true' : 'false');
      flagBtn.className = 'btn sm' + (flagMode ? ' on' : '');
      flagBtn.textContent = 'Flag mode: ' + (flagMode ? 'on' : 'off');
    });

    G.interval(function () {
      if (!started || over) return;
      time++; tEl.textContent = time;
    }, 1000);

    function reset() {
      mines = []; open = []; flag = [];
      for (var k = 0; k < TOTAL; k++) { mines.push(false); open.push(false); flag.push(false); }
      started = false; over = false; flagsUsed = 0; openedCount = 0; time = 0;
      flagMode = false;
      flagBtn.setAttribute('aria-pressed', 'false');
      flagBtn.className = 'btn sm';
      flagBtn.textContent = 'Flag mode: off';
      msg.className = 'msg'; msg.textContent = 'Click a cell to start. Right-click, or turn on Flag mode, to mark a mine.';
      paintBest();
      render();
    }

    game.querySelector('#ms-new').addEventListener('click', reset);
    reset();
  });
})(window.GAMESH);
