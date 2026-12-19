(function (G) {
  G.define('number-guess', 'Guess the Number', function (root) {
    var game = G.el('<div class="game">' +
      '<div class="hud"><div class="stat">Tries<b id="ng-t">0</b></div><div class="stat">Best<b id="ng-b">–</b></div><div class="stat">Range<b id="ng-r">1–100</b></div></div>' +
      '<div class="guess-row"><input id="ng-in" type="number" min="1" max="100" inputmode="numeric" placeholder="1–100" aria-label="Your guess"><button class="btn primary" id="ng-go" type="button">Guess</button></div>' +
      '<div class="history" id="ng-h" aria-live="polite"></div>' +
      '<p class="msg" id="ng-m">I picked a number from 1 to 100. Take a guess.</p>' +
      '<button class="btn sm" id="ng-new" type="button">New number</button></div>');
    root.appendChild(game);
    var msg = game.querySelector('#ng-m'), input = game.querySelector('#ng-in');
    var go = game.querySelector('#ng-go'), hist = game.querySelector('#ng-h');
    var tEl = game.querySelector('#ng-t'), bEl = game.querySelector('#ng-b'), rEl = game.querySelector('#ng-r');
    var secret, tries, lo, hi, over;

    function paintBest() {
      var b = G.best('number-guess');
      bEl.textContent = b ? b : '–';
    }

    function reset() {
      secret = 1 + G.rand(100);
      tries = 0; lo = 1; hi = 100; over = false;
      msg.className = 'msg'; msg.textContent = 'I picked a number from 1 to 100. Take a guess.';
      hist.innerHTML = '';
      tEl.textContent = '0'; rEl.textContent = '1–100';
      input.disabled = false; go.disabled = false; input.value = '';
      paintBest();
      try { input.focus(); } catch (e) {}
    }

    function submit() {
      if (over) return;
      var raw = input.value.trim();
      var n = Number(raw);
      if (!raw || !isFinite(n) || Math.floor(n) !== n || n < 1 || n > 100) {
        msg.className = 'msg bad'; msg.textContent = 'Enter a whole number from 1 to 100.';
        return;
      }
      tries++; tEl.textContent = tries;
      var pill = document.createElement('span');
      pill.className = 'pill';
      pill.textContent = n;

      if (n === secret) {
        over = true;
        var better = G.record('number-guess', tries, true);
        pill.className = 'pill ok'; pill.textContent = n + ' ✓';
        msg.className = 'msg ok';
        msg.textContent = 'Correct! ' + secret + ' in ' + tries + (tries === 1 ? ' try.' : ' tries.') + (better ? ' New best!' : '');
        G.sound('win');
        input.disabled = true; go.disabled = true;
        paintBest();
      } else if (n < secret) {
        lo = Math.max(lo, n + 1);
        pill.className = 'pill up'; pill.textContent = n + ' ↑';
        msg.className = 'msg'; msg.textContent = 'Higher. The number is between ' + lo + ' and ' + hi + '.';
        G.sound('flip');
      } else {
        hi = Math.min(hi, n - 1);
        pill.className = 'pill down'; pill.textContent = n + ' ↓';
        msg.className = 'msg'; msg.textContent = 'Lower. The number is between ' + lo + ' and ' + hi + '.';
        G.sound('flip');
      }
      hist.appendChild(pill);
      rEl.textContent = lo + '–' + hi;
      if (!over) { input.value = ''; input.focus(); }
    }

    go.addEventListener('click', submit);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
    game.querySelector('#ng-new').addEventListener('click', reset);
    reset();
  });
})(window.GAMESH);
