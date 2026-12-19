(function (G) {
  var WORDS = ('planet guitar coffee dragon puzzle rocket castle winter banana bridge camera island jungle kitten magnet garden violin wizard silver orange pencil window forest summer yellow purple cookie monkey rabbit turtle flower market school button candle farmer hammer jacket ladder mirror needle pocket ribbon saddle ticket wallet basket carpet donkey engine feather glacier harbor lantern library machine morning thunder volcano whisper').split(' ');
  var ROUNDS = 8;

  G.define('word-scramble', 'Word Scramble', function (root) {
    var game = G.el('<div class="game">' +
      '<div class="hud"><div class="stat">Word<b id="ws-r">1/8</b></div><div class="stat">Score<b id="ws-s">0</b></div><div class="stat">Best<b id="ws-b">0</b></div></div>' +
      '<div class="ws-letters" id="ws-l" aria-label="Scrambled letters"></div>' +
      '<div class="ws-row"><input class="txt" id="ws-in" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Your answer" placeholder="Your answer"><button class="btn primary" id="ws-go" type="button">Check</button></div>' +
      '<p class="msg" id="ws-m">Put the mixed-up letters back in order.</p>' +
      '<div class="row"><button class="btn sm" id="ws-new" type="button">New game</button></div></div>');
    root.appendChild(game);
    var lettersEl = game.querySelector('#ws-l'), input = game.querySelector('#ws-in'), msg = game.querySelector('#ws-m');
    var go = game.querySelector('#ws-go'), rEl = game.querySelector('#ws-r'), sEl = game.querySelector('#ws-s'), bEl = game.querySelector('#ws-b');
    var word, round, score, used, over;

    function scramble(w) {
      var arr = w.split(''), out = w;
      for (var tries = 0; tries < 20 && out === w; tries++) out = G.shuffle(arr).join('');
      if (out === w) { arr = w.split(''); var t = arr[0]; arr[0] = arr[1]; arr[1] = t; out = arr.join(''); }
      return out;
    }
    function paintBest() {
      var b = G.best('word-scramble');
      bEl.textContent = b ? b : '–';
    }
    function loadWord() {
      var pick;
      var guard = 0;
      do { pick = WORDS[G.rand(WORDS.length)]; guard++; } while (used[pick] && guard < 30);
      used[pick] = true;
      word = pick;
      lettersEl.innerHTML = '';
      scramble(word).split('').forEach(function (ch) {
        var s = document.createElement('span');
        s.className = 'ws-letter';
        s.textContent = ch;
        lettersEl.appendChild(s);
      });
      rEl.textContent = round + '/' + ROUNDS;
      input.value = '';
      input.disabled = false; go.disabled = false;
      try { input.focus(); } catch (e) {}
    }
    function check() {
      if (over) return;
      var val = input.value.trim().toLowerCase();
      if (!val) { msg.className = 'msg bad'; msg.textContent = 'Type a word first.'; return; }
      if (val === word) {
        score++; sEl.textContent = score;
        G.sound('pop');
        if (round >= ROUNDS) {
          over = true;
          var better = G.record('word-scramble', score);
          paintBest();
          msg.className = 'msg ok';
          msg.textContent = 'You got ' + score + ' out of ' + ROUNDS + (better ? ' — new best' : '') + '. Press New game to play again.';
          G.sound('win');
          input.disabled = true; go.disabled = true;
          return;
        }
        round++;
        msg.className = 'msg ok'; msg.textContent = 'Correct! Next word.';
        loadWord();
      } else {
        msg.className = 'msg bad'; msg.textContent = 'Not quite. Look at the letters again.';
        G.sound('hit');
      }
    }
    function reset() {
      round = 1; score = 0; over = false; used = {};
      sEl.textContent = '0';
      msg.className = 'msg'; msg.textContent = 'Put the mixed-up letters back in order.';
      paintBest();
      loadWord();
    }

    go.addEventListener('click', check);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); check(); } });
    game.querySelector('#ws-new').addEventListener('click', reset);
    reset();
  });
})(window.GAMESH);
