// fo-rev35 (09/12/2026, «INTERVENTO PRIORITARIO – VERIFICA E MESSA IN SICUREZZA DEL SALVATAGGIO DEI FOGLI ORE»).
// Giornale locale delle ore non confermate (recupero al rientro), stato del salvataggio sempre visibile, nuovi tentativi da soli.
// Dopo ogni passo si guarda DENTRO la finta Firestore (dump). SOLO DATI INVENTATI. Confronto con la rev 34 in /fo34/.
//   PORTA=8340 node collaudo/fo-rev35.cjs
const H = require('./fo-a00-comune.cjs');
const { c } = H;
const U = process.env.FOURL ? H.BASE + process.env.FOURL : H.URL;
const U34 = H.BASE + 'fo34/index.html';
const ADM = H.u('ADMIN0001', H.ADMIN, 'admin', 'AMMINISTRAZIONE', 'PROVA');
const W = H.u('WRK00021', 'salva.prova@esempio.it', 'worker', 'SALVA', 'SARA');
const WF = H.u('WRK00022', 'dicembre.prova@esempio.it', 'worker', 'DICEMBRE', 'DORA');   // il caso reale: novembre chiuso, dicembre mai creato
const D = () => ({ 3: { t1f: '09:00', t1t: '13:00' } });
const SEC = { mansione: 'Insegnante/Istruttore', sede: 'Casa di quartiere', dettagli: 'PIAZZA FINTA 2' };
function semeDocs(extra) { const n = W.doc.name; return Object.assign({}, H.ts(W.auth.uid, 2026, 11, 0, D(), { workerName: n }), H.ts(W.auth.uid, 2026, 11, 1, {}, Object.assign({ workerName: n }, SEC)), extra || {}); }
const K = (si, m) => 'timesheets/' + W.auth.uid + '__2026_' + (m || 11) + '_' + si;
const DATA = new Date('2026-11-20T09:00:00');
async function contesto(browser, id, opz) {
  opz = opz || {};
  const ctx = await browser.newContext({ viewport: opz.viewport || { width: 1280, height: 900 } });
  await ctx.route('**/*', r => { const x = r.request().url(); if (x.startsWith(H.BASE) || x.startsWith('data:') || x.startsWith('blob:') || x === 'about:blank') return r.continue(); return r.abort(); });
  await ctx.addInitScript(s => { if (!sessionStorage.getItem('__seeded')) { window.__FAKEFB_SEED__ = s; sessionStorage.setItem('__seeded', '1'); } }, H.seme(id, [ADM, W], semeDocs(opz.extra)));
  // i guasti si comandano da localStorage, così sopravvivono al ricaricamento
  await ctx.addInitScript(() => { try { const g = JSON.parse(localStorage.getItem('__guasti') || '{}'); window.__fakefb = Object.assign(window.__fakefb || {}, { updateMissing: 'denied' }, g); } catch (e) {} });
  return ctx;
}
async function pagina(ctx, url) {
  const page = await ctx.newPage(); await page.clock.setFixedTime(DATA);
  const t = { ctx, page, errori: [], dialoghi: [], risposte: [] };
  page.on('pageerror', e => t.errori.push('pageerror: ' + e.message));
  page.on('dialog', async dg => { if (dg.type() === 'beforeunload') { t.dialoghi.push('[beforeunload]'); return dg.accept(); } const msg = dg.message(); t.dialoghi.push(msg); let r = t.risposte.length ? t.risposte.shift() : true; if (dg.type() === 'alert') return dg.accept(); return r === false ? dg.dismiss() : dg.accept(); });
  await page.goto(url || U); return t;
}
const guasti = (t, g) => t.page.evaluate(g => { localStorage.setItem('__guasti', JSON.stringify(g)); window.__fakefb = Object.assign(window.__fakefb || {}, { failWrites: false, writeDelayMs: 0, deny: null, updateMissing: 'denied' }, g); }, g);
const dentro = async t => { await H.entra(t, W.auth.email); await t.page.waitForTimeout(1200); };
const vista = async (t, si, view) => { await t.page.evaluate(([si, view]) => { ws.year = 2026; ws.month = 11; ws.view = view || 'foglio'; ws.si = si || 0; ws.fuExtra = {}; return renderWorker(); }, [si, view]); await t.page.waitForTimeout(800); };
const scrivi = async (t, g, a, b) => { const r = t.page.locator('.tbl tbody tr').nth(g - 1); await r.locator('input[data-fld=t1f]').fill(a); await r.locator('input[data-fld=t1t]').fill(b); await r.locator('input[data-fld=t1t]').blur(); };
const dump = t => H.dump(t);
const giorno = async (t, si, g) => { const d = (await dump(t))[K(si)] || {}; return d.days && d.days[g]; };
const stato = t => t.page.evaluate(() => { const b = document.getElementById('fo-stato'); return b && getComputedStyle(b).display !== 'none' ? b.textContent : ''; });
const giornale = t => t.page.evaluate(uid => localStorage.getItem('fo_pend_' + uid), W.auth.uid);
const aspetta = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const browser = await H.chromium.launch(); const err = []; const fine = async t => err.push(...(await H.fine(t)));
  try {
    // A. IL CASO REALE: novembre chiuso su tutti i servizi, dicembre da creare, regole vere (update su foglio mancante = permission-denied)
    for (const [url, tag] of [[H.BASE + 'fo33/index.html', 'rev 33'], [U34, 'rev 34'], [U, 'rev 35']]) {
      const CH = { workerConfirmed: true, workerConfirmedAt: '2026-12-04T16:59:12.033Z', meseChiuso: true, meseChiusoAt: '2026-12-04T16:59:12.033Z', completamento: 'no' };
      const n = WF.doc.name; const a = H.ts(WF.auth.uid, 2026, 11, 0, D(), { workerName: n }), b = H.ts(WF.auth.uid, 2026, 11, 1, D(), Object.assign({ workerName: n }, SEC));
      Object.assign(a[Object.keys(a)[0]], CH); Object.assign(b[Object.keys(b)[0]], CH);
      const ctxF = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      await ctxF.route('**/*', r => { const x = r.request().url(); if (x.startsWith(H.BASE) || x.startsWith('data:') || x.startsWith('blob:') || x === 'about:blank') return r.continue(); return r.abort(); });
      await ctxF.addInitScript(sd => { if (!sessionStorage.getItem('__seeded')) { window.__FAKEFB_SEED__ = sd; sessionStorage.setItem('__seeded', '1'); } }, H.seme('r35-F' + tag.length, [ADM, WF], Object.assign({ ['residui/' + WF.auth.uid]: { dip: true } }, a, b)));
      await ctxF.addInitScript(() => { window.__fakefb = Object.assign(window.__fakefb || {}, { updateMissing: 'denied' }); });
      const page = await ctxF.newPage(); await page.clock.setFixedTime(new Date('2026-12-09T15:00:00'));
      const T = { ctx: ctxF, page, errori: [], dialoghi: [], risposte: [] }; page.on('pageerror', e => T.errori.push('pageerror: ' + e.message)); page.on('dialog', dg => { T.dialoghi.push(dg.message()); dg.accept(); });
      await page.goto(url); await H.entra(T, WF.auth.email); await page.waitForTimeout(1500);
      await page.evaluate(() => { ws.year = 2026; ws.month = 12; ws.view = 'foglio'; ws.si = 0; ws.fuExtra = {}; return renderWorker(); }); await page.waitForTimeout(1500);
      const r = page.locator('.tbl tbody tr').nth(8); await r.locator('input[data-fld=t1f]').fill('08:00'); await r.locator('input[data-fld=t1t]').fill('12:00'); await r.locator('input[data-fld=t1t]').blur(); await page.waitForTimeout(2500);
      const db = await H.dump(T); const dic = db['timesheets/' + WF.auth.uid + '__2026_12_0'];
      const bd = await page.evaluate(() => { const b = document.getElementById('banda-salv'); return b && getComputedStyle(b).display !== 'none' ? b.innerText : ''; });
      if (tag !== 'rev 35') c(tag === 'rev 33' ? 'A00' : 'A01', tag + ' (confronto), caso reale: novembre chiuso, dicembre: le ore scritte NON arrivano, il foglio di dicembre non nasce mai', 'nessun foglio di dicembre · banda rossa', 'dicembre=' + (dic ? 'c\'è' : 'manca') + ' · ' + bd.slice(0, 70), !dic && /ORE NON SALVATE/.test(bd));
      else c('A02', 'rev 35, caso reale: il foglio di dicembre nasce e il giorno 9 è nel database, nessuna banda', '9 08:00-12:00 · niente banda', JSON.stringify(dic && dic.days && dic.days[9]) + ' · banda=' + bd.slice(0, 40), !!(dic && dic.days && dic.days[9] && dic.days[9].t1t === '12:00') && !bd && dic.mansione === 'Educatore/Assistente' && dic.meseChiuso === undefined);
      err.push(...(await H.fine(T))); }
    // 0. rev 34: ore scritte a linea caduta, uscita «lo stesso» → al rientro sono perse
    { const ctx = await contesto(browser, 'r35-0'); let t = await pagina(ctx, U34); await dentro(t); await vista(t, 0);
      await guasti(t, { failWrites: true }); await scrivi(t, 12, '08:00', '12:00'); await aspetta(1500);
      await t.page.evaluate(() => esci()); await t.page.waitForTimeout(1500);
      await guasti(t, {}); await dentro(t); await t.page.waitForTimeout(2500); const d12 = await giorno(t, 0, 12);
      c('S00', 'rev 34 (confronto): ore non salvate + «Esci lo stesso» → al rientro il giorno 12 NON è nel database', 'assente', JSON.stringify(d12 || null), !d12);
      await fine(t); }
    const ctx = await contesto(browser, 'r35-1'); let t = await pagina(ctx); await dentro(t);
    c('S01', 'Targhetta rev 35', H.REV, await t.page.evaluate(() => FO_REV), /rev 35/.test(H.REV) && await t.page.evaluate(() => FO_REV) === H.REV);
    await vista(t, 0);
    c('S02', 'Stato del salvataggio visibile dall\'inizio', '«✓ Tutto salvato»', await stato(t), /✓ Tutto salvato/.test(await stato(t)));
    // 1-2. compilazione progressiva
    await scrivi(t, 4, '08:00', '12:00'); const sIn = await stato(t); await aspetta(1500);
    await scrivi(t, 5, '14:00', '18:30'); await scrivi(t, 6, '09:15', '12:45'); await aspetta(1800);
    const d4 = await giorno(t, 0, 4), d5 = await giorno(t, 0, 5), d6 = await giorno(t, 0, 6);
    c('S03', 'Giornate inserite una dopo l\'altra: tutte nel database', '4 08:00-12:00 · 5 14:00-18:30 · 6 09:15-12:45', JSON.stringify([d4, d5, d6]), d4 && d4.t1t === '12:00' && d5 && d5.t1t === '18:30' && d6 && d6.t1f === '09:15');
    c('S04', 'Lo stato passa da «Modifiche da salvare» a «Tutto salvato (alle …)»', '✏️ … → ✓ Tutto salvato (alle', sIn + ' → ' + await stato(t), /Modifiche da salvare|Salvataggio in corso/.test(sIn) && /✓ Tutto salvato \(alle \d\d\.\d\d\)/.test(await stato(t)));
    c('S05', 'Giornale locale vuoto quando tutto è confermato', 'null', String(await giornale(t)), (await giornale(t)) === null);
    // 3. modifica
    await scrivi(t, 4, '07:30', '11:30'); await aspetta(1500); const m4 = await giorno(t, 0, 4);
    c('S06', 'Modifica di un giorno già salvato', '4 07:30-11:30', JSON.stringify(m4), m4 && m4.t1f === '07:30' && m4.t1t === '11:30');
    // 10. salvataggi ravvicinati
    for (const g of [7, 8, 9, 10]) await scrivi(t, g, '08:00', '09:0' + (g - 6));
    await aspetta(2000); const rav = []; for (const g of [7, 8, 9, 10]) rav.push(((await giorno(t, 0, g)) || {}).t1t);
    c('S07', 'Quattro giornate scritte di fila senza pause: tutte nel database', '09:01 09:02 09:03 09:04', rav.join(' '), rav.join(' ') === '09:01 09:02 09:03 09:04');
    // 4. campi diversi dagli orari (passano dagli stessi gestori dell'app)
    await t.page.evaluate(() => { uD(11, 'iF', '15:00'); uD(11, 'iT', '16:00'); uD(11, 'mot', 'Programmazione'); uD(11, 't1f', '08:00'); uD(11, 't1t', '10:00'); }); await aspetta(1500);
    const d11 = await giorno(t, 0, 11);
    c('S08', 'Ore indirette col motivo nel database', 'iF 15:00 · iT 16:00 · mot Programmazione', JSON.stringify(d11), d11 && d11.iF === '15:00' && d11.iT === '16:00' && d11.mot === 'Programmazione');
    await t.page.evaluate(() => onAbs(13, 'FERIE')); await aspetta(1500);
    const a0 = await giorno(t, 0, 13), a1 = ((await dump(t))[K(1)] || {}).days || {};
    c('S09', 'Assenza FERIE su tutti e due i servizi del giorno', 'FERIE · FERIE', (a0 || {}).absence + ' · ' + (a1[13] || {}).absence, a0 && a0.absence === 'FERIE' && a1[13] && a1[13].absence === 'FERIE');
    // 4-5. riapertura della pagina e del «browser» (nuova scheda nello stesso profilo)
    await t.page.reload(); await t.page.waitForTimeout(1500); await vista(t, 0);
    const rip = await t.page.evaluate(() => { const r = [...document.querySelectorAll('.tbl tbody tr')]; const v = (g, f) => { const i = r[g - 1] && r[g - 1].querySelector('input[data-fld=' + f + ']'); return i ? i.value : ''; }; return [v(4, 't1f'), v(5, 't1t'), v(10, 't1t'), v(11, 'iF')].join(' '); });
    c('S10', 'Dopo il ricaricamento la pagina mostra i dati salvati', '07:30 18:30 09:04 15:00', rip, rip === '07:30 18:30 09:04 15:00');
    await t.page.close(); t = await pagina(ctx); await dentro(t); await vista(t, 0);
    const rip2 = await t.page.evaluate(() => { const i = document.querySelectorAll('.tbl tbody tr')[3].querySelector('input[data-fld=t1f]'); return i ? i.value : ''; });
    c('S11', 'Chiusa la scheda e riaperta: i dati ci sono', '07:30', rip2, rip2 === '07:30');
    // 6. linea caduta durante la compilazione, poi torna: nuovo tentativo da solo
    await guasti(t, { failWrites: true }); await scrivi(t, 14, '08:00', '12:00'); await aspetta(1500);
    const s6 = await stato(t), g6 = await giornale(t), dbx = await giorno(t, 0, 14);
    c('S12', 'Linea caduta: database senza il giorno 14, stato «Errore», giorno 14 nel giornale locale', 'non nel DB · «⚠️ Errore» · giornale con 14', JSON.stringify(dbx || null) + ' · ' + s6 + ' · ' + (g6 || '').slice(0, 80), !dbx && /Errore di salvataggio/.test(s6) && /"14":/.test(g6 || ''));
    await guasti(t, {}); await t.page.evaluate(() => window.dispatchEvent(new Event('online'))); await aspetta(4500);
    const r14 = await giorno(t, 0, 14);
    c('S13', 'Torna la linea: il giorno 14 parte da solo, stato «Tutto salvato», giornale vuoto', '14 08:00-12:00 · ✓ · null', JSON.stringify(r14) + ' · ' + await stato(t) + ' · ' + await giornale(t), r14 && r14.t1t === '12:00' && /Tutto salvato/.test(await stato(t)) && (await giornale(t)) === null);
    // 7. scrittura lenta: «in attesa di conferma» e poi salvato
    await guasti(t, { writeDelayMs: 11000 }); await scrivi(t, 15, '08:00', '11:00'); await aspetta(10000);
    const s7 = await stato(t); await aspetta(3500);
    c('S14', 'Database lento (11 s): dopo 8 s lo stato dice di non chiudere; poi conferma', '«non ha ancora confermato» → ✓', s7 + ' → ' + await stato(t), /non ha ancora confermato/.test(s7) && /Tutto salvato/.test(await stato(t)) && ((await giorno(t, 0, 15)) || {}).t1t === '11:00');
    await guasti(t, {});
    // 8. ricaricamento con modifiche pendenti (linea caduta): recupero al rientro
    await guasti(t, { failWrites: true }); await scrivi(t, 16, '13:00', '17:00'); await aspetta(1500);
    await guasti(t, {}); t.dialoghi.length = 0; await t.page.reload(); await t.page.waitForTimeout(4500);
    const r16 = await giorno(t, 0, 16); const al = t.dialoghi.find(x => /Ho ritrovato su questo dispositivo/.test(x)) || '';
    c('S15', 'Pagina ricaricata con ore non salvate: al rientro le ritrova, le salva e lo dice', '16 13:00-17:00 nel DB · avviso «Ho ritrovato…»', JSON.stringify(r16) + ' · ' + al.slice(0, 90).replace(/\n/g, ' '), r16 && r16.t1t === '17:00' && /giorno 16: 13:00-17:00/.test(al) && (await giornale(t)) === null);
    // 9. accesso chiuso da fuori (sessione scaduta) con ore non salvate
    await vista(t, 0); await guasti(t, { failWrites: true }); await scrivi(t, 17, '08:30', '12:30'); await aspetta(1500);
    await t.page.evaluate(() => auth.signOut()); await t.page.waitForTimeout(1200); await guasti(t, {}); t.dialoghi.length = 0;
    await dentro(t); await t.page.waitForTimeout(3500); const r17 = await giorno(t, 0, 17);
    c('S16', 'Sessione chiusa da fuori con ore non salvate: al nuovo accesso recuperate', '17 08:30-12:30 nel DB', JSON.stringify(r17), r17 && r17.t1t === '12:30');
    // «Esci» lo stesso: ora le ore restano sul dispositivo e tornano
    await vista(t, 0); await guasti(t, { failWrites: true }); await scrivi(t, 18, '09:00', '10:00'); await aspetta(1500);
    t.dialoghi.length = 0; t.risposte.push(true); await t.page.evaluate(() => esci()); await t.page.waitForTimeout(1500);
    const dom = t.dialoghi.find(x => /Vuoi uscire lo stesso/.test(x)) || '';
    await guasti(t, {}); await dentro(t); await t.page.waitForTimeout(3500); const r18 = await giorno(t, 0, 18);
    c('S17', '«Esci» con ore non salvate: la domanda dice che restano sul dispositivo; al rientro sono salvate', '«restano solo su questo dispositivo» · 18 nel DB', dom.slice(0, 120).replace(/\n/g, ' ') + ' · ' + JSON.stringify(r18), /restano solo su questo dispositivo/.test(dom) && r18 && r18.t1t === '10:00');
    await fine(t);
    // 11. due sessioni: conflitto sullo stesso giorno
    { const ctx2 = await contesto(browser, 'r35-2'); const A = await pagina(ctx2); await dentro(A); await vista(A, 0);
      await guasti(A, { failWrites: true }); await scrivi(A, 20, '08:00', '12:00'); await aspetta(1500);
      const B = await pagina(ctx2); await guasti(B, {}); await A.page.evaluate(() => { window.__fakefb.failWrites = true; });
      await dentro(B); await vista(B, 0); await scrivi(B, 20, '09:00', '13:00'); await aspetta(1500);
      const prima = await giorno(B, 0, 20);
      await B.page.close(); A.dialoghi.length = 0; A.risposte.push(false); await guasti(A, {}); await A.page.reload(); await A.page.waitForTimeout(4500);
      const dopo = await giorno(A, 0, 20); const q = A.dialoghi.find(x => /nel frattempo quei giorni sono stati cambiati/.test(x)) || '';
      c('S18', 'Due sessioni sullo stesso giorno: al recupero chiede quale tenere (Annulla = tiene il database)', 'domanda con «nel database «09:00-13:00», su questo dispositivo «08:00-12:00»» · DB 09:00-13:00', q.slice(0, 160).replace(/\n/g, ' ') + ' · ' + JSON.stringify(dopo), /nel database «09:00-13:00», su questo dispositivo «08:00-12:00»/.test(q) && prima && prima.t1f === '09:00' && dopo && dopo.t1f === '09:00' && (await giornale(A)) === null);
      err.push(...(await H.fine(A))); await ctx2.close(); }
    // 12. ore non salvate su un mese poi chiuso: non si cancellano, si dice di chiedere la riapertura
    { const ctx3 = await contesto(browser, 'r35-3'); const A = await pagina(ctx3); await dentro(A); await vista(A, 0);
      await guasti(A, { failWrites: true }); await scrivi(A, 21, '08:00', '12:00'); await aspetta(1500);
      await guasti(A, { deny: [{ path: K(0), op: 'write' }] }); await A.page.evaluate(([k]) => __fakefb.seed('spazio-ireos-foglio-ore', { [k]: Object.assign({}, __fakefb.dump('spazio-ireos-foglio-ore')[k], { meseChiuso: true }) }), [K(0)]);
      A.dialoghi.length = 0; await A.page.reload(); await A.page.waitForTimeout(4500);
      const al = A.dialoghi.find(x => /quel mese è chiuso/.test(x)) || '';
      c('S19', 'Ore non salvate di un mese chiuso: avviso, giornale conservato, database intatto', '«quel mese è chiuso» · giornale con 21', al.slice(0, 100).replace(/\n/g, ' ') + ' · ' + ((await giornale(A)) || '').slice(0, 60), /quel mese è chiuso/.test(al) && /"21":/.test((await giornale(A)) || '') && !(await giorno(A, 0, 21)));
      err.push(...(await H.fine(A))); await ctx3.close(); }
    // grafica: 390 px
    { const ctx4 = await contesto(browser, 'r35-4', { viewport: { width: 390, height: 800 } }); const A = await pagina(ctx4); await dentro(A); await vista(A, 0);
      const g = await A.page.evaluate(() => { const b = document.getElementById('fo-stato').getBoundingClientRect(); return { sw: document.documentElement.scrollWidth, r: Math.round(b.right), fs: getComputedStyle(document.getElementById('fo-stato')).fontSize }; });
      c('S20', '390 px: il riquadrino dello stato sta nello schermo, scritta 12,5 px, niente scorrimento laterale', 'sw ≤ 392 · right ≤ 390 · 12.5px', JSON.stringify(g), g.sw <= 392 && g.r <= 390 && g.fs === '12.5px');
      err.push(...(await H.fine(A))); await ctx4.close(); }
    await ctx.close();
    c('S21', 'Errori di pagina', '0', err.length + ' ' + err.join(' | ').slice(0, 200), err.length === 0);
  } catch (e) { console.error(e); c('SXX', 'eccezione', '-', String(e).slice(0, 300), false); }
  await browser.close(); H.riepilogo('fo-rev35');
})();
