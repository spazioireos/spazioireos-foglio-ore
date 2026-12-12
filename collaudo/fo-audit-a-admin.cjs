// fo-audit-a-admin — Collaudo A dell'audit del 29/11/2026: l'AMMINISTRATORE con clic veri, a 1280 e a 390 px.
// Trovare un operatore fra 35, vedere il suo mese, i totali contro un ricalcolo a mano, le anomalie (ore
// indirette senza motivo, fascia incompleta), la chiusura del lavoratore e la riapertura, il blocco del mese
// (e il lavoratore che non scrive più), lo sblocco, l'Excel e il backup JSON scaricati e letti, il visualizzatore.
// SOLO DATI INVENTATI. Uso: NODE_PATH=/opt/node-tools/node_modules node collaudo/fo-audit-a-admin.cjs
const H = require('./fo-a00-comune.cjs');
const { c } = H;
const fs = require('fs');
const JSZip = require('jszip');
const OUT = H.OUT + '/flussi'; try { fs.mkdirSync(OUT, { recursive: true }); } catch (e) {}

(async () => {
  const browser = await H.chromium.launch();
  const ADM = H.u('ADMIN0001', H.ADMIN, 'admin', 'AMMINISTRAZIONE', 'PROVA');
  const W1 = H.u('WRK00001', 'rossi.prova@esempio.it', 'worker', 'ROSSI', 'MARIO');
  const VW = H.u('VWR00001', 'viewer.prova@esempio.it', 'viewer', 'GUARDI', 'GINA', { viewableWorkers: ['WRK00001'] });
  const COGN = ['ALFA', 'BRAVO', 'CHARLIE', 'DELTA', 'ECO', 'FOX', 'GOLF', 'HOTEL', 'INDIA', 'JULIET', 'KILO', 'LIMA', 'MIKE', 'NOVEMBER', 'OSCAR', 'PAPA', 'QUEBEC', 'ROMEO', 'SIERRA', 'TANGO', 'UNIFORM', 'VICTOR', 'WHISKEY', 'XRAY', 'YANKEE', 'ZULU', 'AMBRA', 'BERILLO', 'CORALLO', 'DIASPRO', 'ERICA', 'FELCE'];
  const altri = COGN.map((cg, i) => H.u('WRK1' + String(i).padStart(4, '0'), cg.toLowerCase() + '@esempio.it', 'worker', cg, 'PROVA'));
  const giorni = { 2: { t1f: '09:00', t1t: '13:00', t2f: '14:00', t2t: '16:30' }, 3: { t1f: '08:30', t1t: '12:30', iF: '16:00', iT: '17:00', mot: '' },
    4: { absence: 'FERIE' }, 5: { t1f: '09:00', t1t: '' }, 6: { t1f: '09:00', t1t: '12:00', iF: '15:00', iT: '16:30', mot: 'Formazione' } };
  // ricalcolo a mano: 2 → 4 + 2,5 = 6,5 · 3 → 4 dir + 1 ind · 5 → 0 (manca l'uscita) · 6 → 3 dir + 1,5 ind  ⇒ dirette 13,5 · indirette 2,5 · totale 16,00
  const docs = Object.assign({}, H.ts('WRK00001', 2026, 11, 0, giorni, { workerName: 'ROSSI MARIO' }));
  docs['timesheets/WRK00001__2026_11_0'].workerConfirmed = true; docs['timesheets/WRK00001__2026_11_0'].workerConfirmedAt = '2026-11-28T10:00:00.000Z';
  for (const L of [1280, 390]) {
    const t = await H.apri(browser, H.seme('a-adm-' + L, [ADM, W1, VW].concat(altri), docs), { viewport: { width: L, height: L < 800 ? 844 : 900 } });
    const p = t.page; await p.clock.setFixedTime(new Date('2026-11-20T10:00:00')).catch(() => {});
    await H.entra(t, H.ADMIN); await p.waitForTimeout(1200);
    // A01 trovare ROSSI fra 35 operatori
    const card = p.locator('[onclick*="as.uid=\'WRK00001\'"]').first();
    const info = await card.evaluate(el => ({ y: Math.round(el.getBoundingClientRect().top + scrollY), h: document.documentElement.scrollHeight }));
    const cerca = await p.locator('#app-main input[type=search], #app-main input[placeholder*="erca"]').count();
    c('A01-' + L, 'trovare un operatore fra 35', 'raggiungibile', 'ROSSI a y=' + info.y + ' su una pagina alta ' + info.h + ' · casella di ricerca: ' + (cerca ? 'sì' : 'NO') + ' (si scorre ' + Math.round(info.y / (L < 800 ? 844 : 900)) + ' schermate)', cerca ? true : 'PARZIALE');
    // A01b: al centro della scheda dell'operatore che cosa c'e'?
    await card.scrollIntoViewIfNeeded();
    const bb = await card.boundingBox();
    const centro = await p.evaluate(([x, y]) => { const el = document.elementFromPoint(x, y); const o = el.closest('[onclick]'); return (o && o.getAttribute('onclick') || '').slice(0, 40); }, [bb.x + bb.width / 2, bb.y + bb.height / 2]);
    c('A01b-' + L, 'toccare la scheda dell\'operatore nel mezzo', 'si apre il suo foglio', 'al centro c\'è: ' + centro, /as\.view='worker'/.test(centro) ? true : 'PARZIALE');
    await card.locator('text=ROSSI MARIO').first().click(); await p.waitForTimeout(1200);
    // A02 scheda per mese di novembre
    await p.evaluate(() => { as.year = 2026; as.month = 11; return renderAdmin(); }); await p.waitForTimeout(1200);
    const txt = await p.locator('#app-main').innerText();
    const tot = (txt.match(/ORDINARIE \+ INDIRETTE:\s*([\d.,]+)/) || [])[1];
    c('A02-' + L, 'mese di ROSSI: totale contro il ricalcolo a mano', '16,00', 'a video ' + tot, tot === '16,00' ? true : 'PARZIALE');
    c('A03-' + L, 'il lavoratore ha autorizzato: lo si vede', '«Autorizzato e chiuso dal lavoratore»', /Autorizzato e chiuso dal lavoratore/.test(txt), /Autorizzato e chiuso dal lavoratore/.test(txt));
    const segnaMot = /manca il motivo/i.test(txt), segnaInc = /manca l'uscita/i.test(txt);   /* dalla rev 25: riquadro «Orari da sistemare» */
    c('A04-' + L, 'anomalie del mese visibili all\'admin', 'ora indiretta senza motivo e fascia senza uscita segnalate', 'senza motivo: ' + segnaMot + ' · fascia incompleta: ' + segnaInc, (segnaMot && segnaInc) ? true : 'PARZIALE');
    await p.screenshot({ path: OUT + '/a-scheda-mese-' + L + '.png', fullPage: true });
    // A05 riapertura del mese autorizzato
    const bRiapri = p.locator('[onclick^="adminReopenMonth"]').first();
    const hoRiapri = await bRiapri.count();
    if (hoRiapri) { await bRiapri.scrollIntoViewIfNeeded(); await bRiapri.click(); await p.waitForTimeout(1200); }
    let ts = (await H.dump(t))['timesheets/WRK00001__2026_11_0'];
    c('A05-' + L, 'riapre il mese autorizzato dal lavoratore', 'workerConfirmed false, con conferma', 'pulsante ' + hoRiapri + ' · workerConfirmed ' + ts.workerConfirmed + ' · conferme ' + t.dialoghi.filter(d => /Riaprire/.test(d.msg)).length, hoRiapri && ts.workerConfirmed === false);
    // A06 Vista d'insieme: le indirette senza motivo si vedono?
    await p.evaluate(() => { as.view = 'insieme'; return renderAdmin(); }); await p.waitForTimeout(1500);
    const ins = await p.locator('#app-main').innerText();
    c('A06-' + L, 'Vista d\'insieme: ore indirette per motivo', 'l\'ora senza motivo è nominata', /senza motivo/i.test(ins) ? 'sì «(senza motivo)»' : 'no', /senza motivo/i.test(ins));
    // A07 blocco del mese dalla lista e lavoratore che non scrive
    await p.evaluate(() => { as.view = 'list'; as.year = 2026; as.month = 11; return renderAdmin(); }); await p.waitForTimeout(1200);
    const bChiudi = p.locator('[onclick="toggleMonthLock(2026,11,true)"]').first();
    await bChiudi.scrollIntoViewIfNeeded(); await bChiudi.click(); await p.waitForTimeout(1200);
    const lock = (await H.dump(t))['locks/2026_11'];
    c('A07-' + L, 'chiude novembre per tutti', 'locks/2026_11 locked:true dopo conferma', JSON.stringify(lock), lock && lock.locked === true);
    await p.evaluate(() => esci()); await p.waitForSelector('#app-login:not(.hide)');
    await H.entra(t, W1.auth.email); await H.apriFoglio(t, 2026, 11, 0);
    const dis = await p.locator('.tbl input.ti').first().isDisabled();
    const hoSave = await p.locator('#btn-save').isVisible();
    c('A08-' + L, 'lavoratore nel mese chiuso dall\'admin', 'caselle bloccate, niente 💾', 'bloccate ' + dis + ' · 💾 visibile ' + hoSave, dis && !hoSave);
    await p.evaluate(() => esci()); await p.waitForSelector('#app-login:not(.hide)');
    await H.entra(t, H.ADMIN); await p.waitForTimeout(800);
    await p.evaluate(() => { as.view = 'list'; as.year = 2026; as.month = 11; return renderAdmin(); }); await p.waitForTimeout(1000);
    const bRiapriM = p.locator('[onclick="toggleMonthLock(2026,11,false)"]').first(); await bRiapriM.scrollIntoViewIfNeeded(); await bRiapriM.click(); await p.waitForTimeout(1200);
    const lock2 = (await H.dump(t))['locks/2026_11'];
    c('A09-' + L, 'riapre novembre', 'locked:false', JSON.stringify(lock2), lock2 && lock2.locked === false);
    // A10 Excel
    if (L === 1280) {
      const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 20000 }), p.locator('[onclick="exportExcel()"]').first().click()]);
      const f = OUT + '/a-excel.xlsx'; await dl.saveAs(f);
      const buf = fs.readFileSync(f); const z = await JSZip.loadAsync(buf);
      const fogli = Object.keys(z.files).filter(n => /worksheets\/sheet/.test(n));
      const ss = await z.files['xl/workbook.xml'].async('string');
      const sh = await z.files['xl/worksheets/sheet1.xml'].async('string');
      const u35 = (() => { const X = require(require('path').join('/home/user/rendicontazione-usoint/collaudo/comune/.strumenti/node_modules/xlsx')); const w = X.read(buf); const a = X.utils.sheet_to_json(w.Sheets[w.SheetNames[0]], { header: 1 }); const r = a.find(x => x[1] === 'TOTALI'); return r ? String(r[20]) : undefined; })();   // rev 38: la riga TOTALI non è più alla riga 35 (attesa aggiornata)
      const core = z.files['docProps/core.xml'] ? await z.files['docProps/core.xml'].async('string') : '';
      c('A10', 'Backup Excel', 'vero .xlsx, nome con la convenzione, autore Christian, foglio ROSSI col totale 16', dl.suggestedFilename() + ' · ' + buf.length + ' byte · fogli ' + fogli.length + ' · foglio ROSSI ' + /ROSSI MARIO/.test(ss) + ' · totale ' + u35 + ' · autore ' + ((core.match(/<dc:creator>([^<]*)/) || [])[1]),
        buf.slice(0, 2).toString() === 'PK' && /ROSSI MARIO/.test(ss) && u35 === '16' && /Christian/.test(core) && / - rev\d+ - \d\d\.\d\d\.xlsx$/.test(dl.suggestedFilename()));
      const [dj] = await Promise.all([p.waitForEvent('download', { timeout: 20000 }), p.locator('[onclick="exportJSON()"]').first().click()]);
      const fj = OUT + '/a-backup.json'; await dj.saveAs(fj); const j = JSON.parse(fs.readFileSync(fj, 'utf8'));
      const coll = ['users', 'timesheets', 'lightsheets', 'svccaps', 'caps', 'locks'].filter(k => Array.isArray(j[k]));
      c('A11', 'Backup JSON', 'sei collection e numero di schema', dj.suggestedFilename() + ' · ' + coll.join(',') + ' · __schema ' + j.__schema + ' · utenti ' + (j.users || []).length, coll.length === 6 && j.__schema === 1);
    }
    await p.evaluate(() => esci()); await p.waitForSelector('#app-login:not(.hide)');
    // A12 visualizzatore
    await H.entra(t, VW.auth.email); await p.waitForTimeout(1500);
    const vtxt = await p.locator('#app-main').innerText();
    const opts = await p.locator('#app-main select').first().evaluate(s => [...s.options].map(o => o.text)).catch(() => []);
    const inputsAttivi = await p.locator('#app-main input.ti:not([disabled])').count();
    c('A12-' + L, 'visualizzatore', 'vede solo ROSSI, nessuna casella scrivibile', 'scelte ' + JSON.stringify(opts).slice(0, 80) + ' · ALFA visibile ' + /ALFA PROVA/.test(vtxt) + ' · caselle scrivibili ' + inputsAttivi, !/ALFA PROVA/.test(vtxt) && inputsAttivi === 0);
    const e = await H.fine(t);
    c('A13-' + L, 'errori di pagina', '0', e.length + ' ' + e.join('|').slice(0, 200), e.length === 0);
  }
  await browser.close();
  H.riepilogo('fo-audit-a-admin');
})().catch(e => { console.error('ERRORE SCRIPT', e); process.exit(1); });
