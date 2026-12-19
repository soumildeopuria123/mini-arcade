(function (G) {
  G.define('snake', 'Snake', function (root) {
    var CELL = 20, W = 400, H = 400;
    var game = G.el('<div class="game">' +
      '<div class="hud"><div class="stat">Score<b id="sn-s">0</b></div><div class="stat">Best<b id="sn-b">0</b></div></div>' +
      '<canvas class="play" width="' + W + '" height="' + H + '" aria-label="Snake game board"></canvas>' +
      '<p class="msg" id="sn-m">Press an arrow key, W A S D, or a button to start.</p>' +
      '<div class="dpad">' +
      '<button class="btn" type="button" data-dir="up" aria-label="Move up">▲</button>' +
      '<button class="btn" type="button" data-dir="left" aria-label="Move left">◀</button>' +
      '<button class="btn" type="button" data-dir="down" aria-label="Move down">▼</button>' +
      '<button class="btn" type="button" data-dir="right" aria-label="Move right">▶</button>' +
      '</div><div class="row"><button class="btn sm" id="sn-new" type="button">New game</button></div></div>');
    root.appendChild(game);
    var cv = game.querySelector('canvas'), ctx = cv.getContext('2d');
    var msg = game.querySelector('#sn-m'), sEl = game.querySelector('#sn-s'), bEl = game.querySelector('#sn-b');
    var snake, dir, nextDir, food, score, dead, best, started;

    function placeFood() {
      var spot;
      do { spot = { x: G.rand(W / CELL), y: G.rand(H / CELL) }; }
      while (snake.some(function (s) { return s.x === spot.x && s.y === spot.y; }));
      food = spot;
    }

    function draw() {
      var p = G.palette();
      ctx.fillStyle = p.bg; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = p.accent2;
      ctx.beginPath();
      ctx.arc(food.x * CELL + CELL / 2, food.y * CELL + CELL / 2, CELL / 2 - 2, 0, Math.PI * 2);
      ctx.fill();
      for (var i = snake.length - 1; i >= 0; i--) {
        var s = snake[i];
        ctx.globalAlpha = i === 0 ? 1 : Math.max(0.4, 1 - i / (snake.length + 8));
        ctx.fillStyle = i === 0 ? p.ink : p.accent;
        ctx.fillRect(s.x * CELL + 1, s.y * CELL + 1, CELL - 2, CELL - 2);
      }
      ctx.globalAlpha = 1;
    }

    function end() {
      dead = true;
      var better = G.record('snake', score);
      best = G.best('snake');
      bEl.textContent = best;
      msg.className = 'msg bad';
      msg.textContent = 'Game over. Score ' + score + (better ? ' — new best' : '') + '. Press New game to try again.';
      G.sound('lose');
      game.querySelectorAll('.dpad button').forEach(function (b) { b.disabled = true; });
      draw();
    }

    function tick() {
      if (dead || !started) return;
      dir = nextDir;
      var head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
      if (head.x < 0 || head.y < 0 || head.x >= W / CELL || head.y >= H / CELL) return end();
      for (var i = 0; i < snake.length - 1; i++) {
        if (snake[i].x === head.x && snake[i].y === head.y) return end();
      }
      snake.unshift(head);
      if (head.x === food.x && head.y === food.y) {
        score += 10; sEl.textContent = score; G.sound('pop');
        placeFood();
      } else {
        snake.pop();
      }
      draw();
    }

    function turn(x, y) {
      if (dead) return;
      var reverse = nextDir.x === -x && nextDir.y === -y;
      var same = nextDir.x === x && nextDir.y === y;
      if (!started) {
        if (reverse) nextDir = { x: 0, y: -1 };
        else if (!same) nextDir = { x: x, y: y };
        started = true;
        msg.className = 'msg';
        msg.textContent = 'Go! Eat the teal dot and avoid your own tail.';
        G.sound('flip');
        return;
      }
      if (reverse || same) return;
      nextDir = { x: x, y: y };
    }

    var KEYS = { arrowup: [0, -1], arrowdown: [0, 1], arrowleft: [-1, 0], arrowright: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
    G.listen(window, 'keydown', function (e) {
      var k = KEYS[(e.key || '').toLowerCase()];
      if (!k) return;
      e.preventDefault();
      turn(k[0], k[1]);
    });
    var DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
    Array.prototype.forEach.call(game.querySelectorAll('[data-dir]'), function (b) {
      G.listen(b, 'click', function () { var d = DIRS[b.getAttribute('data-dir')]; turn(d[0], d[1]); });
    });
    G.onTheme(draw);

    G.interval(tick, 110);

    function reset() {
      snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
      dir = { x: 1, y: 0 }; nextDir = { x: 1, y: 0 };
      score = 0; dead = false; started = false;
      sEl.textContent = '0';
      best = G.best('snake'); bEl.textContent = best;
      placeFood();
      msg.className = 'msg'; msg.textContent = 'Press an arrow key, W A S D, or a button to start.';
      game.querySelectorAll('.dpad button').forEach(function (b) { b.disabled = false; });
      draw();
    }

    game.querySelector('#sn-new').addEventListener('click', reset);
    reset();
  });
})(window.GAMESH);
