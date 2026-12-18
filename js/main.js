/* Sudha Manjiri CHS — vanilla JS */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* header: compact on scroll, sliding tab bar, progress, to-top */
  var hd = $('#hd'), bar = $('#tabBar'), prog = $('#prog'), toTop = $('#toTop'), tick = false;
  function moveBar(el) {
    if (!bar || !el) return;
    var p = el.parentNode.getBoundingClientRect(), r = el.getBoundingClientRect();
    bar.style.width = r.width + 'px'; bar.style.transform = 'translateX(' + (r.left - p.left) + 'px)';
  }
  var tabs = $$('.tabs a'), active = $('.tabs a.is-active');
  tabs.forEach(function (a) {
    a.addEventListener('mouseenter', function () { moveBar(a); });
    a.addEventListener('focus', function () { moveBar(a); });
  });
  var tabsEl = $('.tabs'); if (tabsEl) tabsEl.addEventListener('mouseleave', function () { moveBar(active); });
  window.addEventListener('resize', function () { moveBar(active); });
  window.addEventListener('load', function () { moveBar(active); });
  moveBar(active);
  function onScroll() {
    var y = window.scrollY || 0, max = document.documentElement.scrollHeight - window.innerHeight;
    if (hd) hd.classList.toggle('is-compact', y > 40);
    if (prog) prog.style.width = (max > 0 ? y / max * 100 : 0) + '%';
    if (toTop) toTop.classList.toggle('is-visible', y > 700);
    tick = false;
  }
  window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* mobile sheet */
  var burger = $('#burger'), sheet = $('#sheet');
  if (burger && sheet) {
    var set = function (o) { sheet.classList.toggle('is-open', o); document.body.classList.toggle('nav-open', o); burger.setAttribute('aria-expanded', o ? 'true' : 'false'); };
    burger.addEventListener('click', function () { set(!sheet.classList.contains('is-open')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    $$('a', sheet).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
  }

  /* section dots + scroll spy */
  var dots = $$('.dots-nav a');
  if (dots.length && 'IntersectionObserver' in window) {
    var secs = dots.map(function (d) { return document.getElementById(d.getAttribute('href').slice(1)); });
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { var i = secs.indexOf(e.target); dots.forEach(function (d, k) { d.classList.toggle('is-on', k === i); }); } });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach(function (s) { if (s) spy.observe(s); });
  }

  /* reveal */
  var rev = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); } }); }, { threshold: .08, rootMargin: '0px 0px -40px 0px' });
    rev.forEach(function (el) { io.observe(el); });
  } else { rev.forEach(function (el) { el.classList.add('is-visible'); }); }

  /* counters */
  var counters = $$('[data-count]');
  if (counters.length && 'IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; cio.unobserve(e.target);
        var el = e.target, end = parseInt(el.getAttribute('data-count'), 10), t0 = null;
        if (reduce) { el.textContent = end; return; }
        (function step(ts) { if (!t0) t0 = ts; var p = Math.min((ts - t0) / 1400, 1); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); })(performance.now());
      });
    }, { threshold: .4 });
    counters.forEach(function (c) { cio.observe(c); });
  }

  /* hero slideshow */
  var slides = $$('.hero__slides i'), hdots = $$('.hero__ctl button');
  if (slides.length) {
    var si = 0, st;
    var show = function (i) {
      si = (i + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle('is-on', k === si); });
      hdots.forEach(function (d, k) { d.classList.toggle('is-on', k === si); });
      clearTimeout(st); if (!reduce) st = setTimeout(function () { show(si + 1); }, 6000);
    };
    hdots.forEach(function (d, k) { d.addEventListener('click', function () { show(k); }); });
    show(0);
  }

  /* documents: accordion, search, chips, sort */
  var docs = $('#docs');
  if (docs) {
    var items = $$('.doc', docs), q = $('#dq'), chips = $$('.chip[data-cat]'), cnt = $('#dcnt'), none = $('#dnone'), cat = 'all', newest = true;
    items.forEach(function (d) { $('.doc__h', d).addEventListener('click', function () { d.classList.toggle('is-open'); }); });
    var apply = function () {
      var t = (q.value || '').toLowerCase().trim(), n = 0;
      items.forEach(function (d) {
        var ok = (cat === 'all' || d.getAttribute('data-cat') === cat) && (!t || d.getAttribute('data-k').indexOf(t) > -1);
        d.hidden = !ok; if (ok) n++;
      });
      cnt.textContent = n; none.style.display = n ? 'none' : 'block';
    };
    q.addEventListener('input', apply);
    chips.forEach(function (c) { c.addEventListener('click', function () { cat = c.getAttribute('data-cat'); chips.forEach(function (x) { x.classList.toggle('is-on', x === c); }); apply(); }); });
    var sortBtn = $('#dsort');
    if (sortBtn) sortBtn.addEventListener('click', function () {
      newest = !newest; sortBtn.textContent = newest ? 'Newest first' : 'Oldest first';
      items.slice().sort(function (a, b) { return (a.getAttribute('data-i') - b.getAttribute('data-i')) * (newest ? -1 : 1); }).forEach(function (d) { docs.insertBefore(d, none); });
    });
    var open1 = location.hash.replace('#', ''); if (open1) { var t1 = document.getElementById(open1); if (t1) t1.classList.add('is-open'); }
    $$('[data-expand]').forEach(function (b) { b.addEventListener('click', function () { var o = b.getAttribute('data-expand') === 'open'; items.forEach(function (d) { d.classList.toggle('is-open', o); }); }); });
    apply();
  }

  /* committee filter */
  var mq = $('#mq');
  if (mq) {
    var lis = $$('.mem li'), wchips = $$('.chip[data-w]'), w = 'all', mc = $('#mcnt');
    var ap2 = function () {
      var t = mq.value.toLowerCase().trim(), n = 0;
      lis.forEach(function (l) { var ok = (w === 'all' || l.getAttribute('data-w') === w) && (!t || l.textContent.toLowerCase().indexOf(t) > -1); l.hidden = !ok; if (ok) n++; });
      $$('.wing').forEach(function (s) { s.hidden = !$$('li:not([hidden])', s).length; });
      mc.textContent = n;
    };
    mq.addEventListener('input', ap2);
    wchips.forEach(function (c) { c.addEventListener('click', function () { w = c.getAttribute('data-w'); wchips.forEach(function (x) { x.classList.toggle('is-on', x === c); }); ap2(); }); });
  }

  /* lightbox with grouped prev / next */
  var lb = $('#lb'), lbImg = $('#lbImg'), lbC = $('#lbC'), grp = [], gi = 0;
  if (lb) {
    var render = function () { var im = grp[gi]; lbImg.src = im.currentSrc || im.src; lbImg.alt = im.alt || ''; lbC.textContent = (gi + 1) + ' / ' + grp.length; lb.classList.toggle('single', grp.length < 2); };
    var step = function (d) { gi = (gi + d + grp.length) % grp.length; render(); };
    document.addEventListener('click', function (e) {
      var img = e.target.closest('img[data-zoom]');
      if (img) {
        var g = img.getAttribute('data-g');
        grp = g ? $$('img[data-zoom][data-g="' + g + '"]') : [img]; gi = Math.max(0, grp.indexOf(img)); render(); if (lb.showModal) lb.showModal(); return;
      }
      if (e.target === lb || e.target.closest('[data-close]')) lb.close();
      if (e.target.closest('[data-prev]')) step(-1);
      if (e.target.closest('[data-next]')) step(1);
    });
    document.addEventListener('keydown', function (e) { if (!lb.open) return; if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
  }

  /* copy address */
  var cp = $('#copyAddr');
  if (cp) cp.addEventListener('click', function () {
    var t = cp.getAttribute('data-addr');
    var done = function () { cp.textContent = 'Address copied ✓'; setTimeout(function () { cp.textContent = 'Copy address'; }, 2200); };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(done, done); else done();
  });
})();
