/* Mini Arcade — shared game shell. Loaded before each game file.
 *
 *   (function (G) {
 *     G.define('game-id', 'Game Title', function (root) {
 *       var game = G.el('<div class="game">...</div>');
 *       root.appendChild(game);
 *       G.listen(btn, 'click', fn);
 *       G.raf(function (dt) { ... });        // auto-cancelled on restart; return false to stop
 *       G.interval(fn, 500);
 *       G.timeout(fn, 300);
 *       G.sound('win');
 *       G.record('game-id', score);          // best score helper (arcade-best-*)
 *       G.palette();                         // theme-aware canvas colors
 *     });
 *   })(window.GAMESH);
 */
(function () {
  'use strict';
  var G = {};
  var cleanups = [];
  var themeFns = [];
  var pal = null;

  window.GAMES = window.GAMES || {};

  G.el = function (html) {
    var d = document.createElement('div');
    d.innerHTML = html.trim();
    return d.firstElementChild;
  };

  G.listen = function (target, ev, fn, opts) {
    target.addEventListener(ev, fn, opts);
    cleanups.push(function () { target.removeEventListener(ev, fn, opts); });
  };

  G.raf = function (fn) {
    var id = 0, stopped = false, last = 0;
    function step(t) {
      if (stopped) return;
      var dt = last ? Math.min(60, t - last) : 16;
      last = t;
      if (fn(dt, t) === false) { stopped = true; return; }
      id = requestAnimationFrame(step);
    }
    id = requestAnimationFrame(step);
    cleanups.push(function () { stopped = true; cancelAnimationFrame(id); });
  };

  G.interval = function (fn, ms) {
    var id = setInterval(fn, ms);
    cleanups.push(function () { clearInterval(id); });
    return id;
  };

  G.timeout = function (fn, ms) {
    var id = setTimeout(fn, ms);
    cleanups.push(function () { clearTimeout(id); });
    return id;
  };

  G.clear = function () {
    while (cleanups.length) {
      try { cleanups.pop()(); } catch (e) {}
    }
    themeFns = [];
  };

  G.define = function (id, title, play) {
    G.clear();
    window.GAMES[id] = { id: id, title: title, play: play };
  };

  G.palette = function () {
    if (pal) return pal;
    var cs = getComputedStyle(document.documentElement);
    function v(name, fallback) { return (cs.getPropertyValue(name) || '').trim() || fallback; }
    pal = {
      bg: v('--canvas-bg', '#ffffff'),
      ink: v('--canvas-ink', '#1c1b18'),
      muted: v('--canvas-muted', '#8a867d'),
      accent: v('--accent', '#4f46e5'),
      accent2: v('--accent-2', '#15803d'),
      danger: v('--danger', '#dc2626'),
      line: v('--line-strong', '#cfcbc1'),
      surface: v('--surface-2', '#f1efe9'),
      warn: v('--warn', '#b45309')
    };
    return pal;
  };

  G.onTheme = function (fn) { themeFns.push(fn); };

  window.addEventListener('arcade-theme-change', function () {
    pal = null;
    for (var i = 0; i < themeFns.length; i++) {
      try { themeFns[i](); } catch (e) {}
    }
  });

  // Best scores are kept under the same localStorage keys as before: arcade-best-<id>.
  G.best = function (id) {
    try { return Number(localStorage.getItem('arcade-best-' + id)) || 0; } catch (e) { return 0; }
  };

  G.record = function (id, value, lowerIsBetter) {
    var cur = G.best(id);
    var better = lowerIsBetter ? (cur === 0 || value < cur) : value > cur;
    if (better) { try { localStorage.setItem('arcade-best-' + id, String(value)); } catch (e) {} }
    return better;
  };

  G.rand = function (n) { return Math.floor(Math.random() * n); };

  G.shuffle = function (arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = G.rand(i + 1), t = arr[i];
      arr[i] = arr[j];
      arr[j] = t;
    }
    return arr;
  };

  G.clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  // Card number 0..51 -> { rank 1..13 (A=1), name, suit, red, text }.
  G.card = function (c) {
    var suits = ['\u2660\uFE0E', '\u2665\uFE0E', '\u2666\uFE0E', '\u2663\uFE0E'];
    var names = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
    var s = Math.floor(c / 13), r = c % 13 + 1;
    return { rank: r, name: names[r], suit: suits[s], red: s === 1 || s === 2, text: names[r] + suits[s] };
  };

  G.cardHTML = function (c, extra) {
    var k = G.card(c);
    return '<span class="pcard' + (k.red ? ' red' : '') + (extra ? ' ' + extra : '') + '">' + k.text + '</span>';
  };

  G.sound = function (name) {
    if (window.ArcadeSound) window.ArcadeSound.play(name);
  };

  G.pad2 = function (n) { return (n < 10 ? '0' : '') + n; };

  window.GAMESH = G;
})();
