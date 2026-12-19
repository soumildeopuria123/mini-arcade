(function (G) {
  G.define('invaders', 'Space Invaders', function (root) {
    var W = 420, H = 460;
    var game = G.el('<div class="game">' +
      '<div class="hud"><div class="stat">Score<b id="in-s">0</b></div><div class="stat">Lives<b id="in-l">3</b></div><div class="stat">Best<b id="in-b">0</b></div></div>' +
      '<canvas class="play" width="' + W + '" height="' + H + '" aria-label="Space Invaders game board"></canvas>' +
      '<p class="msg" id="in-m">Move with arrow keys or A and D. Shoot with Space or tap the board.</p>' +
      '<div class="row"><button class="btn sm" id="in-left" type="button" aria-label="Hold to move left">◀</button><button class="btn sm" id="in-fire" type="button">Fire</button><button class="btn sm" id="in-right" type="button" aria-label="Hold to move right">▶</button><button class="btn sm" id="in-new" type="button">New game</button></div></div>');
    root.appendChild(game);
    var cv = game.querySelector('canvas'), ctx = cv.getContext('2d');
    var msg = game.querySelector('#in-m'), sEl = game.querySelector('#in-s'), lEl = game.querySelector('#in-l'), bEl = game.querySelector('#in-b');

    var ACOLS = 6, AROWS = 3, AW = 32, AH = 22, AGX = 14, AGY = 12;
    var player, aliens, bullets, bombs, keys = {}, score, lives, over, gx, gy, gdir, gspeed, shootCool, bombCool, wins = 0;

    function reset() {
      player = { x: W / 2 - 18, y: H - 36, w: 36, h: 16 };
      aliens = [];
      for (var r = 0; r < AROWS; r++) for (var c = 0; c < ACOLS; c++) aliens.push({ c: c, r: r, alive: true });
      bullets = []; bombs = [];
      score = 0; lives = 3; over = false;
      gx = 34; gy = 62; gdir = 1; gspeed = 26;
      shootCool = 0; bombCool = 1.2;
      sEl.textContent = '0'; lEl.textContent = '3'; bEl.textContent = G.best('invaders');
      msg.className = 'msg'; msg.textContent = 'Move with arrow keys or A and D. Shoot with Space or tap the board.';
      keys.left = false; keys.right = false;
    }

    function alienRect(a) { return { x: gx + a.c * (AW + AGX), y: gy + a.r * (AH + AGY), w: AW, h: AH }; }

    function fire() {
      if (over || shootCool > 0) return;
      if (bullets.length >= 2) return;
      bullets.push({ x: player.x + player.w / 2, y: player.y - 4 });
      shootCool = 0.28;
      G.sound('flip');
    }
    function movePlayer(dx) { if (!over) player.x = G.clamp(player.x + dx, 6, W - player.w - 6); }

    function end(win) {
      over = true;
      if (win) {
        wins++; G.record('invaders', wins);
        msg.className = 'msg ok'; msg.textContent = 'Wave cleared! Score ' + score + '. Press New game for another wave.';
        G.sound('win');
      } else {
        var better = G.record('invaders', score);
        bEl.textContent = G.best('invaders');
        msg.className = 'msg bad'; msg.textContent = 'Game over. Score ' + score + (better ? ' — new best' : '') + '.'; G.sound('lose');
      }
    }

    function update(dt) {
      if (over) return;
      if (keys.left) movePlayer(-230 * dt);
      if (keys.right) movePlayer(230 * dt);
      if (shootCool > 0) shootCool -= dt;

      // Alien block movement.
      var alive = aliens.filter(function (a) { return a.alive; });
      if (!alive.length) return end(true);
      var minC = Math.min.apply(null, alive.map(function (a) { return a.c; }));
      var maxC = Math.max.apply(null, alive.map(function (a) { return a.c; }));
      gx += gdir * (gspeed + (ACOLS * AROWS - alive.length) * 2.2) * dt;
      if (gdir > 0 && gx + maxC * (AW + AGX) + AW > W - 12) { gdir = -1; gy += 12; }
      else if (gdir < 0 && gx + minC * (AW + AGX) < 12) { gdir = 1; gy += 12; }
      if (gy + AROWS * (AH + AGY) >= player.y - 4) return end(false);

      // Player bullets.
      for (var i = bullets.length - 1; i >= 0; i--) {
        var b = bullets[i];
        b.y -= 430 * dt;
        if (b.y < -10) { bullets.splice(i, 1); continue; }
        for (var j = 0; j < aliens.length; j++) {
          var a = aliens[j];
          if (!a.alive) continue;
          var r = alienRect(a);
          if (b.x > r.x && b.x < r.x + r.w && b.y > r.y && b.y < r.y + r.h) {
            a.alive = false;
            score += 10 * (AROWS - a.r);
            sEl.textContent = score;
            bullets.splice(i, 1);
            G.sound('pop');
            break;
          }
        }
      }

      // Alien bombs.
      bombCool -= dt;
      if (bombCool <= 0) {
        bombCool = Math.max(0.42, 1.15 - score / 400);
        var al = aliens.filter(function (a) { return a.alive; });
        if (al.length) {
          var src = al[G.rand(al.length)];
          var ar = alienRect(src);
          bombs.push({ x: ar.x + ar.w / 2, y: ar.y + ar.h });
        }
      }
      for (i = bombs.length - 1; i >= 0; i--) {
        var bo = bombs[i];
        bo.y += 185 * dt;
        if (bo.y > H + 10) { bombs.splice(i, 1); continue; }
        if (bo.x > player.x && bo.x < player.x + player.w && bo.y > player.y && bo.y < player.y + player.h) {
          bombs.splice(i, 1);
          lives--; lEl.textContent = lives; G.sound('hit');
          if (lives <= 0) return end(false);
          msg.className = 'msg bad'; msg.textContent = 'Hit! ' + lives + (lives === 1 ? ' life' : ' lives') + ' left.';
        }
      }
    }

    function draw() {
      var p = G.palette();
      ctx.fillStyle = p.bg; ctx.fillRect(0, 0, W, H);
      var rowColors = [p.danger, p.warn, p.accent2];
      for (var i = 0; i < aliens.length; i++) {
        var a = aliens[i];
        if (!a.alive) continue;
        var r = alienRect(a);
        ctx.fillStyle = rowColors[a.r % rowColors.length];
        ctx.fillRect(r.x, r.y, r.w, r.h);
        ctx.fillStyle = p.bg;
        ctx.fillRect(r.x + 6, r.y + 6, 6, 5);
        ctx.fillRect(r.x + r.w - 12, r.y + 6, 6, 5);
        ctx.fillRect(r.x + 10, r.y + r.h - 6, r.w - 20, 3);
      }
      // player ship
      ctx.fillStyle = p.ink;
      ctx.fillRect(player.x, player.y + 6, player.w, player.h - 6);
      ctx.fillRect(player.x + player.w / 2 - 4, player.y, 8, 8);
      // bullets
      ctx.fillStyle = p.accent;
      for (i = 0; i < bullets.length; i++) ctx.fillRect(bullets[i].x - 2, bullets[i].y - 10, 4, 10);
      ctx.fillStyle = p.danger;
      for (i = 0; i < bombs.length; i++) ctx.fillRect(bombs[i].x - 2, bombs[i].y, 4, 9);
    }
    G.onTheme(draw);

    G.listen(window, 'keydown', function (e) {
      var k = (e.key || '').toLowerCase();
      if (k === 'arrowleft' || k === 'a') { keys.left = true; e.preventDefault(); }
      if (k === 'arrowright' || k === 'd') { keys.right = true; e.preventDefault(); }
      if (k === ' ') { e.preventDefault(); fire(); }
    });
    G.listen(window, 'keyup', function (e) {
      var k = (e.key || '').toLowerCase();
      if (k === 'arrowleft' || k === 'a') keys.left = false;
      if (k === 'arrowright' || k === 'd') keys.right = false;
    });
    G.listen(cv, 'pointerdown', function (e) { e.preventDefault(); fire(); });
    // Hold-to-move buttons for touch and mouse.
    [['#in-left', 'left'], ['#in-right', 'right']].forEach(function (pair) {
      var el = game.querySelector(pair[0]);
      var start = function (e) { e.preventDefault(); keys[pair[1]] = true; };
      var stop = function () { keys[pair[1]] = false; };
      G.listen(el, 'pointerdown', start);
      G.listen(el, 'pointerup', stop);
      G.listen(el, 'pointerleave', stop);
      G.listen(el, 'pointercancel', stop);
    });
    G.listen(game.querySelector('#in-fire'), 'click', fire);

    G.raf(function (dt) {
      update(dt / 1000);
      draw();
    });

    game.querySelector('#in-new').addEventListener('click', reset);
    reset();
  });
})(window.GAMESH);
