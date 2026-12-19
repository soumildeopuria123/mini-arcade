/* Mini Arcade — sound engine + shared header controls (theme and sound buttons). */
(function () {
  'use strict';
  var KEY = 'arcade-muted';
  var ctx = null;

  function muted() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function setMuted(m) { try { localStorage.setItem(KEY, m ? '1' : '0'); } catch (e) {} }

  function audio() {
    if (!ctx) {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      try { ctx = new C(); } catch (e) { return null; }
    }
    if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
    return ctx;
  }

  // name -> [frequency, duration, wave, end frequency]
  var TONES = {
    click: [560, 0.04, 'sine', 0],
    flip: [640, 0.05, 'triangle', 0],
    pop: [880, 0.05, 'sine', 0],
    hit: [220, 0.07, 'square', 0],
    win: [523, 0.09, 'sine', 0],
    lose: [240, 0.2, 'sawtooth', 0]
  };

  function play(name) {
    if (muted()) return;
    var a = audio();
    if (!a) return;
    try {
      var n = TONES[name] || TONES.click;
      var now = a.currentTime;
      var notes = name === 'win' ? [[523, 0], [659, 0.09], [784, 0.18]] : [[n[0], 0]];
      var dur = name === 'win' ? Math.max(n[1], 0.09) : n[1];
      for (var i = 0; i < notes.length; i++) {
        var o = a.createOscillator();
        var g = a.createGain();
        var t = now + notes[i][1];
        o.type = n[2];
        o.frequency.setValueAtTime(notes[i][0], t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.07, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g);
        g.connect(a.destination);
        o.start(t);
        o.stop(t + dur + 0.03);
      }
    } catch (e) {}
  }

  function toggle() { var m = !muted(); setMuted(m); return m; }

  window.ArcadeSound = { muted: muted, setMuted: setMuted, toggle: toggle, play: play };

  var SVG = 'viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  var ICONS = {
    sun: '<svg ' + SVG + '><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg ' + SVG + '><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>',
    vol: '<svg ' + SVG + '><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
    mute: '<svg ' + SVG + '><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9l4 6M21 9l-4 6"/></svg>',
    search: '<svg ' + SVG + '><circle cx="11" cy="11" r="6"/><path d="M20 20l-4.2-4.2"/></svg>',
    shuffle: '<svg ' + SVG + '><path d="M3 7h3.5c2 0 3.5 1 4.5 2.8M3 17h3.5c2 0 3.5-1 4.5-2.8M14 7h7M18 4l3 3-3 3M14 17h7M18 14l3 3-3 3"/></svg>',
    restart: '<svg ' + SVG + '><path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v5h5"/></svg>',
    back: '<svg ' + SVG + '><path d="M15 5l-7 7 7 7"/></svg>'
  };
  window.ArcadeIcons = ICONS;

  function bind() {
    var T = window.ArcadeTheme;
    var tt = document.getElementById('theme-toggle');
    if (tt && T) {
      var paintTheme = function () {
        var light = T.get() === 'light';
        tt.innerHTML = light ? ICONS.moon : ICONS.sun;
        tt.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
        tt.title = light ? 'Switch to dark theme' : 'Switch to light theme';
      };
      paintTheme();
      T.onChange(paintTheme);
      tt.addEventListener('click', function () { T.toggle(); });
    }

    var st = document.getElementById('sound-toggle');
    if (st) {
      var paintSound = function () {
        var m = muted();
        st.innerHTML = m ? ICONS.mute : ICONS.vol;
        st.setAttribute('aria-pressed', m ? 'true' : 'false');
        st.setAttribute('aria-label', m ? 'Turn sound on' : 'Turn sound off');
        st.title = m ? 'Sound off' : 'Sound on';
      };
      paintSound();
      st.addEventListener('click', function () { toggle(); paintSound(); });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind);
  else bind();

  // Small click sound for controls inside the game area.
  document.addEventListener('pointerdown', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('#game-root button') : null;
    if (b && !b.disabled) play('click');
  });
})();
