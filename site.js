(function () {
  // Remember a chosen language, so "/" does not send the visitor elsewhere.
  document.querySelectorAll('[data-lang]').forEach(function (a) {
    a.addEventListener('click', function () { try { localStorage.setItem('lang', a.dataset.lang); } catch (e) {} });
  });
  var menu = document.querySelector('.lang');
  document.addEventListener('click', function (e) { if (!menu.contains(e.target)) menu.open = false; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') menu.open = false; });

  var els = document.querySelectorAll('.row, .card, .plan, .legal-card, .cta');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
      });
    }, { threshold: 0.08 });
    els.forEach(function (el) { el.setAttribute('data-reveal', ''); io.observe(el); });
  }
  var nav = document.querySelector('nav');
  function onScroll() { nav.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();
