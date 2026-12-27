// fo-rev49 — rev 49 (Christian, 26/12/2026: «Prepara il passo 2c»). Registro delle modifiche (Fase 2c) con la libreria comune v2:
// la chiusura del mese del lavoratore e le azioni dell'amministratore scrivono una riga nella collection «registro».
// Confronto con la rev 48 in /fo48/ (nessuna riga). SOLO DATI INVENTATI.
// Uso: NODE_PATH=/opt/node-tools/node_modules PORTA=8340 node collaudo/fo-rev49.cjs
const H = require('./fo-a00-comune.cjs'); const { c } = H;
const U48 = H.URL.replace('/fo/', '/fo48/');
const ADM = H.u('ADMIN0001', H.ADMIN, 'admin', 'AMMINISTRAZIONE', 'PROVA');
const W1 = H.u('WRK00001', 'rossi.prova@esempio.it', 'worker', 'ROSSI', 'MARIO');
const WD = H.u('WRK00002', 'dipendente.prova@esempio.it', 'worker', 'BIANCHI', 'ANNA');
const ED = H.u('EDT00001', 'editor.prova@esempio.it', 'editor', 'EDITORI', 'ELIO');
const VW = H.u('VWR00001', 'vedo.prova@esempio.it', 'viewer', 'VEDO', 'VERA', { viewableWorkers: [] });
const giorni = { 2: { t1f: '09:00', t1t: '13:00' }, 3: { t1f: '08:30', t1t: '12:30', iF: '16:00', iT: '17:00', mot: 'Riunione' }, 4: { absence: 'FERIE' } };
const docs = Object.assign({},
  H.ts('WRK00001', 2026, 11, 0, giorni, { workerName: 'ROSSI MARIO' }),
  H.ts('WRK00002', 2026, 11, 0, giorni, { workerName: 'BIANCHI ANNA' }),
  H.ts('WRK00002', 2026, 11, 1, { 4: { absence: 'FERIE' }, 3: { t1f: '14:00', t1t: '15:30' } }, { workerName: 'BIANCHI ANNA', sede: 'Casa di quartiere' }),
  { 'residui/WRK00002': { dip: true },
    'svccaps/WRK00001__0': { workerUid: 'WRK00001', serviceIdx: 0, maxHours: 100, periodType: 'civile', periodYear: 2026 },
    'lightsheets/LGT00001': { editorUid: 'EDT00001', editorName: 'EDITORI ELIO', name: 'LUCE LINA', ruolo: 'Insegnante/Istruttore', retrib: 'Retribuito', materia: 'MUSICA', comune: 'PROVOPOLI', sede: 'VIA LUCE 3', hours: { 2026: { 9: 4 } } } });
const CHIAVI = ['quando', 'uid', 'chi', 'app', 'rev', 'azione', 'oggetto', 'campi', 'nCampi', 'nota'];
const reg = async p => { const d = await p.evaluate(P => __fakefb.dump(P), H.P); return Object.keys(d).filter(k => k.indexOf('registro/') === 0).map(k => d[k]).sort((a, b) => ((a.quando && a.quando.__ts) || 0) - ((b.quando && b.quando.__ts) || 0)); };
const attesa = p => p.evaluate(() => { try { return JSON.parse(localStorage.getItem('spazioireos_registro_attesa') || '[]').length; } catch (e) { return -1; } });
const valida = r => Object.keys(r).every(k => CHIAVI.indexOf(k) >= 0) && r.app === 'Fogli ore' && typeof r.azione === 'string' && r.uid && (!r.campi || r.campi.length <= 200);
const ultima = (rr, az) => rr.filter(r => r.azione === az).slice(-1)[0];
const campo = (r, nome) => (r && r.campi || []).find(x => x.c.indexOf(nome) >= 0);
async function chiudi(b, url, seedId, opz) {
  opz = opz || {};
  const t = await H.apri(b, H.seme(seedId, [ADM, W1, WD, ED, VW], docs), { url, oggi: '2026-12-01T10:00:00', cfg: opz.cfg, viewport: opz.viewport });
  const p = t.page;
  if (opz.senzaLib) { await t.ctx.route('**/gestionale-v*.js', r => r.abort()); await p.reload(); } await H.entra(t, WD.auth.email); await p.waitForSelector('#chiusura-velo', { timeout: 10000 });
  await p.check('#chiu-box input[value=si]'); await p.check('#chiu-chk'); await p.click('#chiu-ok'); await p.waitForTimeout(2000);
  return t;
}
(async () => {
  const b = await H.chromium.launch(); let err = [];
  // ===== 1. chiusura del mese del lavoratore (dipendente) =====
  {
    const V = await chiudi(b, U48, 'r49-v48');
    const rv = await reg(V.page); const chV = (await H.dump(V)); err = err.concat(await H.fine(V));
    c('R00', 'rev 48: la chiusura funziona e non scrive niente nel registro', '0 righe', rv.length + ' righe · meseChiuso=' + (chV['timesheets/WRK00002__2026_11_0'] || {}).meseChiuso, rv.length === 0 && (chV['timesheets/WRK00002__2026_11_0'] || {}).meseChiuso === true);
    const t = await chiudi(b, H.URL, 'r49-a'); const p = t.page;
    c('R01', 'la libreria comune v2 è caricata (GSI.registro)', 'presente', await p.evaluate(() => !!(window.GSI && GSI.registro)), await p.evaluate(() => !!(window.GSI && GSI.registro)));
    const rr = await reg(p), r = ultima(rr, 'chiusura del mese'); const dbx = await H.dump(t);
    c('R02', 'chiusura riuscita (meseChiuso su tutti e due i servizi) e UNA riga «chiusura del mese»', '1 riga', rr.length + ' righe · chiusi=' + ['0', '1'].map(i => (dbx['timesheets/WRK00002__2026_11_' + i] || {}).meseChiuso).join(','), rr.length === 1 && !!r && ['0', '1'].every(i => (dbx['timesheets/WRK00002__2026_11_' + i] || {}).meseChiuso === true));
    c('R03', 'la riga è quella che le regole accettano dal lavoratore: app «Fogli ore», azione «chiusura del mese», oggetto.uid = uid = suo account, solo i campi ammessi', 'valida', r ? JSON.stringify({ uid: r.uid, o: r.oggetto, chi: r.chi, k: Object.keys(r) }) : '-', !!(r && valida(r) && r.uid === 'WRK00002' && r.oggetto.uid === 'WRK00002' && r.chi === WD.auth.email && r.quando && r.quando.__ts));
    c('R04', 'la riga dice persona, mese, i due servizi con i totali e la risposta sul completamento', 'Novembre 2026, 2 servizi, «Sì, assegnatemi…»', r ? r.oggetto.nome + ' · ' + r.oggetto.mese + ' · ' + r.campi.map(x => x.c + ': ' + x.p + '→' + x.d).join(' | ') : '-',
      !!r && r.oggetto.nome === 'BIANCHI ANNA' && r.oggetto.mese === 'Novembre 2026' && r.campi.filter(x => /servizio/.test(x.c) && x.p === 'aperto' && /^chiuso · Dirette 8,00 · Indirette 1,00 · Totale 9,00 · Assenze 1 gg$/.test(x.d)).length === 1 && r.campi.filter(x => /servizio/.test(x.c) && /Totale 1,50 · Assenze 1 gg/.test(x.d)).length === 1 && (campo(r, 'completamento') || {}).d === 'Sì, assegnatemi ferie/permessi a completamento' && r.rev === H.REV.split(' ·')[0]);
    err = err.concat(await H.fine(t));
    // registro rifiutato: la chiusura riesce lo stesso, la riga resta in attesa e parte al prossimo accesso
    const t2 = await chiudi(b, H.URL, 'r49-b', { cfg: { deny: [{ coll: 'registro', op: 'write' }] } }); const p2 = t2.page;
    const d2 = await H.dump(t2), n2 = (await reg(p2)).length, a2 = await attesa(p2);
    c('R05', 'registro rifiutato: il mese si chiude lo stesso, nessuna riga scritta, una riga in attesa nel browser', 'chiuso · 0 · 1', (d2['timesheets/WRK00002__2026_11_0'] || {}).meseChiuso + ' · ' + n2 + ' · ' + a2, (d2['timesheets/WRK00002__2026_11_0'] || {}).meseChiuso === true && n2 === 0 && a2 === 1);
    await p2.evaluate(() => { __fakefb.clearCfg(); }); await p2.evaluate(() => auth.signOut()); await p2.waitForTimeout(600);
    await H.entra(t2, WD.auth.email); await p2.waitForTimeout(4000);
    const rr2 = await reg(p2);
    c('R06', 'al prossimo accesso la riga in attesa si scrive (nota «scritta in ritardo») e la coda si svuota', '1 riga · 0 in attesa', rr2.length + ' · ' + await attesa(p2) + ' · ' + ((rr2[0] || {}).nota || ''), rr2.length === 1 && rr2[0].azione === 'chiusura del mese' && /scritta in ritardo/.test(rr2[0].nota || '') && await attesa(p2) === 0);
    err = err.concat(await H.fine(t2));
    // senza libreria: la chiusura funziona come prima
    const t3 = await chiudi(b, H.URL, 'r49-c', { senzaLib: true }); const d3 = await H.dump(t3);
    c('R07', 'senza la libreria (non caricata) il mese si chiude come prima e nel registro non c\'è niente', 'chiuso, 0 righe', (d3['timesheets/WRK00002__2026_11_0'] || {}).meseChiuso + ' · ' + (await reg(t3.page)).length + ' · GSI=' + await t3.page.evaluate(() => !!window.GSI), (d3['timesheets/WRK00002__2026_11_0'] || {}).meseChiuso === true && (await reg(t3.page)).length === 0);
    err = err.concat(await H.fine(t3));
  }
  // ===== 2. azioni dell'amministratore =====
  {
    const sem = H.seme('r49-adm', [ADM, W1, WD, ED, VW], Object.assign({}, docs, {
      'timesheets/WRK00002__2026_11_0': Object.assign({}, docs['timesheets/WRK00002__2026_11_0'], { meseChiuso: true, workerConfirmed: true, completamento: 'si' }),
      'timesheets/WRK00002__2026_11_1': Object.assign({}, docs['timesheets/WRK00002__2026_11_1'], { meseChiuso: true, workerConfirmed: true, completamento: 'si' }) }));
    const t = await H.apri(b, sem, { oggi: '2026-12-02T10:00:00' }); const p = t.page; await H.entra(t, H.ADMIN); await p.waitForTimeout(800);
    const n0 = (await reg(p)).length;
    c('A00', 'aprendo l\'app l\'amministratore non scrive niente nel registro', '0', n0, n0 === 0);
    // riapertura
    await p.evaluate(() => { as.view = 'worker'; as.uid = 'WRK00002'; as.name = 'BIANCHI ANNA'; as.subTab = 'mese'; as.year = 2026; as.month = 11; return renderAdmin(); }); await p.waitForTimeout(500);
    await p.evaluate(() => adminReopenMonth('WRK00002', 0)); await p.waitForTimeout(1500);
    let r = ultima(await reg(p), 'riapertura del mese');
    c('A01', '↩ Riapri: riga «riapertura del mese» con persona, mese, 2 servizi e la risposta di prima', 'BIANCHI ANNA · Novembre 2026', r ? r.oggetto.nome + ' · ' + r.oggetto.mese + ' · ' + r.campi.map(x => x.c + ':' + x.p + '→' + x.d).join(' | ') : '-', !!r && valida(r) && r.oggetto.nome === 'BIANCHI ANNA' && r.oggetto.mese === 'Novembre 2026' && (campo(r, 'Servizi riaperti') || {}).d === '2' && (campo(r, 'completamento') || {}).p === 'chiede ferie/permessi a completamento' && r.chi === H.ADMIN);
    // blocco e sblocco
    await p.evaluate(() => toggleMonthLock(2026, 11, true)); await p.waitForTimeout(800);
    await p.evaluate(() => toggleMonthLock(2026, 11, false)); await p.waitForTimeout(800);
    let rr = await reg(p); const bl = ultima(rr, 'blocco del mese'), sb = ultima(rr, 'sblocco del mese');
    c('A02', '🔒 Chiudi / 🔓 Riapri mese: righe «blocco del mese» e «sblocco del mese»', 'sì / no', bl && sb ? bl.campi[0].p + '→' + bl.campi[0].d + ' · ' + sb.campi[0].p + '→' + sb.campi[0].d + ' · ' + bl.oggetto.mese : '-', !!bl && !!sb && bl.campi[0].d === 'sì' && sb.campi[0].d === 'no' && bl.oggetto.mese === 'Novembre 2026');
    // nome
    t.risposte.push('ROSSINI', 'MARIO', true);
    await p.evaluate(() => renameWorker('WRK00001', 'ROSSI MARIO')); await p.waitForTimeout(800);
    r = ultima(await reg(p), 'modifica nome operatore');
    c('A03', '✏️ Correggi nome: riga con il nome di prima e di dopo', 'ROSSI MARIO → ROSSINI MARIO', r ? r.campi[0].p + ' → ' + r.campi[0].d : '-', !!r && r.campi[0].p === 'ROSSI MARIO' && r.campi[0].d === 'ROSSINI MARIO');
    // ruolo
    await p.evaluate(() => setAsEditor('WRK00001', 'ROSSINI MARIO')); await p.waitForTimeout(1200);
    r = ultima(await reg(p), 'cambio di ruolo');
    c('A04', 'Imposta come Editor: riga «cambio di ruolo» Operatore → Editor', 'Operatore → Editor', r ? r.campi[0].p + ' → ' + r.campi[0].d : '-', !!r && r.campi[0].p === 'Operatore' && r.campi[0].d === 'Editor');
    await p.evaluate(() => revertToWorker('WRK00001', 'ROSSINI MARIO')); await p.waitForTimeout(1200);
    r = ultima(await reg(p), 'cambio di ruolo');
    c('A05', 'Riporta a Operatore: Editor → Operatore', 'Editor → Operatore', r ? r.campi[0].p + ' → ' + r.campi[0].d : '-', !!r && r.campi[0].p === 'Editor' && r.campi[0].d === 'Operatore');
    t.risposte.push(true, true);
    await p.evaluate(() => disableWorker('WRK00001', 'ROSSINI MARIO')); await p.waitForTimeout(1200);
    await p.evaluate(() => reactivateWorker('WRK00001', 'ROSSINI MARIO')); await p.waitForTimeout(1200);
    rr = await reg(p);
    c('A06', 'Disattiva e Riattiva: righe «operatore disattivato» e «operatore riattivato»', 'Operatore→Disattivato · Disattivato→Operatore', [ultima(rr, 'operatore disattivato'), ultima(rr, 'operatore riattivato')].map(x => x ? x.campi[0].p + '→' + x.campi[0].d : '-').join(' · '), !!ultima(rr, 'operatore disattivato') && ultima(rr, 'operatore riattivato').campi[0].p === 'Disattivato');
    // anagrafica del servizio
    await p.evaluate(() => { as.view = 'worker'; as.uid = 'WRK00001'; as.name = 'ROSSINI MARIO'; as.subTab = 'mese'; as.year = 2026; as.month = 11; return renderAdmin(); }); await p.waitForTimeout(600);
    await p.evaluate(async () => { await openEditServizioAnag('WRK00001', 0); document.getElementById('ea-com').value = 'NUOVA CITTA'; }); await p.waitForTimeout(300);
    await p.evaluate(() => confirmEditServizioAnag('WRK00001', 0)); await p.waitForTimeout(1500);
    r = ultima(await reg(p), 'correzione anagrafica del servizio');
    c('A07', 'Correggi anagrafica servizio: riga con il solo campo cambiato (Comune)', 'Comune PROVOPOLI → NUOVA CITTA', r ? r.oggetto.nome + ' · ' + r.oggetto.tipo + ' · ' + r.campi.map(x => x.c + ':' + x.p + '→' + x.d).join(' | ') + ' · ' + r.nota : '-', !!r && r.campi.length === 1 && r.campi[0].c === 'Comune' && r.campi[0].p === 'PROVOPOLI' && r.campi[0].d === 'NUOVA CITTA' && r.oggetto.nome === 'ROSSINI MARIO');
    // massimale
    await p.evaluate(() => { as.view = 'massimali'; return renderAdmin(); }); await p.waitForTimeout(600);
    await p.evaluate(async () => { await openSvcCapForm('WRK00001', 0, 'ROSSINI MARIO'); document.getElementById('svccap-hours').value = '150'; }); await p.waitForTimeout(300);
    await p.evaluate(() => confirmSvcCap('WRK00001', 0)); await p.waitForTimeout(1200);
    r = ultima(await reg(p), 'massimale modificato');
    c('A08', 'Massimale modificato: ore 100 → 150', '100,00 → 150,00', r ? r.campi.map(x => x.c + ':' + x.p + '→' + x.d).join(' | ') : '-', !!r && (campo(r, 'Ore massime') || {}).p === '100,00' && (campo(r, 'Ore massime') || {}).d === '150,00');
    t.risposte.push(true);
    await p.evaluate(() => removeSvcCap('WRK00001', 0)); await p.waitForTimeout(1200);
    r = ultima(await reg(p), 'massimale tolto');
    c('A09', 'Massimale tolto: riga con ore e periodo di prima', '150,00 · Anno civile 2026', r ? r.campi.map(x => x.c + ':' + x.p).join(' | ') : '-', !!r && (campo(r, 'Ore massime') || {}).p === '150,00' && (campo(r, 'Periodo') || {}).p === 'Anno civile 2026');
    // operatori light
    const nL = (await reg(p)).length;
    await p.evaluate(() => adminEditLightHour('LGT00001', 2026, 9, '4')); await p.waitForTimeout(900);
    const nL2 = (await reg(p)).length;
    await p.evaluate(() => adminEditLightHour('LGT00001', 2026, 9, '6,5')); await p.waitForTimeout(900);
    r = ultima(await reg(p), 'correzione ore operatore light');
    c('A10', 'ore light dell\'admin: stesso valore = nessuna riga; valore nuovo = riga «Ore Set 2026» 4,00 → 6,50', 'nessuna, poi 1', (nL2 - nL) + ' · ' + (r ? r.oggetto.nome + ' · ' + r.campi[0].c + ':' + r.campi[0].p + '→' + r.campi[0].d + ' · ' + r.nota : '-'), nL2 === nL && !!r && r.campi[0].c === 'Ore Set 2026' && r.campi[0].p === '4,00' && r.campi[0].d === '6,50' && r.oggetto.nome === 'LUCE LINA');
    await p.evaluate(() => { as.view = 'light'; as.lightYear = 2026; return renderAdmin(); }); await p.waitForTimeout(600);
    await p.evaluate(async () => { await adminEditLightOp('LGT00001'); document.getElementById('al-materia').value = 'CANTO'; }); await p.waitForTimeout(300);
    await p.evaluate(() => adminSaveLightOp('LGT00001')); await p.waitForTimeout(1000);
    r = ultima(await reg(p), 'modifica operatore light');
    c('A11', 'modifica dell\'operatore light: solo «Materia» MUSICA → CANTO', 'Materia', r ? r.campi.map(x => x.c + ':' + x.p + '→' + x.d).join(' | ') : '-', !!r && r.campi.length === 1 && r.campi[0].c === 'Materia' && r.campi[0].d === 'CANTO');
    // visualizzatore
    await p.evaluate(() => manageViewer('VWR00001', 'VEDO VERA')); await p.waitForTimeout(800);
    await p.evaluate(() => { const cb = [...document.querySelectorAll('#viewer-checklist input')].find(x => x.value === 'WRK00002'); if (cb) cb.checked = true; });
    await p.evaluate(() => saveViewerAssignments('VWR00001')); await p.waitForTimeout(1000);
    r = ultima(await reg(p), 'assegnazioni del visualizzatore');
    c('A12', 'assegnazioni del visualizzatore: riga con gli operatori che può vedere', '→ BIANCHI ANNA', r ? r.oggetto.nome + ' · ' + r.campi.map(x => x.c + ':' + x.p + '→' + x.d).join(' | ') : '-', !!r && r.oggetto.nome === 'VEDO VERA' && /BIANCHI ANNA/.test(r.campi[0].d));
    rr = await reg(p);
    c('A13', 'tutte le righe dell\'amministratore hanno solo i campi ammessi dalle regole e uid/chi dell\'amministratore', rr.length + ' righe', rr.map(x => x.azione).join(', '), rr.length >= 12 && rr.every(x => valida(x) && x.uid === 'ADMIN0001' && x.chi === H.ADMIN));
    c('A14', 'nessuna riga resta in attesa nel browser', '0', await attesa(p), await attesa(p) === 0);
    err = err.concat(await H.fine(t));
  }
  // ===== 3. chi non è l'amministratore non scrive (salvo la sua chiusura) =====
  {
    const t = await H.apri(b, H.seme('r49-ed', [ADM, W1, WD, ED, VW], docs), { oggi: '2026-11-20T10:00:00' }); const p = t.page;
    await H.entra(t, W1.auth.email);
    await H.apriFoglio(t, 2026, 11, 0);
    await p.fill('#ti-1-t1f', '09:00').catch(() => {}); await p.evaluate(() => manualSave && manualSave()).catch(() => {}); await p.waitForTimeout(1500);
    const n1 = (await reg(p)).length, a1 = await attesa(p);
    // anche chiamando foReg con un'azione dell'amministratore, per un lavoratore non succede niente
    await p.evaluate(() => foReg('blocco del mese', { nome: 'x' }, [])); await p.waitForTimeout(600);
    c('L01', 'lavoratore: scrivere ore e chiamare un\'azione dell\'amministratore non scrive righe né le mette in attesa', '0 · 0', (await reg(p)).length + ' · ' + await attesa(p), n1 === 0 && a1 === 0 && (await reg(p)).length === 0 && await attesa(p) === 0);
    await p.evaluate(() => auth.signOut()); await p.waitForTimeout(600);
    await H.entra(t, ED.auth.email); await p.waitForTimeout(800);
    await p.evaluate(() => foReg('correzione ore operatore light', { nome: 'x' }, [])); await p.waitForTimeout(600);
    c('L02', 'editor: nessuna riga e niente in attesa', '0 · 0', (await reg(p)).length + ' · ' + await attesa(p), (await reg(p)).length === 0 && await attesa(p) === 0);
    err = err.concat(await H.fine(t));
  }
  // ===== 4. grafica: stessa pagina della rev 48 (salvo la targhetta), 390px =====
  for (const W of [1280, 390]) {
    const scr = async url => { const t = await H.apri(b, H.seme('r49-g' + W + url.length, [ADM, W1, WD, ED, VW], docs), { url, viewport: { width: W, height: 900 }, oggi: '2026-11-20T10:00:00' }); const p = t.page;
      await H.entra(t, H.ADMIN); await p.waitForTimeout(800); const o = {};
      o.list = await p.evaluate(() => document.body.innerText.replace(/rev \d+ · \S+/g, ''));
      await p.evaluate(() => { as.view = 'worker'; as.uid = 'WRK00001'; as.name = 'ROSSI MARIO'; as.subTab = 'mese'; as.year = 2026; as.month = 11; return renderAdmin(); }); await p.waitForTimeout(700);
      o.sch = await p.evaluate(() => document.body.innerText.replace(/rev \d+ · \S+/g, '')); o.sw = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
      o.err = await H.fine(t); return o; };
    const A = await scr(U48), B = await scr(H.URL); err = err.concat(A.err, B.err);
    c('G' + W, W + 'px: elenco operatori e scheda dell\'operatore con lo stesso testo della rev 48, stessa larghezza', 'identici', (A.list === B.list) + ' · ' + (A.sch === B.sch) + ' · ' + A.sw + '→' + B.sw, A.list === B.list && A.sch === B.sch && A.sw[0] === B.sw[0]);
  }
  c('E00', 'nessun errore di pagina', '0', err.length + (err.length ? ': ' + err.slice(0, 3).join(' | ') : ''), err.length === 0);
  await b.close(); H.riepilogo('fo-rev49');
})();
