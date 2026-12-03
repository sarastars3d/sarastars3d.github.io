// Sara stars – strelice i tačkice za figurice sa više slika.
// Upotreba: SaraGalerija(omotac, traka) – omotac je element sa position: relative,
// traka je element koji se skroluje vodoravno i sadrži <img> slike.
(function () {
  var css =
    '.gal-btn{position:absolute;top:50%;transform:translateY(-50%);width:44px;height:44px;border-radius:50%;border:0;' +
    'background:rgba(255,255,255,.92);color:#6447B8;box-shadow:0 1px 5px rgba(58,35,51,.3);display:flex;align-items:center;' +
    'justify-content:center;cursor:pointer;z-index:2;padding:0}' +
    '.gal-btn:hover{background:#fff}.gal-btn:focus-visible{outline:3px solid #6447B8;outline-offset:2px}' +
    '.gal-btn[hidden]{display:none}.gal-prev{left:8px}.gal-next{right:8px}.gal-btn svg{width:22px;height:22px}' +
    '.gal-tacke{position:absolute;left:0;right:0;bottom:10px;display:flex;justify-content:center;gap:7px;z-index:2;pointer-events:none}' +
    '.gal-tacke span{width:9px;height:9px;border-radius:50%;background:rgba(255,255,255,.85);box-shadow:0 0 0 1px rgba(58,35,51,.35)}' +
    '.gal-tacke span.akt{background:#6447B8;box-shadow:none}';
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  var strelica = function (d) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" ' +
      'stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
  };

  window.SaraGalerija = function (omotac, traka) {
    var slike = traka.querySelectorAll('img');
    var n = slike.length;
    if (n < 2) return;

    var nazad = document.createElement('button');
    nazad.type = 'button';
    nazad.className = 'gal-btn gal-prev';
    nazad.setAttribute('aria-label', 'Prethodna slika');
    nazad.innerHTML = strelica('M15 6l-6 6 6 6');
    var napred = document.createElement('button');
    napred.type = 'button';
    napred.className = 'gal-btn gal-next';
    napred.setAttribute('aria-label', 'Sledeća slika');
    napred.innerHTML = strelica('M9 6l6 6-6 6');
    var tacke = document.createElement('div');
    tacke.className = 'gal-tacke';
    tacke.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < n; i++) tacke.appendChild(document.createElement('span'));
    omotac.appendChild(nazad);
    omotac.appendChild(napred);
    omotac.appendChild(tacke);

    function trenutna() {
      var w = traka.clientWidth || 1;
      return Math.max(0, Math.min(n - 1, Math.round(traka.scrollLeft / w)));
    }
    function idi(i) {
      i = Math.max(0, Math.min(n - 1, i));
      traka.scrollTo({ left: i * traka.clientWidth, behavior: 'smooth' });
    }
    function osvezi() {
      var i = trenutna();
      nazad.hidden = i === 0;
      napred.hidden = i === n - 1;
      for (var k = 0; k < n; k++) tacke.children[k].className = k === i ? 'akt' : '';
    }
    nazad.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); idi(trenutna() - 1); });
    napred.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); idi(trenutna() + 1); });
    var ceka = false;
    traka.addEventListener('scroll', function () {
      if (ceka) return;
      ceka = true;
      requestAnimationFrame(function () { ceka = false; osvezi(); });
    }, { passive: true });
    window.addEventListener('resize', osvezi);
    osvezi();
  };
})();
