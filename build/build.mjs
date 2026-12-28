// Writes index.html (English), <lang>/index.html (25 languages) and sitemap.xml.
//   node build/build.mjs
// Texts: texts.txt (22 lines per language) and strings.json (import.mjs). Legal texts exist in English only.
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
const read = f => readFileSync(new URL(f, import.meta.url), 'utf8').replaceAll('\r', '');
const SITE = 'https://micromacronutrilabs.com', APPLE = 'https://apps.apple.com/app/id6762547442';
const PLAY = 'https://play.google.com/store/apps/details?id=com.martinfabian.micro_macro_tracker';
const NAMES = {en: 'English', de: 'Deutsch', fr: 'Français', es: 'Español', pt: 'Português', it: 'Italiano', nl: 'Nederlands', nb: 'Norsk', fi: 'Suomi',
    pl: 'Polski', cs: 'Čeština', sk: 'Slovenčina', hu: 'Magyar', sr: 'Srpski', ru: 'Русский', tr: 'Türkçe', id: 'Bahasa Indonesia', ms: 'Bahasa Melayu',
    vi: 'Tiếng Việt', th: 'ไทย', hi: 'हिन्दी', ja: '日本語', ko: '한국어', zh: '中文', ar: 'العربية', fa: 'فارسی'};
const HREF = {pt: 'pt-BR', sr: 'sr-Latn', zh: 'zh-Hans'};
const K = 'features pricing download badge lead note stat1 stat2 stat3 stat4 eyebrow diffTitle diffSub restTitle priceTitle priceSub includes fine ctaTitle ctaSub contact legalNote'.split(' ');
const S = JSON.parse(read('strings.json')), T = {};
for (const b of read('texts.txt').split(/^=== /m).slice(1)) {
    const [lang, ...l] = b.trim().split('\n');
    if (l.length !== K.length) throw new Error(`${lang}: ${l.length} lines`);
    T[lang] = Object.fromEntries(K.map((k, i) => [k, l[i]]));
}
const langs = Object.keys(NAMES);
for (const l of langs) if (!T[l] || !S[l]) throw new Error(`${l}: texts missing`);
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const path = l => l === 'en' ? '/' : `/${l}/`;
const css = read('site.css'), legal = read('legal.html');

// screenshot file → section text it illustrates
const LOCAL = [[8, 3], [4, 2], [7, 5]], REST = [[2, 0], [3, 4], [5, 1], [6, 6]];
const ICONS = {
    db: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
    chart: '<path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/>',
    sync: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
};
const stores = `<div class="stores">
        <a href="${APPLE}" class="btn-store"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/></svg>App Store</a>
        <a href="${PLAY}" class="btn-store"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#34A853" d="M3.6 1.8 13.4 12l-9.8 10.2c-.4-.2-.6-.7-.6-1.2V3c0-.5.2-1 .6-1.2z"/><path fill="#FBBC04" d="m17 8.4-3.6 3.6L17 15.6l4.2-2.4c.9-.5.9-1.9 0-2.4z"/><path fill="#EA4335" d="M13.4 12 3.6 22.2c.3.2.8.2 1.3 0L17 15.6z"/><path fill="#4285F4" d="M13.4 12 17 8.4 4.9 1.8c-.5-.3-1-.2-1.3 0z"/></svg>Google Play</a>
      </div>`;

function page(lang) {
    const t = Object.fromEntries(Object.entries(T[lang]).map(([k, v]) => [k, esc(v)])), s = S[lang], a = s.app;
    const code = HREF[lang] ?? lang, en = lang === 'en', rtl = lang === 'ar' || lang === 'fa';
    const loc = lang === 'ar' ? 'ar-u-nu-latn' : code;
    const num = n => new Intl.NumberFormat(loc, {useGrouping: 'always'}).format(n);
    const shot = (n, alt, lazy = true) => {
        const f = `/img/shots/${lang}/${n}.webp`;
        if (!existsSync(new URL(`..${f}`, import.meta.url))) throw new Error(`${f} missing`);
        return `<img src="${f}" alt="${esc(alt)}" width="540" height="960"${lazy ? ' loading="lazy"' : ''} />`;
    };
    const rows = list => list.map(([n, i]) => `<div class="row">
        <div class="row-text"><h3>${esc(s.sections[i][0])}</h3><p>${esc(s.sections[i][1])}</p></div>
        <div class="row-shot">${shot(n, s.sections[i][0])}</div>
      </div>`).join('\n      ');
    const card = (ico, i) => `<div class="card"><div class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[ico]}</svg></div><h3>${esc(s.sections[i][0])}</h3><p>${esc(s.sections[i][1])}</p></div>`;
    const h1 = esc(s.head).replace(/\*(.+?)\*/, '<em>$1</em>'), plain = s.head.replaceAll('*', '');
    const title = `${s.title} – ${plain}`, url = SITE + path(lang);
    const ld = {'@context': 'https://schema.org', '@type': 'MobileApplication', name: s.title, alternateName: 'Micro Macro Tracker', operatingSystem: 'Android, iOS',
        applicationCategory: 'HealthApplication', inLanguage: code, url, downloadUrl: [PLAY, APPLE], image: `${SITE}/icon.png`, description: T[lang].lead,
        featureList: s.sections.map(([h, d]) => `${h}: ${d}`),
        offers: {'@type': 'Offer', price: '0', priceCurrency: 'EUR', description: `${T[lang].note}. ${T[lang].fine}`},
        publisher: {'@type': 'Organization', name: 'Micro Macro Nutri Labs', url: `${SITE}/`}};
    return `<!DOCTYPE html>
<html lang="${code}"${rtl ? ' dir="rtl"' : ''}>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <!-- Generated by build/build.mjs: edit the files in build/, not this one. -->
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(s.short)}" />
  <meta name="theme-color" content="#0F4C3A" />
  <link rel="icon" href="/icon.png" />
  <link rel="canonical" href="${url}" />
${langs.map(l => `  <link rel="alternate" hreflang="${HREF[l] ?? l}" href="${SITE}${path(l)}" />`).join('\n')}
  <link rel="alternate" hreflang="x-default" href="${SITE}/" />
  <link rel="alternate" type="text/markdown" title="llms.txt" href="/llms.txt" />
  <meta name="apple-itunes-app" content="app-id=6762547442" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Micro Macro" />
  <meta property="og:title" content="${esc(plain)}" />
  <meta property="og:description" content="${esc(s.short)}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:image" content="${SITE}/img/social.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>${en ? `
  <script>
    // First visit to the bare address: go to the browser's language, unless one was chosen before.
    (function () {
      try {
        if (location.hash || localStorage.getItem('lang')) return;
        var have = ${JSON.stringify(langs)}, want = navigator.languages || [navigator.language];
        for (var i = 0; i < want.length; i++) {
          var l = want[i].toLowerCase().split('-')[0];
          if (l === 'no' || l === 'nn') l = 'nb';
          if (l === 'en') return;
          if (have.indexOf(l) > -1) { location.replace('/' + l + '/' + location.search); return; }
        }
      } catch (e) {}
    })();
  </script>` : ''}
  <link rel="stylesheet" href="/site.css" />
</head>
<body>

<nav>
  <div class="wrap nav-inner">
    <a href="${path(lang)}" class="nav-brand"><img src="/icon.png" alt="" width="30" height="30" /> Micro Macro</a>
    <ul class="nav-links">
      <li class="hide-mobile"><a href="#features">${t.features}</a></li>
      <li class="hide-mobile"><a href="#pricing">${t.pricing}</a></li>
      <li><details class="lang"><summary><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/></svg><span>${NAMES[lang]}</span></summary>
        <div class="lang-menu">${langs.map(l => `<a href="${path(l)}" lang="${HREF[l] ?? l}" data-lang="${l}"${l === lang ? ' aria-current="page"' : ''}>${NAMES[l]}</a>`).join('')}</div></details></li>
      <li class="hide-mobile"><a href="#download" class="nav-cta">${t.download}</a></li>
    </ul>
  </div>
</nav>

<header class="hero" id="download">
  <div class="wrap hero-grid">
    <div>
      <div class="badge">${t.badge}</div>
      <h1>${h1}</h1>
      <p class="lead">${t.lead}</p>
      ${stores}
      <p class="hero-note">${t.note}</p>
    </div>
    <div class="hero-shots" aria-hidden="true">
      ${shot(4, '', false)}
      ${shot(2, '', false)}
    </div>
  </div>
  <div class="wrap">
    <div class="strip">
      <div><b>${num(40)}+</b><span>${t.stat1}</span></div>
      <div><b>~${num(8000)}</b><span>${t.stat2}</span></div>
      <div><b>${num(langs.length)}</b><span>${t.stat3}</span></div>
      <div><b>${num(3)}</b><span>${t.stat4}</span></div>
    </div>
  </div>
</header>

<main>
<section class="block" id="features">
  <div class="wrap">
    <div class="center">
      <div class="eyebrow">${t.eyebrow}</div>
      <h2>${t.diffTitle}</h2>
      <p class="sub">${t.diffSub}</p>
    </div>
    <div class="rows">
      ${rows(LOCAL)}
    </div>
  </div>
</section>

<section class="block" style="padding-top:0">
  <div class="wrap">
    <div class="center"><h2>${t.restTitle}</h2></div>
    <div class="tiles">
      ${rows(REST)}
    </div>
    <div class="grid">
      ${card('db', 7)}
      ${card('chart', 8)}
      ${card('sync', 9)}
    </div>
  </div>
</section>

<section class="block" id="pricing" style="padding-top:0">
  <div class="wrap">
    <div class="center">
      <h2>${t.priceTitle}</h2>
      <p class="sub">${t.priceSub}</p>
    </div>
    <div class="store-pick" id="store-pick" hidden><button type="button" data-store="apple">App Store</button><button type="button" data-store="google">Google Play</button></div>
    <div class="plans" id="plans" data-texts="${esc(JSON.stringify({loc, perMonth: a.perMonth, save: a.save, sixMonth: a.billedSix, annual: a.billedAnnual}))}">
      <div class="plan" data-plan="monthly"><div class="name">${esc(a.monthly)}</div><div class="price"></div><div class="per"></div></div>
      <div class="plan" data-plan="sixMonth"><div class="name">${esc(a.sixMonth)}</div><div class="price"></div><div class="per"></div><span class="save" hidden></span></div>
      <div class="plan featured" data-plan="annual"><span class="pop" hidden>${esc(a.best)}</span><div class="name">${esc(a.annual)}</div><div class="price"></div><div class="per"></div><span class="save" hidden></span></div>
    </div>
    <p class="fine">${t.includes} ${t.fine}</p>
  </div>
</section>

<section class="block" style="padding-top:0">
  <div class="wrap">
    <div class="cta">
      <h2>${t.ctaTitle}</h2>
      <p>${t.ctaSub}</p>
      ${stores}
    </div>
  </div>
</section>
</main>

${en ? legal : ''}
<footer>
  <div class="wrap">
    <p class="foot-links">
      <a href="${en ? '' : '/'}#privacy-policy">${esc(a.privacy)}</a>
      <a href="${en ? '' : '/'}#terms-of-use">${esc(a.terms)}</a>
      <a href="${en ? '' : '/'}#impressum">Impressum</a>
      <a href="/account-deletion.html">${esc(a.del)}</a>
      <a href="mailto:info@micromacronutrilabs.com">${t.contact}</a>
    </p>${en ? '' : `
    <p>${t.legalNote}</p>`}
    <p class="foot-langs">${langs.map(l => `<a href="${path(l)}" lang="${HREF[l] ?? l}" data-lang="${l}">${NAMES[l]}</a>`).join(' ')}</p>
    <p>&copy; 2026 Micro Macro Nutri Labs</p>
  </div>
</footer>

<script src="/site.js"></script>
</body>
</html>
`;
}
const out = f => new URL(`../${f}`, import.meta.url);
for (const l of langs) {
    if (l !== 'en') mkdirSync(out(`${l}/`), {recursive: true});
    writeFileSync(out(l === 'en' ? 'index.html' : `${l}/index.html`), page(l));
}
writeFileSync(out('site.css'), css);
const alt = langs.map(l => `<xhtml:link rel="alternate" hreflang="${HREF[l] ?? l}" href="${SITE}${path(l)}"/>`).join('');
writeFileSync(out('sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${langs.map(l => `  <url><loc>${SITE}${path(l)}</loc>${alt}</url>`).join('\n')}
${['privacy-policy.html', 'terms.html', 'account-deletion.html', 'llms.txt'].map(f => `  <url><loc>${SITE}/${f}</loc></url>`).join('\n')}
</urlset>
`);
console.log(langs.length, 'pages');
