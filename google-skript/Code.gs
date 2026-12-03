/**
 * Sara stars – veza između Google tabele i sajta sarastars3d.github.io
 *
 * Šta radi:
 *  - "Prvo podešavanje" napravi formu za unos figurica i karticu "Boje".
 *  - Posle svakog unosa preko forme (i na svakih 10 minuta) uzme SAMO javna
 *    polja (naziv, cena, status, napomena, slike, boje na stanju) i pošalje ih
 *    u GitHub repozitorijum, u folder katalog/. Interna polja nikad ne izlaze
 *    iz tabele.
 *
 * GitHub token se čuva u "User properties" (vidi ga samo nalog koji je
 * pokrenuo podešavanje), ne u tabeli i ne u kodu.
 */

const CFG = {
  REPO: 'sarastars3d/sarastars3d.github.io',
  BRANCH: 'main',
  DIR: 'katalog',
  LIST_FIGURICE: 'Figurice',
  LIST_BOJE: 'Boje',
  SLIKA_SIRINA: 1200,
};

// Nazivi pitanja u formi = nazivi kolona u tabeli.
const Q = {
  naziv: 'Naziv figurice',
  cena: 'Cena (din)',
  status: 'Status',
  napomena: 'Napomena za kupce',
  slika: 'Slika',
  materijal: 'Materijal (g) – interno',
  vreme: 'Vreme štampe (min) – interno',
  beleska: 'Beleška – interno',
};
const PRIKAZI = 'Prikaži na sajtu';
const STATUSI = ['Dostupno', 'Uskoro'];

/* ---------------------------------------------------------------- meni */

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('⭐ Sara stars')
    .addItem('Objavi katalog sada', 'objaviRucno')
    .addSeparator()
    .addItem('Prvo podešavanje (samo jednom)', 'podesi')
    .addItem('Promeni GitHub token', 'promeniToken')
    .addItem('Ponovo pošalji sve slike', 'ponovoSveSlike')
    .addToUi();
}

/* -------------------------------------------------------- podešavanje */

function podesi() {
  const ss = SpreadsheetApp.getActive();
  const ui = SpreadsheetApp.getUi();
  const sp = PropertiesService.getScriptProperties();
  const up = PropertiesService.getUserProperties();

  if (!up.getProperty('GITHUB_TOKEN')) {
    if (!promeniToken()) return;
  }

  if (!sp.getProperty('DOZVOLJENI')) {
    const r = ui.prompt(
      'Ko sme da dodaje figurice?',
      'Upiši e-mail adrese (Sarinu i svoju), odvojene zarezom. Unosi sa drugih adresa se neće prikazati na sajtu.',
      ui.ButtonSet.OK_CANCEL);
    if (r.getSelectedButton() !== ui.Button.OK) return;
    sp.setProperty('DOZVOLJENI', r.getResponseText().toLowerCase());
  }

  napraviListuBoje_(ss);

  if (!sp.getProperty('FORM_ID')) {
    const form = FormApp.create('Sara stars – nova figurica');
    form.setDescription('Dodaj figuricu u katalog. Polja sa oznakom „interno" ne vide se na sajtu.');
    try {
      form.setEmailCollectionType(FormApp.EmailCollectionType.VERIFIED);
    } catch (e) {
      form.setCollectEmail(true);
    }
    form.addTextItem().setTitle(Q.naziv).setRequired(true);
    form.addTextItem().setTitle(Q.cena)
      .setHelpText('Samo broj, npr. 300. Ostavi prazno ako cena još nije poznata.')
      .setValidation(FormApp.createTextValidation()
        .requireNumberGreaterThanOrEqualTo(0)
        .setHelpText('Upiši samo broj, npr. 300').build());
    form.addMultipleChoiceItem().setTitle(Q.status).setChoiceValues(STATUSI).setRequired(true);
    form.addParagraphTextItem().setTitle(Q.napomena)
      .setHelpText('Npr. „Svetli u mraku" ili „Može u bilo kojoj boji".');
    form.addSectionHeaderItem().setTitle('Interno – ovo se ne vidi na sajtu');
    form.addTextItem().setTitle(Q.materijal);
    form.addTextItem().setTitle(Q.vreme);
    form.addParagraphTextItem().setTitle(Q.beleska);
    form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
    sp.setProperty('FORM_ID', form.getId());

    SpreadsheetApp.flush();
    Utilities.sleep(3000);
    const odgovori = ss.getSheets().filter(s => s.getFormUrl());
    const sh = odgovori[odgovori.length - 1];
    if (sh) {
      sh.setName(CFG.LIST_FIGURICE);
      ss.setActiveSheet(sh);
      ss.moveActiveSheet(1);
    }
  }

  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('naUnosForme').forSpreadsheet(ss).onFormSubmit().create();
  ScriptApp.newTrigger('objaviKatalog').timeBased().everyMinutes(10).create();

  const form = FormApp.openById(sp.getProperty('FORM_ID'));
  ui.alert('Gotovo!',
    'Forma je napravljena. Još jedan korak: otvori formu i dodaj pitanje tipa ' +
    '„File upload" sa nazivom tačno „' + Q.slika + '" (dozvoli samo slike).\n\n' +
    'Link za uređivanje forme:\n' + form.getEditUrl() + '\n\n' +
    'Link za Saru (za popunjavanje):\n' + form.getPublishedUrl(),
    ui.ButtonSet.OK);
}

function napraviListuBoje_(ss) {
  if (ss.getSheetByName(CFG.LIST_BOJE)) return;
  const sh = ss.insertSheet(CFG.LIST_BOJE);
  sh.getRange(1, 1, 1, 3).setValues([['Boja', 'Ima na stanju', 'Kod boje (opciono)']]).setFontWeight('bold');
  sh.getRange(2, 2, 40, 1).insertCheckboxes();
  sh.getRange(2, 1, 4, 3).setValues([
    ['Roze', true, '#FF9EC4'],
    ['Žuta', true, '#FFD84D'],
    ['Bela', true, '#FFFFFF'],
    ['Crna', false, '#222222'],
  ]);
  sh.setFrozenRows(1);
  sh.setColumnWidth(1, 160);
  sh.setColumnWidth(3, 150);
}

function promeniToken() {
  const ui = SpreadsheetApp.getUi();
  const r = ui.prompt('GitHub token',
    'Nalepi GitHub token (fine-grained, samo za repozitorijum sarastars3d.github.io, dozvola Contents: Read and write).',
    ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK || !r.getResponseText().trim()) return false;
  PropertiesService.getUserProperties().setProperty('GITHUB_TOKEN', r.getResponseText().trim());
  return true;
}

/* ------------------------------------------------------------ trigeri */

function naUnosForme(e) {
  const sh = e.range.getSheet();
  const h = zaglavlje_(sh);
  let kol = h.indexOf(PRIKAZI);
  if (kol < 0) {
    kol = sh.getLastColumn();
    sh.getRange(1, kol + 1).setValue(PRIKAZI).setFontWeight('bold');
  }
  const red = e.range.getRow();
  const emailKol = h.findIndex(x => /e-?mail|e-po[sš]t/i.test(x));
  const email = emailKol >= 0 ? String(sh.getRange(red, emailKol + 1).getValue()).toLowerCase().trim() : '';
  const cel = sh.getRange(red, kol + 1);
  cel.insertCheckboxes();
  cel.setValue(dozvoljeni_().indexOf(email) >= 0);
  // Slika na Drive-u ponekad nije odmah spremna; ako ne uspe sad, uspeće za 10 min.
  objaviKatalog();
}

function objaviRucno() {
  const rez = objaviKatalog();
  SpreadsheetApp.getUi().alert(rez || 'Katalog je objavljen. Sajt se osveži za oko minut.');
}

function ponovoSveSlike() {
  PropertiesService.getScriptProperties().deleteProperty('SLIKE');
  PropertiesService.getScriptProperties().deleteProperty('HASH');
  objaviRucno();
}

/* ------------------------------------------------------------- objava */

function objaviKatalog() {
  const token = PropertiesService.getUserProperties().getProperty('GITHUB_TOKEN');
  if (!token) return 'Nema GitHub tokena. Pokreni „Prvo podešavanje" sa tatinog naloga.';
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) return 'Objava je već u toku.';
  try {
    const sp = PropertiesService.getScriptProperties();
    const podaci = procitaj_();
    const objavljene = JSON.parse(sp.getProperty('SLIKE') || '[]');

    const potrebne = [];
    podaci.figurice.forEach(f => f._slike.forEach(id => { if (potrebne.indexOf(id) < 0) potrebne.push(id); }));

    potrebne.forEach(id => {
      if (objavljene.indexOf(id) >= 0) return;
      const blob = slicica_(id);
      if (!blob) return;
      upisi_(CFG.DIR + '/slike/' + id + '.jpg', Utilities.base64Encode(blob.getBytes()), 'Katalog: nova slika', token);
      objavljene.push(id);
    });

    const javno = {
      figurice: podaci.figurice.map(f => ({
        id: f.id,
        naziv: f.naziv,
        cena: f.cena,
        status: f.status,
        napomena: f.napomena,
        slike: f._slike.filter(id => objavljene.indexOf(id) >= 0).map(id => 'slike/' + id + '.jpg'),
      })),
      boje: podaci.boje,
    };
    const tekst = JSON.stringify(javno);
    const hash = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, tekst, Utilities.Charset.UTF_8));
    if (hash !== sp.getProperty('HASH')) {
      javno.azurirano = new Date().toISOString();
      const json = JSON.stringify(javno, null, 2);
      upisi_(CFG.DIR + '/podaci.json', Utilities.base64Encode(json, Utilities.Charset.UTF_8), 'Katalog: ažurirani podaci', token);
      sp.setProperty('HASH', hash);
    }

    // Slike figurica koje su obrisane ili sakrivene skloni sa sajta.
    const ostaju = [];
    objavljene.forEach(id => {
      if (potrebne.indexOf(id) >= 0) ostaju.push(id);
      else obrisi_(CFG.DIR + '/slike/' + id + '.jpg', 'Katalog: uklonjena slika', token);
    });
    sp.setProperty('SLIKE', JSON.stringify(ostaju));
    return '';
  } finally {
    lock.releaseLock();
  }
}

function procitaj_() {
  const ss = SpreadsheetApp.getActive();
  const figurice = [];
  const sh = ss.getSheetByName(CFG.LIST_FIGURICE);
  if (sh && sh.getLastRow() > 1) {
    const v = sh.getDataRange().getValues();
    const h = v[0].map(String);
    const k = ime => h.indexOf(ime);
    const kSlika = h.findIndex(x => x.trim().toLowerCase() === Q.slika.toLowerCase());
    const kEmail = h.findIndex(x => /e-?mail|e-po[sš]t/i.test(x));
    const dozv = dozvoljeni_();
    for (let i = 1; i < v.length; i++) {
      const r = v[i];
      if (!r[0]) continue;
      const naziv = String(k(Q.naziv) >= 0 ? r[k(Q.naziv)] : '').trim();
      if (!naziv) continue;
      const pr = k(PRIKAZI) >= 0 ? r[k(PRIKAZI)] : '';
      const email = kEmail >= 0 ? String(r[kEmail]).toLowerCase().trim() : '';
      if (!(pr === true || (pr === '' && dozv.indexOf(email) >= 0))) continue;
      const cenaRaw = k(Q.cena) >= 0 ? String(r[k(Q.cena)]).replace(/[^\d.,]/g, '').replace(',', '.') : '';
      const slikeTekst = kSlika >= 0 ? String(r[kSlika]) : '';
      const slike = [];
      slikeTekst.replace(/id=([-\w]{10,})/g, (_, id) => { slike.push(id); return _; });
      const status = String(k(Q.status) >= 0 ? r[k(Q.status)] : '').trim();
      figurice.push({
        id: 'f' + new Date(r[0]).getTime(),
        naziv: naziv,
        cena: cenaRaw === '' ? null : Number(cenaRaw),
        status: STATUSI.indexOf(status) >= 0 ? status : 'Dostupno',
        napomena: String(k(Q.napomena) >= 0 ? r[k(Q.napomena)] : '').trim(),
        _slike: slike,
      });
    }
  }
  figurice.reverse(); // najnovije prve

  const boje = [];
  const sb = ss.getSheetByName(CFG.LIST_BOJE);
  if (sb && sb.getLastRow() > 1) {
    sb.getRange(2, 1, sb.getLastRow() - 1, 3).getValues().forEach(r => {
      const naziv = String(r[0]).trim();
      if (!naziv || r[1] !== true) return;
      const hex = /^#[0-9a-f]{6}$/i.test(String(r[2]).trim()) ? String(r[2]).trim() : null;
      boje.push({ naziv: naziv, hex: hex });
    });
  }
  return { figurice: figurice, boje: boje };
}

/* ------------------------------------------------------------- pomoćne */

function zaglavlje_(sh) {
  return sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String);
}

function dozvoljeni_() {
  return (PropertiesService.getScriptProperties().getProperty('DOZVOLJENI') || '')
    .split(/[,;\s]+/).map(s => s.trim()).filter(String);
}

// Umanjena JPEG verzija slike (radi i za HEIC sa iPhone-a). null ako još nije spremna.
function slicica_(id) {
  const auth = { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() };
  const meta = UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/files/' + id + '?fields=thumbnailLink',
    { headers: auth, muteHttpExceptions: true });
  if (meta.getResponseCode() !== 200) return null;
  const link = JSON.parse(meta.getContentText()).thumbnailLink;
  if (!link) return null;
  const r = UrlFetchApp.fetch(link.replace(/=s\d+$/, '=s' + CFG.SLIKA_SIRINA), { headers: auth, muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) return null;
  return r.getBlob();
  // DriveApp.getFileById(id) – ova linija (u komentaru) traži dozvolu za Drive.
}

function gh_(metod, putanja, telo, token) {
  const url = 'https://api.github.com/repos/' + CFG.REPO + '/contents/' +
    putanja.split('/').map(encodeURIComponent).join('/') +
    (metod === 'get' ? '?ref=' + CFG.BRANCH : '');
  const opt = {
    method: metod,
    headers: {
      Authorization: 'Bearer ' + token,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    },
    muteHttpExceptions: true,
  };
  if (telo) { opt.contentType = 'application/json'; opt.payload = JSON.stringify(telo); }
  const r = UrlFetchApp.fetch(url, opt);
  let json = null;
  try { json = JSON.parse(r.getContentText()); } catch (e) {}
  return { kod: r.getResponseCode(), json: json };
}

function upisi_(putanja, base64, poruka, token) {
  const g = gh_('get', putanja, null, token);
  const telo = { message: poruka, content: base64, branch: CFG.BRANCH };
  if (g.kod === 200 && g.json && g.json.sha) telo.sha = g.json.sha;
  const r = gh_('put', putanja, telo, token);
  if (r.kod >= 300) throw new Error('GitHub ' + r.kod + ': ' + JSON.stringify(r.json));
}

function obrisi_(putanja, poruka, token) {
  const g = gh_('get', putanja, null, token);
  if (g.kod !== 200 || !g.json || !g.json.sha) return;
  gh_('delete', putanja, { message: poruka, sha: g.json.sha, branch: CFG.BRANCH }, token);
}
