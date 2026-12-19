(function (G) {
  G.define('higher-lower', 'Higher or Lower', function (root) {
    var game = G.el('<div class="game">' +
      '<div class="hud"><div class="stat">Streak<b id="hl-s">0</b></div><div class="stat">Best<b id="hl-b">–</b></div><div class="stat">Deck<b id="hl-d">50</b></div></div>' +
      '<div class="cards-row"><span id="hl-cur"></span><span class="pcard back" aria-hidden="true">?</span></div>' +
      '<p class="msg" id="hl-msg">Will the next card be higher or lower? Ace is low. A tie loses.</p>' +
      '<div class="row"><button class="btn primary" id="hl-up" type="button">Higher</button><button class="btn" id="hl-down" type="button">Lower</button></div>' +
      '<div class="row"><button class="btn sm" id="hl-new" type="button">New game</button></div></div>');
    root.appendChild(game);
    var curEl = game.querySelector('#hl-cur'), msg = game.querySelector('#hl-msg');
    var sEl = game.querySelector('#hl-s'), bEl = game.querySelector('#hl-b'), dEl = game.querySelector('#hl-d');
    var upBtn = game.querySelector('#hl-up'), downBtn = game.querySelector('#hl-down');
    var deck, current, streak, over;

    function drawCard() {
      if (!deck.length) deck = G.shuffle(new Array(52).fill(0).map(function (_, i) { return i; }));
      return deck.pop();
    }
    function paintBest() {
      var b = G.best('higher-lower');
      bEl.textContent = b ? b : '–';
    }
    function render() {
      curEl.innerHTML = G.cardHTML(current);
      sEl.textContent = streak;
      dEl.textContent = deck.length;
      upBtn.disabled = over; downBtn.disabled = over;
    }
    function end(text) {
      over = true;
      var better = G.record('higher-lower', streak);
      paintBest();
      msg.className = 'msg bad';
      msg.textContent = text + ' Streak: ' + streak + (better ? ' — new best' : '') + '. Press New game to try again.';
      G.sound('lose');
      render();
    }
    function guess(higher) {
      if (over) return;
      var next = drawCard();
      var a = G.card(current), b = G.card(next);
      if (a.rank === b.rank) {
        current = next;
        return end('It was ' + G.card(next).text + ', a tie.');
      }
      var isHigher = b.rank > a.rank;
      current = next;
      if (isHigher === higher) {
        streak++;
        G.sound('pop');
        msg.className = 'msg ok';
        msg.textContent = 'Correct, ' + G.card(next).text + ' is ' + (isHigher ? 'higher' : 'lower') + '. Streak ' + streak + '.';
        if (G.record('higher-lower', streak)) paintBest();
        render();
      } else {
        end('Wrong. ' + G.card(next).text + ' was ' + (isHigher ? 'higher' : 'lower') + '.');
      }
    }
    function reset() {
      deck = G.shuffle(new Array(52).fill(0).map(function (_, i) { return i; }));
      current = deck.pop();
      streak = 0; over = false;
      msg.className = 'msg'; msg.textContent = 'Will the next card be higher or lower? Ace is low. A tie loses.';
      paintBest();
      render();
    }

    upBtn.addEventListener('click', function () { guess(true); });
    downBtn.addEventListener('click', function () { guess(false); });
    game.querySelector('#hl-new').addEventListener('click', reset);
    reset();
  });
})(window.GAMESH);
