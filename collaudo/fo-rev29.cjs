// fo-rev29 — O1 (Christian, 03/12/2026: «Ok O1»): nel riquadro «Chi ha autorizzato» un DIPENDENTE che ha autorizzato
// tutti i servizi ma non ha risposto sul completamento è 🟡 «manca la risposta sul completamento», non 🟢.
// Confronto con la rev 28 in /fo28/. SOLO DATI INVENTATI. Uso: NODE_PATH=/opt/node-tools/node_modules node collaudo/fo-rev29.cjs
const H = require('./fo-a00-comune.cjs');
const { c } = H;
const OUT = H.OUT + '/rev29'; try { require('fs').mkdirSync(OUT, { recursive: true }); } catch (e) {}
const U28 = H.URL.replace('/fo/', '/fo28/');
const ADM = H.u('ADMIN0001', H.ADMIN, 'admin', 'AMMINISTRAZIONE', 'PROVA');
const W = [['WRK00001', 'ROSSI', 'MARIO'], ['WRK00002', 'VERDI', 'LUCA'], ['WRK00003', 'BIANCHI', 'ANNA'], ['WRK00004', 'NERI', 'PIA'], ['WRK00005', 'GIALLI', 'ELENA']]
  .map(([id, cg, n]) => H.u(id, cg.toLowerCase() + '@esempio.it', 'worker', cg, n));
const ore = { 2: { t1f: '09:00', t1t: '12:00' } };
const aut = { workerConfirmed: true, workerConfirmedAt: '2026-12-01T09:00:00.000Z' };
function docs() {
  const d = Object.assign({},
    // ROSSI: dipendente, novembre autorizzato servizio per servizio SENZA risposta → 🟡 (rev 28: 🟢)
    H.ts('WRK00001', 2026, 11, 0, ore), H.ts('WRK00001', 2026, 11, 1, ore, { mansione: 'Insegnante/Istruttore' }),
    // ROSSI: ottobre 2026 (prima di CHIUSURA_DAL) autorizzato senza risposta → resta 🟢
    H.ts('WRK00001', 2026, 10, 0, ore),
    // VERDI: esterno (non dipendente), novembre autorizzato senza risposta → 🟢
    H.ts('WRK00002', 2026, 11, 0, ore),
    // BIANCHI: dipendente, novembre autorizzato con risposta «no» → 🟢 lascia così
    H.ts('WRK00003', 2026, 11, 0, ore),
    // NERI: dipendente, novembre chiuso (meseChiuso) → 🟢 mese chiuso
    H.ts('WRK00004', 2026, 11, 0, ore),
    // GIALLI: dipendente, dicembre autorizzato senza risposta ma mese BLOCCATO dall'admin → 🟢
    H.ts('WRK00005', 2026, 12, 0, ore));
  Object.assign(d['timesheets/WRK00001__2026_11_0'], aut); Object.assign(d['timesheets/WRK00001__2026_11_1'], aut);
  Object.assign(d['timesheets/WRK00001__2026_10_0'], aut);
  Object.assign(d['timesheets/WRK00002__2026_11_0'], aut);
  Object.assign(d['timesheets/WRK00003__2026_11_0'], aut, { completamento: 'no' });
  Object.assign(d['timesheets/WRK00004__2026_11_0'], { workerConfirmed: true, meseChiuso: true, meseChiusoAt: '2026-12-01T08:00:00.000Z' });
  Object.assign(d['timesheets/WRK00005__2026_12_0'], aut);
  ['WRK00001', 'WRK00003', 'WRK00004', 'WRK00005'].forEach(u => { d['residui/' + u] = { dip: true }; });
  d['locks/2026_12'] = { locked: true, year: 2026, month: 12 };
  return d;
}
async function vista(browser, url, L, per, y, m) {
  const t = await H.apri(browser, H.seme('r29-' + L + per + (url === U28 ? 'v' : ''), [ADM].concat(W), docs()), { viewport: { width: L, height: L < 800 ? 844 : 900 }, url });
  await t.page.clock.setFixedTime(new Date('2026-12-15T12:00:00')).catch(() => {});
  await H.entra(t, H.ADMIN); await t.page.waitForTimeout(800);
  await t.page.evaluate(([per, y, m]) => { as.view = 'insieme'; as.viPer = per; as.year = y; as.month = m; return renderAdmin(); }, [per, y, m]);
  await t.page.waitForTimeout(1800);
  return t;
}
async function righe(p) { return p.locator('.aut-box tr').evaluateAll(rs => rs.map(r => r.innerText.replace(/\s+/g, ' ').trim())); }
(async () => {
  const browser = await H.chromium.launch();
  { const t = await vista(browser, U28, 1280, 'mese', 2026, 11); const r = await righe(t.page); const rr = r.find(x => x.startsWith('ROSSI MARIO')) || '';
    c('S00', 'rev 28: ROSSI (dipendente senza risposta) a novembre', '🟢 autorizzato (prima)', rr, /🟢 autorizzato/.test(rr)); await H.fine(t); }
  for (const L of [1280, 390]) {
    const t = await vista(browser, H.URL, L, 'mese', 2026, 11); const p = t.page;
    const txt = (await p.locator('.aut-box').innerText().catch(() => '')).replace(/[ \t]+/g, ' ');
    const r = await righe(p); const riga = n => r.find(x => x.startsWith(n)) || '';
    c('S01-' + L, 'ROSSI dipendente, autorizzato senza risposta', '🟡 autorizzato il 01/12/2026 · manca la risposta sul completamento', riga('ROSSI MARIO'), /🟡 autorizzato il 01\/12\/2026 · manca la risposta sul completamento/.test(riga('ROSSI MARIO')));
    c('S02-' + L, 'VERDI esterno, autorizzato senza risposta', '🟢 autorizzato', riga('VERDI LUCA'), /🟢 autorizzato il/.test(riga('VERDI LUCA')) && !/manca/.test(riga('VERDI LUCA')));
    c('S03-' + L, 'BIANCHI dipendente con risposta «no»', '🟢 autorizzato · lascia così', riga('BIANCHI ANNA'), /🟢 autorizzato.*lascia così/.test(riga('BIANCHI ANNA')));
    c('S04-' + L, 'NERI dipendente, mese chiuso', '🟢 mese chiuso', riga('NERI PIA'), /🟢 mese chiuso/.test(riga('NERI PIA')));
    c('S05-' + L, 'conteggi', '🟢 3 · 🟡 1 · 🔴 0 · ⚪ 0', (txt.match(/🟢 \d+ · 🟡 \d+ · 🔴 \d+ · ⚪ \d+/) || [''])[0], /🟢 3 · 🟡 1 · 🔴 0 · ⚪ 0/.test(txt));
    c('S06-' + L, 'legenda', 'nomina la risposta sul completamento', '', /🟡 autorizzati solo alcuni servizi, oppure \(dipendenti\) manca la risposta sul completamento/.test(txt));
    const m = await p.evaluate(() => { const b = document.querySelector('.aut-box').getBoundingClientRect(); return { sw: document.documentElement.scrollWidth, dentro: b.right <= innerWidth + 1, piccole: [...document.querySelectorAll('.aut-box *')].filter(x => [...x.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(x).fontSize) < 12.5).length }; });
    c('S07-' + L, 'grafica', 'niente scorrimento laterale, niente sotto 12,5px', JSON.stringify(m), m.sw <= L && m.dentro && m.piccole === 0);
    if (L === 390) await p.screenshot({ path: OUT + '/mese-390.png' }); else await p.locator('.aut-box').screenshot({ path: OUT + '/mese-1280.png' });
    const sc = (await H.scritture(t)).filter(x => !/^users\//.test(x.path));
    const e = await H.fine(t); c('S08-' + L, 'solo lettura ed errori', '0 scritture, 0 errori', sc.length + ' · ' + e.length + ' ' + e.join('|').slice(0, 100), sc.length === 0 && e.length === 0);
    // anno civile: ottobre di ROSSI (prima di novembre 2026) resta 🟢, novembre 🟡; dicembre di GIALLI (bloccato) 🟢
    const t2 = await vista(browser, H.URL, L, 'civile', 2026, 11); const p2 = t2.page;
    const celle = await p2.locator('.aut-box tbody tr').evaluateAll(rs => rs.map(r => [...r.querySelectorAll('td')].map(td => td.innerText.trim())));
    const ro = celle.find(x => x[0] === 'ROSSI MARIO') || [], gi = celle.find(x => x[0] === 'GIALLI ELENA') || [];
    c('S09-' + L, 'anno: ROSSI ott 🟢 (prima di novembre 2026), nov 🟡; GIALLI dic bloccato 🟢', 'Ott 🟢 · Nov 🟡 · Dic(GIALLI) 🟢', 'Ott ' + ro[10] + ' · Nov ' + ro[11] + ' · Dic ' + gi[12], ro[10] === '🟢' && ro[11] === '🟡' && gi[12] === '🟢');
    const tit = await p2.locator('.aut-box tbody tr', { hasText: 'ROSSI MARIO' }).locator('td').nth(11).getAttribute('title');
    c('S10-' + L, 'suggerimento della casella', 'Novembre 2026: … manca la risposta sul completamento', tit, /Novembre 2026: autorizzato.*manca la risposta sul completamento/.test(tit || ''));
    const e2 = await H.fine(t2); c('S11-' + L, 'errori (anno)', '0', String(e2.length), e2.length === 0);
  }
  await browser.close();
  H.riepilogo('fo-rev29');
})().catch(e => { console.error('ERRORE SCRIPT', e); process.exit(1); });
