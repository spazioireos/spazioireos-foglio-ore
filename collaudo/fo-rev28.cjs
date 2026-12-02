// fo-rev28 — quadratura dei centesimi nelle tabelle dell'admin (Christian, 02/12/2026: «Nu* per main rev28, applica 1»).
// Ogni riga si arrotonda per conto suo; i centesimi che separano la somma delle righe dal totale vanno sulla riga più grande
// (uno per riga se sono più d'uno). Confronto con la rev 27 in /fo27/. SOLO DATI INVENTATI.
// Uso: NODE_PATH=/opt/node-tools/node_modules node collaudo/fo-rev28.cjs
const H = require('./fo-a00-comune.cjs');
const { c } = H;
const U27 = H.URL.replace('/fo/', '/fo27/');
const venti = { t1f: '09:00', t1t: '09:20' };              // 20 minuti = 0,3333 h → 0,33
// ROSSI: set, ott, nov 2026 un giorno da 20 minuti sul 1° servizio; dic 2026 20 minuti su ciascuno di due servizi
const docs = Object.assign({},
  H.ts('WRK00001', 2026, 9, 0, { 3: venti }), H.ts('WRK00001', 2026, 10, 0, { 5: venti }), H.ts('WRK00001', 2026, 11, 0, { 4: venti }),
  H.ts('WRK00001', 2026, 12, 0, { 1: venti }), H.ts('WRK00001', 2026, 12, 1, { 2: venti }, { mansione: 'Insegnante/Istruttore' }),
  // VERDI: due mesi da 1 ora tonda → nessun centesimo da sistemare (la colonna deve restare identica alla rev 27)
  H.ts('WRK00002', 2026, 9, 0, { 3: { t1f: '09:00', t1t: '10:00' } }), H.ts('WRK00002', 2026, 10, 0, { 3: { t1f: '09:00', t1t: '10:00' } }));
const ADM = H.u('ADMIN0001', H.ADMIN, 'admin', 'AMMINISTRAZIONE', 'PROVA');
const UT = [H.u('WRK00001', 'rossi@esempio.it', 'worker', 'ROSSI', 'MARIO'), H.u('WRK00002', 'verdi@esempio.it', 'worker', 'VERDI', 'LUCA')];
const n = s => (!s || s === '—') ? 0 : Math.round(parseFloat(s.replace(/\./g, '').replace(',', '.')) * 100);
async function apri(browser, url, L) {
  const t = await H.apri(browser, H.seme('r28' + url.length + L, [ADM].concat(UT), docs), { viewport: { width: L, height: 900 }, url, oggi: '2027-01-10T10:00:00' });
  await H.entra(t, H.ADMIN); await t.page.waitForTimeout(800); return t;
}
const vai = async (p, o, a) => { await p.evaluate(o => { Object.assign(as, o); renderAdmin(); }, o); await p.waitForFunction(a => document.getElementById('app-main').innerText.includes(a), a, { timeout: 30000 }).catch(() => {}); await p.waitForTimeout(700); };
const quadro = (p) => p.$$eval('table.qtbl tbody tr', rs => rs.map(r => [...r.querySelectorAll('td')].map(x => x.innerText.trim())));
const annuale = (p) => p.$$eval('#app-main table.sum-tbl tr', rs => rs.map(r => [...r.querySelectorAll('td')].map(x => x.innerText.trim())).filter(x => x.length));
(async () => {
  const browser = await H.chromium.launch();
  for (const [ver, url] of [['27', U27], ['28', H.URL]]) {
    const t = await apri(browser, url, 1280); const p = t.page;
    await vai(p, { view: 'quadro', year: 2026 }, 'ANNO'); await p.waitForSelector('table.qtbl tbody tr', { timeout: 30000 }).catch(() => {});
    const q = await quadro(p); const r = q.find(x => x[0] === 'ROSSI MARIO') || [], v = q.find(x => x[0] === 'VERDI LUCA') || [];
    const mesi = r.slice(1, 13), somma = mesi.reduce((s, x) => s + n(x), 0), anno = n(r[13]);
    if (ver === '27') c('Q00', 'rev 27, Quadro civile 2026 di ROSSI', 'mesi 0,33·0,33·0,33·0,67 = 1,66 e ANNO 1,67 (il difetto)', mesi.slice(8).join(' ') + ' | ANNO ' + r[13], somma === 166 && anno === 167);
    else {
      c('Q01', 'Quadro civile 2026 di ROSSI: i mesi sommano all\'ANNO', 'somma = ANNO = 1,67, il centesimo sul mese più grande (dic 0,68)', mesi.slice(8).join(' ') + ' | ANNO ' + r[13], somma === 167 && anno === 167 && mesi[11] === '0,68' && mesi[8] === '0,33');
      c('Q02', 'Quadro civile 2026 di VERDI (ore tonde)', 'identico alla rev 27: 1,00 · 1,00 · ANNO 2,00', v.slice(9, 11).join(' ') + ' | ANNO ' + v[13], v[9] === '1,00' && v[10] === '1,00' && v[13] === '2,00');
      await vai(p, { view: 'quadroSc', scolYear: 2026 }, 'ANNO'); await p.waitForSelector('table.qtbl tbody tr', { timeout: 30000 }).catch(() => {});
      const qs = await quadro(p); const rs = qs.find(x => x[0] === 'ROSSI MARIO') || [];
      const ss = rs.slice(1, 13).reduce((s, x) => s + n(x), 0);
      c('Q03', 'Quadro scolastico 2026/27 di ROSSI', 'somma dei mesi = ANNO = 1,67', rs.slice(1, 5).join(' ') + ' | ANNO ' + rs[13], ss === 167 && n(rs[13]) === 167);
    }
    // Anno civile dell'operatore: mesi e servizi
    await vai(p, { view: 'worker', uid: 'WRK00001', name: 'ROSSI MARIO', subTab: 'civile', year: 2026 }, 'Totale');
    const a = await annuale(p); const mrow = a.filter(x => /^(Gen|Feb|Mar|Apr|Mag|Giu|Lug|Ago|Set|Ott|Nov|Dic)/i.test(x[0]));
    const srow = a.filter(x => x[0].startsWith('↳')); const tot = a.find(x => x[0] === 'Totale') || [];
    const sO = mrow.reduce((s, x) => s + n(x[1]), 0), sT = mrow.reduce((s, x) => s + n(x[6]), 0);
    const dic = mrow.find(x => /^Dic/i.test(x[0])) || [], sv = srow.slice(-2);
    if (ver === '27') c('A00', 'rev 27, Anno civile di ROSSI', 'mesi 1,66 contro Totale 1,67; servizi di dicembre 0,33+0,33 ≠ 0,67', sO + ' ' + tot[1] + ' | dic ' + dic[1] + ' = ' + sv.map(x => x[1]).join('+'), sO === 166 && n(tot[1]) === 167);
    else {
      c('A01', 'Anno civile di ROSSI: colonne Ord. e Tot.', 'somma dei mesi = Totale = 1,67 in tutte e due', sO + ' · ' + sT + ' | ' + tot[1] + ' · ' + tot[6], sO === 167 && sT === 167 && n(tot[1]) === 167 && n(tot[6]) === 167);
      c('A02', 'Anno civile di ROSSI: servizi di dicembre', 'sommano al mese mostrato (0,68 = 0,34 + 0,34)', dic[1] + ' = ' + sv.map(x => x[1]).join(' + '), n(dic[1]) === sv.reduce((s, x) => s + n(x[1]), 0) && n(dic[6]) === sv.reduce((s, x) => s + n(x[6]), 0));
      const sc = await H.scritture(t); c('A03', 'solo lettura', 'nessuna scrittura nel database', sc.filter(x => !/^users\//.test(x.path)).length, sc.filter(x => !/^users\//.test(x.path)).length === 0);
    }
    const e = await H.fine(t); c('E' + ver, 'rev ' + ver + ': errori di pagina', '0', e.length, e.length === 0);
  }
  // telefono: la tabella dell'anno resta dentro lo schermo
  { const t = await apri(browser, H.URL, 390); const p = t.page;
    await vai(p, { view: 'worker', uid: 'WRK00001', name: 'ROSSI MARIO', subTab: 'civile', year: 2026 }, 'Totale');
    const sw = await p.evaluate(() => document.documentElement.scrollWidth); await p.screenshot({ path: H.OUT + '/rev28-390.png' });
    c('G01', 'anno civile a 390px', 'niente scorrimento laterale', sw, sw <= 390); await H.fine(t); }
  await browser.close();
  H.riepilogo('fo-rev28');
})().catch(e => { console.error('ERRORE SCRIPT', e); process.exit(1); });
