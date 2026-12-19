(function (G) {
  G.define('pong', 'Pong', function (root) {
    var W = 480, H = 320, PW = 10, PH = 62, WIN = 5;
    var game = G.el('<div class="game">' +
      '<div class="hud"><div class="stat">You<b id="po-y">0</b></div><div class="stat">CPU<b id="po-c">0</b></div></div>' +
      '<canvas class="play" width="' + W + '" height="' + H + '" aria-label="Pong game board"></canvas>' +
      '<p class="msg" id="po-m">Move your paddle with the mouse, touch, or W and S. First to 5 wins.</p>' +
      '<div class="row"><button class="btn sm" id="po-new" type="button">New match</button></div></div>');
    root.appendChild(game);
    var cv = game.querySelector('canvas'), ctx = cv.getContext('2d');
    var msg = game.querySelector('#po-m'), yEl = game.querySelector('#po-y'), cEl = game.querySelector('#po-c');

    var you, cpu, ball, keys = {}, scoreY, scoreC, over, wins = 0;

    function serve(dir) {
      ball = { x: W / 2, y: H / 2, r: 6, vx: dir * 240, vy: (Math.random() * 2 - 1) * 140 };
    }
    function reset() {
      you = { x: 16, y: H / 2 - PH / 2 };
      cpu = { x: W - 16 - PW, y: H / 2 - PH / 2 };
      scoreY = 0; scoreC = 0; over = false;
      yEl.textContent = '0'; cEl.textContent = '0';
      msg.className = 'msg'; msg.textContent = 'Move your paddle with the mouse, touch, or W and S. First to 5 wins.';
      serve(Math.random() < 0.5 ? 1 : -1);
    }
    function point(who) {
      if (who === 'you') { scoreY++; yEl.textContent = scoreY; serve(1); G.sound('pop'); }
      else { scoreC++; cEl.textContent = scoreC; serve(-1); G.sound('hit'); }
      if (scoreY >= WIN || scoreC >= WIN) {
        over = true;
        if (scoreY >= WIN) {
          wins++; G.record('pong', wins);
          msg.className = 'msg ok'; msg.textContent = 'You win the match ' + scoreY + ' to ' + scoreC + '!'; G.sound('win');
        } else {
          msg.className = 'msg bad'; msg.textContent = 'CPU wins the match ' + scoreC + ' to ' + scoreY + '.'; G.sound('lose');
        }
      }
    }

    function moveYouTo(clientY) {
      var rect = cv.getBoundingClientRect();
      var y = (clientY - rect.top) / rect.height * H;
      you.y = G.clamp(y - PH / 2, 0, H - PH);
    }
    G.listen(cv, 'pointermove', function (e) { if (!over) moveYouTo(e.clientY); });
    G.listen(window, 'keydown', function (e) {
      var k = (e.key || '').toLowerCase();
      if (k === 'arrowup' || k === 'w') { keys.up = true; e.preventDefault(); }
      if (k === 'arrowdown' || k === 's') { keys.down = true; e.preventDefault(); }
    });
    G.listen(window, 'keyup', function (e) {
      var k = (e.key || '').toLowerCase();
      if (k === 'arrowup' || k === 'w') keys.up = false;
      if (k === 'arrowdown' || k === 's') keys.down = false;
    });

    function update(dt) {
      if (keys.up) you.y = G.clamp(you.y - 300 * dt, 0, H - PH);
      if (keys.down) you.y = G.clamp(you.y + 300 * dt, 0, H - PH);
      if (over) return;

      // CPU paddle follows the ball with a capped speed so it can be beaten.
      var target = ball.y - PH / 2 + (Math.random() - 0.5) * 10;
      var diff = target - cpu.y;
      var maxStep = 235 * dt;
      cpu.y = G.clamp(cpu.y + G.clamp(diff, -maxStep, maxStep), 0, H - PH);

      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;
      if (ball.y - ball.r < 0) { ball.y = ball.r; ball.vy = Math.abs(ball.vy); G.sound('click'); }
      if (ball.y + ball.r > H) { ball.y = H - ball.r; ball.vy = -Math.abs(ball.vy); G.sound('click'); }

      // Player paddle.
      if (ball.vx < 0 && ball.x - ball.r <= you.x + PW && ball.x + ball.r >= you.x &&
          ball.y + ball.r >= you.y && ball.y - ball.r <= you.y + PH) {
        var rel = G.clamp((ball.y - (you.y + PH / 2)) / (PH / 2), -1, 1);
        var sp = Math.min(440, Math.abs(ball.vx) * 1.05);
        ball.vx = sp;
        ball.vy = rel * 260;
        ball.x = you.x + PW + ball.r + 0.5;
        G.sound('flip');
      }
      // CPU paddle.
      if (ball.vx > 0 && ball.x + ball.r >= cpu.x && ball.x - ball.r <= cpu.x + PW &&
          ball.y + ball.r >= cpu.y && ball.y - ball.r <= cpu.y + PH) {
        var rel2 = G.clamp((ball.y - (cpu.y + PH / 2)) / (PH / 2), -1, 1);
        var sp2 = Math.min(440, Math.abs(ball.vx) * 1.05);
        ball.vx = -sp2;
        ball.vy = rel2 * 260;
        ball.x = cpu.x - ball.r - 0.5;
        G.sound('flip');
      }

      if (ball.x + ball.r < 0) point('cpu');
      else if (ball.x - ball.r > W) point('you');
    }

    function draw() {
      var p = G.palette();
      ctx.fillStyle = p.bg; ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = p.line;
      for (var y = 8; y < H; y += 20) ctx.fillRect(W / 2 - 1, y, 2, 10);
      ctx.globalAlpha = 1;
      ctx.fillStyle = p.ink;
      ctx.fillRect(you.x, you.y, PW, PH);
      ctx.fillRect(cpu.x, cpu.y, PW, PH);
      ctx.fillStyle = p.accent;
      ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = p.muted;
      ctx.font = '700 40px ' + getComputedStyle(document.body).fontFamily;
      ctx.textAlign = 'center';
      ctx.globalAlpha = 0.35;
      ctx.fillText(String(scoreY), W / 2 - 60, 56);
      ctx.fillText(String(scoreC), W / 2 + 60, 56);
      ctx.globalAlpha = 1;
    }
    G.onTheme(draw);

    G.raf(function (dt) {
      update(dt / 1000);
      draw();
    });

    game.querySelector('#po-new').addEventListener('click', reset);
    reset();
  });
})(window.GAMESH);
