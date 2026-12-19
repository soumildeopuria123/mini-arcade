/* Mini Arcade — theme controller. Loaded in <head> so the theme is set before paint. */
(function () {
  'use strict';
  var KEY = 'arcade-theme';
  var root = document.documentElement;
  var media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;
  var listeners = [];

  function stored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function get() { return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark'; }

  function apply(t) {
    t = t === 'light' ? 'light' : 'dark';
    root.setAttribute('data-theme', t);
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', t === 'light' ? '#f1ece1' : '#0b0a09');
  }

  function notify() {
    for (var i = 0; i < listeners.length; i++) {
      try { listeners[i](get()); } catch (e) {}
    }
    try { window.dispatchEvent(new CustomEvent('arcade-theme-change')); } catch (e) {}
  }

  function set(t) {
    t = t === 'light' ? 'light' : 'dark';
    try { localStorage.setItem(KEY, t); } catch (e) {}
    apply(t);
    notify();
  }

  function toggle() { set(get() === 'light' ? 'dark' : 'light'); }
  function onChange(fn) { if (typeof fn === 'function') listeners.push(fn); }

  // Apply the saved (or system) theme before the page paints.
  apply(stored() || (media && media.matches ? 'light' : 'dark'));

  if (media) {
    var onSystem = function (e) {
      if (!stored()) { apply(e.matches ? 'light' : 'dark'); notify(); }
    };
    if (media.addEventListener) media.addEventListener('change', onSystem);
    else if (media.addListener) media.addListener(onSystem);
  }

  window.ArcadeTheme = { get: get, set: set, toggle: toggle, onChange: onChange };

  // Register the offline cache only on localhost / https.
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }
})();
