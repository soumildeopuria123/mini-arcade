(function (G) {
  G.define('flappy', 'Flappy', function (root) {
    var W = 360, H = 480, GROUND = 52;
    var game = G.el('<div class="game">' +
      '<div class="hud"><div class="stat">Score<b id="fl-s">0</b></div><div class="stat">Best<b id="fl-b">0</b></div></div>' +
      '<canvas class="play" width="' + W + '" height="' + H + '" aria-label="Flappy game board"></canvas>' +
      '<p class="msg" id="fl-m">Tap, click, or press Space to flap.</p>' +
      '<div class="row"><button class="btn sm" id="fl-new" type="button">New game</button></div></div>');
    root.appendChild(game);
    var cv = game.querySelector('canvas'), ctx = cv.getContext('2d');
    var msg = game.querySelector('#fl-m'), sEl = game.querySelector('#fl-s'), bEl = game.querySelector('#fl-b');

    var GRAV = 1400, FLAP = -400, SPEED = 140, PIPE_W = 54, GAP_H = 128, SPACING = 190;
    var bird, pipes, state, score, t;

    function addPipe(x) {
      var minTop = 56, maxTop = H - GROUND - GAP_H - 70;
      pipes.push({ x: x, top: minTop + Math.random() * (maxTop - minTop), scored: false });
    }
    function reset() {
      bird = { x: 86, y: H / 2 - 30, vy: 0, r: 12 };
      pipes = [];
      state = 'ready'; score = 0; t = 0;
      sEl.textContent = '0'; bEl.textContent = G.best('flappy');
      msg.className = 'msg'; msg.textContent = 'Tap, click, or press Space to flap.';
      addPipe(W + 40);
      addPipe(W + 40 + SPACING);
      addPipe(W + 40 + SPACING * 2);
    }
    function flap() {
      if (state === 'ready') { state = 'play'; msg.className = 'msg'; msg.textContent = 'Keep going!'; }
      if (state === 'play') { bird.vy = FLAP; G.sound('flip'); }
      else if (state === 'over') reset();
    }
    function end() {
      state = 'over';
      var better = G.record('flappy', score);
      bEl.textContent = G.best('flappy');
      msg.className = 'msg bad';
      msg.textContent = 'Game over. Score ' + score + (better ? ' — new best' : '') + '. Tap to try again.';
      G.sound('lose');
    }
    function hitPipe(p) {
      var bx1 = bird.x - bird.r, bx2 = bird.x + bird.r, by1 = bird.y - bird.r, by2 = bird.y + bird.r;
      if (bx2 < p.x || bx1 > p.x + PIPE_W) return false;
      return by1 < p.top || by2 > p.top + GAP_H;
    }

    function update(dt) {
      if (state !== 'play') {
        if (state === 'ready') bird.y = H / 2 - 30 + Math.sin(t * 3) * 6;
        return;
      }
      bird.vy += GRAV * dt;
      bird.y += bird.vy * dt;
      if (bird.y - bird.r < 0) { bird.y = bird.r; bird.vy = 0; }
      for (var i = 0; i < pipes.length; i++) {
        var p = pipes[i];
        p.x -= SPEED * dt;
        if (!p.scored && p.x + PIPE_W < bird.x) { p.scored = true; score++; sEl.textContent = score; G.sound('pop'); }
        if (hitPipe(p)) return end();
      }
      if (pipes.length && pipes[0].x < -PIPE_W - 10) pipes.shift();
      var last = pipes[pipes.length - 1];
      if (!last || last.x < W - SPACING + 40) addPipe((last ? last.x : W) + SPACING);
      if (bird.y + bird.r >= H - GROUND) { bird.y = H - GROUND - bird.r; return end(); }
    }

    function draw() {
      var p = G.palette();
      ctx.fillStyle = p.bg; ctx.fillRect(0, 0, W, H);
      // ground
      ctx.fillStyle = p.surface; ctx.fillRect(0, H - GROUND, W, GROUND);
      ctx.fillStyle = p.line; ctx.fillRect(0, H - GROUND, W, 1.5);
      // pipes
      ctx.fillStyle = p.ink;
      ctx.globalAlpha = 0.88;
      for (var i = 0; i < pipes.length; i++) {
        var pi = pipes[i];
        ctx.fillRect(pi.x, 0, PIPE_W, pi.top);
        ctx.fillRect(pi.x, pi.top + GAP_H, PIPE_W, H - GROUND - pi.top - GAP_H);
      }
      ctx.globalAlpha = 1;
      // bird
      ctx.fillStyle = p.accent;
      ctx.beginPath(); ctx.arc(bird.x, bird.y, bird.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = p.bg;
      ctx.beginPath(); ctx.arc(bird.x + 4, bird.y - 3, 2.4, 0, Math.PI * 2); ctx.fill();
      // score in canvas
      if (state === 'play' || state === 'over') {
        ctx.fillStyle = p.ink;
        ctx.font = '700 32px ' + getComputedStyle(document.body).fontFamily;
        ctx.textAlign = 'center';
        ctx.fillText(String(score), W / 2, 56);
      }
    }
    G.onTheme(draw);

    G.listen(cv, 'pointerdown', function (e) { e.preventDefault(); flap(); });
    G.listen(window, 'keydown', function (e) {
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') { e.preventDefault(); flap(); }
    });

    G.raf(function (dt) {
      var s = dt / 1000; t += s;
      update(s);
      draw();
    });

    game.querySelector('#fl-new').addEventListener('click', reset);
    reset();
  });
})(window.GAMESH);
