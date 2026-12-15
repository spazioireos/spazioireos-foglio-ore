// fo-rev34 (09/12/2026, caso reale: un'operatrice «riesco a scrivere le ore ma il sistema non me le salva … e io la linea ce l'ho»).
// Dal 03/12 le regole Firestore rifiutano le modifiche a un foglio con meseChiuso:true. Con un mese chiuso SOLO su un servizio
// (chiusura rimasta a metà o riapertura di un servizio solo) l'operatrice restava bloccata: la chiusura riscriveva anche il foglio
// già chiuso (rifiutata → «Non c'è collegamento») e le ore scritte sul foglio chiuso davano «il collegamento è caduto».
// La finta Firestore imita la regola con deny (permission-denied) sul foglio chiuso. Confronto con la rev 33 in /fo33/. SOLO DATI INVENTATI.
//   PORTA=8340 node collaudo/fo-rev34.cjs
const H = require('./fo-a00-comune.cjs');
const { c } = H;
const U34 = process.env.FOURL ? H.BASE + process.env.FOURL : H.URL;
const U33 = H.BASE + 'fo33/index.html';
const ADM = H.u('ADMIN0001', H.ADMIN, 'admin', 'AMMINISTRAZIONE', 'PROVA');
const WM = H.u('WRK00011', 'meta.prova@esempio.it', 'worker', 'META', 'MARTA');      // novembre chiuso solo sul servizio 0
const WN = H.u('WRK00012', 'normale.prova@esempio.it', 'worker', 'NORMA', 'NINO');   // novembre da chiudere, tutto normale
const WL = H.u('WRK00013', 'linea.prova@esempio.it', 'worker', 'LINEA', 'LIA');     // linea caduta
const D = () => ({ 3: { t1f: '09:00', t1t: '13:00' }, 10: { t1f: '08:00', t1t: '10:30' } });
const SEC = { mansione: 'Insegnante/Istruttore', sede: 'Casa di quartiere', dettagli: 'PIAZZA FINTA 2' };
const CH = { workerConfirmed: true, workerConfirmedAt: '2026-12-01T10:00:00.000Z', meseChiuso: true, meseChiusoAt: '2026-12-01T10:00:00.000Z' };
function fogli(w, y, m, ex0) { const uid = w.auth.uid, n = w.doc.name; const a = H.ts(uid, y, m, 0, D(), { workerName: n }), b = H.ts(uid, y, m, 1, D(), Object.assign({ workerName: n }, SEC));
  Object.assign(a[Object.keys(a)[0]], ex0 || {}); return Object.assign(a, b); }
const seme = id => H.seme(id, [ADM, WM, WN, WL], Object.assign({}, fogli(WM, 2026, 10), fogli(WM, 2026, 11, CH), fogli(WN, 2026, 11), fogli(WL, 2026, 11)));
const K = (w, si, m) => 'timesheets/' + w.auth.uid + '__2026_' + (m || 11) + '_' + si;
const DENY = [{ path: K(WM, 0), op: 'write' }];   // = regola: foglio con meseChiuso:true non modificabile dall'operatore
async function apriC(browser, id, opz) {
  const ctx = await browser.newContext({ viewport: opz.viewport || { width: 1280, height: 900 } });
  await ctx.route('**/*', r => { const x = r.request().url(); if (x.startsWith(H.BASE) || x.startsWith('data:') || x.startsWith('blob:') || x === 'about:blank') return r.continue(); return r.abort(); });
  await ctx.addInitScript(s => { window.__FAKEFB_SEED__ = s; }, seme(id));
  await ctx.addInitScript(cfg => { window.__fakefb = Object.assign(window.__fakefb || {}, cfg); }, opz.cfg || {});
  const page = await ctx.newPage(); await page.clock.setFixedTime(opz.data || new Date('2026-12-09T09:00:00'));
  const t = { ctx, page, errori: [], dialoghi: [], risposte: [] };
  page.on('pageerror', e => t.errori.push('pageerror: ' + e.message));
  page.on('dialog', async dg => { t.dialoghi.push(dg.message()); return dg.accept(); });
  await page.goto(opz.url || U34); return t;
}
const velo = t => t.page.evaluate(() => { const v = document.getElementById('chiusura-velo'); return !!v && getComputedStyle(v).display !== 'none'; });
const vista = async (t, y, m, view, si) => { await t.page.evaluate(([y, m, view, si]) => { ws.year = y; ws.month = m; ws.view = view; ws.si = si || 0; ws.fuExtra = {}; return renderWorker(); }, [y, m, view, si]); await t.page.waitForTimeout(800); };
const chiudi = async t => { await t.page.check('#chiu-chk'); await t.page.click('#chiu-ok'); await t.page.waitForTimeout(2000); };
const doc = async (t, k) => (await H.dump(t))[k] || {};
const banda = t => t.page.evaluate(() => { const b = document.getElementById('banda-salv'); return b && getComputedStyle(b).display !== 'none' ? b.innerText : ''; });
const scrivi = async (t, riga, a, b) => { const r = t.page.locator('.tbl tbody tr').nth(riga - 1); await r.locator('input[data-fld=t1f]').fill(a); await r.locator('input[data-fld=t1t]').fill(b); await r.locator('input[data-fld=t1t]').blur(); await t.page.waitForTimeout(1600); };
(async () => {
  const browser = await H.chromium.launch(); const err = [];
  try {
    // 0. rev 33: novembre chiuso solo sul servizio 0 → la chiusura fallisce per sempre
    { const t = await apriC(browser, 'r34-0', { url: U33, cfg: { deny: DENY } }); await H.entra(t, WM.auth.email); await t.page.waitForTimeout(900);
      const v = await velo(t); await chiudi(t); const e0 = await t.page.evaluate(() => (document.getElementById('chiu-err') || {}).textContent || '');
      c('Q00', 'rev 33 (confronto): con un servizio già chiuso la chiusura di novembre fallisce e dà la colpa alla linea', 'riquadro resta · «Non c\'è collegamento»', 'velo=' + v + ' · ' + e0, v && await velo(t) && /Non c.è collegamento/.test(e0));
      err.push(...(await H.fine(t))); }
    // 1. rev 34: la chiusura salta il servizio già chiuso e si completa
    { const t = await apriC(browser, 'r34-1', { cfg: { deny: DENY } }); await H.entra(t, WM.auth.email); await t.page.waitForTimeout(900);
      c('Q01', 'Targhetta (letta dal file)', H.REV, await t.page.evaluate(() => FO_REV), (parseInt((H.REV.match(/rev (\d+)/) || [])[1], 10) >= 34) && await t.page.evaluate(() => FO_REV) === H.REV);
      c('Q02', 'Il riquadro di chiusura di novembre compare (il mese non è chiuso del tutto)', 'visibile', String(await velo(t)), await velo(t));
      await chiudi(t); const d1 = await doc(t, K(WM, 1)), d0 = await doc(t, K(WM, 0));
      const upd0 = (await H.scritture(t)).filter(x => x.path === K(WM, 0)).length;
      c('Q03', 'Chiusura riuscita: riquadro sparito, servizio 1 chiuso, il servizio 0 (già chiuso) non riscritto', 'velo=false · s1 meseChiuso=true · 0 scritture su s0', 'velo=' + await velo(t) + ' · s1=' + d1.meseChiuso + ' · scritture s0=' + upd0, !(await velo(t)) && d1.meseChiuso === true && d0.meseChiuso === true && upd0 === 0);
      await vista(t, 2026, 12, 'foglio', 0);
      c('Q04', 'Dopo la chiusura dicembre si compila', 'caselle scrivibili', '', await t.page.evaluate(() => [...document.querySelectorAll('.tbl tbody input.ti')].some(i => !i.disabled)));
      err.push(...(await H.fine(t))); }
    // 2. rev 34, il 20/11 (novembre in corso): servizio 0 già chiuso = sola lettura; servizio 1 si scrive; foglio unico in sola lettura
    { const t = await apriC(browser, 'r34-2', { cfg: { deny: DENY }, data: new Date('2026-11-20T09:00:00') }); await H.entra(t, WM.auth.email); await t.page.waitForTimeout(900);
      await vista(t, 2026, 11, 'foglio', 0); const tx = await H.testo(t);
      const sc0 = await t.page.evaluate(() => [...document.querySelectorAll('.tbl tbody input.ti')].filter(i => !i.disabled).length);
      c('Q05', 'Servizio già chiuso: caselle spente e fascia verde che lo dice', '0 caselle · «Questo servizio è già chiuso e autorizzato»', sc0 + ' · ' + /Questo servizio è già chiuso e autorizzato/.test(tx), sc0 === 0 && /Questo servizio è già chiuso e autorizzato — per modificarlo chiedi all'amministratore di riaprirlo\./.test(tx));
      await vista(t, 2026, 11, 'foglio', 1); await scrivi(t, 12, '08:00', '12:00'); const d1 = await doc(t, K(WM, 1));
      c('Q06', 'L\'altro servizio si scrive e si salva come prima', 'giorno 12 08:00-12:00 nel database, nessuna banda', JSON.stringify(d1.days && d1.days[12]) + ' · banda=' + await banda(t), d1.days && d1.days[12] && d1.days[12].t1f === '08:00' && !(await banda(t)));
      await vista(t, 2026, 11, 'unico', 0); const tu = await H.testo(t);
      const scU = await t.page.evaluate(() => [...document.querySelectorAll('.tbl tbody input.ti')].filter(i => !i.disabled).length);
      c('Q07', 'Foglio unico di un mese chiuso a metà: sola lettura con la spiegazione', '0 caselle · «Alcuni servizi di questo mese sono già chiusi»', scU + ' · ' + /Alcuni servizi di questo mese sono già chiusi/.test(tu), scU === 0 && /Alcuni servizi di questo mese sono già chiusi e autorizzati/.test(tu));
      err.push(...(await H.fine(t))); }
    // 3. rev 34: un rifiuto del database dice «foglio già chiuso», la linea caduta dice ancora «collegamento caduto»
    { const t = await apriC(browser, 'r34-3', { cfg: { deny: [{ path: K(WN, 0), op: 'write' }] }, data: new Date('2026-11-20T09:00:00') }); await H.entra(t, WN.auth.email); await t.page.waitForTimeout(900);
      await vista(t, 2026, 11, 'foglio', 0); await scrivi(t, 12, '08:00', '12:00'); const b = await banda(t);
      c('Q08', 'Salvataggio rifiutato dal database: la banda dice che il foglio è chiuso, non che la linea è caduta', '«questo foglio è già chiuso … chiedi all\'amministratore»', b, /ORE NON SALVATE/.test(b) && /questo foglio è già chiuso/.test(b) && !/collegamento/.test(b));
      err.push(...(await H.fine(t))); }
    { const t = await apriC(browser, 'r34-4', { cfg: { failWrites: true }, data: new Date('2026-11-20T09:00:00') }); await H.entra(t, WL.auth.email); await t.page.waitForTimeout(900);
      await vista(t, 2026, 11, 'foglio', 0); await scrivi(t, 12, '08:00', '12:00'); const b = await banda(t);
      c('Q09', 'Linea caduta: la banda è quella di prima', '«il collegamento è caduto»', b, /ORE NON SALVATE — il collegamento è caduto/.test(b) && !/già chiuso/.test(b));
      err.push(...(await H.fine(t))); }
    // 4. non regressione: chiusura normale
    { const t = await apriC(browser, 'r34-5', {}); await H.entra(t, WN.auth.email); await t.page.waitForTimeout(900); await chiudi(t);
      const a = await doc(t, K(WN, 0)), b = await doc(t, K(WN, 1));
      c('Q10', 'Chiusura normale (nessun servizio già chiuso): tutti e due chiusi come prima', 'meseChiuso true · true', a.meseChiuso + ' · ' + b.meseChiuso, a.meseChiuso === true && b.meseChiuso === true && !(await velo(t)));
      err.push(...(await H.fine(t))); }
    // 6. «Applica a tutti i mesi» (I miei servizi) e assenza in un mese chiuso a metà
    for (const [url, tag] of [[U33, 'rev 33 (confronto)'], [U34, 'rev 34']]) {
      const t = await apriC(browser, 'r34-7' + tag.length, { url, cfg: { deny: DENY }, data: new Date('2026-11-20T09:00:00') }); await H.entra(t, WM.auth.email); await t.page.waitForTimeout(900);
      await t.page.evaluate(() => renderMieiServizi()); await t.page.waitForTimeout(900);
      await t.page.evaluate(() => { const e = document.getElementById('ms-det-0'); if (e) e.value = 'VIA NUOVA 9'; });
      await t.page.evaluate(() => applyServiceToAllMonths(0)); await t.page.waitForTimeout(1800);
      const dlg = t.dialoghi.filter(x => /Dati aggiornati|Fatto!/.test(x)).pop() || ''; const b = await banda(t); const s0 = (await H.scritture(t)).filter(x => x.path === K(WM, 0)).length;
      const ott = await doc(t, K(WM, 0, 10));
      if (tag === 'rev 33 (confronto)') c('Q13', tag + ': «Applica a tutti i mesi» prova a riscrivere novembre (chiuso), dice «Fatto!» e accende la banda della linea caduta', 'banda «collegamento caduto»', b.slice(0, 60) + ' · ' + dlg.slice(0, 50), /collegamento è caduto/.test(b));
      else c('Q14', tag + ': «Applica a tutti i mesi» salta novembre (chiuso), aggiorna ottobre, nessuna banda', 'ottobre VIA NUOVA 9 · 0 scritture su novembre s0 · «1 mese/i saltato/i»', ott.dettagli + ' · ' + s0 + ' · ' + dlg.replace(/\n/g, ' ') + ' · banda=' + b, ott.dettagli === 'VIA NUOVA 9' && s0 === 0 && /saltato/.test(dlg) && !b);
      if (tag === 'rev 34') { await vista(t, 2026, 11, 'foglio', 1); const n0 = (await H.scritture(t)).length;
        await t.page.evaluate(() => onAbs(12, 'FERIE')); await t.page.waitForTimeout(1200);
        const a = t.dialoghi.filter(x => /Non posso segnare l'assenza/.test(x)).pop() || ''; const n1 = (await H.scritture(t)).length;
        c('Q15', 'rev 34: assenza su un servizio aperto in un mese chiuso a metà: lo dice subito e non scrive niente', '«Non posso segnare l\'assenza … già chiuso» · 0 scritture', a.slice(0, 90) + ' · scritture=' + (n1 - n0), /Non posso segnare l'assenza del giorno 12/.test(a) && n1 === n0); }
      err.push(...(await H.fine(t))); }
    // 7. riapertura dell'admin: riapre TUTTI i servizi chiusi del mese (niente più mesi «chiusi a metà»)
    { const t = await apriC(browser, 'r34-8', { data: new Date('2026-12-09T09:00:00') }); await H.entra(t, H.ADMIN); await t.page.waitForTimeout(1200);
      await t.page.evaluate(([uid]) => { as.year = 2026; as.month = 11; return adminReopenMonth(uid, 1); }, [WM.auth.uid]); await t.page.waitForTimeout(1200);
      const a = await doc(t, K(WM, 0)), b = await doc(t, K(WM, 1)); const q = t.dialoghi.filter(x => /Riaprire il mese/.test(x)).pop() || '';
      c('Q16', 'Admin: «↩ Riapri» su un servizio riapre anche l\'altro servizio chiuso del mese', 's0 meseChiuso=false · «Si riaprono tutti i servizi chiusi di questo mese (2)»', 's0=' + a.meseChiuso + ' wc=' + a.workerConfirmed + ' · s1=' + b.meseChiuso + ' · ' + q.replace(/\n/g, ' ').slice(0, 90), a.meseChiuso === false && a.workerConfirmed === false && a.completamento === undefined && /Si riaprono tutti i servizi chiusi di questo mese \(2\)/.test(q));
      err.push(...(await H.fine(t))); }
    // 5. 390 px
    { const t = await apriC(browser, 'r34-6', { cfg: { deny: DENY }, data: new Date('2026-11-20T09:00:00'), viewport: { width: 390, height: 800 } }); await H.entra(t, WM.auth.email); await t.page.waitForTimeout(900);
      await vista(t, 2026, 11, 'foglio', 0); const sw = await t.page.evaluate(() => document.documentElement.scrollWidth);
      c('Q11', '390 px: con la fascia nuova la pagina non scorre di lato', '≤ 392', sw, sw <= 392); err.push(...(await H.fine(t))); }
    c('Q12', 'Errori di pagina', '0', err.length + ' ' + err.join(' | '), err.length === 0);
  } catch (e) { console.error(e); c('QXX', 'eccezione', '-', String(e), false); }
  await browser.close(); H.riepilogo('fo-rev34');
})();
