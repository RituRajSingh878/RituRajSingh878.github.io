(function () {
  var header = document.querySelector('.site-header');
  var onScroll = function () { header && header.classList.toggle('scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Tabs: keyboard support and a shareable URL hash per tab (e.g. /#cipherlens).
  var tablist = document.querySelector('[role="tablist"]');
  if (tablist) {
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));
    var select = function (tab, push) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on);
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (push) history.replaceState(null, '', '#' + tab.dataset.hash);
    };
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(tab, true); });
      tab.addEventListener('keydown', function (e) {
        var next = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null;
        if (next === null) return;
        e.preventDefault();
        var t = tabs[(next + tabs.length) % tabs.length];
        t.focus(); select(t, true);
      });
    });
    var fromHash = function () {
      var h = location.hash.slice(1);
      var match = tabs.filter(function (t) { return t.dataset.hash === h; })[0];
      if (match) {
        select(match, false);
        var projects = document.getElementById('projects');
        projects.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
        projects.scrollIntoView({ behavior: 'instant' });
      }
    };
    window.addEventListener('hashchange', fromHash);
    fromHash();
  }

  // Highlight the section in view.
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="/#"]'));
  var sections = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(2)); }).filter(Boolean);
  if (sections.length && 'IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '/#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
  }

  // Gentle fade-in as sections enter.
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  // Expand the updates timeline.
  document.querySelectorAll('.show-all').forEach(function (btn) {
    var wrap = document.getElementById(btn.dataset.target);
    if (!wrap) return;
    if (wrap.scrollHeight <= wrap.clientHeight + 4) { wrap.classList.add('open'); btn.hidden = true; return; }
    btn.addEventListener('click', function () {
      var open = wrap.classList.toggle('open');
      btn.setAttribute('aria-expanded', open);
      btn.textContent = open ? 'Show fewer' : 'Show all updates';
    });
  });
})();
