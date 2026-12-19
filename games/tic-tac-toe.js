(function (G) {
  var LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  G.define('tic-tac-toe', 'Tic Tac Toe', function (root) {
    var game = G.el('<div class="game">' +
      '<div class="hud"><div class="stat">Wins<b id="tt-w">0</b></div><div class="stat">Losses<b id="tt-l">0</b></div></div>' +
      '<div class="ttt" id="tt-b" role="group" aria-label="Tic Tac Toe board"></div>' +
      '<p class="msg" id="tt-m">Your turn. You are X.</p>' +
      '<button class="btn" id="tt-new" type="button">New round</button></div>');
    root.appendChild(game);
    var grid = game.querySelector('#tt-b'), msg = game.querySelector('#tt-m');
    var wEl = game.querySelector('#tt-w'), lEl = game.querySelector('#tt-l');
    var b, over, lock, wins = 0, losses = 0;

    function winner(s) {
      for (var i = 0; i < LINES.length; i++) {
        var w = LINES[i];
        if (s[w[0]] && s[w[0]] === s[w[1]] && s[w[1]] === s[w[2]]) return { p: s[w[0]], line: w };
      }
      return null;
    }
    function full(s) { return s.every(function (v) { return !!v; }); }

    function render(line) {
      grid.innerHTML = '';
      for (var i = 0; i < 9; i++) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = b[i] || '';
        btn.className = (b[i] === 'X' ? 'x ' : b[i] === 'O' ? 'o ' : '') + (line && line.indexOf(i) !== -1 ? 'win' : '');
        btn.disabled = over || lock || !!b[i];
        btn.setAttribute('aria-label', 'Cell ' + (i + 1) + (b[i] ? ', ' + b[i] : ', empty'));
        (function (idx) { btn.addEventListener('click', function () { play(idx); }); })(i);
        grid.appendChild(btn);
      }
    }

    function reset() {
      b = ['', '', '', '', '', '', '', '', ''];
      over = false; lock = false;
      msg.className = 'msg'; msg.textContent = 'Your turn. You are X.';
      render();
    }

    function end(result, line) {
      over = true;
      if (result === 'X') {
        wins++; G.record('tic-tac-toe', wins);
        msg.className = 'msg ok'; msg.textContent = 'You win!'; G.sound('win');
      } else if (result === 'O') {
        losses++;
        msg.className = 'msg bad'; msg.textContent = 'CPU wins this round.'; G.sound('lose');
      } else {
        msg.className = 'msg'; msg.textContent = 'A draw. Nobody wins.';
      }
      wEl.textContent = wins; lEl.textContent = losses;
      render(line);
    }

    function bestMove(state, me, foe) {
      function mm(s, turn, depth) {
        var w = winner(s);
        if (w) return w.p === me ? 10 - depth : depth - 10;
        if (full(s)) return 0;
        var best = turn === me ? -99 : 99;
        for (var i = 0; i < 9; i++) {
          if (s[i]) continue;
          s[i] = turn;
          var v = mm(s, turn === me ? foe : me, depth + 1);
          s[i] = '';
          best = turn === me ? Math.max(best, v) : Math.min(best, v);
        }
        return best;
      }
      var bestV = -99, move = -1;
      for (var i = 0; i < 9; i++) {
        if (state[i]) continue;
        state[i] = me;
        var v = mm(state, foe, 1);
        state[i] = '';
        if (v > bestV) { bestV = v; move = i; }
      }
      return move;
    }

    function cpuTurn() {
      if (over) return;
      var i = bestMove(b, 'O', 'X');
      if (i < 0) return;
      b[i] = 'O';
      var w = winner(b);
      if (w) return end(w.p, w.line);
      if (full(b)) return end('draw');
      lock = false; msg.textContent = 'Your turn. You are X.'; render();
    }

    function play(i) {
      if (over || lock || b[i]) return;
      b[i] = 'X'; G.sound('flip');
      var w = winner(b);
      if (w) return end(w.p, w.line);
      if (full(b)) return end('draw');
      lock = true; msg.textContent = 'CPU is thinking…'; render();
      G.timeout(cpuTurn, 320);
    }

    game.querySelector('#tt-new').addEventListener('click', reset);
    reset();
  });
})(window.GAMESH);
