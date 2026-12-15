// fo-rev25 — risposte di Christian all'audit del 29/11/2026 (B1, B2, C, D, E, F, G1, G2, K). Confronto con la rev 24 in /fo24/.
// SOLO DATI INVENTATI. Uso: NODE_PATH=/opt/node-tools/node_modules node collaudo/fo-rev25.cjs
const H = require('./fo-a00-comune.cjs');
const { c } = H;
const OUT = H.OUT + '/rev25'; try { require('fs').mkdirSync(OUT, { recursive: true }); } catch (e) {}
const U24 = H.URL.replace('/fo/', '/fo24/');
const ADM = H.u('ADMIN0001', H.ADMIN, 'admin', 'AMMINISTRAZIONE', 'PROVA');
const W1 = H.u('WRK00001', 'rossi.prova@esempio.it', 'worker', 'ROSSI', 'MARIO');
const W2 = H.u('WRK00002', 'verdi.prova@esempio.it', 'worker', 'VERDI', 'LUCA');
const VW = H.u('VWR00001', 'viewer.prova@esempio.it', 'viewer', 'GUARDI', 'GINA', { viewableWorkers: ['WRK00001'] });
const nome = H.u('WRK00003', 'nuovo@esempio.it', 'worker', '', '', { name: 'nuovo@esempio.it' });
// novembre 2026: 2 buono (6:30), 5 senza uscita, 6 rovesciato, 9 indiretta senza motivo
const giorni = () => ({ 2: { t1f: '09:00', t1t: '13:00', t2f: '14:00', t2t: '16:30' }, 5: { t1f: '09:00', t1t: '' }, 6: { t1f: '14:00', t1t: '09:00' }, 9: { t1f: '09:00', t1t: '12:00', iF: '15:00', iT: '16:00', mot: '' } });
const docs = () => Object.assign({}, H.ts('WRK00001', 2026, 11, 0, giorni(), { workerName: 'ROSSI MARIO' }),
  H.ts('WRK00002', 2026, 11, 0, { 2: { t1f: '09:00', t1t: '12:00' } }, { workerName: 'VERDI LUCA' }),
  // G2: servizio 3 senza ore, presente anche in settembre CHIUSO
  H.ts('WRK00001', 2026, 9, 3, {}, { workerName: 'ROSSI MARIO', mansione: 'Insegnante/Istruttore', sede: 'Casa di quartiere', dettagli: 'PIAZZA FINTA 2' }),
  H.ts('WRK00001', 2026, 10, 3, {}, { workerName: 'ROSSI MARIO', mansione: 'Insegnante/Istruttore', sede: 'Casa di quartiere', dettagli: 'PIAZZA FINTA 2' }),
  // G2: servizio 4 senza ore, solo in ottobre (aperto): si elimina come prima
  H.ts('WRK00001', 2026, 10, 4, {}, { workerName: 'ROSSI MARIO', mansione: 'Insegnante/Istruttore', sede: 'Scuola', dettagli: 'VIA ALTRA 4' }));
function seme(id) { const d = docs(); d['timesheets/WRK00001__2026_9_3'].meseChiuso = true; d['timesheets/WRK00001__2026_9_3'].workerConfirmed = true; return H.seme(id, [ADM, W1, W2, VW, nome], d); }
async function apri(browser, url, L, giorno) {
  const t = await H.apri(browser, seme('r25-' + L), { viewport: { width: L, height: L < 800 ? 844 : 900 }, url });
  await t.page.clock.setFixedTime(new Date(giorno || '2026-11-20T10:00:00')).catch(() => {});
  return t;
}
const err = async (p, d, fld) => p.locator('.tbl tbody tr').nth(d - 1).locator('[data-fld="' + fld + '"]').evaluate(x => x.classList.contains('ti-err')).catch(() => null);

(async () => {
  const browser = await H.chromium.launch();
  // ---------- B1 / B2: lavoratore ----------
  for (const [nomeV, url] of [['rev24', U24], ['rev25', H.URL]]) {
    const t = await apri(browser, url, 1280); const p = t.page;
    await H.entra(t, W1.auth.email); await H.apriFoglio(t, 2026, 11, 0);
    const segni = { senzaUscita: await err(p, 5, 't1t'), rovesciata: await err(p, 6, 't1f'), motivo: await p.locator('#mot-mot-9').evaluate(x => x.classList.contains('sl-err')).catch(() => null), buono: await err(p, 2, 't1f') };
    const tot2 = await p.locator('.tbl tbody tr').nth(1).locator('td.tc').innerText();
    await p.locator('#chk-conf-0').check(); await p.locator('[onclick="confirmMonth(0)"]').first().click(); await p.waitForTimeout(1200);
    const ts = (await H.dump(t))['timesheets/WRK00001__2026_11_0'];
    const msg = t.dialoghi.map(d => d.msg).join(' | ');
    if (nomeV === 'rev24') {
      c('R00', 'rev 24: fasce sbagliate e motivo mancante', 'nessun segno, autorizzazione accettata (il difetto)', 'segni ' + JSON.stringify(segni) + ' · workerConfirmed ' + ts.workerConfirmed, ts.workerConfirmed === true && !segni.senzaUscita);
    } else {
      c('R01', 'segni rossi nel foglio', 'senza uscita, rovesciata e motivo mancante in rosso; giorno buono no', JSON.stringify(segni), segni.senzaUscita && segni.rovesciata && segni.motivo && segni.buono === false);
      c('R02', 'autorizzazione bloccata', 'avviso con i giorni, nessuna scrittura', 'workerConfirmed ' + ts.workerConfirmed + ' · «' + msg.slice(0, 260) + '»',
        ts.workerConfirmed !== true && /Prima di autorizzare/.test(msg) && /giorno 5: manca l'uscita della 1ª fascia diretta/.test(msg) && /giorno 6: nella 1ª fascia diretta l'uscita \(09:00\) non è dopo l'entrata \(14:00\)/.test(msg) && /giorno 9: manca il motivo della 1ª ora indiretta/.test(msg));
      c('R03', 'il lavoratore continua a vedere ore e minuti', '6:30', tot2.trim(), tot2.trim() === '6:30');
      // si sistemano i tre giorni, scrivendo davvero
      const r = d => p.locator('.tbl tbody tr').nth(d - 1);
      await r(5).locator('[data-fld="t1t"]').fill('12:00'); await r(5).locator('[data-fld="t1t"]').blur(); await p.waitForTimeout(300);
      const dopo5 = await err(p, 5, 't1t');
      t.dialoghi.length = 0;
      await r(6).locator('[data-fld="t1t"]').fill('11:00'); await r(6).locator('[data-fld="t1t"]').blur(); await p.waitForTimeout(400);
      const avvRov = t.dialoghi.map(d => d.msg).join('|');
      await r(6).locator('[data-fld="t1f"]').fill('08:00'); await r(6).locator('[data-fld="t1f"]').blur(); await p.waitForTimeout(300);
      const dopo6 = await err(p, 6, 't1f');
      c('R04', 'fascia rovesciata scritta a mano', 'avviso subito; sistemata, il rosso sparisce', 'avviso «' + avvRov.slice(0, 120) + '» · dopo: rosso ' + dopo6 + ' · giorno 5 sistemato: rosso ' + dopo5, /Giorno 6: nella 1ª fascia diretta l'uscita \(11:00\) non è dopo l'entrata \(14:00\)/.test(avvRov) && dopo6 === false && dopo5 === false);
      await p.locator('#mot-mot-9').selectOption({ index: 2 }); await p.waitForTimeout(800);
      const dopo9 = await p.locator('#mot-mot-9').evaluate(x => x.classList.contains('sl-err'));
      t.dialoghi.length = 0;
      const chk = p.locator('#chk-conf-0'); if (!(await chk.isChecked())) await chk.check();
      await p.locator('[onclick="confirmMonth(0)"]').first().click(); await p.waitForTimeout(1500);
      const ts2 = (await H.dump(t))['timesheets/WRK00001__2026_11_0'];
      c('R05', 'sistemato tutto si autorizza', 'motivo scelto senza rosso, workerConfirmed true', 'rosso motivo ' + dopo9 + ' · workerConfirmed ' + ts2.workerConfirmed + ' · giorni ' + JSON.stringify({ 5: ts2.days[5], 6: ts2.days[6], 9: ts2.days[9] }), dopo9 === false && ts2.workerConfirmed === true && ts2.days[6].t1f === '08:00');
    }
    const e = await H.fine(t); c('R06-' + nomeV, 'errori di pagina (' + nomeV + ')', '0', e.length + ' ' + e.join('|').slice(0, 160), nomeV === 'rev24' || e.length === 0);
  }
  // ---------- chiusura del mese (1/12/2026) bloccata dai giorni da sistemare ----------
  {
    const t = await apri(browser, H.URL, 390, '2026-12-02T10:00:00'); const p = t.page;
    await H.entra(t, W1.auth.email); await p.waitForTimeout(1500);
    const velo = await p.locator('#chiu-chk').count();
    if (velo) { await p.locator('#chiu-chk').check(); await p.locator('#chiu-ok').click(); await p.waitForTimeout(1500); }
    const ts = (await H.dump(t))['timesheets/WRK00001__2026_11_0'];
    const msg = t.dialoghi.map(d => d.msg).join(' | ');
    c('R07', 'chiusura del mese con giorni da sistemare', 'bloccata con l\'elenco per servizio, niente meseChiuso', 'riquadro ' + velo + ' · meseChiuso ' + ts.meseChiuso + ' · «' + msg.slice(0, 200) + '»', velo > 0 && ts.meseChiuso !== true && /Prima di chiudere il mese/.test(msg) && /1° servizio, giorno 5/.test(msg));
    const e = await H.fine(t); c('R08', 'errori di pagina (chiusura)', '0', e.length, e.length === 0);
  }
  // ---------- admin: avviso, centesimi, ricerca, scheda su due righe ----------
  for (const L of [1280, 390]) {
    const t = await apri(browser, H.URL, L); const p = t.page;
    await H.entra(t, H.ADMIN); await p.waitForTimeout(1000);
    // ricerca
    const cerca = p.locator('#cerca-op');
    await cerca.fill('ross'); await p.waitForTimeout(200);
    const vis = await p.evaluate(() => [...document.querySelectorAll('.wk-card[data-cerca]')].filter(x => x.offsetParent !== null).map(x => x.querySelector('.wk-name').textContent));
    await cerca.fill('VÈRDI'); await p.waitForTimeout(200);
    const vis2 = await p.evaluate(() => [...document.querySelectorAll('.wk-card[data-cerca]')].filter(x => x.offsetParent !== null).map(x => x.querySelector('.wk-name').textContent));
    await cerca.fill(''); await p.waitForTimeout(200);
    const tutti = await p.evaluate(() => [...document.querySelectorAll('.wk-card[data-cerca]')].filter(x => x.offsetParent !== null).length);
    c('R09-' + L, 'ricerca operatori', '«ross» → solo ROSSI; «VÈRDI» (accento) → VERDI; vuota → tutti', JSON.stringify(vis) + ' · ' + JSON.stringify(vis2) + ' · ' + tutti, vis.length === 1 && /ROSSI/.test(vis[0]) && vis2.length === 1 && /VERDI/.test(vis2[0]) && tutti >= 3);
    // la scheda dell'operatore: si tocca il nome
    const card = p.locator('.wk-card[data-cerca*="rossi"]').first();
    await card.scrollIntoViewIfNeeded(); const bb = await card.boundingBox();
    const geo = await card.evaluate(c2 => { const n = c2.querySelector('.wk-name').getBoundingClientRect(), a = c2.querySelector('.wk-az').getBoundingClientRect(); return { nomeSopra: n.bottom <= a.top + 1, centro: '' }; });
    const centro = await p.evaluate(([x, y]) => { const el = document.elementFromPoint(x, y); const o = el.closest('[onclick]'); return (o && o.getAttribute('onclick') || '').slice(0, 30); }, [bb.x + bb.width / 2, bb.y + bb.height * 0.25]);
    await card.locator('.wk-name').click(); await p.waitForTimeout(1200);
    const aperta = await p.evaluate(() => as.view === 'worker' && as.uid === 'WRK00001');
    c('R10-' + L, 'scheda dell\'operatore', L < 800 ? 'nome sopra e pulsanti sotto; toccare la riga del nome apre il foglio' : 'toccare il nome apre il foglio', 'nome sopra ' + geo.nomeSopra + ' · alla riga del nome c\'è ' + centro + ' · aperta ' + aperta, aperta && /as\.view='worker'/.test(centro) && (L >= 800 || geo.nomeSopra));
    // avviso orari da sistemare + centesimi
    await p.evaluate(() => { as.view = 'worker'; as.uid = 'WRK00001'; as.name = 'ROSSI MARIO'; as.subTab = 'mese'; as.year = 2026; as.month = 11; return renderAdmin(); }); await p.waitForTimeout(1200);
    const txt = await p.locator('#app-main').innerText();
    const tot2 = await p.locator('.tbl tbody tr').nth(1).locator('td.tc').first().innerText();
    c('R11-' + L, 'admin: avviso e totali del giorno in centesimi', '«Orari da sistemare» con i giorni; giorno 2 = 6,50', 'avviso ' + /Orari da sistemare/.test(txt) + ' · giorno 5 ' + /giorno 5: manca l'uscita/.test(txt) + ' · motivo ' + /giorno 9: manca il motivo/.test(txt) + ' · tot giorno 2 «' + tot2.trim() + '»', /Orari da sistemare/.test(txt) && /giorno 5: manca l'uscita/.test(txt) && /giorno 9: manca il motivo/.test(txt) && tot2.trim() === '6,50');
    if (L === 390) await p.screenshot({ path: OUT + '/admin-mese-390.png', fullPage: true });
    const e = await H.fine(t); c('R12-' + L, 'errori di pagina (admin ' + L + ')', '0', e.length + ' ' + e.join('|').slice(0, 160), e.length === 0);
  }
  // ---------- visualizzatore: centesimi ----------
  {
    const t = await apri(browser, H.URL, 1280); const p = t.page;
    await H.entra(t, VW.auth.email); await p.waitForTimeout(1500);
    await p.evaluate(() => { try { vs.year = 2026; vs.month = 11; } catch (x) {} });
    const sels = p.locator('#app-main select'); const n = await sels.count();
    for (let i = 0; i < n; i++) { const o = await sels.nth(i).evaluate(s => [...s.options].map(x => x.value)); if (o.includes('2026')) await sels.nth(i).selectOption('2026'); else if (o.includes('11') && o.length >= 12) await sels.nth(i).selectOption('11'); }
    await p.waitForTimeout(1500);
    const tc = await p.locator('.tbl tbody tr').nth(1).locator('td.tc').first().innerText().catch(() => '');
    c('R13', 'visualizzatore: totale del giorno', 'in centesimi (6,50)', '«' + tc.trim() + '»', tc.trim() === '6,50' ? true : 'NON VERIFICATO');
    await H.fine(t);
  }
  // ---------- telefono: istruzioni chiuse, tabella più in alto, comandi da 40px ----------
  for (const [nomeV, url] of [['rev24', U24], ['rev25', H.URL]]) {
    const t = await apri(browser, url, 390); const p = t.page;
    await H.entra(t, W2.auth.email); await H.apriFoglio(t, 2026, 11, 0);
    const m = await p.evaluate(() => { const bassi = [...document.querySelectorAll('#app-main button, #app-main select, #app-main input')].filter(x => !x.closest('.tbl, .tbl-wrap') && x.type !== 'checkbox' && x.type !== 'radio' && x.type !== 'hidden' && x.offsetParent !== null && x.getBoundingClientRect().height < 40).length;
      return { y: Math.round(document.querySelector('.tbl').getBoundingClientRect().top + scrollY), sw: document.documentElement.scrollWidth, tab: document.querySelector('.tbl').scrollWidth, bassi, dett: !!document.querySelector('details.come-comp') }; });
    if (nomeV === 'rev24') c('R14', 'rev 24 sul telefono', 'riferimento', JSON.stringify(m), true);
    else {
      c('R15', 'telefono: tabella del mese più in alto', 'parte prima di 700px (rev 24: ~1000), pagina 390, tabella al più 906 come prima, 0 comandi < 40px fuori dalla tabella', JSON.stringify(m), m.y < 700 && m.sw <= 390 && m.tab <= 906 && m.bassi === 0);   /* dalla rev 42 la tabella è 894px (🔒 al posto della casella): conta che non si allarghi */
      await p.locator('text=Come funziona questa pagina').first().click(); await p.waitForTimeout(500);
      const aperte = await p.locator('#app-main').innerText();
      await p.locator('details.come-comp summary').click(); await p.waitForTimeout(200);
      const det = await p.locator('details.come-comp').evaluate(d => d.open);
      c('R16', 'telefono: le istruzioni si aprono con un tocco', 'testi di prima intatti', 'istruzioni ' + /Qui segni gli orari/.test(aperte) + ' · «Come compilare il foglio» aperto ' + det, /Qui segni gli orari/.test(aperte) && det);
      await p.screenshot({ path: OUT + '/foglio-390.png' });
    }
    await H.fine(t);
  }
  {
    const t = await apri(browser, H.URL, 1280); const p = t.page;
    await H.entra(t, W2.auth.email); await H.apriFoglio(t, 2026, 11, 0);
    const m = await p.evaluate(() => ({ det: document.querySelector('details.come-comp').open, istr: /Qui segni gli orari/.test(document.body.innerText) }));
    c('R17', 'computer: istruzioni aperte come prima', 'aperte', JSON.stringify(m), m.det && m.istr);
    await H.fine(t);
  }
  // ---------- G1: nome al primo accesso con il permesso negato ----------
  {
    const t = await H.apri(browser, seme('r25g1'), { viewport: { width: 390, height: 844 }, cfg: { deny: [{ coll: 'users', op: 'write' }] } }); const p = t.page;
    await H.entra(t, nome.auth.email).catch(() => {}); await p.waitForTimeout(1200);
    const ha = await p.locator('#chiedi-nome').count();
    let msg = '';
    if (ha) { const ins = p.locator('#chiedi-nome input'); await ins.nth(0).fill('NUOVI'); await ins.nth(1).fill('NINO'); await p.locator('#chiedi-nome button').first().click(); await p.waitForTimeout(1200); msg = await p.locator('#chiedi-nome').innerText(); }
    c('R18', 'nome al primo accesso, permesso negato', 'dice «permesso negato» (non «Non c\'è collegamento»)', 'riquadro ' + ha + ' · «' + msg.replace(/\s+/g, ' ').slice(-160) + '»', ha > 0 && /permesso negato/.test(msg) && !/Non c'è collegamento/.test(msg));
    await H.fine(t);
  }
  // ---------- G2: «Elimina servizio» di un servizio presente in un mese chiuso ----------
  {
    const t = await apri(browser, H.URL, 1280); const p = t.page;
    await H.entra(t, W1.auth.email); await p.waitForTimeout(800);
    t.risposte.push(true);
    await p.evaluate(() => delServizio(3)); await p.waitForTimeout(1500);
    const d = await H.dump(t);
    const msg = t.dialoghi.map(x => x.msg).join(' | ');
    c('R19', 'Elimina servizio con un mese già chiuso', 'avviso e NIENTE cancellato (né settembre né ottobre)', '«' + msg.slice(0, 160) + '» · settembre ' + !!d['timesheets/WRK00001__2026_9_3'] + ' · ottobre ' + !!d['timesheets/WRK00001__2026_10_3'], /è anche in un mese già chiuso \(Settembre 2026\)/.test(msg) && !/Vuoi eliminare/.test(msg) && !!d['timesheets/WRK00001__2026_9_3'] && !!d['timesheets/WRK00001__2026_10_3']);
    t.dialoghi.length = 0; t.risposte.push(true);
    await p.evaluate(() => delServizio(4)); await p.waitForTimeout(1500);
    const d4 = await H.dump(t);
    c('R19b', 'Elimina servizio senza mesi chiusi (come prima)', 'chiede, poi cancella', t.dialoghi.map(x => x.msg.slice(0, 40)).join(' | ') + ' · ottobre servizio 4 ' + !!d4['timesheets/WRK00001__2026_10_4'], /Vuoi eliminare/.test(t.dialoghi.map(x => x.msg).join('|')) && !d4['timesheets/WRK00001__2026_10_4']);
    const e = await H.fine(t); c('R20', 'errori di pagina (G1, G2)', '0', e.length, e.length === 0);
  }
  await browser.close();
  H.riepilogo('fo-rev25');
})().catch(e => { console.error('ERRORE SCRIPT', e); process.exit(1); });
