// fo-rev26 — «Chi ha autorizzato» nella Vista d'insieme (Christian, 01/12/2026). Confronto con la rev 25 in /fo25/.
// SOLO DATI INVENTATI. Uso: NODE_PATH=/opt/node-tools/node_modules node collaudo/fo-rev26.cjs
const H = require('./fo-a00-comune.cjs');
const { c } = H;
const OUT = H.OUT + '/rev26'; try { require('fs').mkdirSync(OUT, { recursive: true }); } catch (e) {}
const U25 = H.URL.replace('/fo/', '/fo25/');
const ADM = H.u('ADMIN0001', H.ADMIN, 'admin', 'AMMINISTRAZIONE', 'PROVA');
const W = [['WRK00001', 'ROSSI', 'MARIO'], ['WRK00002', 'VERDI', 'LUCA'], ['WRK00003', 'BIANCHI', 'ANNA'], ['WRK00004', 'NERI', 'PIA'], ['WRK00005', "D'AMICO", 'LUCIA']]
  .map(([id, cg, n]) => H.u(id, cg.toLowerCase().replace("'", '') + '@esempio.it', 'worker', cg, n));
const ore = { 2: { t1f: '09:00', t1t: '12:00' } };
function docs() {
  const d = Object.assign({},
    // ROSSI: novembre chiuso (2 servizi), ottobre autorizzato solo il 1° servizio su 2
    H.ts('WRK00001', 2026, 11, 0, ore), H.ts('WRK00001', 2026, 11, 1, ore, { mansione: 'Insegnante/Istruttore' }),
    H.ts('WRK00001', 2026, 10, 0, ore), H.ts('WRK00001', 2026, 10, 1, ore, { mansione: 'Insegnante/Istruttore' }),
    // VERDI: novembre con ore, non autorizzato
    H.ts('WRK00002', 2026, 11, 0, ore),
    // BIANCHI: novembre configurato ma senza ore
    H.ts('WRK00003', 2026, 11, 0, {}),
    // D'AMICO (dipendente): novembre chiuso, chiede ferie/permessi
    H.ts('WRK00005', 2026, 11, 0, ore));
  Object.assign(d['timesheets/WRK00001__2026_11_0'], { workerConfirmed: true, meseChiuso: true, meseChiusoAt: '2026-12-01T09:30:00.000Z' });
  Object.assign(d['timesheets/WRK00001__2026_11_1'], { workerConfirmed: true, meseChiuso: true, meseChiusoAt: '2026-12-01T09:30:00.000Z' });
  Object.assign(d['timesheets/WRK00001__2026_10_0'], { workerConfirmed: true, workerConfirmedAt: '2026-10-31T18:00:00.000Z' });
  Object.assign(d['timesheets/WRK00005__2026_11_0'], { workerConfirmed: true, meseChiuso: true, meseChiusoAt: '2026-12-01T08:00:00.000Z', completamento: 'si' });
  d['locks/2026_10'] = { locked: true, year: 2026, month: 10 };
  return d;
}
async function vista(browser, url, L, per, y, m) {
  const t = await H.apri(browser, H.seme('r26-' + L + per, [ADM].concat(W), docs()), { viewport: { width: L, height: L < 800 ? 844 : 900 }, url });
  await t.page.clock.setFixedTime(new Date('2026-12-01T12:00:00')).catch(() => {});
  await H.entra(t, H.ADMIN); await t.page.waitForTimeout(800);
  await t.page.evaluate(([per, y, m]) => { as.view = 'insieme'; as.viPer = per; as.year = y; as.month = m; return renderAdmin(); }, [per, y, m]);
  await t.page.waitForTimeout(1800);
  return t;
}
(async () => {
  const browser = await H.chromium.launch();
  // rev 25: niente riepilogo
  { const t = await vista(browser, U25, 1280, 'mese', 2026, 11); const ha = await t.page.locator('.aut-box').count(); c('S00', 'rev 25: Vista d\'insieme', 'nessun riepilogo (prima)', 'riquadri ' + ha, ha === 0); await H.fine(t); }
  for (const L of [1280, 390]) {
    // ---- mese di novembre
    const t = await vista(browser, H.URL, L, 'mese', 2026, 11); const p = t.page;
    const box = p.locator('.aut-box');
    const txt = (await box.innerText().catch(() => '')).replace(/[ \t]+/g, ' ');
    const righe = await box.locator('tr').evaluateAll(rs => rs.map(r => r.innerText.replace(/\s+/g, ' ').trim()));
    const riga = n => righe.find(r => r.startsWith(n)) || '';
    c('S01-' + L, 'novembre: conteggi', '🟢 2 · 🟡 0 · 🔴 1 · ⚪ 1', (txt.match(/🟢 \d+ · 🟡 \d+ · 🔴 \d+ · ⚪ \d+/) || [''])[0], /🟢 2 · 🟡 0 · 🔴 1 · ⚪ 1/.test(txt));
    c('S02-' + L, 'novembre: righe', 'ROSSI chiuso il 01/12/2026 · VERDI non autorizzato · BIANCHI nessuna ora · D\'AMICO chiede ferie · NERI assente (nessun foglio)',
      JSON.stringify(righe).slice(0, 300),
      /🟢 mese chiuso il 01\/12\/2026/.test(riga('ROSSI MARIO')) && /🔴 ore presenti, non autorizzate/.test(riga('VERDI LUCA')) && /⚪ nessuna ora nel mese/.test(riga('BIANCHI ANNA')) && /chiede ferie\/permessi a completamento/.test(riga("D'AMICO LUCIA")) && !riga('NERI PIA'));
    const m = await p.evaluate(() => { const b = document.querySelector('.aut-box').getBoundingClientRect(); return { sw: document.documentElement.scrollWidth, dentro: b.right <= innerWidth + 1, piccole: [...document.querySelectorAll('.aut-box *')].filter(x => x.childNodes.length && [...x.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(x).fontSize) < 12.5).length }; });
    c('S03-' + L, 'grafica (mese)', 'pagina larga quanto lo schermo, niente sotto 12,5px', JSON.stringify(m), m.sw <= L && m.dentro && m.piccole === 0);
    if (L === 390) await p.screenshot({ path: OUT + '/mese-390.png', fullPage: false, clip: { x: 0, y: 0, width: 390, height: 844 } });
    await box.locator('tr', { hasText: "D'AMICO LUCIA" }).click(); await p.waitForTimeout(1200);
    const ap = await p.evaluate(() => [as.view, as.uid, as.year, as.month].join(','));
    c('S04-' + L, 'toccare la riga apre il foglio', 'worker,WRK00005,2026,11', ap, ap === 'worker,WRK00005,2026,11');
    const e = await H.fine(t); c('S05-' + L, 'errori di pagina (mese)', '0', e.length + ' ' + e.join('|').slice(0, 120), e.length === 0);
    // ---- anno civile 2026
    const t2 = await vista(browser, H.URL, L, 'civile', 2026, 11); const p2 = t2.page;
    const celle = await p2.locator('.aut-box tbody tr').evaluateAll(rs => rs.map(r => [...r.querySelectorAll('td')].map(td => td.innerText.trim())));
    const rossi = celle.find(r => r[0] === 'ROSSI MARIO') || [];
    const th = await p2.locator('.aut-box thead th').evaluateAll(x => x.map(y => y.innerText.replace(/\s+/g, ' ').trim()));
    c('S06-' + L, 'anno civile: ROSSI ottobre e novembre', 'Ott 🟡 · Nov 🟢 · Gen ⚪; ottobre col lucchetto', 'Gen ' + rossi[1] + ' · Ott ' + rossi[10] + ' · Nov ' + rossi[11] + ' · intestazione Ott «' + th[10] + '»', rossi[10] === '🟡' && rossi[11] === '🟢' && rossi[1] === '⚪' && /🔒/.test(th[10]));
    const tit = await p2.locator('.aut-box tbody tr', { hasText: 'ROSSI MARIO' }).locator('td').nth(10).getAttribute('title');
    c('S07-' + L, 'suggerimento della casella', 'Ottobre 2026: autorizzato 1 servizio su 2', tit, /Ottobre 2026: autorizzato 1 servizio su 2/.test(tit || ''));
    const m2 = await p2.evaluate(() => { const b = document.querySelector('.aut-box'); return { sw: document.documentElement.scrollWidth, dentro: b.getBoundingClientRect().right <= innerWidth + 1 }; });
    c('S08-' + L, 'grafica (anno)', 'la pagina non scorre di lato (la tabella scorre nel suo riquadro)', JSON.stringify(m2), m2.sw <= L && m2.dentro);
    if (L === 390) { await p2.locator('.aut-box').scrollIntoViewIfNeeded(); await p2.screenshot({ path: OUT + '/anno-390.png' }); }
    else { await p2.locator('.aut-box').screenshot({ path: OUT + '/anno-1280.png' }); }
    await p2.locator('.aut-box tbody tr', { hasText: 'ROSSI MARIO' }).locator('td').nth(10).click(); await p2.waitForTimeout(1200);
    const ap2 = await p2.evaluate(() => [as.view, as.uid, as.year, as.month].join(','));
    c('S09-' + L, 'toccare una casella apre quel mese', 'worker,WRK00001,2026,10', ap2, ap2 === 'worker,WRK00001,2026,10');
    const sc = (await H.scritture(t2)).filter(x => !/^users\//.test(x.path));
    const e2 = await H.fine(t2); c('S10-' + L, 'solo lettura ed errori', '0 scritture, 0 errori', sc.length + ' scritture · ' + e2.length + ' errori', sc.length === 0 && e2.length === 0);
  }
  await browser.close();
  H.riepilogo('fo-rev26');
})().catch(e => { console.error('ERRORE SCRIPT', e); process.exit(1); });
