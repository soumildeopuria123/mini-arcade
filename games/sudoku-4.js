(function (G) {
  var BASE = [[1, 2, 3, 4], [3, 4, 1, 2], [2, 1, 4, 3], [4, 3, 2, 1]];
  G.define('sudoku-4', 'Mini Sudoku', function (root) {
    var game = G.el('<div class="game">' +
      '<div class="hud"><div class="stat">Empty<b id="sd-e">0</b></div><div class="stat">Best<b id="sd-b">–</b></div></div>' +
      '<div class="sd-wrap"><div class="sd-grid" id="sd-g" role="group" aria-label="Mini Sudoku board"></div></div>' +
      '<div class="sd-pad" id="sd-pad">' +
      '<button class="btn" type="button" data-n="1">1</button><button class="btn" type="button" data-n="2">2</button>' +
      '<button class="btn" type="button" data-n="3">3</button><button class="btn" type="button" data-n="4">4</button></div>' +
      '<p class="msg" id="sd-msg">Click an empty cell, then pick a number from 1 to 4.</p>' +
      '<div class="row"><button class="btn sm" id="sd-new" type="button">New puzzle</button></div></div>');
    root.appendChild(game);
    var gridEl = game.querySelector('#sd-g'), msg = game.querySelector('#sd-msg');
    var eEl = game.querySelector('#sd-e'), bEl = game.querySelector('#sd-b');
    var cells = [], solution, values, given, sel, over;

    for (var i = 0; i < 16; i++) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sd-cell';
      var r = Math.floor(i / 4), c = i % 4;
      if (c === 1) btn.style.borderRight = '2px solid var(--text)';
      if (r === 1) btn.style.borderBottom = '2px solid var(--text)';
      (function (idx) { btn.addEventListener('click', function () { choose(idx); }); })(i);
      cells.push(btn);
      gridEl.appendChild(btn);
    }

    function makePuzzle() {
      var rp = [0, 1, 2, 3], cp = [0, 1, 2, 3];
      if (Math.random() < 0.5) { var t = rp[0]; rp[0] = rp[1]; rp[1] = t; }
      if (Math.random() < 0.5) { t = rp[2]; rp[2] = rp[3]; rp[3] = t; }
      if (Math.random() < 0.5) rp = [rp[2], rp[3], rp[0], rp[1]];
      if (Math.random() < 0.5) { t = cp[0]; cp[0] = cp[1]; cp[1] = t; }
      if (Math.random() < 0.5) { t = cp[2]; cp[2] = cp[3]; cp[3] = t; }
      if (Math.random() < 0.5) cp = [cp[2], cp[3], cp[0], cp[1]];
      var digits = G.shuffle([1, 2, 3, 4]);
      solution = [];
      for (r = 0; r < 4; r++) {
        for (c = 0; c < 4; c++) solution.push(digits[BASE[rp[r]][cp[c]] - 1]);
      }
      values = solution.slice();
      given = [];
      for (var k = 0; k < 16; k++) given.push(false);
      var holes = G.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]).slice(0, 9);
      holes.forEach(function (idx) { values[idx] = 0; });
      given = values.map(function (v) { return v !== 0; });
    }

    function conflicts() {
      var bad = [];
      for (var k = 0; k < 16; k++) bad.push(false);
      function mark(group) {
        for (var a = 0; a < group.length; a++) {
          for (var b = a + 1; b < group.length; b++) {
            var i = group[a], j = group[b];
            if (values[i] && values[i] === values[j]) { bad[i] = true; bad[j] = true; }
          }
        }
      }
      var r, c, gr, gc;
      for (r = 0; r < 4; r++) mark([r * 4, r * 4 + 1, r * 4 + 2, r * 4 + 3]);
      for (c = 0; c < 4; c++) mark([c, 4 + c, 8 + c, 12 + c]);
      for (gr = 0; gr < 4; gr += 2) for (gc = 0; gc < 4; gc += 2) mark([gr * 4 + gc, gr * 4 + gc + 1, (gr + 1) * 4 + gc, (gr + 1) * 4 + gc + 1]);
      return bad;
    }

    function paintBest() {
      var b = G.best('sudoku-4');
      bEl.textContent = b ? b : '–';
    }
    function render() {
      var bad = conflicts(), empty = 0;
      for (var k = 0; k < 16; k++) {
        cells[k].textContent = values[k] ? String(values[k]) : '';
        cells[k].className = 'sd-cell' + (given[k] ? ' given' : '') + (k === sel ? ' sel' : '') + (bad[k] ? ' bad' : '');
        if (!values[k]) empty++;
        cells[k].setAttribute('aria-label', 'Row ' + (Math.floor(k / 4) + 1) + ', column ' + (k % 4 + 1) + ', ' +
          (given[k] ? 'given ' : '') + (values[k] ? values[k] : 'empty'));
      }
      eEl.textContent = empty;
    }
    function checkWin() {
      if (values.some(function (v) { return !v; })) return;
      if (conflicts().some(Boolean)) return;
      over = true;
      var wins = G.best('sudoku-4') + 1;
      if (G.record('sudoku-4', wins)) paintBest();
      msg.className = 'msg ok'; msg.textContent = 'Solved! Press New puzzle for another.';
      G.sound('win');
    }
    function choose(i) {
      if (over) return;
      if (given[i]) { msg.className = 'msg'; msg.textContent = 'That number is fixed. Pick an empty cell.'; return; }
      sel = i;
      msg.className = 'msg'; msg.textContent = 'Now pick a number from 1 to 4.';
      render();
    }
    function put(n) {
      if (over) return;
      if (sel < 0) { msg.className = 'msg'; msg.textContent = 'Pick an empty cell first.'; return; }
      values[sel] = n;
      G.sound('flip');
      var bad = conflicts();
      if (bad.some(Boolean)) { msg.className = 'msg bad'; msg.textContent = 'There is a clash in a row, column or box.'; }
      else { msg.className = 'msg'; msg.textContent = 'Looks good. Keep filling the grid.'; }
      var wasSel = sel;
      render();
      if (values.every(function (v) { return v; }) && !conflicts().some(Boolean)) checkWin();
      else if (wasSel >= 0) sel = -1;
    }
    function reset() {
      makePuzzle();
      sel = -1; over = false;
      msg.className = 'msg'; msg.textContent = 'Click an empty cell, then pick a number from 1 to 4.';
      paintBest();
      render();
    }

    Array.prototype.forEach.call(game.querySelectorAll('[data-n]'), function (b) {
      b.addEventListener('click', function () { put(Number(b.getAttribute('data-n'))); });
    });
    G.listen(window, 'keydown', function (e) {
      if (e.key >= '1' && e.key <= '4') put(Number(e.key));
      if (e.key === 'Backspace' || e.key === 'Delete') {
        if (sel >= 0 && !given[sel]) { values[sel] = 0; G.sound('click'); render(); }
      }
    });
    game.querySelector('#sd-new').addEventListener('click', reset);
    reset();
  });
})(window.GAMESH);
