(function (G) {
  G.define('war', 'War', function (root) {
    var game = G.el('<div class="game">' +
      '<div class="hud"><div class="stat">Your cards<b id="wr-p">26</b></div><div class="stat">CPU cards<b id="wr-c">26</b></div><div class="stat">Wins<b id="wr-w">0</b></div></div>' +
      '<div class="cards-row" id="wr-row"><span class="pcard back" aria-hidden="true">?</span><span class="pcard back" aria-hidden="true">?</span></div>' +
      '<p class="msg" id="wr-m">Flip a card. Higher card takes both. Ties are set aside.</p>' +
      '<div class="row"><button class="btn primary" id="wr-flip" type="button">Flip cards</button><button class="btn sm" id="wr-new" type="button">New game</button></div></div>');
    root.appendChild(game);
    var rowEl = game.querySelector('#wr-row'), msg = game.querySelector('#wr-m');
    var pEl = game.querySelector('#wr-p'), cEl = game.querySelector('#wr-c'), wEl = game.querySelector('#wr-w');
    var flipBtn = game.querySelector('#wr-flip');
    var pDeck, cDeck, over, wins = 0, shownP, shownC;

    function render() {
      pEl.textContent = pDeck.length;
      cEl.textContent = cDeck.length;
      wEl.textContent = G.best('war');
      var h = '';
      h += shownP === null ? '<span class="pcard back" aria-hidden="true">?</span>' : G.cardHTML(shownP);
      h += shownC === null ? '<span class="pcard back" aria-hidden="true">?</span>' : G.cardHTML(shownC);
      rowEl.innerHTML = h;
      flipBtn.disabled = over;
    }
    function flip() {
      if (over) return;
      var pc = pDeck.shift(), cc = cDeck.shift();
      shownP = pc; shownC = cc;
      var pr = G.card(pc).rank, cr = G.card(cc).rank;
      if (pr === cr) {
        msg.className = 'msg'; msg.textContent = 'Tie. Both cards are set aside.';
        G.sound('click');
      } else if (pr > cr) {
        pDeck.push(pc, cc);
        msg.className = 'msg ok'; msg.textContent = 'You win the round with ' + G.card(pc).text + '.';
        G.sound('pop');
      } else {
        cDeck.push(pc, cc);
        msg.className = 'msg bad'; msg.textContent = 'CPU wins the round with ' + G.card(cc).text + '.';
        G.sound('hit');
      }
      if (!pDeck.length || !cDeck.length) {
        over = true;
        if (!pDeck.length && !cDeck.length) {
          msg.className = 'msg'; msg.textContent = 'Both decks are empty. It is a draw.';
        } else if (!cDeck.length) {
          wins++; G.record('war', wins);
          msg.className = 'msg ok'; msg.textContent = 'You won the war and took the whole deck!'; G.sound('win');
        } else {
          msg.className = 'msg bad'; msg.textContent = 'CPU took your last card and won the war.'; G.sound('lose');
        }
      }
      render();
    }
    function reset() {
      var deck = G.shuffle(new Array(52).fill(0).map(function (_, i) { return i; }));
      pDeck = deck.slice(0, 26);
      cDeck = deck.slice(26);
      over = false; shownP = null; shownC = null;
      msg.className = 'msg'; msg.textContent = 'Flip a card. Higher card takes both. Ties are set aside.';
      render();
    }

    flipBtn.addEventListener('click', flip);
    game.querySelector('#wr-new').addEventListener('click', reset);
    reset();
  });
})(window.GAMESH);
