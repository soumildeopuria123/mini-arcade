(function (G) {
  G.define('breakout', 'Breakout', function (root) {
    var W = 400, H = 440;
    var game = G.el('<div class="game">' +
      '<div class="hud"><div class="stat">Score<b id="br-s">0</b></div><div class="stat">Lives<b id="br-l">3</b></div><div class="stat">Best<b id="br-b">0</b></div></div>' +
      '<canvas class="play" width="' + W + '" height="' + H + '" aria-label="Breakout game board"></canvas>' +
      '<p class="msg" id="br-m">Move with the mouse, touch, or arrow keys. Press Space or tap to launch.</p>' +
      '<div class="row"><button class="btn sm" id="br-new" type="button">New game</button></div></div>');
    root.appendChild(game);
    var cv = game.querySelector('canvas'), ctx = cv.getContext('2d');
    var msg = game.querySelector('#br-m'), sEl = game.querySelector('#br-s'), lEl = game.querySelector('#br-l'), bEl = game.querySelector('#br-b');

    var COLS = 7, ROWS = 4, GAP = 6, PAD = 22, TOP = 46;
    var BW = (W - PAD * 2 - GAP * (COLS - 1)) / COLS, BH = 18;
    var paddle, ball, bricks, keys = {}, state, score, lives, running = true;

    function makeBricks() {
      bricks = [];
      for (var r = 0; r < ROWS; r++) {
        for (var c = 0; c < COLS; c++) {
          bricks.push({ x: PAD + c * (BW + GAP), y: TOP + r * (BH + GAP), row: r, alive: true });
        }
      }
    }
    function resetBall() {
      paddle = { w: 76, h: 10, x: (W - 76) / 2, y: H - 28 };
      ball = { x: W / 2, y: paddle.y - 8, r: 6, vx: 0, vy: 0 };
      state = 'ready';
    }
    function launch() {
      if (state === 'ready') {
        state = 'play';
        var ang = (Math.random() * 0.6 - 0.3) + (-Math.PI / 2);
        ball.vx = Math.cos(ang) * 250;
        ball.vy = Math.sin(ang) * 250;
        msg.className = 'msg'; msg.textContent = 'Keep the ball in play.';
        G.sound('flip');
      }
    }
    function newGame() {
      makeBricks();
      score = 0; lives = 3; running = true;
      sEl.textContent = '0'; lEl.textContent = '3';
      bEl.textContent = G.best('breakout');
      msg.className = 'msg'; msg.textContent = 'Move with the mouse, touch, or arrow keys. Press Space or tap to launch.';
      resetBall();
    }
    function end(win) {
      state = 'over';
      var better = G.record('breakout', score);
      bEl.textContent = G.best('breakout');
      if (win) {
        msg.className = 'msg ok';
        msg.textContent = 'You cleared every brick! Score ' + score + (better ? ' — new best' : '') + '.';
        G.sound('win');
      } else {
        msg.className = 'msg bad';
        msg.textContent = 'Game over. Score ' + score + (better ? ' — new best' : '') + '.';
        G.sound('lose');
      }
    }

    function movePaddleTo(clientX) {
      var rect = cv.getBoundingClientRect();
      var x = (clientX - rect.left) / rect.width * W;
      paddle.x = G.clamp(x - paddle.w / 2, 0, W - paddle.w);
    }

    G.listen(cv, 'pointermove', function (e) { if (state === 'ready' || state === 'play') movePaddleTo(e.clientX); });
    G.listen(cv, 'pointerdown', function (e) {
      if (state === 'ready' || state === 'play') { movePaddleTo(e.clientX); launch(); }
    });
    G.listen(window, 'keydown', function (e) {
      var k = (e.key || '').toLowerCase();
      if (k === 'arrowleft' || k === 'a') { keys.left = true; e.preventDefault(); }
      if (k === 'arrowright' || k === 'd') { keys.right = true; e.preventDefault(); }
      if (k === ' ' || k === 'arrowup') { e.preventDefault(); launch(); }
    });
    G.listen(window, 'keyup', function (e) {
      var k = (e.key || '').toLowerCase();
      if (k === 'arrowleft' || k === 'a') keys.left = false;
      if (k === 'arrowright' || k === 'd') keys.right = false;
    });

    function update(dt) {
      if (state === 'over') return;
      if (keys.left) paddle.x = G.clamp(paddle.x - 330 * dt, 0, W - paddle.w);
      if (keys.right) paddle.x = G.clamp(paddle.x + 330 * dt, 0, W - paddle.w);

      if (state === 'ready') {
        ball.x = paddle.x + paddle.w / 2;
        ball.y = paddle.y - ball.r - 2;
        return;
      }

      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;

      if (ball.x - ball.r < 0) { ball.x = ball.r; ball.vx = Math.abs(ball.vx); G.sound('click'); }
      if (ball.x + ball.r > W) { ball.x = W - ball.r; ball.vx = -Math.abs(ball.vx); G.sound('click'); }
      if (ball.y - ball.r < 0) { ball.y = ball.r; ball.vy = Math.abs(ball.vy); G.sound('click'); }

      // Paddle collision: ball moving down and touching the top of the paddle.
      if (ball.vy > 0 && ball.y + ball.r >= paddle.y && ball.y - ball.r <= paddle.y + paddle.h &&
          ball.x >= paddle.x - ball.r && ball.x <= paddle.x + paddle.w + ball.r) {
        var hit = G.clamp((ball.x - (paddle.x + paddle.w / 2)) / (paddle.w / 2), -1, 1);
        var sp = Math.min(430, Math.hypot(ball.vx, ball.vy) * 1.03);
        var ang = hit * 1.05;
        ball.vx = Math.sin(ang) * sp;
        ball.vy = -Math.cos(ang) * sp;
        ball.y = paddle.y - ball.r - 0.5;
        G.sound('hit');
      }

      // Bricks.
      for (var i = 0; i < bricks.length; i++) {
        var b = bricks[i];
        if (!b.alive) continue;
        if (ball.x + ball.r > b.x && ball.x - ball.r < b.x + BW && ball.y + ball.r > b.y && ball.y - ball.r < b.y + BH) {
          b.alive = false;
          score += 10; sEl.textContent = score;
          G.sound('pop');
          if (ball.y < b.y + BH / 2) ball.vy = -Math.abs(ball.vy);
          else ball.vy = Math.abs(ball.vy);
          if (ball.x < b.x || ball.x > b.x + BW) ball.vx = -ball.vx;
          break;
        }
      }
      if (bricks.every(function (b) { return !b.alive; })) return end(true);

      // Lost ball.
      if (ball.y - ball.r > H) {
        lives--; lEl.textContent = lives;
        G.sound('lose');
        if (lives <= 0) return end(false);
        msg.className = 'msg'; msg.textContent = 'Ball lost. Press Space or tap to launch again.';
        resetBall();
      }
    }

    function draw() {
      var p = G.palette();
      ctx.fillStyle = p.bg; ctx.fillRect(0, 0, W, H);
      var colors = [p.accent, p.accent2, p.warn, p.danger];
      for (var i = 0; i < bricks.length; i++) {
        var b = bricks[i];
        if (!b.alive) continue;
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = colors[b.row % colors.length];
        ctx.fillRect(b.x, b.y, BW, BH);
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = p.ink;
      ctx.fillRect(paddle.x, paddle.y, paddle.w, paddle.h);
      ctx.fillStyle = p.accent;
      ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill();
    }
    G.onTheme(draw);

    G.raf(function (dt) {
      if (!running) return false;
      if (state !== 'over') update(dt / 1000);
      draw();
    }, 16);

    game.querySelector('#br-new').addEventListener('click', newGame);
    newGame();
  });
})(window.GAMESH);
