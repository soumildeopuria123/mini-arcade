(function (G) {
  var COLS = 7, ROWS = 6;
  function idx(r, c) { return r * COLS + c; }

  G.define('connect-four', 'Connect Four', function (root) {
    var game = G.el('<div class="game wide">' +
      '<div class="hud"><div class="stat">You<b id="c4-y">0</b></div><div class="stat">CPU<b id="c4-c">0</b></div></div>' +
      '<div class="c4" id="c4-b" role="group" aria-label="Connect Four board"></div>' +
      '<p class="msg" id="c4-m">Your turn. You are blue.</p>' +
      '<div class="row"><button class="btn sm" id="c4-new" type="button">New round</button></div></div>');
    root.appendChild(game);
    var grid = game.querySelector('#c4-b'), msg = game.querySelector('#c4-m');
    var yEl = game.querySelector('#c4-y'), cEl = game.querySelector('#c4-c');
    var board, over, lock, wins = 0, losses = 0;

    function dropRow(b, c) {
      for (var r = ROWS - 1; r >= 0; r--) if (!b[idx(r, c)]) return r;
      return -1;
    }
    function winLine(b, r, c) {
      var p = b[idx(r, c)];
      if (!p) return null;
      var dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
      for (var d = 0; d < dirs.length; d++) {
        var line = [[r, c]];
        for (var s = -1; s <= 1; s += 2) {
          var rr = r + dirs[d][0] * s, cc = c + dirs[d][1] * s;
          while (rr >= 0 && rr < ROWS && cc >= 0 && cc < COLS && b[idx(rr, cc)] === p) {
            line.push([rr, cc]);
            rr += dirs[d][0] * s; cc += dirs[d][1] * s;
          }
        }
        if (line.length >= 4) return line;
      }
      return null;
    }
    function fullBoard(b) { return b.every(function (v) { return !!v; }); }

    function render(line) {
      grid.innerHTML = '';
      for (var r = 0; r < ROWS; r++) {
        for (var c = 0; c < COLS; c++) {
          var v = board[idx(r, c)];
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = v === '1' ? 'p1' : v === '2' ? 'p2' : '';
          if (line && line.some(function (p) { return p[0] === r && p[1] === c; })) btn.style.boxShadow = 'inset 0 0 0 3px var(--text)';
          btn.disabled = over || lock;
          btn.setAttribute('aria-label', 'Row ' + (r + 1) + ', column ' + (c + 1) + (v ? (v === '1' ? ', yours' : ', CPU') : ', empty'));
          (function (col) { btn.addEventListener('click', function () { play(col); }); })(c);
          grid.appendChild(btn);
        }
      }
    }

    function place(c, p) {
      var r = dropRow(board, c);
      if (r < 0) return;
      board[idx(r, c)] = p;
      var w = winLine(board, r, c);
      if (w) {
        over = true;
        if (p === '1') {
          wins++; G.record('connect-four', wins);
          msg.className = 'msg ok'; msg.textContent = 'You win! Four in a row.'; G.sound('win');
        } else {
          losses++;
          msg.className = 'msg bad'; msg.textContent = 'CPU wins this round.'; G.sound('lose');
        }
        yEl.textContent = wins; cEl.textContent = losses;
        render(w);
        return;
      }
      if (fullBoard(board)) {
        over = true; msg.className = 'msg'; msg.textContent = 'A draw. The board is full.';
        render();
        return;
      }
      if (p === '1') {
        lock = true; msg.className = 'msg'; msg.textContent = 'CPU is thinking…';
        render();
        G.timeout(function () { lock = false; cpuTurn(); }, 340);
      } else {
        msg.className = 'msg'; msg.textContent = 'Your turn. You are blue.';
        render();
      }
    }

    function chooseCol() {
      var b = board.slice(), c, r;
      for (c = 0; c < COLS; c++) {
        r = dropRow(b, c); if (r < 0) continue;
        b[idx(r, c)] = '2';
        var w = winLine(b, r, c);
        b[idx(r, c)] = '';
        if (w) return c;
      }
      for (c = 0; c < COLS; c++) {
        r = dropRow(b, c); if (r < 0) continue;
        b[idx(r, c)] = '1';
        var w2 = winLine(b, r, c);
        b[idx(r, c)] = '';
        if (w2) return c;
      }
      var best = -1, bestS = -Infinity;
      for (c = 0; c < COLS; c++) {
        r = dropRow(b, c); if (r < 0) continue;
        b[idx(r, c)] = '2';
        var s = (3 - Math.abs(3 - c)) * 2 + Math.random();
        for (var cc = 0; cc < COLS; cc++) {
          var rr = dropRow(b, cc); if (rr < 0) continue;
          b[idx(rr, cc)] = '1';
          if (winLine(b, rr, cc)) s -= 20;
          b[idx(rr, cc)] = '';
        }
        b[idx(r, c)] = '';
        if (s > bestS) { bestS = s; best = c; }
      }
      return best;
    }

    function cpuTurn() {
      if (over) return;
      var c = chooseCol();
      if (c >= 0) place(c, '2');
    }

    function play(c) {
      if (over || lock) return;
      if (dropRow(board, c) < 0) return;
      G.sound('flip');
      place(c, '1');
    }

    function reset() {
      board = [];
      for (var i = 0; i < ROWS * COLS; i++) board.push('');
      over = false; lock = false;
      msg.className = 'msg'; msg.textContent = 'Your turn. You are blue.';
      render();
    }

    game.querySelector('#c4-new').addEventListener('click', reset);
    reset();
  });
})(window.GAMESH);
