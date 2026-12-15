// fo-rev41 — operatori light: righe più basse (Christian, 15/12/2026: «l'interlinea è sempre molto alta, abbassala»). Solo aspetto.
// Confronto con la rev 40 in /fo40/. SOLO DATI INVENTATI. Uso: NODE_PATH=/opt/node-tools/node_modules node collaudo/fo-rev41.cjs [cartella-png]
const H = require('./fo-a00-comune.cjs'); const { c } = H; const path = require('path'); const fs = require('fs');
const PNG = process.argv[2] || ''; if (PNG) fs.mkdirSync(PNG, { recursive: true });
const U40 = H.URL.replace('/fo/', '/fo40/');
const ADM = H.u('ADMIN0001', H.ADMIN, 'admin', 'AMMINISTRAZIONE', 'PROVA');
const ED = H.u('EDT00001', 'editor@esempio.it', 'editor', 'EDITORI', 'ELIO');
const L = {
  'lightsheets/L1': { editorUid: 'EDT00001', editorName: 'EDITORI ELIO', name: 'ROSSI MARIO', ruolo: 'Insegnante/Istruttore', retrib: 'Retribuito', materia: 'MUSICA', comune: 'MILANO', sede: 'VIA ALFA 1', hours: { 2026: { 9: 4, 10: 5 } }, skip: {} },
  'lightsheets/L2': { editorUid: 'EDT00001', editorName: 'EDITORI ELIO', name: 'ROSSI MARIO', ruolo: 'Insegnante/Istruttore', retrib: 'Retribuito', materia: 'CANTO', comune: 'MILANO', sede: 'VIA ALFA 1', hours: { 2026: { 9: 2 } }, skip: {} },
  'lightsheets/L3': { editorUid: 'EDT00001', editorName: 'EDITORI ELIO', name: 'BIANCHI ANNA', ruolo: 'Impiegato', retrib: 'Volontario', materia: '', comune: 'DESIO', sede: 'VIA BETA 2', hours: { 2026: { 9: 6 } }, skip: {} }
};
async function apri(browser, url, chi, tag, W) { const t = await H.apri(browser, H.seme('r41-' + tag, [ADM, ED], L), { viewport: { width: W || 1280, height: 900 }, url, oggi: '2026-12-15T09:00:00' }); await H.entra(t, chi.auth.email); return t; }
async function editorLight(t) { await t.page.evaluate(() => { ws.view = 'light'; ls.schoolYear = 2026; return renderWorker(); }); await t.page.waitForSelector('input[data-row]'); await t.page.waitForTimeout(300); }
const misura = p => p.evaluate(() => {
  const h = e => e ? Math.round(e.getBoundingClientRect().height) : 0;
  const tab = document.querySelector('tbody.lp-box').closest('table');
  const ore = [...document.querySelectorAll('input[data-row]')].map(h), imp = [...document.querySelectorAll('.limp input')].map(h);
  const tot = [...document.querySelectorAll('[id^="ptot-"]')].map(e => e.innerText), pm = [...document.querySelectorAll('[id^="pm-ROSSI_MARIO-"]')].map(e => e.innerText);
  return { tab: h(tab), nome: h(document.querySelector('tr.lp-nome-riga')), riga: h(document.querySelector('input[data-row]').closest('tr')), imp: h(document.querySelector('tr.limp-riga')),
    tot: h(document.querySelector('tr.lp-tot-riga')), oreMin: Math.min(...ore), impMin: Math.min(...imp), totali: tot.join(','), pm: pm.join(','), fsNome: parseFloat(getComputedStyle(document.querySelector('.lp-nome-td')).fontSize),
    sc: document.documentElement.scrollWidth, vw: innerWidth };
});
(async () => {
  const browser = await H.chromium.launch(); let err = [];
  const t0 = await apri(browser, U40, ED, 'e40'); await editorLight(t0); const a = await misura(t0.page); if (PNG) await t0.page.screenshot({ path: path.join(PNG, 'editor-rev40.png'), fullPage: true }); err = err.concat(await H.fine(t0));
  const t1 = await apri(browser, H.URL, ED, 'e41'); await editorLight(t1); const b = await misura(t1.page); if (PNG) await t1.page.screenshot({ path: path.join(PNG, 'editor-rev41.png'), fullPage: true });
  c('R01', 'tabella delle ore più bassa di almeno un quarto', '< ' + Math.round(a.tab * 0.75), b.tab + ' (rev 40: ' + a.tab + ')', b.tab < a.tab * 0.75);
  c('R02', 'riga del nome più bassa, nome sempre a 28px', 'più bassa · 28', b.nome + ' < ' + a.nome + ' · ' + b.fsNome, b.nome < a.nome && b.fsNome === 28);
  c('R03', 'riga del servizio più bassa', '< ' + a.riga, b.riga, b.riga < a.riga);
  c('R04', 'riga di importi e note su una riga sola (più bassa)', '< ' + a.imp, b.imp, b.imp < a.imp && b.imp <= 50);
  c('R05', 'riga del Σ TOTALE più bassa', '< ' + a.tot, b.tot, b.tot < a.tot);
  c('R06', 'caselle ancora alte almeno 34px (ore e importi)', '≥34 · ≥34', b.oreMin + ' · ' + b.impMin, b.oreMin >= 34 && b.impMin >= 34);
  c('R07', 'totali identici alla rev 40', a.totali + ' | ' + a.pm, b.totali + ' | ' + b.pm, a.totali === b.totali && a.pm === b.pm);
  const cel = t1.page.locator('input[data-row="L3"]').nth(1); await cel.click(); await cel.fill('2,5'); await cel.press('Tab'); await t1.page.waitForTimeout(700);
  const d = await H.dump(t1); const k = Object.keys(d).find(x => x.endsWith('lightsheets/L3'));
  c('R08', 'scrivere un\'ora funziona come prima', '{9:6,10:2.5}', JSON.stringify(d[k].hours[2026]), d[k].hours[2026][10] === 2.5);
  err = err.concat(await H.fine(t1));
  const t2 = await apri(browser, H.URL, ED, 'e390', 390); await editorLight(t2); const m = await misura(t2.page); if (PNG) await t2.page.screenshot({ path: path.join(PNG, 'editor-390.png'), fullPage: true });
  c('R09', '390px: la pagina non scorre di lato', String(m.vw), m.sc, m.sc <= m.vw); err = err.concat(await H.fine(t2));
  c('R10', 'nessun errore di pagina', '0', err.length, err.length === 0);
  await browser.close(); H.riepilogo('fo-rev41');
})().catch(e => { console.error(e); process.exit(2); });
