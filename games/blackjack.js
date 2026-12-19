(function (G) {
  var BET = 10;
  G.define('blackjack', 'Blackjack', function (root) {
    var game = G.el('<div class="game">' +
      '<div class="hud"><div class="stat">Chips<b id="bj-c">100</b></div><div class="stat">Wins<b id="bj-w">0</b></div><div class="stat">Best<b id="bj-b">–</b></div></div>' +
      '<div class="bj-block"><p class="bj-label" id="bj-dl">Dealer</p><div class="bj-hand" id="bj-dealer"></div></div>' +
      '<div class="bj-block"><p class="bj-label" id="bj-pl">You</p><div class="bj-hand" id="bj-player"></div></div>' +
      '<p class="msg" id="bj-msg">You have 100 chips. Each hand costs 10. Press Deal to start.</p>' +
      '<div class="row"><button class="btn primary" id="bj-hit" type="button">Hit</button><button class="btn" id="bj-stand" type="button">Stand</button><button class="btn" id="bj-deal" type="button">Deal hand</button></div>' +
      '<div class="row"><button class="btn sm" id="bj-new" type="button">Reset chips</button></div></div>');
    root.appendChild(game);
    var dealerEl = game.querySelector('#bj-dealer'), playerEl = game.querySelector('#bj-player'), msg = game.querySelector('#bj-msg');
    var dlEl = game.querySelector('#bj-dl'), plEl = game.querySelector('#bj-pl');
    var cEl = game.querySelector('#bj-c'), wEl = game.querySelector('#bj-w'), bEl = game.querySelector('#bj-w'), bestEl = game.querySelector('#bj-b');
    var hitBtn = game.querySelector('#bj-hit'), standBtn = game.querySelector('#bj-stand'), dealBtn = game.querySelector('#bj-deal');
    var deck, deckPos = 0, player, dealer, chips, wins, phase, hideHole;

    function newDeck() {
      deck = G.shuffle(new Array(52).fill(0).map(function (_, i) { return i; }));
      deckPos = 0;
    }
    function draw() {
      if (deckPos >= deck.length) newDeck();
      return deck[deckPos++];
    }
    function total(hand) {
      var t = 0, aces = 0;
      hand.forEach(function (c) {
        var r = G.card(c).rank;
        if (r === 1) { aces++; t += 11; }
        else t += Math.min(10, r);
      });
      while (t > 21 && aces > 0) { t -= 10; aces--; }
      return t;
    }
    function paintBest() {
      var b = G.best('blackjack');
      bestEl.textContent = b ? b : '–';
    }
    function render() {
      var htmlD = '';
      for (var i = 0; i < dealer.length; i++) {
        if (i === 1 && hideHole) htmlD += '<span class="pcard back" aria-hidden="true">?</span>';
        else htmlD += G.cardHTML(dealer[i]);
      }
      dealerEl.innerHTML = htmlD;
      var htmlP = '';
      for (i = 0; i < player.length; i++) htmlP += G.cardHTML(player[i]);
      playerEl.innerHTML = htmlP;
      dlEl.textContent = 'Dealer' + (dealer.length ? (hideHole ? ' (?)' : ' (' + total(dealer) + ')') : '');
      plEl.textContent = 'You' + (player.length ? ' (' + total(player) + ')' : '');
      cEl.textContent = chips;
      wEl.textContent = wins;
      hitBtn.disabled = phase !== 'player';
      standBtn.disabled = phase !== 'player';
      dealBtn.disabled = phase === 'player';
      dealBtn.textContent = phase === 'idle' ? 'Deal hand' : 'Deal again';
    }

    function finish(kind) {
      phase = 'over'; hideHole = false;
      var pt = total(player), dt = total(dealer);
      var result;
      if (kind === 'bust') result = 'lose';
      else if (dt > 21) result = 'win';
      else if (pt > dt) result = 'win';
      else if (pt === dt) result = 'push';
      else result = 'lose';
      var blackjack = player.length === 2 && pt === 21 && result === 'win';
      if (result === 'win') {
        chips += blackjack ? Math.round(BET * 2.5) : BET * 2;
        wins++;
        msg.className = 'msg ok';
        msg.textContent = (blackjack ? 'Blackjack! ' : 'You win! ') + 'You ' + pt + ', dealer ' + dt + '.';
        G.sound('win');
      } else if (result === 'push') {
        chips += BET;
        msg.className = 'msg';
        msg.textContent = 'Push. Both have ' + pt + '. Your bet comes back.';
        G.sound('click');
      } else {
        msg.className = 'msg bad';
        if (kind === 'bust') msg.textContent = 'Bust with ' + pt + '. Dealer had ' + dt + '. You lose the hand.';
        else msg.textContent = 'Dealer wins ' + dt + ' to ' + pt + '.';
        G.sound('lose');
      }
      if (chips >= 10) G.record('blackjack', chips);
      paintBest();
      render();
    }

    function deal() {
      if (phase === 'player') return;
      if (chips < BET) {
        chips = 100;
        msg.className = 'msg'; msg.textContent = 'You were low on chips, so here are 100 more. Deal starts.';
      }
      if (deckPos > 52 - 14) newDeck();
      chips -= BET;
      player = [draw(), draw()];
      dealer = [draw(), draw()];
      phase = 'player'; hideHole = true;
      msg.className = 'msg'; msg.textContent = 'Your move. Hit for another card or stand.';
      G.sound('flip');
      render();
      if (total(player) === 21) stand();
    }
    function hit() {
      if (phase !== 'player') return;
      player.push(draw());
      G.sound('flip');
      var t = total(player);
      if (t > 21) return finish('bust');
      if (t === 21) return stand();
      msg.className = 'msg'; msg.textContent = 'You have ' + t + '. Hit or stand?';
      render();
    }
    function stand() {
      if (phase !== 'player') return;
      phase = 'dealer'; hideHole = false;
      msg.className = 'msg'; msg.textContent = 'Dealer plays…';
      render();
      while (total(dealer) < 17) dealer.push(draw());
      finish('compare');
    }
    function resetChips() {
      chips = 100; wins = 0; phase = 'idle'; player = []; dealer = []; hideHole = false;
      msg.className = 'msg'; msg.textContent = 'You have 100 chips. Each hand costs 10. Press Deal to start.';
      render();
    }

    hitBtn.addEventListener('click', hit);
    standBtn.addEventListener('click', stand);
    dealBtn.addEventListener('click', deal);
    game.querySelector('#bj-new').addEventListener('click', resetChips);

    newDeck();
    resetChips();
    paintBest();
  });
})(window.GAMESH);
