(function (G) {
  var ANSWERS = ('about above actor acute admit adopt adult after again agent agree ahead alarm album alert alike alive allow alone along alter among angel anger angle angry apart apple apply arena argue arise array aside asset audio audit avoid awake award aware badly baker basic basis beach beard beast began begin being below bench black blame blast blend blind block blood board boost bound brain brand brave bread break breed brief bring broad broke brown build built buyer cable carry catch cause chain chair chart chase cheap check chest chief child chose civil claim class clean clear click climb clock close cloud coach coast could count court cover craft crash cream crime cross crowd crown curve cycle daily dance dealt death delay depth doing doubt dozen draft drama drawn dream dress drink drive drove dying eager early earth eight elite empty enemy enjoy enter entry equal error event every exact exist extra faith false fault fiber field fifth fifty fight final first fixed flash fleet floor fluid focus force forth forty forum found frame fresh front fruit fully funny giant given glass globe going grace grade grand grant grass great green group grown guard guess guest guide happy heart heavy hence horse hotel house human ideal image index inner input issue joint judge known label large laser later laugh layer learn lease least leave legal level light limit links lives local logic loose lower lucky lunch lying magic major maker march match maybe mayor meant media metal might minor minus mixed model money month moral motor mount mouse mouth movie music needs never newly night noise north noted novel nurse occur ocean offer often order other ought paint panel paper party peace phase phone photo piece pilot pitch place plain plane plant plate point pound power press price pride prime print prior prize proof proud prove queen quick quiet quite radio raise range rapid ratio reach ready refer right rival river rough round route royal rural scale scene scope score sense serve seven shall shape share sharp sheet shelf shell shift shirt shock shoot short shown sight since sixth sixty sized skill sleep slide small smart smile smoke solid solve sorry sound south space spare speak speed spend spent split spoke sport staff stage stake stand start state steam steel stick still stock stone stood store storm story strip stuck study stuff style sugar suite super sweet table taken taste taxes teach teeth thank theft their theme there these thick thing think third those three threw throw tight tired title today topic total touch tough tower track trade train treat trend trial tried tries truck truly trust truth twice under union unity until upper upset urban usage usual valid value video virus visit vital voice waste watch water wheel where which while white whole whose woman women world worry worse worst worth would wound write wrong wrote yield young youth').split(' ');
  var KEYS = ['qwertyuiop', 'asdfghjkl', 'enterzxcvbnm<'];
  var LABELS = { enter: 'Enter', '<': '⌫' };

  G.define('wordle', 'Wordle', function (root) {
    var game = G.el('<div class="game">' +
      '<div class="hud"><div class="stat">Wins<b id="wd-w">0</b></div><div class="stat">Row<b id="wd-r">1/6</b></div></div>' +
      '<div class="wd-grid" id="wd-grid" role="group" aria-label="Wordle board"></div>' +
      '<p class="msg" id="wd-m">Guess the five-letter word in six tries.</p>' +
      '<div class="wd-keys" id="wd-keys"></div>' +
      '<div class="row"><button class="btn sm" id="wd-new" type="button">New word</button></div></div>');
    root.appendChild(game);
    var gridEl = game.querySelector('#wd-grid'), keysEl = game.querySelector('#wd-keys'), msg = game.querySelector('#wd-m');
    var winsEl = game.querySelector('#wd-w'), rowEl = game.querySelector('#wd-r');

    var tiles = [], rows = [], keyBtns = {}, keyState = {};
    var answer, guesses, cur, over;

    for (var r = 0; r < 6; r++) {
      var row = document.createElement('div');
      row.className = 'wd-row';
      var rowTiles = [];
      for (var c = 0; c < 5; c++) {
        var t = document.createElement('div');
        t.className = 'wd-tile';
        row.appendChild(t);
        rowTiles.push(t);
      }
      rows.push(rowTiles);
      gridEl.appendChild(row);
    }
    KEYS.forEach(function (str) {
      var krow = document.createElement('div');
      krow.className = 'wd-krow';
      str.split('').forEach(function (ch) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'wd-key';
        b.textContent = LABELS[ch] || ch.toUpperCase();
        b.setAttribute('aria-label', LABELS[ch] || ('Letter ' + ch.toUpperCase()));
        if (ch === 'enter' || ch === '<') b.style.padding = '0 11px';
        b.addEventListener('click', function () { handle(ch); });
        keyBtns[ch] = b;
        krow.appendChild(b);
      });
      keysEl.appendChild(krow);
    });

    function score(guess, ans) {
      var res = ['absent', 'absent', 'absent', 'absent', 'absent'];
      var counts = {};
      for (var i = 0; i < 5; i++) counts[ans[i]] = (counts[ans[i]] || 0) + 1;
      for (i = 0; i < 5; i++) if (guess[i] === ans[i]) { res[i] = 'good'; counts[ans[i]]--; }
      for (i = 0; i < 5; i++) if (res[i] !== 'good' && counts[guess[i]] > 0) { res[i] = 'present'; counts[guess[i]]--; }
      return res;
    }

    function render() {
      for (var r = 0; r < 6; r++) {
        for (var c = 0; c < 5; c++) {
          var el = rows[r][c], cls = 'wd-tile', text = '';
          if (r < guesses.length) {
            text = guesses[r].word[c];
            cls += ' ' + guesses[r].res[c];
          } else if (r === guesses.length && !over) {
            text = cur[c] || '';
            if (text) cls += ' filled';
          }
          el.className = cls;
          el.textContent = text;
        }
      }
      Object.keys(keyBtns).forEach(function (ch) {
        var st = keyState[ch];
        keyBtns[ch].className = 'wd-key' + (st ? ' ' + st : '');
      });
      winsEl.textContent = G.best('wordle');
      rowEl.textContent = Math.min(guesses.length + (over ? 0 : 1), 6) + '/6';
    }

    function setBest() {
      var wins = G.best('wordle') + 1;
      G.record('wordle', wins);
    }

    function submit() {
      if (over) return;
      if (cur.length < 5) { msg.className = 'msg bad'; msg.textContent = 'Not enough letters. A word needs five.'; G.sound('hit'); return; }
      var res = score(cur, answer);
      guesses.push({ word: cur, res: res });
      for (var i = 0; i < 5; i++) {
        var ch = cur[i], st = res[i];
        var rank = { good: 3, present: 2, absent: 1 };
        if (!keyState[ch] || rank[st] > rank[keyState[ch]]) keyState[ch] = st;
      }
      if (cur === answer) {
        over = true;
        setBest();
        msg.className = 'msg ok';
        msg.textContent = 'You got it in ' + guesses.length + (guesses.length === 1 ? ' try!' : ' tries!');
        G.sound('win');
      } else if (guesses.length >= 6) {
        over = true;
        msg.className = 'msg bad';
        msg.textContent = 'Out of tries. The word was ' + answer.toUpperCase() + '.';
        G.sound('lose');
      } else {
        msg.className = 'msg'; msg.textContent = 'Keep going. Green is right, amber is misplaced.';
        cur = '';
        G.sound('flip');
      }
      render();
    }

    function handle(ch) {
      if (over) return;
      if (ch === 'enter') return submit();
      if (ch === '<') { cur = cur.slice(0, -1); render(); return; }
      if (cur.length >= 5) return;
      cur += ch;
      render();
    }

    function reset() {
      var next = ANSWERS[G.rand(ANSWERS.length)];
      answer = next; guesses = []; cur = ''; over = false;
      keyState = {};
      msg.className = 'msg'; msg.textContent = 'Guess the five-letter word in six tries.';
      render();
    }

    G.listen(window, 'keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      var k = e.key;
      if (k === 'Enter') { e.preventDefault(); handle('enter'); }
      else if (k === 'Backspace') { e.preventDefault(); handle('<'); }
      else if (/^[a-zA-Z]$/.test(k)) handle(k.toLowerCase());
    });

    game.querySelector('#wd-new').addEventListener('click', reset);
    reset();
  });
})(window.GAMESH);
