// fo-rev50 — rev 50 (Christian, 27/12/2026: «Nu*» al passaggio delle altre app alla libreria comune v3, cominciando da Fogli ore).
// Unica modifica: si carica la libreria comune v3 al posto della v2 (riprova delle righe in attesa senza doppioni, collaudo del 27/12, B14-C7).
// Confronto con la rev 49 in /fo49/ (libreria v2). SOLO DATI INVENTATI.
// Uso: NODE_PATH=/opt/node-tools/node_modules PORTA=8340 node collaudo/fo-rev50.cjs
const H = require('./fo-a00-comune.cjs'); const { c } = H;
const U49 = H.URL.replace('/fo/', '/fo49/');
const ADM = H.u('ADMIN0001', H.ADMIN, 'admin', 'AMMINISTRAZIONE', 'PROVA');
const W1 = H.u('WRK00001', 'rossi.prova@esempio.it', 'worker', 'ROSSI', 'MARIO');
const WD = H.u('WRK00002', 'dipendente.prova@esempio.it', 'worker', 'BIANCHI', 'ANNA');
const giorni = { 2: { t1f: '09:00', t1t: '13:00' }, 3: { t1f: '08:30', t1t: '12:30', iF: '16:00', iT: '17:00', mot: 'Riunione' }, 4: { absence: 'FERIE' } };
const docs = Object.assign({},
  H.ts('WRK00001', 2026, 11, 0, giorni, { workerName: 'ROSSI MARIO' }),
  H.ts('WRK00002', 2026, 11, 0, giorni, { workerName: 'BIANCHI ANNA' }),
  { 'residui/WRK00002': { dip: true } });
const reg = async p => { const d = await p.evaluate(P => __fakefb.dump(P), H.P); return Object.keys(d).filter(k => k.indexOf('registro/') === 0).map(k => d[k]); };
const attesa = p => p.evaluate(() => { try { return JSON.parse(localStorage.getItem('spazioireos_registro_attesa') || '[]').length; } catch (e) { return -1; } });
// due riprova insieme sulla stessa coda di 2 righe (come due schede che rientrano nello stesso momento)
const dueRiprova = p => p.evaluate(async () => {
  const a = auth.currentUser, u = { uid: a.uid, email: a.email };
  const riga = i => ({ dest: 'esterni', il: new Date().toISOString(), riga: { uid: u.uid, chi: u.email, app: 'Fogli ore', rev: FO_REV, azione: 'prova coda ' + i, nCampi: 0 } });
  localStorage.setItem('spazioireos_registro_attesa', JSON.stringify([riga(1), riga(2)]));
  const coll = db.collection('registro');
  const r = await Promise.all([GSI.registro.riprova(coll, 'esterni', u), GSI.registro.riprova(coll, 'esterni', u)]);
  const s = await coll.get(); let n = 0; s.forEach(d => { if (/^prova coda/.test(d.data().azione)) n++; });
  return { lib: GSI.versione, scritte: r.map(x => x.scritte), cloud: n, coda: JSON.parse(localStorage.getItem('spazioireos_registro_attesa') || '[]').length };
});
async function chiudi(b, url, seedId, opz) {
  opz = opz || {};
  const t = await H.apri(b, H.seme(seedId, [ADM, W1, WD], docs), { url, oggi: '2026-12-01T10:00:00', cfg: opz.cfg });
  const p = t.page;
  if (opz.senzaLib) { await t.ctx.route('**/gestionale-v*.js', r => r.abort()); await p.reload(); }
  await H.entra(t, WD.auth.email); await p.waitForSelector('#chiusura-velo', { timeout: 10000 });
  await p.check('#chiu-box input[value=si]'); await p.check('#chiu-chk'); await p.click('#chiu-ok'); await p.waitForTimeout(2000);
  return t;
}
(async () => {
  const b = await H.chromium.launch(); let err = [];
  // ===== 0. rev 49 (v2): due riprova insieme mandano le righe due volte =====
  {
    const t = await H.apri(b, H.seme('r50-v49', [ADM, W1, WD], docs), { url: U49, oggi: '2026-11-20T10:00:00' });
    await H.entra(t, H.ADMIN); await t.page.waitForTimeout(800);
    const e = await dueRiprova(t.page); err = err.concat(await H.fine(t));
    c('V00', 'rev 49 (libreria v2): due riprova insieme sulla stessa coda di 2 righe → righe doppie (il difetto)', 'più di 2 righe', JSON.stringify(e), e.lib === 'v2' && e.cloud > 2);
  }
  // ===== 1. targhetta, libreria, due riprova insieme =====
  for (let n = 1; n <= 3; n++) {
    const t = await H.apri(b, H.seme('r50-a' + n, [ADM, W1, WD], docs), { url: H.URL, oggi: '2026-11-20T10:00:00' }); const p = t.page;
    await H.entra(t, H.ADMIN); await p.waitForTimeout(800);
    if (n === 1) {
      const tg = await p.evaluate(() => [FO_REV, (document.querySelector('.revtag') || {}).textContent, window.GSI && GSI.versione]);
      c('V01', 'targhetta «rev 50 · 27dic26» e libreria comune v3 caricata', 'rev 50 · v3', JSON.stringify(tg), tg[0] === 'rev 50 · 27dic26' && tg[1] === 'rev 50 · 27dic26' && tg[2] === 'v3');
    }
    const e = await dueRiprova(p); err = err.concat(await H.fine(t));
    c('V1' + n, 'ciclo ' + n + ': due riprova insieme sulla stessa coda di 2 righe → ogni riga arriva una volta, coda vuota', '2 · 0', JSON.stringify(e), e.cloud === 2 && e.coda === 0 && e.scritte[0] + e.scritte[1] === 2);
  }
  // ===== 2. chiusura del mese: una riga valida =====
  {
    const t = await chiudi(b, H.URL, 'r50-b'); const rr = await reg(t.page), d = await H.dump(t);
    const r = rr.filter(x => x.azione === 'chiusura del mese')[0];
    c('V20', 'chiusura del mese del dipendente: mese chiuso e UNA riga «chiusura del mese» con rev 50', '1 riga · rev 50', rr.length + ' · ' + (r && r.rev) + ' · chiuso=' + (d['timesheets/WRK00002__2026_11_0'] || {}).meseChiuso, rr.length === 1 && !!r && r.rev === 'rev 50' && (d['timesheets/WRK00002__2026_11_0'] || {}).meseChiuso === true);
    err = err.concat(await H.fine(t));
  }
  // ===== 3. registro rifiutato → in attesa → al rientro una riga sola =====
  {
    const t = await chiudi(b, H.URL, 'r50-c', { cfg: { deny: [{ coll: 'registro', op: 'write' }] } }); const p = t.page;
    const d = await H.dump(t), n0 = (await reg(p)).length, a0 = await attesa(p);
    c('V30', 'registro rifiutato: il mese si chiude lo stesso, 0 righe scritte, 1 in attesa', 'chiuso · 0 · 1', (d['timesheets/WRK00002__2026_11_0'] || {}).meseChiuso + ' · ' + n0 + ' · ' + a0, (d['timesheets/WRK00002__2026_11_0'] || {}).meseChiuso === true && n0 === 0 && a0 === 1);
    await p.evaluate(() => { __fakefb.clearCfg(); }); await p.evaluate(() => auth.signOut()); await p.waitForTimeout(600);
    await H.entra(t, WD.auth.email); await p.waitForTimeout(4000);
    // un secondo giro di riprova (come un'altra scheda) non deve rimandarla
    await p.evaluate(() => foRegRiprova()); await p.waitForTimeout(1500);
    const rr = await reg(p);
    c('V31', 'al rientro la riga si scrive una volta (nota «scritta in ritardo»), coda vuota; una riprova in più non la rimanda', '1 · 0', rr.length + ' · ' + await attesa(p) + ' · ' + ((rr[0] || {}).nota || ''), rr.length === 1 && /scritta in ritardo/.test(rr[0].nota || '') && await attesa(p) === 0);
    err = err.concat(await H.fine(t));
  }
  // ===== 4. riga lasciata in attesa dalla v2 (senza segno «k») → la rev 50 la manda una volta =====
  {
    const t = await H.apri(b, H.seme('r50-d', [ADM, W1, WD], docs), { url: H.URL, oggi: '2026-11-20T10:00:00' }); const p = t.page;
    await p.evaluate(u => localStorage.setItem('spazioireos_registro_attesa', JSON.stringify([{ dest: 'esterni', il: new Date().toISOString(), riga: { uid: u, app: 'Fogli ore', rev: 'rev 49', azione: 'riga della v2', nCampi: 0 } }])), 'ADMIN0001');
    await H.entra(t, H.ADMIN); await p.waitForTimeout(4000);
    await p.evaluate(() => foRegRiprova()); await p.waitForTimeout(1500);
    const rr = (await reg(p)).filter(x => x.azione === 'riga della v2');
    c('V40', 'una riga in attesa scritta dalla rev 49 (v2, senza segno) si manda una volta sola al rientro', '1 · 0', rr.length + ' · ' + await attesa(p), rr.length === 1 && await attesa(p) === 0);
    err = err.concat(await H.fine(t));
  }
  // ===== 5. senza libreria =====
  {
    const t = await chiudi(b, H.URL, 'r50-e', { senzaLib: true }); const d = await H.dump(t);
    c('V50', 'senza la libreria il mese si chiude come prima e nel registro non c\'è niente', 'chiuso · 0', (d['timesheets/WRK00002__2026_11_0'] || {}).meseChiuso + ' · ' + (await reg(t.page)).length + ' · GSI=' + await t.page.evaluate(() => !!window.GSI), (d['timesheets/WRK00002__2026_11_0'] || {}).meseChiuso === true && (await reg(t.page)).length === 0);
    err = err.concat(await H.fine(t));
  }
  // ===== 6. grafica identica alla rev 49 =====
  for (const W of [1280, 390]) {
    const scr = async url => { const t = await H.apri(b, H.seme('r50-g' + W + url.length, [ADM, W1, WD], docs), { url, viewport: { width: W, height: 900 }, oggi: '2026-11-20T10:00:00' }); const p = t.page;
      await H.entra(t, H.ADMIN); await p.waitForTimeout(800); const o = {};
      o.list = await p.evaluate(() => document.body.innerText.replace(/rev \d+ · \S+/g, ''));
      await p.evaluate(() => { as.view = 'worker'; as.uid = 'WRK00001'; as.name = 'ROSSI MARIO'; as.subTab = 'mese'; as.year = 2026; as.month = 11; return renderAdmin(); }); await p.waitForTimeout(700);
      o.sch = await p.evaluate(() => document.body.innerText.replace(/rev \d+ · \S+/g, '')); o.sw = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
      o.err = await H.fine(t); return o; };
    const A = await scr(U49), B = await scr(H.URL); err = err.concat(A.err, B.err);
    c('G' + W, W + 'px: elenco operatori e scheda dell\'operatore con lo stesso testo della rev 49, stessa larghezza', 'identici', (A.list === B.list) + ' · ' + (A.sch === B.sch) + ' · ' + A.sw + '→' + B.sw, A.list === B.list && A.sch === B.sch && A.sw[0] === B.sw[0]);
  }
  c('E00', 'nessun errore di pagina', '0', err.length + (err.length ? ': ' + err.slice(0, 3).join(' | ') : ''), err.length === 0);
  await b.close(); H.riepilogo('fo-rev50');
})();
