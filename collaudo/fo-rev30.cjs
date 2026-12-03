// fo-rev30 — vista ridotta dell'admin (Christian, 03/12/2026: «quando apro il mese di una persona, posso vedere, del suo o dei suoi
// ts solo le righe (giorni) compilati? … riduzione uso lettura personale»). Pulsante «🔍 Solo i giorni compilati» in «Per mese».
// Confronto con la rev 29 in /fo29/. SOLO DATI INVENTATI. Uso: NODE_PATH=/opt/node-tools/node_modules node collaudo/fo-rev30.cjs
const H = require('./fo-a00-comune.cjs');
const { c } = H;
const OUT = H.OUT + '/rev30'; try { require('fs').mkdirSync(OUT, { recursive: true }); } catch (e) {}
const U29 = H.URL.replace('/fo/', '/fo29/');
const ADM = H.u('ADMIN0001', H.ADMIN, 'admin', 'AMMINISTRAZIONE', 'PROVA');
const W = H.u('WRK00001', 'rossi@esempio.it', 'worker', 'ROSSI', 'MARIO');
const g0 = { 2: { t1f: '09:00', t1t: '12:00' }, 5: { absence: 'FERIE' }, 9: { perm: '2' }, 12: { spole: '1' }, 16: { nonImp: 'X' }, 20: { t1f: '14:00', t1t: '16:30', iF: '17:00', iT: '18:00', mot: 'Riunione' } };
const g1 = { 2: { t1f: '15:00', t1t: '17:00' }, 5: { absence: 'FERIE' } };
const docs = () => Object.assign({}, H.ts('WRK00001', 2026, 11, 0, g0), H.ts('WRK00001', 2026, 11, 1, g1, { mansione: 'Insegnante/Istruttore' }));
async function vista(browser, url, L, tag) {
  const t = await H.apri(browser, H.seme('r30-' + tag, [ADM, W], docs()), { viewport: { width: L, height: L < 800 ? 844 : 900 }, url });
  await t.page.clock.setFixedTime(new Date('2026-11-20T12:00:00')).catch(() => {});
  await H.entra(t, H.ADMIN); await t.page.waitForTimeout(800);
  await t.page.evaluate(() => { as.view = 'worker'; as.uid = 'WRK00001'; as.name = 'ROSSI MARIO'; as.subTab = 'mese'; as.year = 2026; as.month = 11; return renderAdmin(); });
  await t.page.waitForTimeout(1500);
  return t;
}
const stato = p => p.evaluate(() => ({
  righe: [...document.querySelectorAll('table.tbl')].map(tb => [...tb.querySelectorAll('tbody tr')].map(r => r.querySelector('td.dc').innerText.trim())),
  piedi: [...document.querySelectorAll('table.tbl tfoot')].map(f => f.innerText.replace(/\s+/g, ' ').trim()),
  totale: ((document.body.innerText.match(/TOTALE MESE[\s\S]*?ORDINARIE \+ INDIRETTE: [\d,]+ ore/) || [''])[0]).replace(/\s+/g, ' '),
  btn: (document.querySelector('.btn-solo') || {}).innerText || '',
  note: [...document.querySelectorAll('.solo-nota')].map(x => x.innerText.trim()),
  ls: (() => { try { return localStorage.getItem('fo_soloComp'); } catch (e) { return 'err'; } })()
}));
(async () => {
  const browser = await H.chromium.launch();
  let rif;
  { const t = await vista(browser, U29, 1280, 'v29'); rif = await stato(t.page);
    c('T00', 'rev 29: nessun pulsante, tutti i giorni', 'btn assente · 30 + 30 righe', JSON.stringify([rif.btn, rif.righe.map(r => r.length)]), rif.btn === '' && rif.righe.length === 2 && rif.righe.every(r => r.length === 30)); await H.fine(t); }
  for (const L of [1280, 390]) {
    const t = await vista(browser, H.URL, L, 'n' + L); const p = t.page;
    const a = await stato(p);
    c('T01-' + L, 'di serie: tutti i giorni, pulsante spento', '🔍 Solo i giorni compilati · 30 + 30 righe · nessuna nota', JSON.stringify([a.btn, a.righe.map(r => r.length), a.note.length]), /Solo i giorni compilati/.test(a.btn) && a.righe.every(r => r.length === 30) && a.note.length === 0);
    c('T02-' + L, 'di serie: totali identici alla rev 29', 'piedi e TOTALE MESE uguali', a.totale, JSON.stringify(a.piedi) === JSON.stringify(rif.piedi) && a.totale === rif.totale && a.totale !== '');
    await p.click('.btn-solo'); await p.waitForTimeout(1200);
    const b = await stato(p);
    c('T03-' + L, 'solo i giorni compilati', 'servizio 1: 2,5,9,12,16,20 · servizio 2: 2,5', JSON.stringify(b.righe), JSON.stringify(b.righe) === JSON.stringify([['2', '5', '9', '12', '16', '20'], ['2', '5']]));
    c('T04-' + L, 'totali invariati (mese intero)', 'piedi e TOTALE MESE uguali alla rev 29', b.piedi.join(' | '), JSON.stringify(b.piedi) === JSON.stringify(rif.piedi) && b.totale === rif.totale);
    c('T05-' + L, 'nota sotto ogni tabella', 'Nascosti 24 / 28 giorni senza dati. I totali sono quelli di tutto il mese.', b.note.join(' | '), b.note.length === 2 && /Nascosti 24 giorni senza dati\. I totali sono quelli di tutto il mese\./.test(b.note[0]) && /Nascosti 28 giorni/.test(b.note[1]));
    c('T06-' + L, 'pulsante acceso e ricordato', '📅 Mostra tutti i giorni · localStorage 1', b.btn + ' · ' + b.ls, /Mostra tutti i giorni/.test(b.btn) && b.ls === '1');
    const m = await p.evaluate(() => { const bt = document.querySelector('.btn-solo').getBoundingClientRect(); const sn = document.querySelector('.solo-nota'); return { sw: document.documentElement.scrollWidth, h: Math.round(bt.height), fs: parseFloat(getComputedStyle(document.querySelector('.btn-solo')).fontSize), nfs: sn ? parseFloat(getComputedStyle(sn).fontSize) : 0 }; });
    c('T07-' + L, 'grafica', 'niente scorrimento laterale della pagina, pulsante ≥ 13px' + (L < 900 ? ' e alto ≥ 40px' : ''), JSON.stringify(m), m.sw <= L && m.fs >= 13 && m.nfs >= 12.5 && (L >= 900 || m.h >= 40));
    if (L === 1280) await p.screenshot({ path: OUT + '/solo-1280.png', fullPage: true }); else await p.screenshot({ path: OUT + '/solo-390.png', fullPage: true });
    // cambio mese e ritorno: resta acceso
    await p.evaluate(() => { as.month = 10; return renderAdmin(); }); await p.waitForTimeout(800);
    await p.evaluate(() => { as.month = 11; return renderAdmin(); }); await p.waitForTimeout(1200);
    const c2 = await stato(p);
    c('T08-' + L, 'cambiando mese resta acceso', '6 + 2 righe', JSON.stringify(c2.righe.map(r => r.length)), JSON.stringify(c2.righe.map(r => r.length)) === '[6,2]');
    await p.click('.btn-solo'); await p.waitForTimeout(1200);
    const d = await stato(p);
    c('T09-' + L, 'si torna a tutti i giorni', '30 + 30 righe · localStorage 0', JSON.stringify(d.righe.map(r => r.length)) + ' · ' + d.ls, d.righe.every(r => r.length === 30) && d.ls === '0' && d.note.length === 0);
    const sc = (await H.scritture(t)).filter(x => !/^users\//.test(x.path));
    const e = await H.fine(t); c('T10-' + L, 'solo lettura ed errori', '0 scritture, 0 errori', sc.length + ' · ' + e.length + ' ' + e.join('|').slice(0, 100), sc.length === 0 && e.length === 0);
  }
  // ricaricando la pagina resta acceso (stesso browser): nuovo contesto con localStorage preimpostato
  { const t = await H.apri(browser, H.seme('r30-ric', [ADM, W], docs()), { url: H.URL });
    await t.ctx.addInitScript(() => { try { localStorage.setItem('fo_soloComp', '1'); } catch (e) {} });
    await t.page.reload(); await H.entra(t, H.ADMIN); await t.page.waitForTimeout(800);
    await t.page.evaluate(() => { as.view = 'worker'; as.uid = 'WRK00001'; as.name = 'ROSSI MARIO'; as.subTab = 'mese'; as.year = 2026; as.month = 11; return renderAdmin(); });
    await t.page.waitForTimeout(1500); const r = await stato(t.page);
    c('T11', 'scelta ricordata dopo il ricaricamento', '6 + 2 righe', JSON.stringify(r.righe.map(x => x.length)), JSON.stringify(r.righe.map(x => x.length)) === '[6,2]');
    // il lavoratore vede ancora tutto il mese (la vista ridotta è solo dell'admin)
    await H.fine(t); }
  { const t = await H.apri(browser, H.seme('r30-wrk', [ADM, W], docs()), { url: H.URL });
    await t.ctx.addInitScript(() => { try { localStorage.setItem('fo_soloComp', '1'); } catch (e) {} });
    await t.page.clock.setFixedTime(new Date('2026-11-20T12:00:00')).catch(() => {});
    await t.page.reload(); await H.entra(t, 'rossi@esempio.it'); await t.page.waitForTimeout(800);
    await H.apriFoglio(t, 2026, 11, 0).catch(() => {}); await t.page.waitForTimeout(1000);
    const n = await t.page.evaluate(() => { const tb = document.querySelector('table.tbl'); return tb ? tb.querySelectorAll('tbody tr').length : -1; });
    const e = await H.fine(t);
    c('T12', 'lavoratore: foglio intero, nessun pulsante', '30 righe', String(n), n === 30 && e.length === 0); }
  await browser.close();
  H.riepilogo('fo-rev30');
})().catch(e => { console.error('ERRORE SCRIPT', e); process.exit(1); });
