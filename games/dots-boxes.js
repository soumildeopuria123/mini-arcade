(function (G) {
  var N = 5; // dots per side
  G.define('dots-boxes', 'Dots and Boxes', function (root) {
    var game = G.el('<div class="game">' +
      '<div class="hud"><div class="stat">You<b id="db-y">0</b></div><div class="stat">CPU<b id="db-c">0</b></div></div>' +
      '<div class="db" id="db-g" role="group" aria-label="Dots and Boxes board"></div>' +
      '<p class="msg" id="db-m">Your turn. Click a line between two dots.</p>' +
      '<button class="btn sm" id="db-new" type="button">New game</button></div>');
    root.appendChild(game);
    var gridEl = game.querySelector('#db-g'), msg = game.querySelector('#db-m');
    var yEl = game.querySelector('#db-y'), cEl = game.querySelector('#db-c');
    var h, v, boxes, hEls, vEls, boxEls;
    var turn, over, lock, score1, score2, wins = 0;

    function initState() {
      var r, c;
      h = []; v = []; boxes = [];
      for (r = 0; r < N; r++) { h.push([]); for (c = 0; c < N - 1; c++) h[r].push(''); }
      for (r = 0; r < N - 1; r++) { v.push([]); for (c = 0; c < N; c++) v[r].push(''); }
      for (r = 0; r < N - 1; r++) { boxes.push([]); for (c = 0; c < N - 1; c++) boxes[r].push(''); }
      score1 = 0; score2 = 0; turn = 'you'; over = false; lock = false;
    }

    function build() {
      gridEl.innerHTML = '';
      hEls = []; vEls = []; boxEls = [];
      var r, c, gr, gc;
      for (r = 0; r < N; r++) { hEls.push([]); for (c = 0; c < N - 1; c++) hEls[r].push(null); }
      for (r = 0; r < N - 1; r++) { vEls.push([]); for (c = 0; c < N; c++) vEls[r].push(null); }
      for (r = 0; r < N - 1; r++) { boxEls.push([]); for (c = 0; c < N - 1; c++) boxEls[r].push(null); }

      for (gr = 0; gr < 9; gr++) {
        for (gc = 0; gc < 9; gc++) {
          var er = gr % 2 === 0, ec = gc % 2 === 0;
          if (er && ec) {
            gridEl.appendChild(G.el('<span class="dot" aria-hidden="true"></span>'));
          } else if (er && !ec) {
            var r1 = gr / 2, c1 = (gc - 1) / 2;
            var bh = document.createElement('button');
            bh.type = 'button'; bh.className = 'ln';
            bh.setAttribute('aria-label', 'Horizontal line, row ' + (r1 + 1) + ', column ' + (c1 + 1));
            (function (rr, cc, el) { el.addEventListener('click', function () { playerLine('h', rr, cc); }); })(r1, c1, bh);
            hEls[r1][c1] = bh;
            gridEl.appendChild(bh);
          } else if (!er && ec) {
            var r2 = (gr - 1) / 2, c2 = gc / 2;
            var bv = document.createElement('button');
            bv.type = 'button'; bv.className = 'ln v';
            bv.setAttribute('aria-label', 'Vertical line, row ' + (r2 + 1) + ', column ' + (c2 + 1));
            (function (rr, cc, el) { el.addEventListener('click', function () { playerLine('v', rr, cc); }); })(r2, c2, bv);
            vEls[r2][c2] = bv;
            gridEl.appendChild(bv);
          } else {
            var r3 = (gr - 1) / 2, c3 = (gc - 1) / 2;
            var box = document.createElement('div');
            box.className = 'box';
            boxEls[r3][c3] = box;
            gridEl.appendChild(box);
          }
        }
      }
    }

    function closeBoxes(who) {
      var closed = 0;
      for (var r = 0; r < N - 1; r++) {
        for (var c = 0; c < N - 1; c++) {
          if (boxes[r][c]) continue;
          if (h[r][c] && h[r + 1][c] && v[r][c] && v[r][c + 1]) {
            boxes[r][c] = who; closed++;
            boxEls[r][c].classList.add('p' + who);
          }
        }
      }
      if (who === '1') score1 += closed; else score2 += closed;
      yEl.textContent = score1; cEl.textContent = score2;
      return closed;
    }

    function setLine(kind, r, c, who) {
      if (kind === 'h') {
        if (h[r][c]) return false;
        h[r][c] = who; hEls[r][c].classList.add('p' + who); hEls[r][c].disabled = true;
      } else {
        if (v[r][c]) return false;
        v[r][c] = who; vEls[r][c].classList.add('p' + who); vEls[r][c].disabled = true;
      }
      return true;
    }

    // Would drawing this line with `who` close any box? (simulation only)
    function wouldClose(kind, r, c, who) {
      var old, got = 0, br, bc;
      if (kind === 'h') { old = h[r][c]; if (old) return 0; h[r][c] = who; }
      else { old = v[r][c]; if (old) return 0; v[r][c] = who; }
      for (br = 0; br < N - 1; br++) {
        for (bc = 0; bc < N - 1; bc++) {
          if (boxes[br][bc]) continue;
          if (h[br][bc] && h[br + 1][bc] && v[br][bc] && v[br][bc + 1]) got++;
        }
      }
      if (kind === 'h') h[r][c] = old; else v[r][c] = old;
      return got;
    }

    function allDrawn() {
      for (var r = 0; r < N; r++) for (var c = 0; c < N - 1; c++) if (!h[r][c]) return false;
      for (r = 0; r < N - 1; r++) for (c = 0; c < N; c++) if (!v[r][c]) return false;
      return true;
    }

    function checkEnd() {
      if (!allDrawn()) return false;
      over = true;
      if (score1 > score2) {
        wins++; G.record('dots-boxes', wins);
        msg.className = 'msg ok'; msg.textContent = 'You win ' + score1 + ' to ' + score2 + '!'; G.sound('win');
      } else if (score2 > score1) {
        msg.className = 'msg bad'; msg.textContent = 'CPU wins ' + score2 + ' to ' + score1 + '.'; G.sound('lose');
      } else {
        msg.className = 'msg'; msg.textContent = 'A draw, ' + score1 + ' to ' + score2 + '.';
      }
      return true;
    }

    function playerLine(kind, r, c) {
      if (over || lock || turn !== 'you') return;
      if (!setLine(kind, r, c, '1')) return;
      G.sound('flip');
      var n = closeBoxes('1');
      if (checkEnd()) return;
      if (n) {
        msg.className = 'msg ok';
        msg.textContent = 'You closed ' + n + (n === 1 ? ' box. ' : ' boxes. ') + 'Go again.';
        return;
      }
      turn = 'cpu'; lock = true;
      msg.className = 'msg'; msg.textContent = 'CPU is thinking…';
      G.timeout(cpuMove, 380);
    }

    function cpuMove() {
      if (over) return;
      var free = [], r, c, i;
      for (r = 0; r < N; r++) for (c = 0; c < N - 1; c++) if (!h[r][c]) free.push(['h', r, c]);
      for (r = 0; r < N - 1; r++) for (c = 0; c < N; c++) if (!v[r][c]) free.push(['v', r, c]);
      lock = false;
      if (!free.length) { checkEnd(); return; }

      var pick = null;
      for (i = 0; i < free.length; i++) {
        if (wouldClose(free[i][0], free[i][1], free[i][2], '2') > 0) { pick = free[i]; break; }
      }
      if (!pick) {
        var safe = free.filter(function (f) { return wouldClose(f[0], f[1], f[2], '1') === 0; });
        var pool = safe.length ? safe : free;
        pick = pool[G.rand(pool.length)];
      }
      setLine(pick[0], pick[1], pick[2], '2');
      G.sound('flip');
      var n = closeBoxes('2');
      if (checkEnd()) return;
      if (n) {
        msg.className = 'msg bad';
        msg.textContent = 'CPU closed ' + n + (n === 1 ? ' box' : ' boxes') + ' and goes again.';
        lock = true;
        G.timeout(cpuMove, 430);
      } else {
        turn = 'you'; lock = false;
        msg.className = 'msg'; msg.textContent = 'Your turn. Click a line between two dots.';
      }
    }

    function reset() {
      initState();
      build();
      yEl.textContent = '0'; cEl.textContent = '0';
      msg.className = 'msg'; msg.textContent = 'Your turn. Click a line between two dots.';
    }

    game.querySelector('#db-new').addEventListener('click', reset);
    reset();
  });
})(window.GAMESH);
