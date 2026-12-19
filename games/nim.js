(function (G) {
  G.define('nim', 'Nim', function (root) {
    var game = G.el('<div class="game">' +
      '<div class="hud"><div class="stat">Wins<b id="nim-w">0</b></div><div class="stat">Stones left<b id="nim-s">12</b></div></div>' +
      '<div class="nim-piles" id="nim-p"></div>' +
      '<p class="msg" id="nim-m">Take stones from one pile. Click a stone to remove it and every stone to its right.</p>' +
      '<button class="btn sm" id="nim-new" type="button">New game</button></div>');
    root.appendChild(game);
    var pilesEl = game.querySelector('#nim-p'), msg = game.querySelector('#nim-m');
    var wEl = game.querySelector('#nim-w'), sEl = game.querySelector('#nim-s');
    var piles, turn, over, lock, wins = 0;

    function total() { return piles[0] + piles[1] + piles[2]; }

    function render() {
      pilesEl.innerHTML = '';
      for (var p = 0; p < 3; p++) {
        var row = document.createElement('div');
        row.className = 'nim-pile';
        row.setAttribute('role', 'group');
        row.setAttribute('aria-label', 'Pile ' + (p + 1) + ', ' + piles[p] + ' stones');
        if (!piles[p]) {
          row.appendChild(G.el('<span class="empty-note">Empty pile</span>'));
        } else {
          for (var i = 0; i < piles[p]; i++) {
            var st = document.createElement('button');
            st.type = 'button';
            st.className = 'stone';
            st.disabled = over || turn !== 'you' || lock;
            st.setAttribute('aria-label', 'Take stone ' + (i + 1) + ' of ' + piles[p] + ' from pile ' + (p + 1));
            (function (pile, idx) { st.addEventListener('click', function () { move(pile, idx, 'you'); }); })(p, i);
            row.appendChild(st);
          }
        }
        pilesEl.appendChild(row);
      }
      sEl.textContent = total();
      wEl.textContent = wins;
    }

    function move(p, i, who) {
      if (over || i >= piles[p]) return;
      piles[p] = i;
      G.sound('flip');
      if (total() === 0) {
        over = true;
        if (who === 'you') {
          wins++; G.record('nim', wins);
          msg.className = 'msg ok'; msg.textContent = 'You took the last stone. You win!';
          G.sound('win');
        } else {
          msg.className = 'msg bad'; msg.textContent = 'CPU took the last stone. CPU wins.';
          G.sound('lose');
        }
        render();
        return;
      }
      if (who === 'you') {
        turn = 'cpu'; lock = true;
        msg.className = 'msg'; msg.textContent = 'CPU is thinking…';
        render();
        G.timeout(cpuMove, 420);
      } else {
        turn = 'you'; lock = false;
        msg.className = 'msg'; msg.textContent = 'Your turn. Take some stones.';
        render();
      }
    }

    function cpuMove() {
      if (over) return;
      var nx = piles[0] ^ piles[1] ^ piles[2];
      var pickP = -1, target = 0;
      for (var p = 0; p < 3; p++) {
        var t = piles[p] ^ nx;
        if (t < piles[p]) { pickP = p; target = t; break; }
      }
      if (pickP < 0) {
        for (p = 0; p < 3; p++) if (piles[p] > 0) { pickP = p; target = piles[p] - 1; break; }
      }
      if (pickP < 0) return;
      lock = false;
      move(pickP, target, 'cpu');
    }

    function reset() {
      piles = [3, 4, 5];
      turn = 'you'; over = false; lock = false;
      msg.className = 'msg'; msg.textContent = 'Take stones from one pile. Click a stone to remove it and every stone to its right.';
      render();
    }

    game.querySelector('#nim-new').addEventListener('click', reset);
    reset();
  });
})(window.GAMESH);
