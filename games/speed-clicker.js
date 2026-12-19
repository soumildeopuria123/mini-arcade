(function (G) {
  var TARGET = 20;
  G.define('speed-clicker', 'Speed Clicker', function (root) {
    var game = G.el('<div class="game">' +
      '<div class="hud"><div class="stat">Clicks<b id="sc-c">0/20</b></div><div class="stat">Time<b id="sc-t">0.00s</b></div><div class="stat">Best<b id="sc-b">–</b></div></div>' +
      '<button class="sc-pad" id="sc-pad" type="button">Click to start</button>' +
      '<p class="msg" id="sc-m">Click the pad 20 times. The clock starts on your first click.</p>' +
      '<div class="row"><button class="btn sm" id="sc-new" type="button">Reset</button></div></div>');
    root.appendChild(game);
    var pad = game.querySelector('#sc-pad'), msg = game.querySelector('#sc-m');
    var cEl = game.querySelector('#sc-c'), tEl = game.querySelector('#sc-t'), bEl = game.querySelector('#sc-b');
    var state, clicks, t0;

    function paintBest() {
      var b = G.best('speed-clicker');
      bEl.textContent = b ? (b / 1000).toFixed(2) + 's' : '–';
    }
    function reset() {
      state = 'idle'; clicks = 0;
      pad.textContent = 'Click to start';
      cEl.textContent = '0/' + TARGET; tEl.textContent = '0.00s';
      msg.className = 'msg'; msg.textContent = 'Click the pad 20 times. The clock starts on your first click.';
      paintBest();
    }
    function press() {
      if (state === 'idle' || state === 'done') {
        state = 'run'; clicks = 1; t0 = performance.now();
        pad.textContent = 'Click! 1/' + TARGET;
        cEl.textContent = '1/' + TARGET; tEl.textContent = '0.00s';
        msg.className = 'msg'; msg.textContent = 'Keep going!';
        G.sound('flip');
        return;
      }
      clicks++;
      cEl.textContent = Math.min(clicks, TARGET) + '/' + TARGET;
      if (clicks >= TARGET) {
        var ms = Math.max(1, Math.round(performance.now() - t0));
        var secs = ms / 1000;
        var cps = (TARGET / secs).toFixed(1);
        state = 'done';
        pad.textContent = 'Done in ' + secs.toFixed(2) + 's — click to try again';
        tEl.textContent = secs.toFixed(2) + 's';
        var better = G.record('speed-clicker', ms, true);
        paintBest();
        msg.className = 'msg ok';
        msg.textContent = '20 clicks in ' + secs.toFixed(2) + ' s (' + cps + ' clicks per second)' + (better ? ' — new best' : '') + '.';
        G.sound('win');
      } else {
        pad.textContent = 'Click! ' + clicks + '/' + TARGET;
        G.sound('click');
      }
    }
    pad.addEventListener('click', press);
    game.querySelector('#sc-new').addEventListener('click', reset);
    G.interval(function () {
      if (state === 'run') tEl.textContent = ((performance.now() - t0) / 1000).toFixed(2) + 's';
    }, 40);
    reset();
  });
})(window.GAMESH);
