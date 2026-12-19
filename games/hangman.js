(function (G) {
  var WORDS = [
    ['planet', 'A world that orbits a star'],
    ['guitar', 'Six strings and a neck'],
    ['coffee', 'A popular morning drink'],
    ['dragon', 'A fire-breathing beast of legend'],
    ['puzzle', 'Something you solve for fun'],
    ['rocket', 'It flies into space'],
    ['castle', 'A stone home for kings and queens'],
    ['winter', 'The coldest season'],
    ['banana', 'A long yellow fruit'],
    ['bridge', 'It spans a river or a road'],
    ['camera', 'It captures a photo'],
    ['island', 'Land surrounded by water'],
    ['jungle', 'A dense tropical forest'],
    ['kitten', 'A baby cat'],
    ['magnet', 'It pulls metal towards it'],
    ['garden', 'Where flowers and vegetables grow'],
    ['violin', 'A bowed string instrument'],
    ['wizard', 'A magic user in stories'],
    ['bicycle', 'Two wheels and pedals'],
    ['diamond', 'The hardest gem'],
    ['library', 'A home for books'],
    ['mountain', 'A very tall landform'],
    ['sandwich', 'Food between two slices of bread'],
    ['triangle', 'A shape with three sides'],
    ['elephant', 'The largest land animal'],
    ['umbrella', 'It keeps the rain off you'],
    ['notebook', 'Where you write notes'],
    ['backpack', 'You carry it on your back'],
    ['chocolate', 'A sweet brown treat'],
    ['astronaut', 'A space traveler'],
    ['butterfly', 'An insect with colorful wings']
  ];
  var PARTS = ['p-head', 'p-body', 'p-arml', 'p-armr', 'p-legl', 'p-legr'];
  var MAX_WRONG = 6;

  G.define('hangman', 'Hangman', function (root) {
    var game = G.el('<div class="game">' +
      '<div class="hud"><div class="stat">Lives<b id="hg-l">6</b></div><div class="stat">Wins<b id="hg-w">0</b></div></div>' +
      '<svg class="hg-art" viewBox="0 0 120 140" aria-hidden="true">' +
      '<line x1="10" y1="132" x2="80" y2="132"/><line x1="34" y1="132" x2="34" y2="12"/>' +
      '<line x1="34" y1="12" x2="82" y2="12"/><line x1="82" y1="12" x2="82" y2="30"/>' +
      '<circle class="part" id="p-head" cx="82" cy="42" r="12"/>' +
      '<line class="part" id="p-body" x1="82" y1="54" x2="82" y2="86"/>' +
      '<line class="part" id="p-arml" x1="82" y1="64" x2="64" y2="78"/>' +
      '<line class="part" id="p-armr" x1="82" y1="64" x2="100" y2="78"/>' +
      '<line class="part" id="p-legl" x1="82" y1="86" x2="66" y2="110"/>' +
      '<line class="part" id="p-legr" x1="82" y1="86" x2="98" y2="110"/>' +
      '</svg>' +
      '<p class="hint" id="hg-hint"></p>' +
      '<div class="hg-word" id="hg-word" aria-live="polite"></div>' +
      '<p class="msg" id="hg-m">Pick a letter to start.</p>' +
      '<div class="hg-keys" id="hg-keys"></div>' +
      '<div class="row"><button class="btn sm" id="hg-new" type="button">New word</button></div></div>');
    root.appendChild(game);
    var wordEl = game.querySelector('#hg-word'), keysEl = game.querySelector('#hg-keys'), msg = game.querySelector('#hg-m');
    var hintEl = game.querySelector('#hg-hint'), lEl = game.querySelector('#hg-l'), wEl = game.querySelector('#hg-w');
    var keyBtns = {}, guessed, word, hint, wrong, over;

    'abcdefghijklmnopqrstuvwxyz'.split('').forEach(function (ch) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'hg-key';
      b.textContent = ch.toUpperCase();
      b.setAttribute('aria-label', 'Letter ' + ch.toUpperCase());
      b.addEventListener('click', function () { guess(ch); });
      keyBtns[ch] = b;
      keysEl.appendChild(b);
    });

    function render() {
      wordEl.innerHTML = '';
      for (var i = 0; i < word.length; i++) {
        var s = document.createElement('span');
        s.className = 'hg-letter';
        s.textContent = guessed[word[i]] || over ? word[i].toUpperCase() : '';
        wordEl.appendChild(s);
      }
      for (var k = 0; k < PARTS.length; k++) {
        var part = game.querySelector('#' + PARTS[k]);
        part.classList.toggle('on', k < wrong);
      }
      lEl.textContent = Math.max(0, MAX_WRONG - wrong);
      wEl.textContent = G.best('hangman');
    }

    function guess(ch) {
      if (over || guessed[ch]) return;
      guessed[ch] = true;
      keyBtns[ch].disabled = true;
      if (word.indexOf(ch) !== -1) {
        keyBtns[ch].classList.add('good');
        G.sound('flip');
        if (word.split('').every(function (c) { return guessed[c]; })) {
          over = true;
          G.record('hangman', G.best('hangman') + 1);
          msg.className = 'msg ok'; msg.textContent = 'You got it! The word was ' + word.toUpperCase() + '.';
          G.sound('win');
        } else {
          msg.className = 'msg ok'; msg.textContent = 'Good guess.';
        }
      } else {
        keyBtns[ch].classList.add('bad');
        wrong++;
        G.sound('hit');
        if (wrong >= MAX_WRONG) {
          over = true;
          msg.className = 'msg bad'; msg.textContent = 'Out of lives. The word was ' + word.toUpperCase() + '.';
          G.sound('lose');
        } else {
          msg.className = 'msg bad';
          msg.textContent = 'No ' + ch.toUpperCase() + '. ' + (MAX_WRONG - wrong) + (MAX_WRONG - wrong === 1 ? ' life' : ' lives') + ' left.';
        }
      }
      render();
    }

    function reset() {
      var pick = WORDS[G.rand(WORDS.length)];
      word = pick[0]; hint = pick[1];
      guessed = {}; wrong = 0; over = false;
      hintEl.textContent = 'Hint: ' + hint;
      msg.className = 'msg'; msg.textContent = 'Pick a letter to start.';
      Object.keys(keyBtns).forEach(function (ch) { keyBtns[ch].disabled = false; keyBtns[ch].className = 'hg-key'; });
      render();
    }

    game.querySelector('#hg-new').addEventListener('click', reset);
    reset();
  });
})(window.GAMESH);
