(function (G) {
  G.define('sliding-puzzle', 'Sliding Puzzle', function (root) {
    var game = G.el('<div class="game">' +
      '<div class="hud"><div class="stat">Moves<b id="sp-m">0</b></div><div class="stat">Best<b id="sp-b">–</b></div></div>' +
      '<div class="sp-grid" id="sp-g" role="group" aria-label="Sliding puzzle board"></div>' +
      '<p class="msg" id="sp-msg">Slide the tiles into order, 1 through 8.</p>' +
      '<div class="row"><button class="btn sm" id="sp-new" type="button">Shuffle</button></div></div>');
    root.appendChild(game);
    var gridEl = game.querySelector('#sp-g'), msg = game.querySelector('#sp-msg');
    var mEl = game.querySelector('#sp-m'), bEl = game.querySelector('#sp-b');
    var tiles = [], board, moves, over;

    for (var i = 0; i < 9; i++) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sp-tile';
      (function (idx) { btn.addEventListener('click', function () { slide(idx); }); })(i);
      tiles.push(btn);
      gridEl.appendChild(btn);
    }

    var GOAL = [1, 2, 3, 4, 5, 6, 7, 8, 0];

    function paintBest() {
      var b = G.best('sliding-puzzle');
      bEl.textContent = b ? b : '–';
    }
    function render() {
      for (var k = 0; k < 9; k++) {
        var v = board[k];
        tiles[k].textContent = v ? String(v) : '';
        tiles[k].className = 'sp-tile' + (v ? '' : ' blank');
        tiles[k].disabled = !v || over;
        tiles[k].setAttribute('aria-label', v ? 'Tile ' + v : 'Empty space');
      }
      mEl.textContent = moves;
    }
    function adjacent(a, b) {
      var ra = Math.floor(a / 3), ca = a % 3, rb = Math.floor(b / 3), cb = b % 3;
      return Math.abs(ra - rb) + Math.abs(ca - cb) === 1;
    }
    function slide(i) {
      if (over) return;
      var blank = board.indexOf(0);
      if (!adjacent(i, blank)) return;
      board[blank] = board[i];
      board[i] = 0;
      moves++;
      G.sound('flip');
      if (board.every(function (v, k) { return v === GOAL[k]; })) {
        over = true;
        var better = G.record('sliding-puzzle', moves, true);
        paintBest();
        msg.className = 'msg ok';
        msg.textContent = 'Solved in ' + moves + (moves === 1 ? ' move' : ' moves') + (better ? ' — new best' : '') + '!';
        G.sound('win');
      }
      render();
    }
    function reset() {
      board = GOAL.slice();
      var blank = 8;
      for (var n = 0; n < 120; n++) {
        var r = Math.floor(blank / 3), c = blank % 3, opts = [];
        if (r > 0) opts.push(blank - 3);
        if (r < 2) opts.push(blank + 3);
        if (c > 0) opts.push(blank - 1);
        if (c < 2) opts.push(blank + 1);
        var pick = opts[G.rand(opts.length)];
        board[blank] = board[pick]; board[pick] = 0; blank = pick;
      }
      if (board.every(function (v, k) { return v === GOAL[k]; })) { board[7] = 8; board[8] = 0; }
      moves = 0; over = false;
      msg.className = 'msg'; msg.textContent = 'Slide the tiles into order, 1 through 8.';
      paintBest();
      render();
    }

    game.querySelector('#sp-new').addEventListener('click', reset);
    reset();
  });
})(window.GAMESH);
