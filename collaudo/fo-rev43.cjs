// fo-rev43 — vista dell'admin sul mese di un lavoratore con righe più basse (Christian, 15/12/2026: «abbassa l'interlinea anche nella vista admin»).
// Confronto con la rev 42 in /fo42/. SOLO DATI INVENTATI. Uso: NODE_PATH=/opt/node-tools/node_modules node collaudo/fo-rev43.cjs [cartella-png]
const H = require('./fo-a00-comune.cjs'); const { c } = H; const path = require('path'); const fs = require('fs');
const PNG = process.argv[2] || ''; if (PNG) fs.mkdirSync(PNG, { recursive: true });
const U42 = H.URL.replace('/fo/', '/fo42/');
const ADM = H.u('ADMIN0001', H.ADMIN, 'admin', 'AMMINISTRAZIONE', 'PROVA');
const W = H.u('WRK00001', 'lavora@esempio.it', 'worker', 'ROSSI', 'MARIO');
const D = { 3: { t1f: '08:00', t1t: '12:00' }, 4: { t1f: '09:00', t1t: '13:00', iF: '14:00', iT: '15:00', mot: 'Riunione' }, 5: { absence: 'FERIE' } };
const seme = tag => H.seme('r43-' + tag, [ADM, W], H.ts(W.auth.uid, 2026, 12, 0, D, { workerName: 'ROSSI MARIO' }));
async function adm(b, url, Wd, tag) { const t = await H.apri(b, seme(tag), { viewport: { width: Wd, height: 900 }, url, oggi: '2026-12-15T09:00:00' }); await H.entra(t, ADM.auth.email);
  await t.page.evaluate(() => { as.view = 'worker'; as.uid = 'WRK00001'; as.name = 'ROSSI MARIO'; as.subTab = 'mese'; as.year = 2026; as.month = 12; return renderAdmin(); }); await t.page.waitForTimeout(1200); return t; }
const mis = p => p.evaluate(() => { const tb = document.querySelector('.tbl'); const hs = [...tb.querySelectorAll('tbody tr')].map(r => Math.round(r.getBoundingClientRect().height)).sort((a, b) => a - b); const ti = tb.querySelector('.ti');
  return { tab: Math.round(tb.getBoundingClientRect().height), med: hs[hs.length >> 1], ti: ti ? Math.round(ti.getBoundingClientRect().height) : 0, w: Math.round(tb.getBoundingClientRect().width), sc: document.documentElement.scrollWidth, vw: innerWidth,
    tot: ((tb.querySelector('tfoot') || {}).innerText || '').replace(/\s+/g, ' '), mese: ((document.body.innerText.match(/TOTALE MESE[\s\S]*?ORDINARIE \+ INDIRETTE: [\d,]+ ore/) || [''])[0]).replace(/\s+/g, ' '), mot: [...tb.querySelectorAll('td')].some(x => x.innerText.trim() === 'Riunione') }; });
(async () => {
  const b = await H.chromium.launch(); let err = [];
  const a = await adm(b, U42, 1280, 'a42'); const ma = await mis(a.page); ma.ro = await a.page.evaluate(() => { const x = [...document.querySelectorAll('.tbl input.ti, .tbl select')]; return x.length + '/' + x.filter(e => e.disabled).length; }); err = err.concat(await H.fine(a));
  const t = await adm(b, H.URL, 1280, 'a43'); const p = t.page; const mb = await mis(p); if (PNG) await p.screenshot({ path: path.join(PNG, 'admin-mese-1280.png'), fullPage: true });
  c('M01', 'vista admin del mese: righe più basse', '< ' + ma.med + ' (rev 42)', mb.med, mb.med < ma.med - 6);
  c('M02', 'tabella del mese più bassa', '< ' + ma.tab, mb.tab, mb.tab < ma.tab * 0.8);
  c('M03', 'totali del servizio identici alla rev 42', ma.tot, mb.tot, ma.tot === mb.tot && ma.tot.length > 10);
  c('M04', 'totale del mese identico alla rev 42', ma.mese, mb.mese, ma.mese === mb.mese && ma.mese.length > 10);
  c('M05', 'larghezza della tabella invariata e niente scorrimento laterale', ma.w + ' · ' + mb.vw, mb.w + ' · ' + mb.sc, mb.w === ma.w && mb.sc <= mb.vw);
  c('M06', 'caselle degli orari ancora comode (≥ 26px) e motivazione visibile', '≥26 · true', mb.ti + ' · ' + mb.mot, mb.ti >= 26 && mb.mot);
  const ro = q => q.evaluate(() => { const x = [...document.querySelectorAll('.tbl input.ti, .tbl select')]; return x.length + '/' + x.filter(e => e.disabled).length; });
  const rA = await ro(p); c('M07', 'caselle della vista admin come prima (tutte in sola lettura, stesso numero)', ma.ro, rA, rA === ma.ro);
  err = err.concat(await H.fine(t));
  const a3 = await adm(b, U42, 390, 'a42m'); const m3a = await mis(a3.page); err = err.concat(await H.fine(a3));
  const t3 = await adm(b, H.URL, 390, 'a43m'); const m3 = await mis(t3.page); if (PNG) await t3.page.screenshot({ path: path.join(PNG, 'admin-mese-390.png'), fullPage: true });
  c('M08', '390px: righe più basse, caselle ancora alte 40px (§10.6), pagina senza scorrimento laterale', '< ' + m3a.med + ' · ≥40 · ' + m3.vw, m3.med + ' · ' + m3.ti + ' · ' + m3.sc, m3.med < m3a.med && m3.ti >= 40 && m3.sc <= m3.vw);
  err = err.concat(await H.fine(t3));
  c('M09', 'nessun errore di pagina', '0', err.length, err.length === 0);
  await b.close(); H.riepilogo('fo-rev43');
})().catch(e => { console.error(e); process.exit(2); });
