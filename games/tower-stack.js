(function (G) {
  G.define('tower-stack', 'Tower Stack', function (root) {
    var W = 360, H = 480, BH = 30, BASE_W = 180;
    var game = G.el('<div class="game">' +
      '<div class="hud"><div class="stat">Score<b id="ts-s">0</b></div><div class="stat">Best<b id="ts-b">0</b></div></div>' +
      '<canvas class="play" width="' + W + '" height="' + H + '" aria-label="Tower Stack game board"></canvas>' +
      '<p class="msg" id="ts-m">Click, tap, or press Space to drop the moving block.</p>' +
      '<div class="row"><button class="btn sm" id="ts-new" type="button">New game</button></div></div>');
    root.appendChild(game);
    var cv = game.querySelector('canvas'), ctx = cv.getContext('2d');
    var msg = game.querySelector('#ts-m'), sEl = game.querySelector('#ts-s'), bEl = game.querySelector('#ts-b');

    var blocks, cur, state, dirX, score;

    function newMoving() {
      var top = blocks[blocks.length - 1];
      cur = { x: Math.random() < 0.5 ? 0 : W - top.w, w: top.w };
      dirX = cur.x === 0 ? 1 : -1;
    }
    function reset() {
      blocks = [{ x: (W - BASE_W) / 2, w: BASE_W }];
      state = 'play'; score = 0;
      sEl.textContent = '0'; bEl.textContent = G.best('tower-stack');
      msg.className = 'msg'; msg.textContent = 'Click, tap, or press Space to drop the moving block.';
      newMoving();
    }
    function drop() {
      if (state === 'over') { reset(); return; }
      if (state !== 'play') return;
      var top = blocks[blocks.length - 1];
      var left = Math.max(top.x, cur.x);
      var right = Math.min(top.x + top.w, cur.x + cur.w);
      var overlap = right - left;
      if (overlap <= 0) return end();
      var perfect = Math.abs(overlap - top.w) <= 3;
      if (perfect) { left = top.x; overlap = top.w; }
      blocks.push({ x: left, w: overlap });
      score = blocks.length - 1;
      sEl.textContent = score;
      if (perfect) {
        msg.className = 'msg ok'; msg.textContent = 'Perfect drop!';
        G.sound('pop');
      } else {
        msg.className = 'msg'; msg.textContent = 'Nice. Keep it steady.';
        G.sound('flip');
      }
      newMoving();
    }
    function end() {
      state = 'over';
      var better = G.record('tower-stack', score);
      bEl.textContent = G.best('tower-stack');
      msg.className = 'msg bad';
      msg.textContent = 'Missed the edge. Score ' + score + (better ? ' — new best' : '') + '. Click or press Space to play again.';
      G.sound('lose');
    }

    function camera() { return Math.max(0, (blocks.length - 8) * BH); }

    function draw() {
      var p = G.palette();
      ctx.fillStyle = p.bg; ctx.fillRect(0, 0, W, H);
      var cam = camera();
      ctx.globalAlpha = 0.9;
      for (var i = 0; i < blocks.length; i++) {
        var b = blocks[i];
        var y = H - 44 - (i + 1) * BH + cam;
        ctx.fillStyle = i % 2 ? p.accent : p.accent2;
        ctx.fillRect(b.x, y, b.w, BH - 3);
      }
      ctx.globalAlpha = 1;
      var cy = H - 44 - (blocks.length + 1) * BH + cam;
      ctx.fillStyle = p.ink;
      ctx.fillRect(cur.x, cy, cur.w, BH - 3);
      // guide below the moving block
      ctx.globalAlpha = 0.25;
      ctx.fillRect(cur.x, cy + BH, cur.w, 6);
      ctx.globalAlpha = 1;
      if (state === 'over') {
        ctx.fillStyle = p.bg;
        ctx.globalAlpha = 0.8;
        ctx.fillRect(0, H / 2 - 44, W, 88);
        ctx.globalAlpha = 1;
        ctx.fillStyle = p.ink;
        ctx.textAlign = 'center';
        ctx.font = '700 22px ' + getComputedStyle(document.body).fontFamily;
        ctx.fillText('Game over', W / 2, H / 2 - 6);
        ctx.font = '500 13px ' + getComputedStyle(document.body).fontFamily;
        ctx.fillStyle = p.muted;
        ctx.fillText('Click or press Space to try again', W / 2, H / 2 + 18);
      }
    }
    G.onTheme(draw);

    G.listen(cv, 'pointerdown', function (e) { e.preventDefault(); drop(); });
    G.listen(window, 'keydown', function (e) {
      if (e.key === ' ' || e.key === 'ArrowDown') { e.preventDefault(); drop(); }
    });

    G.raf(function (dt) {
      if (state === 'play') {
        var speed = 150 + Math.min(140, blocks.length * 7);
        cur.x += dirX * speed * dt / 1000;
        if (cur.x <= 0) { cur.x = 0; dirX = 1; }
        if (cur.x + cur.w >= W) { cur.x = W - cur.w; dirX = -1; }
      }
      draw();
    });

    game.querySelector('#ts-new').addEventListener('click', reset);
    reset();
  });
})(window.GAMESH);
