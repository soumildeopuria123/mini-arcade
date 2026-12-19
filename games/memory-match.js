(function (G) {
  var PAIRS = 8;
  var SYMS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  G.define('memory-match', 'Memory Match', function (root) {
    var game = G.el('<div class="game">' +
      '<div class="hud"><div class="stat">Moves<b id="mm-m">0</b></div><div class="stat">Pairs<b id="mm-p">0/8</b></div><div class="stat">Best<b id="mm-b">–</b></div></div>' +
      '<div class="mm-grid" id="mm-g" role="group" aria-label="Memory cards"></div>' +
      '<p class="msg" id="mm-msg">Flip two cards to find a pair.</p>' +
      '<div class="row"><button class="btn sm" id="mm-new" type="button">New game</button></div></div>');
    root.appendChild(game);
    var gridEl = game.querySelector('#mm-g'), msg = game.querySelector('#mm-msg');
    var mEl = game.querySelector('#mm-m'), pEl = game.querySelector('#mm-p'), bEl = game.querySelector('#mm-b');
    var cards = [], els = [], flipped, done, up, moves, found, lock, over;

    function paintBest() {
      var b = G.best('memory-match');
      bEl.textContent = b ? b : '–';
    }
    function render() {
      for (var i = 0; i < cards.length; i++) {
        var face = flipped[i] || done[i];
        els[i].className = 'mm-card c' + cards[i].pair + (face ? ' up' : '') + (done[i] ? ' done' : '');
        els[i].textContent = face ? cards[i].sym : '';
        els[i].disabled = done[i] || over;
        els[i].setAttribute('aria-label', face ? 'Card ' + cards[i].sym + (done[i] ? ', matched' : ', face up') : 'Face-down card');
      }
      mEl.textContent = moves;
      pEl.textContent = found + '/' + PAIRS;
    }
    function tap(i) {
      if (lock || over || done[i] || flipped[i]) return;
      flipped[i] = true;
      up.push(i);
      G.sound('flip');
      if (up.length === 2) {
        moves++;
        var a = up[0], b = up[1];
        if (cards[a].pair === cards[b].pair) {
          done[a] = true; done[b] = true;
          flipped[a] = false; flipped[b] = false;
          up = [];
          found++;
          G.sound('pop');
          if (found === PAIRS) {
            over = true;
            var better = G.record('memory-match', moves, true);
            paintBest();
            msg.className = 'msg ok';
            msg.textContent = 'All pairs found in ' + moves + (moves === 1 ? ' move' : ' moves') + (better ? ' — new best' : '') + '!';
            G.sound('win');
          } else {
            msg.className = 'msg ok'; msg.textContent = 'A pair! ' + found + ' of ' + PAIRS + ' found.';
          }
          render();
        } else {
          msg.className = 'msg bad'; msg.textContent = 'Not a pair. Remember where they are.';
          G.sound('hit');
          lock = true;
          render();
          var tokenUp = up.slice();
          G.timeout(function () {
            flipped[tokenUp[0]] = false; flipped[tokenUp[1]] = false;
            up = []; lock = false;
            render();
          }, 720);
        }
      } else {
        msg.className = 'msg'; msg.textContent = 'Pick one more card.';
        render();
      }
    }
    function reset() {
      cards = [];
      for (var p = 0; p < PAIRS; p++) {
        cards.push({ pair: p, sym: SYMS[p] });
        cards.push({ pair: p, sym: SYMS[p] });
      }
      G.shuffle(cards);
      flipped = []; done = []; up = [];
      for (var i = 0; i < cards.length; i++) { flipped.push(false); done.push(false); }
      moves = 0; found = 0; lock = false; over = false;
      gridEl.innerHTML = '';
      els = [];
      for (i = 0; i < cards.length; i++) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'mm-card';
        (function (idx) { b.addEventListener('click', function () { tap(idx); }); })(i);
        els.push(b);
        gridEl.appendChild(b);
      }
      msg.className = 'msg'; msg.textContent = 'Flip two cards to find a pair.';
      paintBest();
      render();
    }

    game.querySelector('#mm-new').addEventListener('click', reset);
    reset();
  });
})(window.GAMESH);
