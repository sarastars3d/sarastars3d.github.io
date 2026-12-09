// Pravi gotov sajt u folderu _site/:
//  - kopira sve fajlove sajta (bez .github, scripts, google-skript)
//  - za svaku figuricu iz katalog/podaci.json pravi stranicu katalog/f/<id>/
//    sa Open Graph podacima, da Viber/WhatsApp u pregledu linka prikažu
//    sliku i naziv figurice.
// Pokreće ga GitHub Actions (.github/workflows/sajt.yml). Bez npm paketa.

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT = path.join(ROOT, '_site');
const SAJT = 'https://sarastars3d.github.io';
const PRESKOCI = new Set(['.git', '.github', '_site', 'scripts', 'google-skript', 'node_modules']);

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

function kopiraj(izvor, cilj, vrh) {
  for (const ime of fs.readdirSync(izvor)) {
    if (vrh && (PRESKOCI.has(ime) || ime.startsWith('.'))) continue;
    const a = path.join(izvor, ime);
    const b = path.join(cilj, ime);
    if (fs.statSync(a).isDirectory()) {
      fs.mkdirSync(b, { recursive: true });
      kopiraj(a, b, false);
    } else {
      fs.copyFileSync(a, b);
    }
  }
}
kopiraj(ROOT, OUT, true);

const esc = (s) => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const cenaTekst = (f) => {
  if (typeof f.cena === 'number' && !Number.isNaN(f.cena)) {
    return f.cena.toLocaleString('sr-RS') + ' din';
  }
  return f.status === 'Uskoro' ? 'Uskoro u ponudi' : '';
};

let podaci = { figurice: [] };
try {
  podaci = JSON.parse(fs.readFileSync(path.join(ROOT, 'katalog', 'podaci.json'), 'utf8'));
} catch (e) {
  console.warn('Nema katalog/podaci.json, pravim sajt bez stranica figurica.');
}

const figurice = Array.isArray(podaci.figurice) ? podaci.figurice : [];
const boje = (Array.isArray(podaci.boje) ? podaci.boje : []).filter((b) => b && b.naziv);
const bojeHtml = boje.length ? `
  <h2>Boje koje Sara trenutno ima</h2>
  <div class="boje">
    ${boje.map((b) => `<div class="boja"><span class="krug"${typeof b.hex === 'string' && /^#[0-9a-f]{6}$/i.test(b.hex) ? ` style="background:${b.hex}"` : ''}></span><span>${esc(b.naziv)}</span></div>`).join('\n    ')}
  </div>` : '';
let broj = 0;
for (const f of figurice) {
  const id = String(f.id || '');
  if (!/^[\w-]+$/.test(id)) continue;
  const slike = (Array.isArray(f.slike) ? f.slike : []).filter((s) => /^slike\/[-\w]+\.jpg$/.test(s));
  const cena = cenaTekst(f);
  const opis = [cena, f.napomena].filter(Boolean).join(' · ') || '3D figurica iz Sarine radionice';
  const url = `${SAJT}/katalog/f/${id}/`;
  const ogSlika = slike.length ? `${SAJT}/katalog/${slike[0]}` : `${SAJT}/og.png`;
  const html = stranica({ f, id, slike, cena, opis, url, ogSlika });
  const dir = path.join(OUT, 'katalog', 'f', id);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  broj++;
}
console.log(`Sajt je spreman u _site/ (${broj} stranica figurica).`);

function stranica({ f, id, slike, cena, opis, url, ogSlika }) {
  const naziv = esc(f.naziv);
  const slikeHtml = slike.length
    ? slike.map((s, i) => `<div class="slajd"><img src="../../${esc(s)}" alt="${naziv}${slike.length > 1 ? ' – slika ' + (i + 1) : ''}"${i ? ' loading="lazy"' : ''}></div>`).join('\n      ')
    : '<div class="slajd"><img class="bez" src="../../../maskota.svg" alt=""></div>';
  return `<!doctype html>
<html lang="sr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${naziv} – Sara stars</title>
<meta name="description" content="${esc(opis)}">
<link rel="canonical" href="${esc(url)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Sara stars">
<meta property="og:title" content="${naziv} – Sara stars">
<meta property="og:description" content="${esc(opis)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(ogSlika)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../../../maskota.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;700;800&display=swap" rel="stylesheet">
<style>
  :root { --pink: #C2417A; --pink-soft: #93E0DB; --purple: #6447B8; --yellow: #FFD84D; --ink: #3A2333; --muted: #6B5A66; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: Nunito, system-ui, sans-serif; color: var(--ink); background: var(--pink-soft); line-height: 1.45; }
  .wrap { max-width: 640px; margin: 0 auto; padding: 16px 16px 40px; }
  .top { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 14px; }
  .top img { width: 150px; height: auto; display: block; }
  a.nazad { color: var(--purple); font-weight: 700; text-decoration: none; padding: 10px 4px; }
  a.nazad:hover { text-decoration: underline; }
  .card { background: #fff; border: 2px solid #C9EFEB; border-radius: 24px; overflow: hidden; }
  .galerija { position: relative; }
  .slike::-webkit-scrollbar { display: none; }
  .slike { scrollbar-width: none; position: relative; aspect-ratio: 4 / 5; background: #E6DCFF; display: flex; overflow-x: auto; scroll-snap-type: x mandatory; }
  .slajd { flex: 0 0 100%; width: 100%; height: 100%; padding: 16px; display: flex; align-items: center; justify-content: center; scroll-snap-align: start; }
  .slajd img { display: block; max-width: 100%; max-height: 100%; width: auto; height: auto; border-radius: 12px; }
  .slajd img.bez { width: 56%; border-radius: 0; }
  .vise { position: absolute; right: 12px; bottom: 12px; background: rgba(58, 35, 51, .75); color: #fff; font-size: 14px; padding: 3px 12px; border-radius: 999px; pointer-events: none; }
  .badge { position: absolute; left: 12px; top: 12px; background: var(--yellow); font-weight: 700; font-size: 15px; padding: 4px 14px; border-radius: 999px; }
  .body { padding: 18px 20px 22px; display: flex; flex-direction: column; gap: 8px; }
  h1 { margin: 0; font-weight: 800; font-size: 28px; line-height: 1.2; }
  .cena { font-weight: 700; font-size: 22px; color: var(--purple); }
  .napomena { margin: 0; font-size: 17px; color: var(--muted); white-space: pre-line; }
  .dugmad { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 10px; }
  .btn { font: inherit; font-weight: 700; display: inline-flex; align-items: center; gap: 8px; border-radius: 999px; padding: 10px 18px; min-height: 44px; cursor: pointer; text-decoration: none; border: 2px solid var(--purple); }
  .btn.glavno { background: var(--purple); color: #fff; }
  .btn.sporedno { background: #fff; color: var(--purple); }
  .btn svg { width: 18px; height: 18px; }
  .savet { text-align: center; color: var(--muted); font-size: 15px; margin-top: 18px; }
  h2 { font-weight: 800; font-size: 24px; color: var(--pink); margin: 32px 0 14px; text-align: center; }
  .boje { display: flex; flex-wrap: wrap; justify-content: center; gap: 14px; }
  .boja { display: flex; flex-direction: column; align-items: center; gap: 6px; width: 84px; text-align: center; font-size: 15px; }
  .krug { width: 54px; height: 54px; border-radius: 50%; border: 2px solid #D9C4CF; background: #fff; }
  .toast { position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%) translateY(120px); background: var(--ink); color: #fff; padding: 10px 18px; border-radius: 999px; font-size: 15px; transition: transform .25s; }
  .toast.vidljiv { transform: translateX(-50%) translateY(0); }
  @media (prefers-reduced-motion: reduce) { .toast { transition: none; } }
</style>
</head>
<body>
<div class="wrap">
  <div class="top">
    <a href="../../../"><img src="../../../logo.svg" alt="Sara stars – ceo katalog"></a>
    <a class="nazad" href="../../../">← Ceo katalog</a>
  </div>
  <article class="card">
    <div class="galerija">
      <div class="slike">
      ${slikeHtml}
      </div>
      ${f.status === 'Uskoro' ? '<span class="badge">Uskoro</span>' : ''}
    </div>
    <div class="body">
      <h1>${naziv}</h1>
      ${cena ? `<div class="cena">${esc(cena)}</div>` : ''}
      ${f.napomena ? `<p class="napomena">${esc(f.napomena)}</p>` : ''}
      <div class="dugmad">
        <button class="btn glavno" type="button" id="podeli">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>
          Podeli
        </button>
        <a class="btn sporedno" href="../../../">Pogledaj sve figurice</a>
      </div>
    </div>
  </article>
  <p class="savet">Sviđa ti se? Javi Sari ili joj pošalji ovaj link!</p>${bojeHtml}
</div>
<div class="toast" id="toast" role="status"></div>
<script src="../../../galerija.js"></script>
<script>
(function () {
  if (window.SaraGalerija) window.SaraGalerija(document.querySelector('.galerija'), document.querySelector('.slike'));
  var naziv = ${JSON.stringify(String(f.naziv || '')).replace(/</g, '\\u003c')};
  var url = ${JSON.stringify(url).replace(/</g, '\\u003c')};
  function toast(t) {
    var el = document.getElementById('toast');
    el.textContent = t; el.classList.add('vidljiv');
    setTimeout(function () { el.classList.remove('vidljiv'); }, 2500);
  }
  document.getElementById('podeli').addEventListener('click', function () {
    try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: 'podeli-' + ${JSON.stringify(id)}, title: 'Podeli: ' + naziv, event: true, referrer: 'Podeli (sa stranice figurice)', no_session: true }); } catch (e) {}
    var tekst = 'Vidi ovu figuricu iz Sarine 3D radionice: ' + naziv + '! ⭐';
    if (navigator.share) { navigator.share({ title: naziv + ' – Sara stars', text: tekst, url: url }).catch(function () {}); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(tekst + ' ' + url).then(function () { toast('Link je kopiran – nalepi ga drugaru!'); },
        function () { prompt('Kopiraj ovaj link:', url); });
    } else { prompt('Kopiraj ovaj link:', url); }
  });
})();
</script>
<script data-goatcounter="https://sarastars3d.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>
</body>
</html>
`;
}
