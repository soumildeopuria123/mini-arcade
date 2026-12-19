(function (G) {
  G.define('maze', 'Maze Escape', function (root) {
    var N = 15, CELL = 28, SIZE = N * CELL;
    var game = G.el('<div class="game">' +
      '<div class="hud"><div class="stat">Steps<b id="mz-s">0</b></div><div class="stat">Best<b id="mz-b">–</b></div></div>' +
      '<canvas class="play" width="' + SIZE + '" height="' + SIZE + '" aria-label="Maze board"></canvas>' +
      '<p class="msg" id="mz-m">Find the exit at the bottom right. Use arrow keys, W A S D, or the buttons.</p>' +
      '<div class="dpad">' +
      '<button class="btn" type="button" data-dir="up" aria-label="Move up">▲</button>' +
      '<button class="btn" type="button" data-dir="left" aria-label="Move left">◀</button>' +
      '<button class="btn" type="button" data-dir="down" aria-label="Move down">▼</button>' +
      '<button class="btn" type="button" data-dir="right" aria-label="Move right">▶</button>' +
      '</div><div class="row"><button class="btn sm" id="mz-new" type="button">New maze</button></div></div>');
    root.appendChild(game);
    var cv = game.querySelector('canvas'), ctx = cv.getContext('2d');
    var msg = game.querySelector('#mz-m'), sEl = game.querySelector('#mz-s'), bEl = game.querySelector('#mz-b');
    var walls, visited, pos, steps, over;
    var DR = [-1, 0, 1, 0], DC = [0, 1, 0, -1], OPP = [2, 3, 0, 1];

    function generate() {
      walls = []; visited = [];
      for (var i = 0; i < N * N; i++) { walls.push([true, true, true, true]); visited.push(false); }
      var stack = [0];
      visited[0] = true;
      while (stack.length) {
        var cur = stack[stack.length - 1];
        var r = Math.floor(cur / N), c = cur % N, opts = [];
        for (var d = 0; d < 4; d++) {
          var nr = r + DR[d], nc = c + DC[d];
          if (nr >= 0 && nr < N && nc >= 0 && nc < N) {
            var ni = nr * N + nc;
            if (!visited[ni]) opts.push([d, ni]);
          }
        }
        if (!opts.length) { stack.pop(); continue; }
        var pick = opts[G.rand(opts.length)];
        walls[cur][pick[0]] = false;
        walls[pick[1]][OPP[pick[0]]] = false;
        visited[pick[1]] = true;
        stack.push(pick[1]);
      }
    }

    function paintBest() {
      var b = G.best('maze');
      bEl.textContent = b ? b : '–';
    }

    function draw() {
      var p = G.palette();
      ctx.fillStyle = p.bg; ctx.fillRect(0, 0, SIZE, SIZE);
      // exit marker
      var gx = (N - 1) * CELL + CELL / 2, gy = (N - 1) * CELL + CELL / 2;
      ctx.fillStyle = p.accent2;
      ctx.beginPath();
      ctx.moveTo(gx, gy - 7); ctx.lineTo(gx + 7, gy); ctx.lineTo(gx, gy + 7); ctx.lineTo(gx - 7, gy);
      ctx.closePath(); ctx.fill();
      // player
      var px = (pos % N) * CELL + CELL / 2, py = Math.floor(pos / N) * CELL + CELL / 2;
      ctx.fillStyle = p.accent;
      ctx.beginPath(); ctx.arc(px, py, CELL * 0.3, 0, Math.PI * 2); ctx.fill();
      // walls
      ctx.strokeStyle = p.ink;
      ctx.lineWidth = 2;
      ctx.lineCap = 'square';
      ctx.beginPath();
      for (var r = 0; r < N; r++) {
        for (var c = 0; c < N; c++) {
          var w = walls[r * N + c], x = c * CELL, y = r * CELL;
          if (w[0]) { ctx.moveTo(x, y); ctx.lineTo(x + CELL, y); }
          if (w[1]) { ctx.moveTo(x + CELL, y); ctx.lineTo(x + CELL, y + CELL); }
          if (w[2]) { ctx.moveTo(x, y + CELL); ctx.lineTo(x + CELL, y + CELL); }
          if (w[3]) { ctx.moveTo(x, y); ctx.lineTo(x, y + CELL); }
        }
      }
      ctx.stroke();
    }

    function move(d) {
      if (over) return;
      if (walls[pos][d]) return;
      var r = Math.floor(pos / N), c = pos % N;
      var nr = r + DR[d], nc = c + DC[d];
      if (nr < 0 || nr >= N || nc < 0 || nc >= N) return;
      pos = nr * N + nc;
      steps++; sEl.textContent = steps;
      G.sound('click');
      if (pos === N * N - 1) {
        over = true;
        var better = G.record('maze', steps, true);
        paintBest();
        msg.className = 'msg ok';
        msg.textContent = 'You escaped in ' + steps + (steps === 1 ? ' step' : ' steps') + (better ? ' — new best' : '') + '!';
        G.sound('win');
        game.querySelectorAll('.dpad button').forEach(function (b) { b.disabled = true; });
      }
      draw();
    }

    var KEYS = { arrowup: 0, arrowright: 1, arrowdown: 2, arrowleft: 3, w: 0, d: 1, s: 2, a: 3 };
    G.listen(window, 'keydown', function (e) {
      var d = KEYS[(e.key || '').toLowerCase()];
      if (d === undefined) return;
      e.preventDefault();
      move(d);
    });
    var DIRS = { up: 0, right: 1, down: 2, left: 3 };
    Array.prototype.forEach.call(game.querySelectorAll('[data-dir]'), function (b) {
      G.listen(b, 'click', function () { move(DIRS[b.getAttribute('data-dir')]); });
    });
    G.onTheme(draw);

    function reset() {
      generate();
      pos = 0; steps = 0; over = false;
      sEl.textContent = '0';
      paintBest();
      msg.className = 'msg'; msg.textContent = 'Find the exit at the bottom right. Use arrow keys, W A S D, or the buttons.';
      game.querySelectorAll('.dpad button').forEach(function (b) { b.disabled = false; });
      draw();
    }

    game.querySelector('#mz-new').addEventListener('click', reset);
    reset();
  });
})(window.GAMESH);
