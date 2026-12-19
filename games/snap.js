(function (G) {
  var TARGET = 7;
  G.define('snap', 'Snap', function (root) {
    var game = G.el('<div class="game">' +
      '<div class="hud"><div class="stat">You<b id="sn-y">0</b></div><div class="stat">CPU<b id="sn-c">0</b></div><div class="stat">Best<b id="sn-b">0</b></div></div>' +
      '<div class="cards-row" id="sn-row"><span class="pcard back" aria-hidden="true">?</span><span class="pcard back" aria-hidden="true">?</span></div>' +
      '<p class="msg" id="sn-m">Flip two cards. If they share a rank, hit SNAP before the CPU.</p>' +
      '<div class="row"><button class="btn primary" id="sn-flip" type="button">Flip cards</button><button class="btn" id="sn-snap" type="button">SNAP!</button></div>' +
      '<div class="row"><button class="btn sm" id="sn-new" type="button">New match</button></div></div>');
    root.appendChild(game);
    var rowEl = game.querySelector('#sn-row'), msg = game.querySelector('#sn-m');
    var yEl = game.querySelector('#sn-y'), cEl = game.querySelector('#sn-c'), bEl = game.querySelector('#sn-b');
    var flipBtn = game.querySelector('#sn-flip'), snapBtn = game.querySelector('#sn-snap');
    var deck, pScore, cScore, phase, isMatch, shownP, shownC, token, over, wins = 0;

    function newDeck() {
      deck = G.shuffle(new Array(52).fill(0).map(function (_, i) { return i; }));
    }
    function draw() {
      if (!deck.length) newDeck();
      return deck.pop();
    }
    function render() {
      yEl.textContent = pScore; cEl.textContent = cScore; bEl.textContent = G.best('snap');
      var h = '';
      h += shownP === null ? '<span class="pcard back" aria-hidden="true">?</span>' : G.cardHTML(shownP);
      h += shownC === null ? '<span class="pcard back" aria-hidden="true">?</span>' : G.cardHTML(shownC);
      rowEl.innerHTML = h;
      flipBtn.disabled = phase === 'open' || over;
      snapBtn.disabled = phase !== 'open' || over;
    }
    function roundOver(text, cls) {
      msg.className = 'msg ' + (cls || ''); msg.textContent = text;
      if (pScore >= TARGET) {
        over = true; wins++; G.record('snap', wins);
        msg.className = 'msg ok'; msg.textContent = 'You win the match ' + pScore + ' to ' + cScore + '!'; G.sound('win');
      } else if (cScore >= TARGET) {
        over = true;
        msg.className = 'msg bad'; msg.textContent = 'CPU wins the match ' + cScore + ' to ' + pScore + '.'; G.sound('lose');
      }
      phase = over ? 'over' : 'ready';
      render();
    }
    function flip() {
      if (over || phase === 'open') return;
      token++;
      shownP = draw(); shownC = draw();
      isMatch = G.card(shownP).rank === G.card(shownC).rank;
      phase = 'open';
      G.sound('flip');
      if (isMatch) {
        msg.className = 'msg'; msg.textContent = 'They match! Hit SNAP before the CPU.';
        var my = token;
        G.timeout(function () {
          if (my !== token || phase !== 'open') return;
          cScore++;
          G.sound('hit');
          roundOver('CPU snapped first. ' + pScore + ' to ' + cScore + '.', 'bad');
        }, 520 + G.rand(480));
      } else {
        msg.className = 'msg'; msg.textContent = 'No match. Flip again, or SNAP if you think it is a trick.';
      }
      render();
    }
    function snap() {
      if (over || phase !== 'open') return;
      token++;
      if (isMatch) {
        pScore++;
        G.sound('pop');
        roundOver('You snapped first! ' + pScore + ' to ' + cScore + '.', 'ok');
      } else {
        pScore = Math.max(0, pScore - 1);
        G.sound('lose');
        roundOver('No match. False snap costs you a point. ' + pScore + ' to ' + cScore + '.', 'bad');
      }
    }
    function reset() {
      newDeck();
      pScore = 0; cScore = 0; phase = 'ready'; isMatch = false; shownP = null; shownC = null; over = false;
      token++;
      msg.className = 'msg'; msg.textContent = 'Flip two cards. If they share a rank, hit SNAP before the CPU. First to 7 wins.';
      render();
    }

    flipBtn.addEventListener('click', flip);
    snapBtn.addEventListener('click', snap);
    game.querySelector('#sn-new').addEventListener('click', reset);
    reset();
  });
})(window.GAMESH);
