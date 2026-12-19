(function (G) {
  var MOVES = ['Rock', 'Paper', 'Scissors'];
  G.define('rock-paper-scissors', 'Rock Paper Scissors', function (root) {
    var game = G.el('<div class="game">' +
      '<div class="hud"><div class="stat">You<b id="rps-y">0</b></div><div class="stat">CPU<b id="rps-c">0</b></div><div class="stat">Round<b id="rps-r">1</b></div></div>' +
      '<div class="rps-arena"><div><span>You</span><b id="rps-you">–</b></div><div><span>CPU</span><b id="rps-cpu">–</b></div></div>' +
      '<p class="msg" id="rps-m">First to 3 wins the match. Pick a move.</p>' +
      '<div class="rps-choices"><button class="btn" data-m="0" type="button">Rock</button><button class="btn" data-m="1" type="button">Paper</button><button class="btn" data-m="2" type="button">Scissors</button></div>' +
      '<button class="btn sm" id="rps-new" type="button">New match</button></div>');
    root.appendChild(game);
    var msg = game.querySelector('#rps-m');
    var yEl = game.querySelector('#rps-y'), cEl = game.querySelector('#rps-c'), rEl = game.querySelector('#rps-r');
    var youEl = game.querySelector('#rps-you'), cpuEl = game.querySelector('#rps-cpu');
    var btns = Array.prototype.slice.call(game.querySelectorAll('[data-m]'));
    var you = 0, cpu = 0, round = 1, done = false, wins = 0;

    function paint() {
      yEl.textContent = you; cEl.textContent = cpu; rEl.textContent = round;
    }

    function pick(me) {
      if (done) return;
      var c = G.rand(3);
      youEl.textContent = MOVES[me];
      cpuEl.textContent = MOVES[c];
      if (me === c) {
        msg.className = 'msg'; msg.textContent = 'A tie. Same move. Go again.';
        G.sound('click');
      } else if ((me - c + 3) % 3 === 1) {
        you++; msg.className = 'msg ok'; msg.textContent = MOVES[me] + ' beats ' + MOVES[c] + '. You take the round.';
        G.sound('pop');
      } else {
        cpu++; msg.className = 'msg bad'; msg.textContent = MOVES[c] + ' beats ' + MOVES[me] + '. CPU takes the round.';
        G.sound('hit');
      }
      if (me !== c) round++;
      paint();

      if (you === 3 || cpu === 3) {
        done = true;
        btns.forEach(function (b) { b.disabled = true; });
        if (you === 3) {
          wins++; G.record('rock-paper-scissors', wins);
          msg.className = 'msg ok'; msg.textContent = 'You win the match! Press New match to play again.';
          G.sound('win');
        } else {
          msg.className = 'msg bad'; msg.textContent = 'CPU wins the match. Press New match to play again.';
          G.sound('lose');
        }
      }
    }

    function reset() {
      you = 0; cpu = 0; round = 1; done = false;
      youEl.textContent = '–'; cpuEl.textContent = '–';
      msg.className = 'msg'; msg.textContent = 'First to 3 wins the match. Pick a move.';
      btns.forEach(function (b) { b.disabled = false; });
      paint();
    }

    btns.forEach(function (b) {
      b.addEventListener('click', function () { pick(Number(b.getAttribute('data-m'))); });
    });
    game.querySelector('#rps-new').addEventListener('click', reset);
    paint();
  });
})(window.GAMESH);
