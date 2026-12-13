// fo-rev39 — M8 dell'audit del sistema contrattuale (13/12/2026, Christian: «m8 fallo come ritieni giusto per me»): per l'ADMIN, sotto gli importi
// di un operatore light, l'importo dell'atto di Collaboratori dello stesso nome, letto in sola lettura dai dati di Collaboratori di questo browser.
// Gli editor non vedono niente di nuovo. Confronto con la rev 38 in /fo38/. SOLO DATI INVENTATI. Uso: NODE_PATH=/opt/node-tools/node_modules node collaudo/fo-rev39.cjs
const H = require('./fo-a00-comune.cjs');
const { c } = H;
const U38 = H.URL.replace('/fo/', '/fo38/');
const ADM = H.u('ADMIN0001', H.ADMIN, 'admin', 'AMMINISTRAZIONE', 'PROVA');
const ED = H.u('EDT00001', 'editor@esempio.it', 'editor', 'EDITORI', 'ELIO');
const L = {
  'lightsheets/L1': { editorUid: 'EDT00001', editorName: 'EDITORI ELIO', name: 'ROSSI MARIO', ruolo: 'Insegnante/Istruttore', retrib: 'Retribuito', materia: 'MUSICA', comune: 'MILANO', sede: 'VIA ALFA 1', hours: { 2026: { 9: 4 } }, importi: { 2026: { ora: 18 } } },
  'lightsheets/L2': { editorUid: 'EDT00001', editorName: 'EDITORI ELIO', name: 'BIANCHI ANNA', ruolo: 'Impiegato', retrib: 'Retribuito', materia: '', comune: 'DESIO', sede: 'VIA BETA 2', hours: { 2026: { 9: 6 } } },
  'lightsheets/L3': { editorUid: 'EDT00001', editorName: 'EDITORI ELIO', name: 'NERI LUCA', ruolo: 'Impiegato', retrib: 'Retribuito', materia: '', comune: 'DESIO', sede: 'VIA BETA 2', hours: { 2026: { 9: 2 } } }
};
const OPOC = [
  { name: 'ROSSI MARIO', anag: { atti: [{ tipoAtto: 'INCARICO INIZIALE', dataAvvio: '01/09/2026', dataConclusione: '30/06/2027', importoOC: '20,50', corpoOrario: 'ORARIO' }] } },
  { name: 'BIANCHI ANNA', anag: { atti: [{ tipoAtto: 'INCARICO INIZIALE', dataAvvio: '01/09/2026', dataConclusione: '30/06/2027', importoOC: '600', corpoOrario: 'A CORPO/FORFAIT' }] } }];
async function apri(browser, url, chi, tag) {
  const t = await H.apri(browser, H.seme('r39-' + tag, [ADM, ED], L), { viewport: { width: 1280, height: 900 }, url, oggi: '2026-12-13T09:00:00' });
  await t.page.evaluate(v => localStorage.setItem('spazioireos_opoc', v), JSON.stringify(OPOC));
  await H.entra(t, chi.auth.email); return t;
}
async function adminLight(t) { await t.page.evaluate(() => { as.view = 'light'; as.lightYear = 2026; as.lightFrom = 9; as.lightTo = 12; return renderAdmin(); }); await t.page.waitForTimeout(1200); }
const righe = p => p.evaluate(() => [...document.querySelectorAll('.limp-atto')].map(e => e.innerText.replace(/\s+/g, ' ')));
(async () => {
  const browser = await H.chromium.launch();
  { const t = await apri(browser, U38, ADM, 'a38'); await adminLight(t); const r = await righe(t.page);
    c('M00', 'rev 38 (prima): nessuna riga dell\'atto di Collaboratori', '0', r.length, r.length === 0); await H.fine(t); }
  const t = await apri(browser, H.URL, ADM, 'a'); const p = t.page; await adminLight(t);
  const tx = await p.evaluate(() => document.body.innerText);
  c('M01', 'Targhetta ' + H.REV, H.REV, (tx.match(/rev \d+ · \d\d[a-z]{3}\d\d/) || [''])[0], tx.includes(H.REV));
  const r = await righe(p);
  c('M02', 'ROSSI: importo orario dell\'atto € 20,50 in grigio, con l\'avviso «diverso» da € 18,00 scritto qui', '1 riga con € 20,50 · ⚠ diverso (€ 18,00)', r.join(' || '), r.some(x => /ROSSI|INCARICO INIZIALE/.test(x) && /€ 20,50 l’ora/.test(x) && /diverso dall’importo orario scritto qui \(€ 18,00\)/.test(x)));
  c('M03', 'BIANCHI: atto a corpo € 600,00 mostrato, senza confronto con l\'orario', '€ 600,00 (a corpo)', r.join(' || '), r.some(x => /€ 600,00 \(a corpo\)/.test(x) && !/diverso/.test(x)));
  c('M04', 'NERI (nessun atto in Collaboratori): niente riga', '2 righe in tutto', r.length, r.length === 2);
  const st = await p.evaluate(() => { const e = document.querySelector('.limp-atto'); const s = getComputedStyle(e); return s.backgroundColor + ' ' + s.fontSize + ' ' + (e.querySelector('input') ? 'input' : 'no-input'); });
  c('M05', 'Riga grigia, 12,5px, sola lettura (nessuna casella)', 'rgb(241, 245, 249) 12.5px no-input', st, st === 'rgb(241, 245, 249) 12.5px no-input');
  const opc = await p.evaluate(() => localStorage.getItem('spazioireos_opoc'));
  const scr = await H.scritture(t);
  if (process.argv[2]) { const el = p.locator('.limp-atto').first(); await el.scrollIntoViewIfNeeded(); const bx = await el.boundingBox(); await p.screenshot({ path: process.argv[2] + '/fo-rev39-admin.png', clip: { x: 0, y: Math.max(0, bx.y - 260), width: 1280, height: 420 } }); }
  c('M06', 'Nessuna scrittura: né nel database né nei dati di Collaboratori', '0 scritture · dati identici', scr.length + ' · ' + (opc === JSON.stringify(OPOC)), scr.length === 0 && opc === JSON.stringify(OPOC));
  await H.fine(t);
  { const e = await apri(browser, H.URL, ED, 'e'); await e.page.evaluate(() => { ws.view = 'light'; ls.schoolYear = 2026; return renderWorker(); }); await e.page.waitForTimeout(1200);
    const n = await e.page.locator('.limp-atto').count(); const ins = await e.page.locator('.limp input').count();
    c('M07', 'Editor: nessuna riga nuova, le caselle degli importi restano scrivibili', '0 righe · caselle presenti', n + ' · ' + ins, n === 0 && ins > 0); await H.fine(e); }
  { const e = await apri(browser, H.URL, ADM, 'vuoto'); await e.page.evaluate(() => localStorage.removeItem('spazioireos_opoc')); await adminLight(e);
    const n = await e.page.locator('.limp-atto').count(); c('M08', 'Admin senza dati di Collaboratori in questo browser: niente riga, niente errori', '0', n, n === 0 && e.errori.length === 0); await H.fine(e); }
  H.riepilogo('fo-rev39'); await browser.close();
})().catch(e => { console.error(e); process.exit(2); });
