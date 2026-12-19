(function (G) {
  var ROUNDS = 5;
  G.define('reaction-time', 'Reaction Time', function (root) {
    var game = G.el('<div class="game">' +
      '<div class="hud"><div class="stat">Round<b id="rt-r">0/5</b></div><div class="stat">Last<b id="rt-last">–</b></div><div class="stat">Best avg<b id="rt-b">–</b></div></div>' +
      '<button class="rt-pad" id="rt-pad" type="button">Click to start</button>' +
      '<p class="msg" id="rt-m">Five rounds. Wait for green, then click as fast as you can.</p>' +
      '<div class="row"><button class="btn sm" id="rt-new" type="button">Reset</button></div></div>');
    root.appendChild(game);
    var pad = game.querySelector('#rt-pad'), msg = game.querySelector('#rt-m');
    var rEl = game.querySelector('#rt-r'), lastEl = game.querySelector('#rt-last'), bEl = game.querySelector('#rt-b');
    var state, times, t0, token;

    function paintBest() {
      var b = G.best('reaction-time');
      bEl.textContent = b ? b + ' ms' : '–';
    }
    function roundsText() { rEl.textContent = Math.min(times.length, ROUNDS) + '/' + ROUNDS; }
    function reset() {
      token++;
      state = 'idle'; times = [];
      pad.className = 'rt-pad'; pad.textContent = 'Click to start';
      lastEl.textContent = '–';
      msg.className = 'msg'; msg.textContent = 'Five rounds. Wait for green, then click as fast as you can.';
      roundsText(); paintBest();
    }
    function arm() {
      token++;
      var my = token;
      state = 'wait';
      pad.className = 'rt-pad wait'; pad.textContent = 'Wait for green…';
      msg.className = 'msg'; msg.textContent = 'Not yet. Click the moment it turns green.';
      var delay = 1300 + G.rand(2200);
      G.timeout(function () {
        if (my !== token || state !== 'wait') return;
        state = 'go'; t0 = performance.now();
        pad.className = 'rt-pad go'; pad.textContent = 'Click now!';
        G.sound('flip');
      }, delay);
    }
    function finishRound() {
      var ms = Math.max(1, Math.round(performance.now() - t0));
      times.push(ms);
      lastEl.textContent = ms + ' ms';
      roundsText();
      G.sound('pop');
      if (times.length >= ROUNDS) {
        var avg = Math.round(times.reduce(function (a, b) { return a + b; }, 0) / times.length);
        var better = G.record('reaction-time', avg, true);
        paintBest();
        state = 'done';
        pad.className = 'rt-pad'; pad.textContent = 'Average ' + avg + ' ms — click to play again';
        msg.className = 'msg ok';
        msg.textContent = 'Average ' + avg + ' ms' + (better ? ' — new best' : '') + '. Click the panel for a new set.';
        G.sound('win');
      } else {
        state = 'between';
        pad.className = 'rt-pad'; pad.textContent = ms + ' ms — click for round ' + (times.length + 1);
        msg.className = 'msg'; msg.textContent = 'Nice. Get ready for the next round.';
      }
    }
    pad.addEventListener('click', function () {
      if (state === 'wait') {
        token++;
        state = 'idle';
        pad.className = 'rt-pad'; pad.textContent = 'Too soon — click to try again';
        msg.className = 'msg bad'; msg.textContent = 'You clicked before green. That round does not count.';
        G.sound('lose');
      } else if (state === 'go') {
        finishRound();
      } else if (state === 'between') {
        arm();
      } else if (state === 'done') {
        reset(); arm();
      } else {
        arm();
      }
    });
    game.querySelector('#rt-new').addEventListener('click', reset);
    reset();
  });
})(window.GAMESH);
