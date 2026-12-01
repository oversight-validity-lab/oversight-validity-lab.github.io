// Theme toggle: light (blue on white) or dark (white on navy), remembered per visitor.
(function () {
  var btn = document.querySelector('.theme-toggle');
  if (!btn) return;
  var root = document.documentElement;
  function label() {
    var dark = root.getAttribute('data-theme') === 'dark';
    btn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
  }
  label();
  btn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('ovl-theme', next); } catch (e) {}
    label();
  });
})();

// Two small motions, both skipped when the system's reduced-motion setting is on.
// 1. Hero: the "?" exits fade in last (pure CSS, see styles.css).
// 2. First study: the diagram's stations rise in, 120 ms apart, then the
//    sample loop draws, the first time the diagram scrolls into view.
(function () {
  if (!window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!('IntersectionObserver' in window)) return;
  document.querySelectorAll('#study .pipeline').forEach(function (fig) {
    fig.classList.add('pl-anim');
    fig.querySelectorAll('svg').forEach(function (svg) {
      svg.querySelectorAll('.pl-station').forEach(function (g, i) { g.style.transitionDelay = (i * 120) + 'ms'; });
      svg.querySelectorAll('.pl-loop').forEach(function (p) {
        if (!p.getTotalLength) return;
        try {
          var len = p.getTotalLength();
          if (len > 0) {
            p.style.strokeDasharray = len;
            p.style.strokeDashoffset = len;
          }
        } catch (err) { /* ignore hidden SVG */ }
      });
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        fig.classList.add('in-view');
        fig.querySelectorAll('.pl-loop').forEach(function (p) { p.style.strokeDashoffset = 0; });
        io.disconnect();
      });
    }, { threshold: 0.1 });
    io.observe(fig);
  });
})();

// Line breaks: never leave one word alone on a last line, never strand the first word of a
// sentence at the end of a line, and keep a number with the word before it.
(function () {
  var NB = '\u00A0';
  var sel = 'p, li, td, .lede, h1, h2, h3, .closing-line, .results-close';
  document.querySelectorAll(sel).forEach(function (el) {
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    var nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (t, i) {
      var v = t.nodeValue;
      v = v.replace(/([.?!:]) (\S+) /g, '$1 $2' + NB);
      v = v.replace(/(\S) (?=[\d$\u00A3+][\d.,%$\u00A3MBk]*[.,]?(\s|$))/g, '$1' + NB);
      if (i === nodes.length - 1) v = v.replace(/ (\S+)\s*$/, NB + '$1');
      t.nodeValue = v;
    });
  });
})();

// Closing flight: the A380 takes off from Project Tailwind and climbs to the pin, once, when it scrolls into view.
(function () {
  var path = document.getElementById('fl-path'), plane = document.getElementById('fl-plane'), clip = document.getElementById('fl-cliprect');
  if (!path || !plane || !clip || !path.getTotalLength) return;
  var L = path.getTotalLength();
  function place(f) {
    var p = path.getPointAtLength(L * f), q = path.getPointAtLength(Math.min(L, L * f + 1)), r = path.getPointAtLength(Math.max(0, L * f - 1));
    var a = Math.atan2(q.y - r.y, q.x - r.x) * 180 / Math.PI;
    plane.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ') rotate(' + a.toFixed(1) + ') scale(0.6)');
    clip.setAttribute('width', (p.x + 4).toFixed(1));
  }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) { place(1); return; }
  place(0);
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.disconnect();
      var t0 = null, D = 3200;
      function step(ts) {
        if (t0 === null) t0 = ts;
        var x = Math.min(1, (ts - t0) / D), f = x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
        place(f); if (x < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }, { threshold: 0.4 });
  io.observe(path.closest('figure'));
})();

// Opening video: opens once per visit as a window over the site. One click plays it with sound.
(function () {
  var modal = document.getElementById('film'), v = document.getElementById('film-video'), play = document.getElementById('film-play');
  if (!modal || !v || !play) return;
  var last = null;
  function open() { last = document.activeElement; modal.hidden = false; document.body.classList.add('film-lock'); play.hidden = false; play.focus(); }
  function close() { v.pause(); modal.hidden = true; document.body.classList.remove('film-lock'); try { sessionStorage.setItem('ovl-film-seen', '1'); } catch (e) {} if (location.hash === '#film') history.replaceState(null, '', location.pathname); if (last && last.focus) last.focus(); }
  v.controls = false;
  play.addEventListener('click', function () { v.muted = false; v.volume = 0.6; v.currentTime = 0; v.controls = true; v.play(); play.hidden = true; });
  v.addEventListener('play', function () { play.hidden = true; v.controls = true; });
  document.getElementById('film-close').addEventListener('click', close);
  document.getElementById('film-enter').addEventListener('click', close);
  modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) close(); });
  document.querySelectorAll('.film-open').forEach(function (b) { b.addEventListener('click', open); });
  v.volume = 0.6;
  var seen = false; try { seen = sessionStorage.getItem('ovl-film-seen') === '1'; } catch (e) {}
  if (location.hash === '#film' || !seen) open();
})();
