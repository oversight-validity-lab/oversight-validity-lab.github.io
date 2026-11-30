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
