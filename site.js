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
  // Prices for the visitor's country, from /prices (worker.js). Every figure is
  // calculated from them; without them the plans show no numbers at all.
  var plans = document.getElementById('plans'), pick = document.getElementById('store-pick');
  if (plans && window.fetch) {
    var q = /[?&]country=([A-Za-z]{2})\b/.exec(location.search);
    fetch('/prices' + (q ? '?country=' + q[1] : '')).then(function (r) { return r.ok ? r.json() : null; }).then(function (data) {
      if (!data) return;
      var t = JSON.parse(plans.dataset.texts), MONTHS = { monthly: 1, sixMonth: 6, annual: 12 }, KEYS = Object.keys(MONTHS);
      var show = function (store) {
        var p = data[store], cur = p[0], month = p[1];
        var money = function (n, whole) {
          var o = { style: 'currency', currency: cur };
          if (whole && n % 1 === 0) o.minimumFractionDigits = o.maximumFractionDigits = 0;
          return new Intl.NumberFormat(t.loc, o).format(n);
        };
        var best = null;
        KEYS.forEach(function (k, i) { if (p[i + 1] != null && (!best || p[i + 1] / MONTHS[k] < best.v)) best = { k: k, v: p[i + 1] / MONTHS[k] }; });
        KEYS.forEach(function (k, i) {
          var card = plans.querySelector('[data-plan=' + k + ']'), total = p[i + 1], n = MONTHS[k];
          card.hidden = total == null;
          if (total == null) return;
          var parts = t.perMonth.split('{price}'), b = document.createElement('b'), el = card.querySelector('.price');
          b.textContent = money(total / n, n === 1);
          el.textContent = ''; el.append(parts[0], b, parts[1] || '');
          card.querySelector('.per').textContent = n > 1 ? money(total, true) + ', ' + t[k] : '';
          var pop = card.querySelector('.pop'), save = card.querySelector('.save');
          if (pop) pop.hidden = best.k !== k;
          if (save) {
            // Rounded down, like in the app.
            var pct = Math.floor((1 - total / n / month) * 100 + 1e-9);
            save.hidden = !(pct > 0);
            save.textContent = t.save.replace('{percent}', new Intl.NumberFormat(t.loc).format(pct));
          }
        });
        pick.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.store === store); });
      };
      var both = data.apple && data.google;
      pick.hidden = !both;
      pick.addEventListener('click', function (e) { var s = e.target.dataset.store; if (s) show(s); });
      show(both ? (/Android/i.test(navigator.userAgent) ? 'google' : 'apple') : data.apple ? 'apple' : 'google');
    }).catch(function () {});
  }

  var nav = document.querySelector('nav');
  function onScroll() { nav.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();
