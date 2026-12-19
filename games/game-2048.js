(function (G) {
  G.define('game-2048', '2048', function (root) {
    var game = G.el('<div class="game">' +
      '<div class="hud"><div class="stat">Score<b id="g-s">0</b></div><div class="stat">Best<b id="g-b">0</b></div></div>' +
      '<div class="g2048" id="g-bd" role="group" aria-label="2048 board"></div>' +
      '<p class="msg" id="g-m">Use arrow keys or swipe to move the tiles.</p>' +
      '<div class="row"><button class="btn sm" id="g-new" type="button">New game</button></div></div>');
    root.appendChild(game);
    var board = game.querySelector('#g-bd'), msg = game.querySelector('#g-m');
    var sEl = game.querySelector('#g-s'), bEl = game.querySelector('#g-b');
    var cells = [], grid, score, over, won;

    for (var i = 0; i < 16; i++) {
      var cell = document.createElement('div');
      cell.className = 't';
      cells.push(cell);
      board.appendChild(cell);
    }

    function emptyCells() {
      var out = [];
      for (var i = 0; i < 16; i++) if (!grid[i]) out.push(i);
      return out;
    }
    function addTile() {
      var empty = emptyCells();
      if (!empty.length) return -1;
      var idx = empty[G.rand(empty.length)];
      grid[idx] = Math.random() < 0.9 ? 2 : 4;
      return idx;
    }
    function render(merged, fresh) {
      for (var i = 0; i < 16; i++) {
        var v = grid[i];
        cells[i].className = 't' + (v ? ' t-' + Math.min(v, 2048) + (v >= 128 ? ' big' : '') : '') +
          (merged && merged[i] ? ' merged' : '') + (fresh === i ? ' new' : '');
        cells[i].textContent = v ? String(v) : '';
      }
    }
    function compress(line) {
      var vals = line.filter(function (v) { return v; });
      var out = [], m = [];
      for (var i = 0; i < vals.length; i++) {
        if (i + 1 < vals.length && vals[i] === vals[i + 1]) {
          out.push(vals[i] * 2); m.push(true); score += vals[i] * 2; i++;
        } else {
          out.push(vals[i]); m.push(false);
        }
      }
      while (out.length < 4) { out.push(0); m.push(false); }
      return { v: out, m: m };
    }
    function canMove() {
      if (emptyCells().length) return true;
      for (var r = 0; r < 4; r++) {
        for (var c = 0; c < 4; c++) {
          var v = grid[r * 4 + c];
          if (c < 3 && v === grid[r * 4 + c + 1]) return true;
          if (r < 3 && v === grid[(r + 1) * 4 + c]) return true;
        }
      }
      return false;
    }

    function move(dir) {
      if (over) return;
      var old = grid.slice();
      var merged = [false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false];
      function doLine(vals, pos) {
        var rev = dir === 1 || dir === 3;
        if (rev) vals = vals.slice().reverse();
        var r = compress(vals);
        if (rev) { r.v.reverse(); r.m.reverse(); }
        for (var k = 0; k < 4; k++) {
          grid[pos[k]] = r.v[k];
          if (r.m[k]) merged[pos[k]] = true;
        }
      }
      var r, c, p;
      if (dir === 0 || dir === 1) {
        for (r = 0; r < 4; r++) {
          p = [r * 4, r * 4 + 1, r * 4 + 2, r * 4 + 3];
          doLine(p.map(function (ix) { return old[ix]; }), p);
        }
      } else {
        for (c = 0; c < 4; c++) {
          p = [c, 4 + c, 8 + c, 12 + c];
          doLine(p.map(function (ix) { return old[ix]; }), p);
        }
      }
      var changed = false;
      for (var i = 0; i < 16; i++) if (grid[i] !== old[i]) { changed = true; break; }
      if (!changed) return;

      G.sound('flip');
      var fresh = addTile();
      sEl.textContent = score;
      if (G.record('game-2048', score)) bEl.textContent = G.best('game-2048');
      render(merged, fresh);

      var has2048 = grid.some(function (v) { return v >= 2048; });
      if (has2048 && !won) {
        won = true;
        msg.className = 'msg ok';
        msg.textContent = 'You reached 2048! Keep going for a higher score.';
        G.sound('win');
      }
      if (!canMove()) {
        over = true;
        G.record('game-2048', score);
        bEl.textContent = G.best('game-2048');
        msg.className = 'msg bad';
        msg.textContent = 'No moves left. Final score ' + score + '.';
        G.sound('lose');
      }
    }

    function reset() {
      grid = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      score = 0; over = false; won = false;
      sEl.textContent = '0'; bEl.textContent = G.best('game-2048');
      msg.className = 'msg'; msg.textContent = 'Use arrow keys or swipe to move the tiles.';
      addTile();
      var fresh = addTile();
      render(null, fresh);
    }

    var KEYS = { arrowleft: 0, arrowright: 1, arrowup: 2, arrowdown: 3, a: 0, d: 1, w: 2, s: 3 };
    G.listen(window, 'keydown', function (e) {
      var d = KEYS[(e.key || '').toLowerCase()];
      if (d === undefined) return;
      e.preventDefault();
      move(d);
    });
    // Swipe support.
    var sx = 0, sy = 0, tracking = false;
    G.listen(board, 'pointerdown', function (e) { sx = e.clientX; sy = e.clientY; tracking = true; });
    G.listen(board, 'pointerup', function (e) {
      if (!tracking) return;
      tracking = false;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
      if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 1 : 0);
      else move(dy > 0 ? 3 : 2);
    });
    G.listen(board, 'pointercancel', function () { tracking = false; });

    game.querySelector('#g-new').addEventListener('click', reset);
    reset();
  });
})(window.GAMESH);
