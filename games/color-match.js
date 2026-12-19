(function (G) {
  var ROUNDS = 12;
  var COLORS = [
    { name: 'Red', hex: '#e5484d' },
    { name: 'Blue', hex: '#3b82f6' },
    { name: 'Green', hex: '#22c55e' },
    { name: 'Amber', hex: '#f59e0b' }
  ];
  G.define('color-match', 'Color Match', function (root) {
    var game = G.el('<div class="game">' +
      '<div class="hud"><div class="stat">Round<b id="cm-r">1/12</b></div><div class="stat">Score<b id="cm-s">0</b></div><div class="stat">Best<b id="cm-b">0</b></div></div>' +
      '<div class="cm-word" id="cm-word" aria-live="polite">Red</div>' +
      '<p class="msg" id="cm-m">Pick the color of the ink, not the word it spells.</p>' +
      '<div class="cm-choices" id="cm-choices"></div>' +
      '<div class="row"><button class="btn sm" id="cm-new" type="button">New game</button></div></div>');
    root.appendChild(game);
    var wordEl = game.querySelector('#cm-word'), msg = game.querySelector('#cm-m');
    var rEl = game.querySelector('#cm-r'), sEl = game.querySelector('#cm-s'), bEl = game.querySelector('#cm-b');
    var choicesEl = game.querySelector('#cm-choices');
    var score, round, inkIdx, lock, done, blues = [];

    COLORS.forEach(function (c, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn cm-btn';
      b.textContent = c.name;
      b.addEventListener('click', function () { pick(i, b); });
      choicesEl.appendChild(b);
      blues.push(b);
    });

    function paintBest() {
      var b = G.best('color-match');
      bEl.textContent = b ? b : '–';
    }
    function nextRound() {
      lock = false;
      rEl.textContent = Math.min(round + 1, ROUNDS) + '/' + ROUNDS;
      blues.forEach(function (b) { b.className = 'btn cm-btn'; });
      var w = G.rand(COLORS.length);
      inkIdx = G.rand(COLORS.length - 1);
      if (inkIdx >= w) inkIdx++;
      wordEl.textContent = COLORS[w].name;
      wordEl.style.color = COLORS[inkIdx].hex;
    }
    function finish() {
      done = true;
      var better = G.record('color-match', score);
      paintBest();
      msg.className = score >= 9 ? 'msg ok' : 'msg';
      msg.textContent = 'You scored ' + score + ' out of ' + ROUNDS + (better ? ' — new best' : '') + '. Press New game to play again.';
      G.sound(score >= 9 ? 'win' : 'lose');
      wordEl.style.color = 'var(--muted)';
      wordEl.textContent = 'Done';
    }
    function pick(i, btn) {
      if (lock || done) return;
      lock = true;
      if (i === inkIdx) {
        score++; sEl.textContent = score;
        btn.classList.add('good');
        msg.className = 'msg ok'; msg.textContent = 'Correct.';
        G.sound('pop');
      } else {
        btn.classList.add('bad');
        msg.className = 'msg bad'; msg.textContent = 'That was ' + COLORS[inkIdx].name.toLowerCase() + ' ink.';
        G.sound('hit');
      }
      round++;
      G.timeout(function () {
        if (round >= ROUNDS) finish();
        else nextRound();
      }, 520);
    }
    function reset() {
      score = 0; round = 0; done = false; lock = false;
      sEl.textContent = '0';
      msg.className = 'msg'; msg.textContent = 'Pick the color of the ink, not the word it spells.';
      paintBest();
      nextRound();
    }

    game.querySelector('#cm-new').addEventListener('click', reset);
    reset();
  });
})(window.GAMESH);
