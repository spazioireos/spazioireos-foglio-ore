// fo-rev24 — tre correzioni dall'audit del 29/11/2026, confronto con la rev 23 congelata in /fo23/. SOLO DATI INVENTATI.
// 1. Anno civile / Anno scolastico dell'admin: a 360 e 390 px la pagina non scorre più di lato (la tabella scorre nel suo riquadro).
// 2. Totale del mese dell'admin: «Pause pranzo» una volta sola (era scritto due volte).
// 3. Autorizzazione del servizio con la linea caduta: non risulta «autorizzato» a video se nel database non è arrivata.
const H = require('./fo-a00-comune.cjs');
const { c } = H;
const ADM = H.u('ADMIN0001', H.ADMIN, 'admin', 'AMMINISTRAZIONE', 'PROVA');
const W1 = H.u('WRK00001', 'rossi.prova@esempio.it', 'worker', 'ROSSI', 'MARIO');
const giorni = { 2: { t1f: '09:00', t1t: '13:00', t2f: '14:00', t2t: '16:30' }, 3: { t1f: '08:30', t1t: '12:30', iF: '16:00', iT: '17:00', mot: 'Formazione' }, 4: { absence: 'FERIE' }, 5: { t1f: '09:00', t1t: '12:00', pausa: 1 } };
const docs = () => Object.assign({}, H.ts('WRK00001', 2026, 11, 0, giorni, { workerName: 'ROSSI MARIO' }), H.ts('WRK00001', 2026, 11, 1, { 6: { t1f: '14:00', t1t: '15:30' } }, { workerName: 'ROSSI MARIO', mansione: 'Insegnante/Istruttore', sede: 'Casa di quartiere', dettagli: 'PIAZZA FINTA 2' }));

async function admin(browser, url, L) {
  const t = await H.apri(browser, H.seme('r24-' + L, [ADM, W1], docs()), { viewport: { width: L, height: 844 }, url });
  await t.page.clock.setFixedTime(new Date('2026-11-20T10:00:00')).catch(() => {});
  await H.entra(t, H.ADMIN); await t.page.waitForTimeout(800);
  const r = {};
  for (const sub of ['civile', 'scol']) {
    await t.page.evaluate(s => { as.view = 'worker'; as.uid = 'WRK00001'; as.name = 'ROSSI MARIO'; as.subTab = s; as.year = 2026; as.scolYear = 2026; return renderAdmin(); }, sub);
    await t.page.waitForTimeout(1200);
    r[sub] = await t.page.evaluate(() => { const tb = document.querySelector('.sum-tbl'); const w = tb.parentElement; return { sw: document.documentElement.scrollWidth, tab: tb.scrollWidth, box: w.clientWidth, scorre: getComputedStyle(w).overflowX, tot: tb.querySelector('tfoot').innerText.replace(/\s+/g, ' ') }; });
  }
  await t.page.evaluate(() => { as.subTab = 'mese'; as.year = 2026; as.month = 11; return renderAdmin(); }); await t.page.waitForTimeout(1200);
  const txt = await t.page.locator('#app-main').innerText();
  r.pause = (txt.match(/Pause pranzo:/g) || []).length;
  r.totMese = (txt.match(/ORDINARIE \+ INDIRETTE:\s*([\d.,]+)/) || [])[1];
  r.err = await H.fine(t);
  return r;
}
async function autorizza(browser, url, cade) {
  const t = await H.apri(browser, H.seme('r24c', [ADM, W1], docs()), { viewport: { width: 390, height: 844 }, url });
  await t.page.clock.setFixedTime(new Date('2026-11-20T10:00:00')).catch(() => {});
  await H.entra(t, W1.auth.email); await H.apriFoglio(t, 2026, 11, 0);
  if (cade) await t.page.evaluate(() => { __fakefb.failWrites = true; });
  await t.page.locator('#chk-conf-0').check(); await t.page.locator('[onclick="confirmMonth(0)"]').first().click(); await t.page.waitForTimeout(2000);
  const txt = await t.page.locator('#app-main').innerText();
  const r = { video: /Mese autorizzato il/.test(txt), db: (await H.dump(t))['timesheets/WRK00001__2026_11_0'].workerConfirmed === true, avviso: t.dialoghi.some(d => /Autorizzazione NON salvata/.test(d.msg)), caselleScrivibili: await t.page.locator('.tbl input.ti:not([disabled])').count() };
  if (cade) { // torna la linea: riprova e riesce
    await t.page.evaluate(() => { __fakefb.failWrites = false; });
    const chk = t.page.locator('#chk-conf-0'); if (await chk.count()) await chk.check();
    await t.page.waitForTimeout(300); const b = t.page.locator('[onclick="confirmMonth(0)"]').first(); r.riprovaPossibile = (await b.count() > 0) && await b.isVisible() && await b.isEnabled();
    if (r.riprovaPossibile) { await b.evaluate(e => e.click()); /* la banda rossa fissa in basso copre il pulsante: si tocca dopo aver scorso */ await t.page.waitForTimeout(1500); r.dbDopo = (await H.dump(t))['timesheets/WRK00001__2026_11_0'].workerConfirmed === true; }
  }
  r.err = await H.fine(t);
  return r;
}

(async () => {
  const browser = await H.chromium.launch();
  const U23 = H.URL.replace('/fo/', '/fo23/');
  for (const L of [360, 390, 1280]) {
    const a = await admin(browser, U23, L), b = await admin(browser, H.URL, L);
    for (const sub of ['civile', 'scol'])
      c('V1-' + sub + '-' + L, 'Anno ' + (sub === 'civile' ? 'civile' : 'scolastico') + ' a ' + L + 'px', 'pagina larga quanto lo schermo; totali identici alla rev 23',
        'rev23 pagina ' + a[sub].sw + ' · rev24 pagina ' + b[sub].sw + ' (tabella ' + b[sub].tab + ' in ' + b[sub].box + ', ' + b[sub].scorre + ') · totali uguali ' + (a[sub].tot === b[sub].tot) + ' «' + b[sub].tot + '»',
        b[sub].sw <= L && a[sub].tot === b[sub].tot);
    c('V2-' + L, 'totale mese admin a ' + L + 'px', '«Pause pranzo» una volta; totale identico', 'rev23 ' + a.pause + ' volte · rev24 ' + b.pause + ' volta · totale ' + a.totMese + ' / ' + b.totMese, a.pause === 2 && b.pause === 1 && a.totMese === b.totMese && b.totMese === '16,00');
    c('V3-' + L, 'errori di pagina', '0', 'rev23 ' + a.err.length + ' · rev24 ' + b.err.length, b.err.length === 0);
  }
  const x23 = await autorizza(browser, U23, true), x24 = await autorizza(browser, H.URL, true), ok24 = await autorizza(browser, H.URL, false);
  c('V4', 'autorizzazione con la linea caduta', 'non risulta autorizzato a video, avviso',
    'rev23: a video ' + x23.video + ', db ' + x23.db + ' · rev24: a video ' + x24.video + ', db ' + x24.db + ', avviso ' + x24.avviso,
    x23.video && !x23.db && !x24.video && !x24.db && x24.avviso);
  c('V5', 'tornata la linea si riprova', 'l\'autorizzazione arriva nel database', 'riprova possibile ' + x24.riprovaPossibile + ' · db ' + x24.dbDopo, x24.riprovaPossibile && x24.dbDopo);
  c('V6', 'autorizzazione con la linea buona (come prima)', 'autorizzato a video e nel database, nessun avviso', 'a video ' + ok24.video + ' · db ' + ok24.db + ' · avviso ' + ok24.avviso , ok24.video && ok24.db && !ok24.avviso);
  c('V7', 'errori di pagina (autorizzazione)', '0', [x24, ok24].map(r => r.err.length).join('/'), x24.err.length + ok24.err.length === 0);
  await browser.close();
  H.riepilogo('fo-rev24');
})().catch(e => { console.error('ERRORE SCRIPT', e); process.exit(1); });
