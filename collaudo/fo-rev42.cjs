// fo-rev42 — foglio ore del lavoratore con righe più basse e cornice azzurro celeste elettrico del «Σ Totale per mese» degli operatori light
// (Christian, 15/12/2026: «abbassa l'interline anche nel foglio ore lavoratori, inoltre il box dei totali operatori light "Σ Totale per mese" sia incorniciato con
// azzurro celeste elettrico»). Confronto con la rev 41 in /fo41/. SOLO DATI INVENTATI. Uso: NODE_PATH=/opt/node-tools/node_modules node collaudo/fo-rev42.cjs [cartella-png]
const H = require('./fo-a00-comune.cjs'); const { c } = H; const path = require('path'); const fs = require('fs');
const PNG = process.argv[2] || ''; if (PNG) fs.mkdirSync(PNG, { recursive: true });
const U41 = H.URL.replace('/fo/', '/fo41/');
const ADM = H.u('ADMIN0001', H.ADMIN, 'admin', 'AMMINISTRAZIONE', 'PROVA');
const W = H.u('WRK00001', 'lavora@esempio.it', 'worker', 'ROSSI', 'MARIO');
const D = { 3: { t1f: '08:00', t1t: '12:00' }, 4: { t1f: '09:00', t1t: '13:00', iF: '14:00', iT: '15:00', mot: 'Riunione' }, 5: { absence: 'FERIE' } };
const L = {
  'lightsheets/L1': { editorUid: 'EDT00001', editorName: 'EDITORI ELIO', name: 'VERDI ANNA', ruolo: 'Impiegato', retrib: 'Retribuito', materia: 'MUSICA', comune: 'MILANO', sede: 'VIA ALFA 1', hours: { 2026: { 9: 4 } }, skip: {} },
  'lightsheets/L2': { editorUid: 'EDT00001', editorName: 'EDITORI ELIO', name: 'VERDI ANNA', ruolo: 'Impiegato', retrib: 'Retribuito', materia: 'CANTO', comune: 'MILANO', sede: 'VIA ALFA 1', hours: { 2026: { 10: 2 } }, skip: {} }
};
const seme = tag => H.seme('r42-' + tag, [ADM, W], Object.assign({}, H.ts(W.auth.uid, 2026, 12, 0, D, { workerName: 'ROSSI MARIO' }), L));
async function lav(b, url, Wd, tag) { const t = await H.apri(b, seme(tag), { viewport: { width: Wd, height: 900 }, url, oggi: '2026-12-15T09:00:00' }); await H.entra(t, W.auth.email); await H.apriFoglio(t, 2026, 12, 0); return t; }
const mis = p => p.evaluate(() => { const tb = document.querySelector('.tbl'); const hs = [...tb.querySelectorAll('tbody tr')].map(r => Math.round(r.getBoundingClientRect().height)).sort((a, b) => a - b);
  return { tab: Math.round(tb.getBoundingClientRect().height), med: hs[hs.length >> 1], sc: document.documentElement.scrollWidth, vw: innerWidth, tot: (document.querySelector('.tbl tfoot') || {}).innerText || '' }; });
const unico = async t => { await t.page.evaluate(() => { ws.view = 'unico'; return renderWorker(); }); await t.page.waitForTimeout(800); };
(async () => {
  const b = await H.chromium.launch(); let err = [];
  const a = await lav(b, U41, 1280, 'f41'); const fa = await mis(a.page); await unico(a); const ua = await mis(a.page); err = err.concat(await H.fine(a));
  const t = await lav(b, H.URL, 1280, 'f42'); const p = t.page; const fb = await mis(p); if (PNG) await p.screenshot({ path: path.join(PNG, 'foglio-1280.png'), fullPage: true });
  c('L01', 'foglio del servizio: tabella più bassa (riga tipica)', '< ' + fa.tab + ' · < ' + fa.med, fb.tab + ' · ' + fb.med, fb.tab < fa.tab * 0.8 && fb.med < fa.med);
  c('L02', 'totali del mese identici alla rev 41', fa.tot.replace(/\s+/g, ' '), fb.tot.replace(/\s+/g, ' '), fa.tot === fb.tot);
  const k = await p.evaluate(() => { const i = document.querySelector('tr:nth-child(1) input[data-fld="iF"]'); return [!!i, i && i.disabled, i && getComputedStyle(i).display, document.querySelectorAll('.ind-chiuso').length]; });
  c('L03', 'giorno con le indirette chiuse: casella nascosta (c\'è ancora, disabilitata), al suo posto il pulsante 🔒', 'true,true,none,≥28', k.join(','), k[0] && k[1] && k[2] === 'none' && k[3] >= 28);
  await p.locator('.ind-chiuso').first().click(); await p.waitForTimeout(500);
  const k2 = await p.evaluate(() => { const i = document.querySelector('.tbl tbody tr input[data-fld="iF"]'); return [i.disabled, getComputedStyle(i).display]; });
  c('L04', '«🔒 apri indirette» apre la casella (visibile e scrivibile)', 'false,inline-block', k2.join(','), k2[0] === false && k2[1] !== 'none');
  const ci = p.locator('.tbl tbody tr').first().locator('input[data-fld="iF"]'); await ci.fill('1600'); await ci.press('Tab'); const cf = p.locator('.tbl tbody tr').first().locator('input[data-fld="iT"]'); await cf.fill('1700'); await cf.press('Tab'); await p.waitForTimeout(1500);
  const d = await H.dump(t); const kk = Object.keys(d).find(x => x.endsWith('timesheets/WRK00001__2026_12_0'));
  c('L05', 'ora indiretta scritta e salvata come prima', '16:00-17:00', JSON.stringify(d[kk].days[1] || {}), d[kk].days[1] && d[kk].days[1].iF === '16:00' && d[kk].days[1].iT === '17:00');
  await unico(t); const ub = await mis(p); if (PNG) await p.screenshot({ path: path.join(PNG, 'unico-1280.png'), fullPage: true });
  c('L06', 'foglio unico: tabella molto più bassa (il pulsante «➕ AGGIUNGI RIGA…» non va più a capo in colonna)', '< ' + Math.round(ua.tab / 2), ub.tab + ' (rev 41: ' + ua.tab + ')', ub.tab < ua.tab / 2);
  const tx = await p.evaluate(() => [...document.querySelectorAll('button')].filter(x => /AGGIUNGI RIGA NEL GIORNO/.test(x.innerText)).map(x => x.innerText.replace(/\s+/g, ' ').trim())[0]);
  c('L07', 'testo del pulsante identico', '➕ AGGIUNGI RIGA NEL GIORNO SE DEVI INSERIRE UN ALTRO SERVIZIO', tx, tx === '➕ AGGIUNGI RIGA NEL GIORNO SE DEVI INSERIRE UN ALTRO SERVIZIO');
  err = err.concat(await H.fine(t));
  for (const Wd of [390]) { const t2 = await lav(b, H.URL, Wd, 'f390'); const m = await mis(t2.page); c('L08', '390px: il foglio non fa scorrere la pagina di lato', String(m.vw), m.sc, m.sc <= m.vw);
    await unico(t2); const m2 = await mis(t2.page); c('L09', '390px: il foglio unico non fa scorrere la pagina di lato', String(m2.vw), m2.sc, m2.sc <= m2.vw); if (PNG) await t2.page.screenshot({ path: path.join(PNG, 'foglio-390.png'), fullPage: true }); err = err.concat(await H.fine(t2)); }
  const ad = await H.apri(b, seme('adm'), { viewport: { width: 1280, height: 900 }, url: H.URL, oggi: '2026-12-15T09:00:00' }); await H.entra(ad, ADM.auth.email);
  await ad.page.evaluate(() => { as.view = 'light'; as.lightYear = 2026; as.lightFrom = 9; as.lightTo = 12; return renderAdmin(); }); await ad.page.waitForTimeout(1200);
  const bx = await ad.page.evaluate(() => { const e = document.querySelector('.al-totmese'); if (!e) return null; const s = getComputedStyle(e); return [s.borderTopWidth, s.borderTopColor, s.borderLeftColor, e.innerText.split('\n')[0]]; });
  c('L10', '«Σ Totale per mese»: cornice azzurro celeste elettrico #00BFFF di 3px', '3px rgb(0, 191, 255)', bx && bx.join(' · '), bx && bx[0] === '3px' && bx[1] === 'rgb(0, 191, 255)' && bx[2] === 'rgb(0, 191, 255)' && /Totale per mese/.test(bx[3]));
  if (PNG) await ad.page.screenshot({ path: path.join(PNG, 'admin-light.png'), fullPage: true }); err = err.concat(await H.fine(ad));
  c('L11', 'nessun errore di pagina', '0', err.length, err.length === 0);
  await b.close(); H.riepilogo('fo-rev42');
})().catch(e => { console.error(e); process.exit(2); });
