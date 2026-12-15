// fo-rev40 — operatori light: nomi grandi (28px, almeno il doppio dei 14px di prima) su ceruleo chiaro e ogni persona incorniciata in ambra
// (Christian, 15/12/2026: «i nominativi degli operatori light abbiano pt almeno raddoppiati e sfondo ceruleo chiaro. Non si vede nulla. Ogni loro box sia
// incorniciato bene visibile in ambra»). Pagina dell'editor, linguetta ⚡ dell'admin, vista del visualizzatore. Confronto con la rev 39 in /fo39/.
// SOLO DATI INVENTATI. Uso: NODE_PATH=/opt/node-tools/node_modules node collaudo/fo-rev40.cjs [cartella-png]
const H = require('./fo-a00-comune.cjs'); const { c } = H; const path = require('path'); const fs = require('fs');
const PNG = process.argv[2] || ''; if (PNG) fs.mkdirSync(PNG, { recursive: true });
const U39 = H.URL.replace('/fo/', '/fo39/');
const ADM = H.u('ADMIN0001', H.ADMIN, 'admin', 'AMMINISTRAZIONE', 'PROVA');
const ED = H.u('EDT00001', 'editor@esempio.it', 'editor', 'EDITORI', 'ELIO');
const VW = H.u('VIW00001', 'guarda@esempio.it', 'viewer', 'GUARDA', 'LIA', { canViewLight: true, viewableLightEditors: ['EDT00001'], viewableWorkers: [] });
const L = {
  'lightsheets/L1': { editorUid: 'EDT00001', editorName: 'EDITORI ELIO', name: 'ROSSI MARIO', ruolo: 'Insegnante/Istruttore', retrib: 'Retribuito', materia: 'MUSICA', comune: 'MILANO', sede: 'VIA ALFA 1', hours: { 2026: { 9: 4, 10: 5 } }, skip: {} },
  'lightsheets/L2': { editorUid: 'EDT00001', editorName: 'EDITORI ELIO', name: 'ROSSI MARIO', ruolo: 'Insegnante/Istruttore', retrib: 'Retribuito', materia: 'CANTO', comune: 'MILANO', sede: 'VIA ALFA 1', hours: { 2026: { 9: 2 } }, skip: {} },
  'lightsheets/L3': { editorUid: 'EDT00001', editorName: 'EDITORI ELIO', name: 'BIANCHI ANNA', ruolo: 'Impiegato', retrib: 'Volontario', materia: '', comune: 'DESIO', sede: 'VIA BETA 2', hours: { 2026: { 9: 6 } }, skip: {} },
  'lightsheets/L4': { editorUid: 'EDT00001', editorName: 'EDITORI ELIO', name: "D'AMICO LUCIA FRANCESCA MARIA", ruolo: 'Impiegato', retrib: 'Retribuito', materia: '', comune: 'MONZA', sede: 'VIA GAMMA 3', hours: { 2026: { 10: 3 } }, skip: {} }
};
async function apri(browser, url, chi, tag, W) {
  const t = await H.apri(browser, H.seme('r40-' + tag, [ADM, ED, VW], L), { viewport: { width: W || 1280, height: 900 }, url, oggi: '2026-12-15T09:00:00' });
  await H.entra(t, chi.auth.email); return t;
}
async function editorLight(t) { const p = t.page; await p.evaluate(() => { ws.view = 'light'; ls.schoolYear = 2026; return renderWorker(); }); await p.waitForSelector('input[data-row]'); await p.waitForTimeout(300); }
async function adminLight(t) { await t.page.evaluate(() => { as.view = 'light'; as.lightYear = 2026; as.lightFrom = 9; as.lightTo = 12; return renderAdmin(); }); await t.page.waitForTimeout(1200); }
const misuraEd = p => p.evaluate(() => {
  const nomi = [...document.querySelectorAll('#app-main table tbody tr td[colspan]')].filter(td => /^👤/.test(td.innerText.trim()));
  const box = [...document.querySelectorAll('tbody.lp-box')];
  const cs = e => getComputedStyle(e);
  return { n: nomi.length, fs: nomi.map(td => parseFloat(cs(td).fontSize)), bg: nomi.map(td => cs(td).backgroundColor), col: nomi.map(td => cs(td).color),
    box: box.length, bordi: box.map(b => cs(b).borderTopWidth + ' ' + cs(b).borderTopColor + ' ' + cs(b).borderLeftColor + ' ' + cs(b).borderBottomColor),
    sc: document.documentElement.scrollWidth, vw: innerWidth };
});
const misuraBox = p => p.evaluate(() => {
  const n = [...document.querySelectorAll('.al-nome')], b = [...document.querySelectorAll('.al-box')]; const cs = e => getComputedStyle(e);
  return { n: n.length, fs: n.map(e => parseFloat(cs(e).fontSize)), bg: n.map(e => cs(e).backgroundColor), box: b.length, bordi: b.map(e => cs(e).borderTopWidth + ' ' + cs(e).borderTopColor), testi: n.map(e => e.innerText), sc: document.documentElement.scrollWidth, vw: innerWidth };
});
const shot = (p, n) => PNG ? p.screenshot({ path: path.join(PNG, n + '.png'), fullPage: true }) : null;
(async () => {
  const browser = await H.chromium.launch(); let err = [];
  { const t = await apri(browser, U39, ED, 'e39'); await editorLight(t); const m = await misuraEd(t.page);
    c('N00', 'rev 39 (prima): nomi a 14px su blu, nessuna cornice per persona', '14 · 0 cornici', m.fs.join(',') + ' · ' + m.box, m.fs.every(f => f === 14) && m.box === 0); await shot(t.page, 'editor-rev39'); err = err.concat(await H.fine(t)); }
  for (const W of [1280, 390]) {
    const t = await apri(browser, H.URL, ED, 'e' + W, W); const p = t.page; await editorLight(t); const m = await misuraEd(p);
    c('N01-' + W, 'editor ' + W + 'px: 3 persone, nomi a 28px (doppio di 14)', '3 · 28', m.n + ' · ' + m.fs.join(','), m.n === 3 && m.fs.every(f => f >= 28));
    c('N02-' + W, 'sfondo ceruleo chiaro #DDF1FA, scritta blu scuro', 'rgb(221, 241, 250)', m.bg.join(' | '), m.bg.every(x => x === 'rgb(221, 241, 250)') && m.col.every(x => x === 'rgb(14, 52, 96)'));
    c('N03-' + W, 'una cornice ceruleo di 4px per ogni persona (sopra, a sinistra e sotto)', '3 × 4px rgb(0, 123, 167)', m.box + ' · ' + m.bordi.join(' | '), m.box === 3 && m.bordi.every(x => x === '4px rgb(0, 123, 167) rgb(0, 123, 167) rgb(0, 123, 167)'));
    if (W === 390) c('N04', '390px: la pagina non scorre di lato (la tabella scorre nel suo riquadro)', String(m.vw), m.sc, m.sc <= m.vw);
    if (W === 390) { const x = await p.evaluate(() => { const r = document.querySelector('tr.lp-tot-riga td').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right)]; });
      c('N16', '390px: «Σ TOTALE» si vede dentro lo schermo (a sinistra)', '0..390', x.join('..'), x[0] >= 0 && x[1] <= 390); }
    if (W === 1280) {
      const tot0 = await p.locator('#ltot-L1').innerText(); const cel = p.locator('input[data-row="L1"]').nth(2); await cel.click(); await cel.fill('3'); await cel.press('Tab'); await p.waitForTimeout(700);
      const tot1 = await p.locator('#ltot-L1').innerText(); const d = await H.dump(t); const k = Object.keys(d).find(x => x.endsWith('lightsheets/L1'));
      c('N05', 'scrivere un\'ora funziona come prima: totale della riga ricalcolato e ora nel database', '9 → 12, salvata', tot0 + ' → ' + tot1 + ' · ' + JSON.stringify(d[k].hours[2026]), /^9/.test(tot0) && /^12/.test(tot1) && d[k].hours[2026][11] === 3);
      const tp = await p.evaluate(() => [...document.querySelectorAll('[id^="ptot-"]')].map(e => e.innerText));
      c('N06', 'totali per persona ancora presenti (ROSSI 14 con due materie)', '3 totali, uno 14', tp.join(','), tp.length === 3 && tp.some(x => /^14/.test(x)));
      const pm = await p.evaluate(() => [0, 1, 2, 3].map(i => (document.getElementById('pm-ROSSI_MARIO-' + i) || {}).innerText));
      c('N11', 'riga dei totali di ROSSI: ogni mese sotto il suo mese (Set 4+2=6, Ott 5, Nov 3 appena scritto, Dic —)', '6,00 · 5,00 · 3,00 · —', pm.join(' · '), pm.join(' · ') === '6,00 · 5,00 · 3,00 · —');
      const rt = await p.evaluate(() => { const r = document.querySelector('tr.lp-tot-riga td'); const cs = getComputedStyle(r); return [parseFloat(cs.fontSize), cs.borderTopWidth + ' ' + cs.borderTopColor, r.innerText.split('\n')[0]]; });
      c('N12', 'riga dei totali: «Σ TOTALE» a 18px dentro la cornice rossa 3px', '18 · 3px rgb(165, 32, 25)', rt.join(' · '), rt[0] >= 18 && rt[1] === '3px rgb(165, 32, 25)' && rt[2] === 'Σ TOTALE');
      const opz = await p.$$eval('.lv-select option', o => o.map(x => x.textContent));
      c('N13', 'finestrina «👤 Operatore da vedere»: Tutti (3) e i tre nomi', 'Tutti (3) + 3', opz.join(' | '), opz.length === 4 && opz[0] === 'Tutti (3)' && opz.includes("D'AMICO LUCIA FRANCESCA MARIA"));
      await p.selectOption('.lv-select', "D'AMICO LUCIA FRANCESCA MARIA"); await p.waitForTimeout(600);
      const solo = await p.evaluate(() => [...document.querySelectorAll('tbody.lp-box .lp-nome-in')].map(e => e.innerText.replace(/➕.*/, '').trim()));
      c('N14', 'scelto D\'AMICO: si vede solo lui (con l\'apostrofo nel nome)', "👤 D'AMICO LUCIA FRANCESCA MARIA", solo.join(' | '), solo.length === 1 && /D'AMICO/.test(solo[0]));
      await p.selectOption('.lv-select', ''); await p.waitForTimeout(600);
      c('N15', 'di nuovo «Tutti»: tre persone', '3', await p.locator('tbody.lp-box').count(), (await p.locator('tbody.lp-box').count()) === 3);
    }
    await shot(p, 'editor-' + W); err = err.concat(await H.fine(t));
  }
  for (const W of [1280, 390]) {
    const t = await apri(browser, H.URL, ADM, 'a' + W, W); await adminLight(t); const m = await misuraBox(t.page);
    c('N07-' + W, 'admin ' + W + 'px: 3 riquadri con cornice ceruleo 4px e nome a 28px su ceruleo chiaro', '3 · 4px · 28', m.box + ' · ' + m.bordi[0] + ' · ' + m.fs.join(','), m.box === 3 && m.bordi.every(x => x === '4px rgb(0, 123, 167)') && m.fs.every(f => f >= 28) && m.bg.every(x => x === 'rgb(221, 241, 250)'));
    if (W === 390) c('N08', 'admin 390px: la pagina non scorre di lato', String(m.vw), m.sc, m.sc <= m.vw);
    if (W === 1280) { await t.page.selectOption('.lv-select', 'BIANCHI ANNA'); await t.page.waitForTimeout(1200); const m2 = await misuraBox(t.page); const tx = await t.page.evaluate(() => document.body.innerText);
      c('N17', 'admin: finestrina, scelta BIANCHI ANNA → un solo riquadro, niente «TOTALE COMPLESSIVO LIGHT»', '1 · BIANCHI ANNA', m2.box + ' · ' + m2.testi.join(','), m2.box === 1 && m2.testi[0] === 'BIANCHI ANNA' && !/TOTALE COMPLESSIVO LIGHT/.test(tx));
      await t.page.selectOption('.lv-select', ''); await t.page.waitForTimeout(1200); const m3 = await misuraBox(t.page);
      c('N18', 'admin: «Tutti» → tre riquadri e il totale complessivo', '3', m3.box, m3.box === 3 && /TOTALE COMPLESSIVO LIGHT/.test(await t.page.evaluate(() => document.body.innerText))); }
    await shot(t.page, 'admin-' + W); err = err.concat(await H.fine(t));
  }
  { const t = await apri(browser, H.URL, VW, 'v'); await t.page.evaluate(() => { vs.tab = 'light'; return renderViewer(); }); await t.page.waitForTimeout(1200); const m = await misuraBox(t.page);
    c('N09', 'visualizzatore: stessi riquadri ceruleo e nomi a 28px', '3 · 28', m.box + ' · ' + m.fs.join(','), m.box === 3 && m.fs.every(f => f >= 28) && m.bordi.every(x => x === '4px rgb(0, 123, 167)'));
    await t.page.selectOption('.lv-select', 'ROSSI MARIO'); await t.page.waitForTimeout(1200); const m2 = await misuraBox(t.page);
    c('N19', 'visualizzatore: finestrina, scelta ROSSI MARIO → un solo riquadro', '1', m2.box + ' · ' + m2.testi.join(','), m2.box === 1 && m2.testi[0] === 'ROSSI MARIO');
    await shot(t.page, 'viewer-1280'); err = err.concat(await H.fine(t)); }
  c('N10', 'nessun errore di pagina', '0', err.length, err.length === 0);
  await browser.close(); H.riepilogo('fo-rev40');
})().catch(e => { console.error(e); process.exit(2); });
