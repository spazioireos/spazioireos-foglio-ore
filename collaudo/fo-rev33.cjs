// fo-rev33 — operatori light: il marroncino diventa blu RAL 5005 (Christian, 04/12/2026: «Usiamo ral 5005 in luogo del marroncino delle schede
// operatori light»). Confronto con la rev 32 in /fo32/. SOLO DATI INVENTATI.
// Uso: NODE_PATH=/opt/node-tools/node_modules node collaudo/fo-rev33.cjs
const H = require('./fo-a00-comune.cjs');
const { c } = H;
const U32 = H.URL.replace('/fo/', '/fo32/');
const ADM = H.u('ADMIN0001', H.ADMIN, 'admin', 'AMMINISTRAZIONE', 'PROVA');
const ED = H.u('EDT00001', 'editor@esempio.it', 'editor', 'EDITORI', 'ELIO');
const ED2 = H.u('EDT00002', 'altro@esempio.it', 'editor', 'ALTRI', 'ALDO');
const W = H.u('WRK00001', 'rossi@esempio.it', 'worker', 'ROSSI', 'MARIO');
const L = Object.assign({
  'lightsheets/L1': { editorUid: 'EDT00001', editorName: 'EDITORI ELIO', name: 'ROSSI MARIO', ruolo: 'Insegnante/Istruttore', retrib: 'Retribuito', materia: 'MUSICA', comune: 'MILANO', sede: 'VIA ALFA 1', hours: { 2026: { 9: 2.5, 10: 3 }, 2027: { 0: 4 } }, skip: { 2026: { 9: 1 } } },
  'lightsheets/L2': { editorUid: 'EDT00002', editorName: 'ALTRI ALDO', name: 'ROSSI MARIO', ruolo: 'Insegnante/Istruttore', retrib: 'Retribuito', materia: 'ARTE', comune: 'DESIO', sede: 'VIA BETA 2', hours: { 2026: { 9: 1.5, 10: 2, 11: 0.75 } }, skip: { 2026: { 9: 0.5 } } },
  'lightsheets/L3': { editorUid: 'EDT00001', editorName: 'EDITORI ELIO', name: 'BIANCHI ANNA', ruolo: 'Impiegato', retrib: 'Volontario', materia: '', comune: 'DESIO', sede: 'VIA BETA 2', hours: { 2026: { 9: 6 } }, skip: {} }
}, H.ts('WRK00001', 2026, 11, 0, { 2: { t1f: '09:00', t1t: '12:00' } }));
const MARRONI = ['rgb(184, 115, 51)', 'rgb(138, 83, 31)', 'rgb(156, 95, 40)', 'rgb(198, 166, 100)', 'rgb(90, 62, 27)', 'rgb(247, 240, 226)', 'rgb(216, 199, 168)'];
const colori = (p, sel) => p.evaluate(([sel, M]) => { const root = document.querySelector(sel) || document.body; const out = {}; let marr = 0;
  [root, ...root.querySelectorAll('*')].forEach(e => { const cs = getComputedStyle(e); ['backgroundColor', 'color', 'borderTopColor'].forEach(k => { const v = cs[k]; if (M.includes(v)) marr++; out[v] = (out[v] || 0) + 1; }); });
  return { marr, blu: out['rgb(21, 72, 137)'] || 0 }; }, [sel, MARRONI]);
async function apri(browser, url, chi, tag, Lw) {
  const t = await H.apri(browser, H.seme('r33-' + tag, [ADM, ED, ED2, W], L), { viewport: { width: Lw || 1280, height: 900 }, url, oggi: '2026-11-20T12:00:00' });
  await H.entra(t, chi.auth.email); return t;
}
async function editorLight(t) { const p = t.page; await p.evaluate(() => { ws.view = 'light'; return renderWorker(); }); await p.waitForSelector('input[data-row]'); await p.click('#led-qbtn'); await p.waitForTimeout(300); }
async function adminLight(t) { const p = t.page; await p.evaluate(() => { as.view = 'light'; as.lightYear = 2026; as.lightFrom = 0; as.lightTo = 13; return renderAdmin(); }); await p.waitForTimeout(1200); }
(async () => {
  const browser = await H.chromium.launch(); let errori = [];
  { const t = await apri(browser, U32, ED, 'e32'); await editorLight(t); const k = await colori(t.page, '#app-main');
    c('C00', 'rev 32: la pagina degli operatori light dell\'editor è marroncina', 'colori marroncini presenti, nessun blu RAL 5005', JSON.stringify(k), k.marr > 20 && k.blu === 0); await H.fine(t); }
  for (const Lw of [1280, 390]) {
    const t = await apri(browser, H.URL, ED, 'e' + Lw, Lw); const p = t.page;
    await p.evaluate(() => { ws.view = 'home'; return renderWorker(); }); await p.waitForTimeout(400);
    const hb = await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /VAI A OPERATORI LIGHT/.test(x.textContent)); return b ? getComputedStyle(b).backgroundColor : 'nessuno'; });
    c('C01-' + Lw, Lw + 'px: pulsante «VAI A OPERATORI LIGHT» in home blu RAL 5005', 'rgb(21, 72, 137)', hb, hb === 'rgb(21, 72, 137)');
    await editorLight(t); const k = await colori(p, '#app-main');
    const th = await p.evaluate(() => { const th = document.querySelector('#app-main table thead th'); const qb = document.querySelector('#led-query > div'); const cel = document.querySelector('input[data-row]'); return [getComputedStyle(th).backgroundColor, getComputedStyle(qb).borderTopColor, getComputedStyle(cel).borderTopColor, getComputedStyle(cel).fontSize]; });
    c('C02-' + Lw, Lw + 'px: editor (tabella, query): niente marroncino, blu RAL 5005', '0 marroni; testata e cornice della query blu; celle ancora con cornice ambra 20px', JSON.stringify(k) + ' ' + th.join(' · '), k.marr === 0 && k.blu > 10 && th[0] === 'rgb(21, 72, 137)' && th[1] === 'rgb(21, 72, 137)' && th[2] === 'rgb(245, 158, 11)' && th[3] === '20px');
    await p.evaluate(() => { ls.addOpen = true; return renderLightEditor(); }); await p.waitForTimeout(400);
    const k2 = await colori(p, '#app-main');
    c('C03-' + Lw, Lw + 'px: modulo «Aggiungi operatore light» senza marroncino', '0 marroni', JSON.stringify(k2), k2.marr === 0);
    const sw = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
    c('C04-' + Lw, Lw + 'px: la pagina non scorre di lato', 'scrollWidth ≤ larghezza', sw.join(' / '), sw[0] <= sw[1]);
    errori = errori.concat(await H.fine(t));
    const a = await apri(browser, H.URL, ADM, 'a' + Lw, Lw); await adminLight(a); const ka = await colori(a.page, '#app-main');
    c('C05-' + Lw, Lw + 'px: admin, linguetta «Operatori light» senza marroncino', '0 marroni, blu presente', JSON.stringify(ka), ka.marr === 0 && ka.blu > 0);
    errori = errori.concat(await H.fine(a));
  }
  /* totale per mese dell'operatore light con più editor (admin) */
  { const a = await apri(browser, U32, ADM, 'tm32'); await adminLight(a);
    c('C08', 'rev 32: nessun totale per mese', 'nessuna .al-totmese', await a.page.locator('.al-totmese').count(), (await a.page.locator('.al-totmese').count()) === 0); await H.fine(a); }
  for (const Lw of [1280, 390]) { const a = await apri(browser, H.URL, ADM, 'tm' + Lw, Lw); const pa = a.page; await adminLight(a);
    const tm = await pa.evaluate(() => [...document.querySelectorAll('.al-totmese')].map(b => ({ tit: b.querySelector('div').textContent, v: [...b.querySelectorAll('td.al-tm')].map(x => x.textContent.trim()) })));
    c('C09-' + Lw, Lw + 'px: ROSSI MARIO (2 editor): sotto i mesi il totale; BIANCHI ANNA (1 scheda): niente', '1 riquadro; Set 4,00 · Ott 5,00 · Nov 0,75 · Dic —', JSON.stringify(tm), tm.length === 1 && /ROSSI MARIO \(2 schede, 2 editor\)/.test(tm[0].tit) && tm[0].v[9] === '4,00' && tm[0].v[10] === '5,00' && tm[0].v[11] === '0,75' && tm[0].v[12] === '—' && tm[0].v[0] === '—');
    const al = await pa.evaluate(() => { const b = document.querySelector('.al-totmese'); const card = b.parentElement; const ins = [...card.querySelectorAll('input')].filter(e => /adminEditLightHour/.test(e.getAttribute('onblur') || '')); const tds = [...b.querySelectorAll('td.al-tm')];
      return tds.every((td, i) => Math.abs(td.getBoundingClientRect().left - ins[i].getBoundingClientRect().left) < 3); });
    c('C10-' + Lw, Lw + 'px: ogni totale sta sotto il suo mese', 'stesse colonne delle schede', al, al === true);
    if (Lw === 1280) { await pa.evaluate(() => { as.lightShowSkip = true; return renderAdmin(); }); await pa.waitForTimeout(1000);
      const sk = await pa.evaluate(() => [...document.querySelectorAll('.al-totmese tr')].pop().querySelectorAll('td')[9].textContent.trim());
      c('C11', 'con «Mostra ore saltate» anche il totale delle saltate', 'Set 1,50', sk, sk === '1,50');
      const inp = pa.locator('input[onblur*="adminEditLightHour(\'L2\'"]').nth(10); await inp.fill('4'); await inp.press('Tab'); await pa.waitForTimeout(1500);
      const v = await pa.evaluate(() => document.querySelectorAll('.al-totmese td.al-tm')[10].textContent.trim());
      c('C12', 'cambiando un\'ora di una scheda il totale del mese si aggiorna', 'Ott 3 + 4 = 7,00', v, v === '7,00'); }
    if (process.env.SCATTI) await pa.locator('.al-totmese').first().screenshot({ path: process.env.SCATTI + '/r33-totmese' + Lw + '.png' });
    errori = errori.concat(await H.fine(a)); }
  /* ore light con la virgola e due decimali (editor e admin) */
  { const t = await apri(browser, H.URL, ED, 'virg'); const p = t.page; await p.evaluate(() => { ws.view = 'light'; return renderWorker(); }); await p.waitForSelector('input[data-row]');
    const v = await p.evaluate(() => [...document.querySelectorAll('input[data-row="L1"]')].map(e => e.value).filter(Boolean));
    c('C13', 'editor: le ore si leggono con la virgola e due decimali', '2,50 · 3,00 · 4,00', v.join(' · '), v.join(' · ') === '2,50 · 3,00 · 4,00');
    const w0 = (await H.dump(t))['lightsheets/L1'].hours; t.dialoghi.length = 0;
    const c0 = p.locator('input[data-row="L1"]').nth(0); await c0.click(); await c0.evaluate(e => e.blur()); await p.waitForTimeout(700);
    const w1 = (await H.dump(t))['lightsheets/L1'].hours;
    c('C14', 'entrando e uscendo da «2,50» senza cambiare niente: nessuna domanda, valore identico', 'nessun dialogo, hours uguali', t.dialoghi.length + ' ' + JSON.stringify(w1), t.dialoghi.length === 0 && JSON.stringify(w0) === JSON.stringify(w1));
    const c4 = p.locator('input[data-row="L1"]').nth(5); await c4.click(); await c4.fill('1,5'); await c4.evaluate(e => e.blur()); await p.waitForTimeout(800);
    const db = (await H.dump(t))['lightsheets/L1'].hours[2027];
    c('C15', 'scrivendo «1,5» si salva 1.5 e la casella mostra «1,50»', 'db 1.5, casella 1,50', JSON.stringify(db) + ' casella=' + await c4.inputValue(), db[1] === 1.5 && (await c4.inputValue()) === '1,50');
    const st = await p.evaluate(() => [...document.querySelectorAll('input[data-row]')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.value));
    c('C16', 'nessun numero tagliato nelle caselle', '0', st.join(','), st.length === 0);
    errori = errori.concat(await H.fine(t)); }
  for (const Lw of [1280, 390]) { const a = await apri(browser, H.URL, ADM, 'virga' + Lw, Lw); await adminLight(a);
    const v = await a.page.evaluate(() => { const ins = [...document.querySelectorAll('input')].filter(e => /adminEditLightHour/.test(e.getAttribute('onblur') || '')); return { val: ins.map(e => e.value).filter(Boolean), stretti: ins.filter(e => e.scrollWidth > e.clientWidth + 1).length }; });
    c('C17-' + Lw, Lw + 'px: admin: ore light con la virgola e due decimali, nessuna tagliata', 'es. 2,50 · 3,00 · 1,50 · 2,00 · 0,75 · 6,00', JSON.stringify(v), v.val.includes('2,50') && v.val.includes('0,75') && v.val.every(x => /^\d+,\d\d$/.test(x)) && v.stretti === 0);
    errori = errori.concat(await H.fine(a)); }
  /* il resto dell'app NON cambia: foglio del lavoratore identico alla rev 32 */
  const fogl = async url => { const t = await apri(browser, url, W, 'w' + url.length); await H.apriFoglio(t, 2026, 11, 0); const k = await colori(t.page, '#app-main'); errori = errori.concat(await H.fine(t)); return k; };
  const f32 = await fogl(U32), f33 = await fogl(H.URL);
  c('C06', 'foglio ore del lavoratore: colori identici alla rev 32 (il marroncino resta fuori dai light)', 'stessi conteggi', JSON.stringify(f32) + ' → ' + JSON.stringify(f33), JSON.stringify(f32) === JSON.stringify(f33));
  c('C07', 'nessun errore di pagina', '0', errori.join(' | ') || '0', errori.length === 0);
  H.riepilogo('fo-rev33'); await browser.close();
})();
