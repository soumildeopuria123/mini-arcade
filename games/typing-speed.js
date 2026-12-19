(function (G) {
  var SENTENCES = [
    'The quick brown fox jumps over the lazy dog.',
    'Small steps every day add up to big results.',
    'A calm mind makes better choices under pressure.',
    'The best way to learn is to build something real.',
    'Rain on the roof makes a quiet afternoon feel slow.',
    'Every good game is easy to learn and hard to master.',
    'Read the label before you guess what is inside.',
    'A short walk can change how the whole day feels.',
    'Keep your code simple and your words shorter.',
    'The sun sets behind the hills and the sky turns gold.',
    'Practice is just a fancy word for careful repetition.',
    'Good design hides the hard parts and shows the simple ones.'
  ];
  G.define('typing-speed', 'Typing Speed', function (root) {
    var game = G.el('<div class="game wide">' +
      '<div class="hud"><div class="stat">WPM<b id="ty-wpm">0</b></div><div class="stat">Accuracy<b id="ty-acc">–</b></div><div class="stat">Best WPM<b id="ty-b">0</b></div></div>' +
      '<div class="ty-text" id="ty-text" aria-hidden="true"></div>' +
      '<input class="txt ty-input" id="ty-in" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Type the sentence here" placeholder="Start typing here…">' +
      '<p class="msg" id="ty-m">Type the sentence exactly. The clock starts with your first key.</p>' +
      '<div class="row"><button class="btn sm" id="ty-next" type="button">Next sentence</button></div></div>');
    root.appendChild(game);
    var textEl = game.querySelector('#ty-text'), input = game.querySelector('#ty-in'), msg = game.querySelector('#ty-m');
    var wpmEl = game.querySelector('#ty-wpm'), accEl = game.querySelector('#ty-acc'), bEl = game.querySelector('#ty-b');
    var target, lastIdx = -1, started, t0, done;

    function paintText(val) {
      textEl.innerHTML = '';
      var good = 0, bad = 0;
      for (var i = 0; i < target.length; i++) {
        if (i < val.length) {
          var s = document.createElement('span');
          if (val[i] === target[i]) { s.className = 'good'; good++; }
          else { s.className = 'bad'; bad++; }
          s.textContent = target[i];
          textEl.appendChild(s);
        } else {
          var n = document.createTextNode(target.slice(i));
          textEl.appendChild(n);
          break;
        }
      }
      return { good: good, bad: bad };
    }
    function stats() {
      var val = input.value;
      var g = 0, b = 0;
      for (var i = 0; i < val.length && i < target.length; i++) {
        if (val[i] === target[i]) g++; else b++;
      }
      return { good: g, bad: b };
    }
    function bestPaint() { bEl.textContent = G.best('typing-speed'); }

    function next() {
      var idx = G.rand(SENTENCES.length);
      if (SENTENCES.length > 1 && idx === lastIdx) idx = (idx + 1) % SENTENCES.length;
      lastIdx = idx;
      target = SENTENCES[idx];
      started = false; t0 = 0; done = false;
      input.value = ''; input.maxLength = target.length; input.disabled = false;
      paintText('');
      wpmEl.textContent = '0'; accEl.textContent = '–';
      msg.className = 'msg'; msg.textContent = 'Type the sentence exactly. The clock starts with your first key.';
      bestPaint();
      try { input.focus(); } catch (e) {}
    }

    input.addEventListener('input', function () {
      if (done) return;
      var val = input.value;
      if (!started && val.length > 0) { started = true; t0 = performance.now(); }
      paintText(val);
      if (started) {
        var s = stats(), elapsed = (performance.now() - t0) / 1000;
        var typed = s.good + s.bad;
        accEl.textContent = typed ? Math.round(s.good / typed * 100) + '%' : '–';
        if (elapsed > 0.2) wpmEl.textContent = String(Math.round((s.good / 5) / (elapsed / 60)));
      }
      if (val === target) {
        done = true;
        var secs = Math.max(0.5, (performance.now() - t0) / 1000);
        var s2 = stats();
        var wpm = Math.round((target.length / 5) / (secs / 60));
        var acc = Math.round(s2.good / target.length * 100);
        var better = G.record('typing-speed', wpm);
        wpmEl.textContent = String(wpm); accEl.textContent = acc + '%';
        bestPaint();
        msg.className = 'msg ok';
        msg.textContent = wpm + ' words per minute with ' + acc + '% accuracy in ' + secs.toFixed(1) + ' s' + (better ? ' — new best' : '') + '.';
        G.sound('win');
        input.blur();
      }
    });

    game.querySelector('#ty-next').addEventListener('click', next);
    next();
  });
})(window.GAMESH);
