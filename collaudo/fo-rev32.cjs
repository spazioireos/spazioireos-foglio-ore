// fo-rev32 — operatori light (Christian, 04/12/2026): «ingrandisci font, grassettalo ed inoltre incornicia con ambra le celle
// (rev 37: «Query» → «Filtri», «📥 Excel» → «📥 Report excel»: attese aggiornate, non aggirate)
// editabili» (editor e admin) e «consenti agli editor di fare molteplici query di ogni tipo» (scelta: «Query sui light»).
// Confronto con la rev 31 in /fo31/. SOLO DATI INVENTATI.
// Uso: NODE_PATH=/opt/node-tools/node_modules node collaudo/fo-rev32.cjs
const H = require('./fo-a00-comune.cjs');
const { c } = H;
const fs = require('fs'), path = require('path');
const XLSX = require(path.join(__dirname, '../../rendicontazione-usoint/collaudo/comune/.strumenti/node_modules/xlsx'));
const U31 = H.URL.replace('/fo/', '/fo31/');
const ADM = H.u('ADMIN0001', H.ADMIN, 'admin', 'AMMINISTRAZIONE', 'PROVA');
const ED = H.u('EDT00001', 'editor@esempio.it', 'editor', 'EDITORI', 'ELIO');
const ED2 = H.u('EDT00002', 'altro@esempio.it', 'editor', 'ALTRI', 'ALDO');
/* operatori light inventati: hours[anno civile][colonna 0-12] */
const L = {
  'lightsheets/L1': { editorUid: 'EDT00001', editorName: 'EDITORI ELIO', name: 'ROSSI MARIO', ruolo: 'Insegnante/Istruttore', retrib: 'Retribuito', materia: 'MUSICA', comune: 'MILANO', sede: 'VIA ALFA 1', hours: { 2026: { 9: 2.5, 10: 3, 11: 12.75 }, 2027: { 0: 4, 5: 1, 6: 0.75 } }, skip: { 2026: { 10: 1 } } },
  'lightsheets/L2': { editorUid: 'EDT00001', editorName: 'EDITORI ELIO', name: 'ROSSI MARIO', ruolo: 'Insegnante/Istruttore', retrib: 'Retribuito', materia: 'ARTE', comune: 'MILANO', sede: 'VIA ALFA 1', hours: { 2026: { 9: 1, 12: 2 }, 2027: { 2: 3.25 } }, skip: {} },
  'lightsheets/L3': { editorUid: 'EDT00001', editorName: 'EDITORI ELIO', name: 'BIANCHI ANNA', ruolo: 'Impiegato', retrib: 'Volontario', materia: '', comune: 'DESIO', sede: 'VIA BETA 2', hours: { 2026: { 10: 5 }, 2027: { 1: 6, 8: 2 } }, skip: { 2027: { 1: 0.5 } } },
  'lightsheets/L4': { editorUid: 'EDT00001', editorName: 'EDITORI ELIO', name: 'VERDI LUCA', ruolo: 'Insegnante/Istruttore', retrib: 'Retribuito', materia: 'MUSICA', comune: 'MILANO', sede: 'VIA GAMMA 3', hours: { 2026: { 11: 7 }, 2027: { 0: 1.5, 11: 9 } }, skip: {} },
  'lightsheets/L9': { editorUid: 'EDT00002', editorName: 'ALTRI ALDO', name: 'NERI NINO', ruolo: 'Impiegato', retrib: 'Retribuito', materia: '', comune: 'MILANO', sede: 'VIA ZETA', hours: { 2026: { 10: 99 } }, skip: {} }
};
/* ricalcolo indipendente: anno scolastico sy = Set-Dic sy + Gen-Ago sy+1 */
const SC = [[0, 9], [0, 10], [0, 11], [0, 12], [1, 0], [1, 1], [1, 2], [1, 3], [1, 4], [1, 5], [1, 6], [1, 7], [1, 8]];
function somma(ids, fld, cols) { let t = 0; ids.forEach(id => { const d = L['lightsheets/' + id][fld] || {}; cols.forEach(([a, ci]) => { const v = (d[a] || {})[ci]; if (typeof v === 'number') t += v; }); }); return Math.round(t * 100) / 100; }
const scol = sy => SC.map(([ay, ci]) => [sy + ay, ci]);
const it = n => (Math.round(n * 100) / 100).toFixed(2).replace('.', ',');
async function apri(browser, url, Lw, tag, chi) {
  const t = await H.apri(browser, H.seme('r32-' + tag, [ADM, ED, ED2], L), { viewport: { width: Lw, height: 900 }, url, oggi: '2026-11-20T12:00:00' });
  await H.entra(t, (chi || ED).auth.email);
  return t;
}
async function light(t) { await t.page.evaluate(() => { ws.view = 'light'; return renderWorker(); }); await t.page.waitForSelector('input[data-row]', { timeout: 10000 }); await t.page.waitForTimeout(300); }
const cella = p => p.evaluate(() => { const x = document.querySelector('input[data-row="L1"]'); const all = [...document.querySelectorAll('input[data-row]')]; const cs = getComputedStyle(x); return { fs: cs.fontSize, fw: cs.fontWeight, bc: cs.borderTopColor, bw: cs.borderTopWidth, w: Math.round(x.getBoundingClientRect().width), stretto: all.filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.value) }; });
const totQ = (p, sel) => p.evaluate(s => { const b = document.querySelector(s || '#lq-ris'); if (!b) return null; const r = [...b.querySelectorAll('tbody tr')].pop(); const td = r.querySelectorAll('td'); return td[td.length - 1].textContent.trim() + '|' + [...td].map(x => x.textContent.trim()).join(';'); }, sel);
const gruppi = p => p.evaluate(() => [...document.querySelectorAll('#lq-ris tbody tr')].map(r => [...r.querySelectorAll('td')].map(x => x.textContent.trim())).map(a => a[0] + '=' + a[a.length - 1]));
(async () => {
  const browser = await H.chromium.launch();
  let errori = [];
  /* rev 31: celle a 17px, peso 600, bordo giallo 1,5px; nessuna query */
  { const t = await apri(browser, U31, 1280, 'v31'); await light(t); const m = await cella(t.page);
    const q = await t.page.$('#led-qbtn');
    c('Q00', 'rev 31: celle light 17px non in grassetto, nessun pulsante «Query»', '17px/600, niente #led-qbtn', JSON.stringify(m) + ' qbtn=' + !!q, m.fs === '17px' && m.fw === '600' && !q);
    await H.fine(t); }
  const t = await apri(browser, H.URL, 1280, 'ed'); const p = t.page;
  await light(t);
  const m = await cella(p);
  c('Q01', 'celle delle ore mensili: carattere più grande, grassetto, cornice ambra', '20px, 800, bordo 2px rgb(245,158,11), nessun numero tagliato', JSON.stringify(m), m.fs === '20px' && m.fw === '800' && m.bw === '2px' && m.bc === 'rgb(245, 158, 11)' && m.stretto.length === 0);
  const sk = await p.evaluate(() => { ls.showSaltate = true; return renderLightEditor(); }).then(() => p.evaluate(() => { const x = [...document.querySelectorAll('input')].find(e => /saveLightSkip/.test(e.getAttribute('onblur') || '')); return x ? getComputedStyle(x).borderTopColor + ' ' + getComputedStyle(x).fontSize : 'nessuna'; }));
  c('Q01b', 'celle delle ore saltate invariate (bordo rosa, 12,5px come nella rev 31)', 'rgb(243, 176, 176) 12.5px', sk, sk === 'rgb(243, 176, 176) 12.5px');
  await p.evaluate(() => { ls.showSaltate = false; return renderLightEditor(); }); await p.waitForTimeout(300);
  const w0 = (await H.scritture(t)).length;
  await p.click('#led-qbtn'); await p.waitForTimeout(300);
  const tot0 = await totQ(p);
  const atteso0 = somma(['L1', 'L2', 'L3', 'L4'], 'hours', scol(2026));
  c('Q02', 'query aperta: anno scolastico 2026/27, tutti i suoi operatori', 'TOTALE ' + it(atteso0) + ' (solo i suoi: NERI NINO di un altro editor escluso)', tot0 + ' altro=' + /NERI/.test(await H.testo(t, '#led-query')), tot0 && tot0.split('|')[0] === it(atteso0) && !/NERI/.test(await H.testo(t, '#led-query')));
  const g0 = await gruppi(p);
  c('Q03', 'raggruppata per persona', 'BIANCHI ANNA, ROSSI MARIO, VERDI LUCA con i loro totali', g0.join(' · '), g0[0] === 'BIANCHI ANNA=' + it(somma(['L3'], 'hours', scol(2026))) && g0[1] === 'ROSSI MARIO=' + it(somma(['L1', 'L2'], 'hours', scol(2026))) && g0[2] === 'VERDI LUCA=' + it(somma(['L4'], 'hours', scol(2026))));
  /* filtro a scelta multipla: persone */
  await p.evaluate(() => { document.querySelector('details[data-lq="persona"]').open = true; }); await p.waitForTimeout(100);
  await p.check('details[data-lq="persona"] input[value="1"]'); await p.waitForTimeout(200);
  let tq = await totQ(p);
  c('Q04', 'una persona spuntata (ROSSI MARIO)', 'TOTALE ' + it(somma(['L1', 'L2'], 'hours', scol(2026))), tq, tq.split('|')[0] === it(somma(['L1', 'L2'], 'hours', scol(2026))));
  await p.check('details[data-lq="persona"] input[value="2"]'); await p.waitForTimeout(200);
  tq = await totQ(p);
  c('Q05', 'due persone spuntate (ROSSI MARIO + VERDI LUCA), il riquadro resta aperto', 'TOTALE ' + it(somma(['L1', 'L2', 'L4'], 'hours', scol(2026))), tq + ' aperto=' + await p.evaluate(() => document.querySelector('details[data-lq="persona"]').open), tq.split('|')[0] === it(somma(['L1', 'L2', 'L4'], 'hours', scol(2026))) && await p.evaluate(() => document.querySelector('details[data-lq="persona"]').open));
  /* raggruppa per materia + dettaglio */
  await p.selectOption('#lq-per', 'materia'); await p.waitForTimeout(200);
  await p.check('#lq-dett'); await p.waitForTimeout(200);
  const g1 = await gruppi(p);
  c('Q06', 'raggruppata per materia con le righe di dettaglio', 'ARTE, MUSICA (ROSSI + VERDI) e le righe ↳', g1.join(' · '), g1[0] === 'ARTE=' + it(somma(['L2'], 'hours', scol(2026))) && g1.some(x => x === 'MUSICA=' + it(somma(['L1', 'L4'], 'hours', scol(2026)))) && g1.some(x => /^↳ ROSSI MARIO · MUSICA · MILANO \/ VIA ALFA 1/.test(x)));
  /* tieni e nuova query: filtro ruolo + periodo Set-Dic */
  await p.click('button:has-text("📌 Tieni questo risultato")'); await p.waitForTimeout(200);
  await p.click('button:has-text("↺ Azzera filtri")'); await p.waitForTimeout(200);
  await p.evaluate(() => { document.querySelector('details[data-lq="retrib"]').open = true; }); await p.waitForTimeout(100);
  const vR = await p.evaluate(() => ls._lqVals.retrib.indexOf('VOLONTARIO'));
  await p.check('details[data-lq="retrib"] input[value="' + vR + '"]'); await p.waitForTimeout(200);
  await p.selectOption('#lq-al', '3'); await p.waitForTimeout(200);
  tq = await totQ(p);
  const cols4 = scol(2026).slice(0, 4);
  c('Q07', 'seconda query: solo volontari, da Set a Dic 2026', 'TOTALE ' + it(somma(['L3'], 'hours', cols4)) + ', 4 mesi', tq, tq.split('|')[0] === it(somma(['L3'], 'hours', cols4)) && tq.split('|')[1].split(';').length === 6);
  const pin = await p.evaluate(() => [...document.querySelectorAll('.lq-pin')].map(x => x.querySelector('span').textContent));
  c('Q08', 'la prima query resta tenuta sotto', '1 query tenuta, raggruppata per materia', pin.join(' | '), pin.length === 1 && /Filtri 1 tenuti/.test(pin[0]) && /materia/.test(pin[0]));
  /* anno civile 2027 con le ore saltate */
  await p.click('button:has-text("↺ Azzera filtri")'); await p.waitForTimeout(200);
  await p.selectOption('#lq-tipo', 'civ'); await p.waitForTimeout(200);
  await p.selectOption('#lq-anno', '2027'); await p.waitForTimeout(200);
  await p.check('#lq-salt'); await p.waitForTimeout(200);
  tq = await totQ(p);
  const civ27 = [...Array(13).keys()].map(ci => [2027, ci]);
  const attH = somma(['L1', 'L2', 'L3', 'L4'], 'hours', civ27), attS = somma(['L1', 'L2', 'L3', 'L4'], 'skip', civ27);
  const parti = tq.split('|')[1].split(';');
  c('Q09', 'anno civile 2027 con le ore saltate', 'TOT ' + it(attH) + ', saltate ' + it(attS) + ', 13 colonne di mesi', tq, parti[parti.length - 2] === it(attH) && parti[parti.length - 1] === it(attS) && parti.length === 16);
  /* Excel: tutte le query */
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#led-query button:has-text("📥 Report excel")')]);
  const fp = path.join(H.OUT, dl.suggestedFilename()); await dl.saveAs(fp);
  const wb = XLSX.readFile(fp); const sh = wb.SheetNames; const a1 = XLSX.utils.sheet_to_json(wb.Sheets[sh[0]], { header: 1 });
  const ult = a1[a1.length - 1];
  c('Q10', 'Excel: un foglio per ogni query, nome secondo la convenzione, autore Christian', '2 fogli, «Filtri ore light - ggmmmaa - revN - HH.MM.xlsx», TOTALE ' + it(attH), dl.suggestedFilename() + ' fogli=' + sh.join(',') + ' autore=' + (wb.Props || {}).Author + ' ult=' + JSON.stringify(ult), sh.length === 2 && new RegExp('^Filtri ore light - \\d\\d[a-z]{3}\\d\\d - '+H.REV.replace(/^rev (\d+).*$/,'rev$1')+' - \\d\\d\\.\\d\\d\\.xlsx$').test(dl.suggestedFilename()) && (wb.Props || {}).Author === 'Christian' && ult[0] === 'TOTALE' && Math.abs(ult[ult.length - 2] - attH) < 1e-9);
  /* stampa A4: apre la finestra con le due query */
  const [pop] = await Promise.all([p.waitForEvent('popup'), p.click('#led-query button:has-text("Stampa A4")')]);
  await pop.waitForLoadState(); const ptx = await pop.textContent('body');
  c('Q11', 'Stampa A4: la query in corso e quella tenuta', 'tutte e due nel foglio', ptx.slice(0, 160).replace(/\s+/g, ' '), /Filtri in corso/.test(ptx) && /Filtri 1 tenuti/.test(ptx));
  await pop.close();
  /* togli la query tenuta: chiede conferma */
  t.risposte.push(false); await p.click('.lq-pin button:has-text("Togli")'); await p.waitForTimeout(200);
  const n1 = await p.evaluate(() => document.querySelectorAll('.lq-pin').length);
  t.risposte.push(true); await p.click('.lq-pin button:has-text("Togli")'); await p.waitForTimeout(200);
  const n2 = await p.evaluate(() => document.querySelectorAll('.lq-pin').length);
  c('Q12', '«✕ Togli» chiede conferma', 'annullo: resta; confermo: sparisce', n1 + ' → ' + n2 + ' «' + (t.dialoghi.slice(-1)[0] || {}).msg + '»', n1 === 1 && n2 === 0);
  const w1 = (await H.scritture(t)).length;
  c('Q13', 'la query non scrive niente nel database', '0 scritture', w1 - w0, w1 === w0);
  /* scrivo un'ora nella tabella: la query si aggiorna */
  await p.selectOption('#lq-tipo', 'scol'); await p.waitForTimeout(200);
  await p.uncheck('#lq-salt'); await p.waitForTimeout(200);
  const prima = (await totQ(p)).split('|')[0];
  const inp = p.locator('input[data-row="L4"]').nth(5); /* Feb 2027: vuota */
  await inp.click(); await inp.fill('2,25'); await p.locator('#lq-tipo').click(); await p.waitForTimeout(700);
  const dopo = (await totQ(p)).split('|')[0];
  const db = await H.dump(t);
  c('Q14', 'scrivendo un\'ora nella tabella la query si aggiorna da sola', 'TOTALE ' + prima + ' → +2,25; nel database hours[2027][1] = 2.25', prima + ' → ' + dopo + ' db=' + JSON.stringify(db['lightsheets/L4'].hours[2027]), it(Number(prima.replace('.', '').replace(',', '.')) + 2.25) === dopo && db['lightsheets/L4'].hours[2027][1] === 2.25);
  const sw = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
  c('Q15', '1280px: nessuno scorrimento laterale della pagina', 'scrollWidth ≤ larghezza', sw.join(' / '), sw[0] <= sw[1]);
  errori = errori.concat(await H.fine(t));
  /* telefono */
  { const t2 = await apri(browser, H.URL, 390, 'tel'); await light(t2); await t2.page.click('#led-qbtn'); await t2.page.waitForTimeout(300);
    const s = await t2.page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
    const piccole = await t2.page.evaluate(() => [...document.querySelectorAll('#led-query *')].filter(e => e.childNodes.length && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 12.5).map(e => e.textContent.trim().slice(0, 20)));
    const m2 = await cella(t2.page);
    c('Q16', '390px: la pagina non scorre di lato, nella query nessuna scritta sotto i 12,5px, celle grandi', 'scrollWidth 390, 0 scritte piccole, 20px', s.join(' / ') + ' piccole=' + piccole.length + ' ' + JSON.stringify(m2), s[0] <= s[1] && piccole.length === 0 && m2.fs === '20px');
    if (process.env.SCATTI) { await t2.page.screenshot({ path: path.join(process.env.SCATTI, 'r32-tel.png'), fullPage: true }); }
    errori = errori.concat(await H.fine(t2)); }
  /* admin: celle light più grandi e ambra */
  for (const W of [1280, 390]) {
    const t3 = await apri(browser, H.URL, W, 'adm' + W, ADM); const pa = t3.page;
    await pa.evaluate(() => { as.view = 'light'; as.lightYear = 2027; as.lightFrom = 0; as.lightTo = 13; return renderAdmin(); }); await pa.waitForTimeout(1200);
    const a = await pa.evaluate(() => { const all = [...document.querySelectorAll('input')].filter(e => /adminEditLightHour/.test(e.getAttribute('onblur') || '')); if (!all.length) return null; const cs = getComputedStyle(all[0]); return { n: all.length, fs: cs.fontSize, fw: cs.fontWeight, bc: cs.borderTopColor, bw: cs.borderTopWidth, stretti: all.filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.value), sw: document.documentElement.scrollWidth, w: innerWidth }; });
    c('Q17-' + W, 'admin ' + W + 'px: celle delle ore light grandi, grassetto, cornice ambra; la pagina non scorre di lato', '16px, 800, bordo 2px ambra, nessun numero tagliato', JSON.stringify(a), a && a.fs === '16px' && a.fw === '800' && a.bw === '2px' && a.bc === 'rgb(245, 158, 11)' && a.stretti.length === 0 && a.sw <= a.w);
    if (process.env.SCATTI) { await pa.screenshot({ path: path.join(process.env.SCATTI, 'r32-adm' + W + '.png'), fullPage: false }); }
    errori = errori.concat(await H.fine(t3));
  }
  c('Q18', 'nessun errore di pagina', '0', errori.join(' | ') || '0', errori.length === 0);
  H.riepilogo('fo-rev32');
  await browser.close();
})();
