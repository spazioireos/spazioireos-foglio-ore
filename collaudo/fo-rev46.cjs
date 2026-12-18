// fo-rev46 — rev 46 (Christian, 18/12/2026: «In fogli ore alla domanda finale che si fa al lavoratore chiedi, se vuole ferie e permessi,
// di rientrare e compilare» → «Va bene A, ma facciamo capire che diamo se maturati»). Nel riquadro della chiusura del mese, per i DIPENDENTI,
// sotto la domanda e le due risposte (invariate) una riga ambra: ferie e permessi solo se maturati, rientra nel foglio e scrivili tu,
// col pulsante «👀 Rivedi il foglio di ‹mese›». E (stessa rev, Christian: «aggiungi nella «🔎 Vista d'insieme» un riquadro «⚠️ Orari da sistemare» con una
// riga per persona e servizio, da toccare per aprire il foglio. Solo lettura») il riquadro dell'admin. Confronto con la rev 45 in /fo45/. SOLO DATI INVENTATI.
// Uso: NODE_PATH=/opt/node-tools/node_modules PORTA=8340 node collaudo/fo-rev46.cjs [cartella-png]
const H = require('./fo-a00-comune.cjs'); const { c } = H; const path = require('path'); const fs = require('fs');
const PNG = process.argv[2] || ''; if (PNG) fs.mkdirSync(PNG, { recursive: true });
const U45 = H.URL.replace('/fo/', '/fo45/');
const WE = H.u('WRK00001', 'esterno.prova@esempio.it', 'worker', 'ROSSI', 'MARIO');
const WD = H.u('WRK00002', 'dipendente.prova@esempio.it', 'worker', 'BIANCHI', 'ANNA');
const D = () => ({ 3: { t1f: '09:00', t1t: '13:00' }, 4: { absence: 'FERIE' }, 10: { t1f: '08:00', t1t: '10:30' } });
const seme = tag => H.seme('r46-' + tag, [WE, WD], Object.assign({},
  H.ts(WE.auth.uid, 2026, 11, 0, D(), { workerName: 'ROSSI MARIO' }), H.ts(WD.auth.uid, 2026, 11, 0, D(), { workerName: 'BIANCHI ANNA' }),
  H.ts(WD.auth.uid, 2026, 11, 1, D(), { workerName: 'BIANCHI ANNA', sede: 'Casa di quartiere' }),
  { ['residui/' + WD.auth.uid]: { dip: true } }));
const OGGI = '2026-12-01T09:00:00';
const TESTO = 'ℹ️ Ferie e permessi si assegnano solo se li hai maturati. Se vuoi ferie o permessi, rientra nel foglio di novembre e scrivili tu prima di chiudere.';
const DOM = 'Se non avessi raggiunto con le ore dichiarate lavorate in questo mese il dovuto contrattuale, vuoi che ti siano assegnati ferie/permessi a completamento o lasci così?';
async function apri(b, url, chi, tag, Wd) {
  const t = await H.apri(b, seme(tag), { viewport: { width: Wd || 1280, height: 900 }, url, oggi: OGGI, dsf: PNG ? 2 : 1 });
  await H.entra(t, chi.auth.email); await t.page.waitForSelector('#chiu-box', { timeout: 10000 }); await t.page.waitForTimeout(400); return t;
}
const info = p => p.evaluate(() => {
  const m = document.querySelector('#chiu-box .chiu-matur'), dom = document.querySelector('#chiu-box .chiu-dom');
  const r = m && m.getBoundingClientRect(), s = m && getComputedStyle(m), opts = [...document.querySelectorAll('#chiu-box .chiu-opt')];
  const ultOpt = opts.length ? opts[opts.length - 1].getBoundingClientRect().bottom : null;
  const btn = m && m.querySelector('button');
  return { c: !!m, testo: m ? m.innerText.replace(/\s+/g, ' ').trim() : '', dentro: !!(m && dom && dom.contains(m)), sottoRisposte: !!(r && ultOpt != null && r.top >= ultOpt - 1),
    bg: s && s.backgroundColor, bord: s && (s.borderTopWidth + ' ' + s.borderTopColor), fs: s && s.fontSize, btn: btn ? btn.innerText.trim() : '', btnH: btn ? Math.round(btn.getBoundingClientRect().height) : 0,
    domT: dom ? dom.querySelector('p').innerText.trim() : '', risp: opts.map(o => o.innerText.trim()), sw: [document.documentElement.scrollWidth, innerWidth],
    dentroSchermo: !!(r && r.left >= 0 && r.right <= innerWidth + 0.5) };
});
(async () => {
  const b = await H.chromium.launch(); let err = [];
  // ---------- rev 45: com'era ----------
  { const t = await apri(b, U45, WD, 'd45'); const i = await info(t.page);
    if (PNG) await t.page.locator('#chiu-box').screenshot({ path: path.join(PNG, 'fo-rev45-chiusura-prima.png') });
    c('N00', 'rev 45: nessuna riga «solo se maturati» né invito a rientrare sotto la domanda', 'assente', 'riga=' + i.c, !i.c); err = err.concat(await H.fine(t)); }
  // ---------- rev 46: dipendente ----------
  { const t = await apri(b, H.URL, WD, 'd46'); const p = t.page; const i = await info(p);
    if (PNG) await p.locator('#chiu-box').screenshot({ path: path.join(PNG, 'fo-rev46-chiusura-1280.png') });
    c('N01', 'dipendente: la riga nuova c\'è, col testo esatto', TESTO, i.testo, i.c && i.testo.indexOf(TESTO) === 0);
    c('N02', 'la riga sta dentro il riquadro della domanda, sotto le due risposte', 'dentro · sotto', 'dentro=' + i.dentro + ' sotto=' + i.sottoRisposte, i.dentro && i.sottoRisposte);
    c('N03', 'domanda e due risposte invariate', 'testi di prima', i.domT + ' | ' + i.risp.join(' | '), i.domT === DOM && i.risp.length === 2 && i.risp[0] === '+ Sì, assegnatemi ferie/permessi a completamento'.slice(2) && i.risp[1] === 'No, lascio così');
    c('N04', 'aspetto: ambra (#FFF3DF, bordo 2px #C77E00), 14px, pulsante «👀 Rivedi il foglio di novembre» alto almeno 40px', 'ambra · 14px · ≥40px',
      i.bg + ' · ' + i.bord + ' · ' + i.fs + ' · ' + i.btn + ' ' + i.btnH + 'px', i.bg === 'rgb(255, 243, 223)' && i.bord === '2px rgb(199, 126, 0)' && i.fs === '14px' && i.btn === '👀 Rivedi il foglio di novembre' && i.btnH >= 40);
    await p.click('#chiu-box .chiu-matur button'); await p.waitForTimeout(900);
    const rv = await p.evaluate(() => ({ view: ws.view, y: ws.year, m: ws.month, velo: !!document.getElementById('chiusura-velo'), scriv: [...document.querySelectorAll('.tbl input.ti')].filter(x => !x.disabled).length, fascia: (document.getElementById('chiu-fascia') || {}).innerText || '' }));
    c('N05', 'il pulsante della riga apre novembre modificabile (come «👀 Rivedi» in alto), con la fascia «🔒 Chiudi novembre»', 'unico 2026/11, caselle scrivibili', JSON.stringify(rv).slice(0, 160),
      rv.view === 'unico' && rv.y === 2026 && rv.m === 11 && !rv.velo && rv.scriv > 10 && rv.fascia.indexOf('🔒 Chiudi novembre') >= 0);
    // si scrive un permesso/ferie e si chiude: la risposta si salva come prima
    await p.click('#chiu-fascia button'); await p.waitForTimeout(700);
    await p.check('#chiu-box input[value=si]'); await p.check('#chiu-chk'); await p.click('#chiu-ok'); await p.waitForTimeout(1500);
    const d = await H.dump(t); const a = d['timesheets/WRK00002__2026_11_0'], bb = d['timesheets/WRK00002__2026_11_1'];
    c('N06', 'chiusura con «Sì»: su tutti e due i servizi meseChiuso e completamento «si», come prima', 'si · si', JSON.stringify([a, bb].map(x => x && { mc: x.meseChiuso, comp: x.completamento })),
      a && bb && a.meseChiuso === true && bb.meseChiuso === true && a.completamento === 'si' && bb.completamento === 'si');
    err = err.concat(await H.fine(t)); }
  // ---------- rev 46: dipendente a 390px ----------
  { const t = await apri(b, H.URL, WD, 'd46t', 390); const i = await info(t.page);
    if (PNG) await t.page.locator('#chiu-box').screenshot({ path: path.join(PNG, 'fo-rev46-chiusura-390.png') });
    c('N07', '390px: la riga sta nello schermo, la pagina non scorre di lato', 'dentro · ' + 390, 'dentro=' + i.dentroSchermo + ' larghezza=' + i.sw.join('/'), i.c && i.dentroSchermo && i.sw[0] <= i.sw[1]);
    err = err.concat(await H.fine(t)); }
  // ---------- rev 46: esterno ----------
  { const t = await apri(b, H.URL, WE, 'e46'); const i = await info(t.page);
    c('N08', 'esterno: niente domanda e niente riga nuova (come prima)', 'assente', 'riga=' + i.c + ' domanda=' + !!i.domT, !i.c && !i.domT); err = err.concat(await H.fine(t)); }
  // ---------- Vista d'insieme dell'admin: «⚠️ Orari da sistemare» ----------
  const ADM = H.u('ADMIN0001', H.ADMIN, 'admin', 'AMMINISTRAZIONE', 'PROVA');
  const WX = H.u('WRK00003', 'storto.prova@esempio.it', 'worker', 'VERDI', 'LUCA');
  const semeA = tag => H.seme('r46a-' + tag, [ADM, WE, WX], Object.assign({},
    H.ts(WE.auth.uid, 2026, 11, 0, D(), { workerName: 'ROSSI MARIO' }),
    H.ts(WX.auth.uid, 2026, 11, 0, { 3: { t1f: '09:00', t1t: '13:00' }, 6: { t1f: '09:00' }, 7: { t1f: '14:00', t1t: '09:00' }, 8: { t1f: '08:00', t1t: '10:00', iF: '10:00', iT: '11:00' } }, { workerName: 'VERDI LUCA' }),
    H.ts(WX.auth.uid, 2026, 11, 1, { 9: { t1t: '12:00' } }, { workerName: 'VERDI LUCA', sede: 'Casa di quartiere' }),
    H.ts(WX.auth.uid, 2026, 10, 0, { 2: { t1f: '09:00', t1t: '12:00' } }, { workerName: 'VERDI LUCA' })));
  const vista = async (url, Wd, per, tag) => { const t = await H.apri(b, semeA(tag), { viewport: { width: Wd, height: 900 }, url, oggi: '2026-12-15T09:00:00', dsf: PNG ? 2 : 1 });
    await H.entra(t, ADM.auth.email); await t.page.evaluate(([per]) => { as.view = 'insieme'; as.viPer = per; as.year = 2026; as.month = 11; return renderAdmin(); }, [per]);
    await t.page.waitForSelector('.aut-box', { timeout: 15000 }); await t.page.waitForTimeout(600); return t; };
  const leggiODS = p => p.evaluate(() => { const bx = document.querySelector('.ods-box'); if (!bx) return null; const r = bx.getBoundingClientRect(), aut = document.querySelector('.aut-box').getBoundingClientRect();
    return { tit: bx.querySelector('div').innerText.trim(), righe: [...bx.querySelectorAll('tr')].map(x => x.innerText.replace(/\s+/g, ' ').trim()), dopoAut: r.top >= aut.bottom - 1,
      fsMin: Math.min.apply(null, [...bx.querySelectorAll('div,td')].filter(x => x.innerText.trim()).map(x => parseFloat(getComputedStyle(x).fontSize))), sw: [document.documentElement.scrollWidth, innerWidth] }; });
  { const t = await vista(U45, 1280, 'mese', 'a45'); const o = await leggiODS(t.page);
    c('N10', 'rev 45: nella Vista d\'insieme nessun riquadro «Orari da sistemare»', 'assente', 'riquadro=' + !!o, !o); err = err.concat(await H.fine(t)); }
  { const t = await vista(H.URL, 1280, 'mese', 'a46'); const p = t.page; const o = await leggiODS(p);
    if (PNG) await p.locator('.ods-box').screenshot({ path: path.join(PNG, 'fo-rev46-orari-1280.png') });
    c('N11', 'rev 46: riquadro «⚠️ Orari da sistemare — Novembre 2026 (2)» sotto «Chi ha autorizzato»', 'titolo · 2 righe · dopo', o && (o.tit + ' | ' + o.righe.length + ' | dopo=' + o.dopoAut),
      o && o.tit === '⚠️ Orari da sistemare — Novembre 2026 (2)' && o.righe.length === 2 && o.dopoAut);
    const r0 = o ? o.righe[0] : '', r1 = o ? o.righe[1] : '';
    c('N12', 'riga del 1° servizio: nome, mese, servizio e i tre giorni da sistemare (uscita mancante, rovesciata, motivo mancante)', 'VERDI LUCA · Novembre 2026 · 1° servizio …', r0,
      r0.indexOf('VERDI LUCA · Novembre 2026 · 1° servizio — SCUOLA') === 0 && r0.indexOf("giorno 6: manca l'uscita della") > 0 && r0.indexOf('giorno 7: nella') > 0 && r0.indexOf('giorno 8: manca il motivo') > 0 && r0.indexOf('giorno 3') < 0);
    c('N13', 'riga del 2° servizio: entrata mancante; nessuna riga per chi è in regola (ROSSI) né per ottobre (fuori periodo)', '2° servizio, giorno 9', r1,
      r1.indexOf('2° servizio — CASA DI QUARTIERE') > 0 && r1.indexOf("giorno 9: manca l'entrata") > 0 && o.righe.join(' ').indexOf('ROSSI') < 0 && o.righe.join(' ').indexOf('Ottobre') < 0);
    c('N14', 'scritte non sotto i 12,5px', '≥12,5', o && o.fsMin, o && o.fsMin >= 12.5);
    const s0 = (await H.scritture(t)).length;
    await p.locator('.ods-box tr').nth(1).click(); await p.waitForTimeout(1500);
    const st = await p.evaluate(() => ({ view: as.view, uid: as.uid, y: as.year, m: as.month, sub: as.subTab, box: !!document.body.innerText.match(/Orari da sistemare \(finché restano/) }));
    c('N15', 'toccando la riga si apre il foglio di VERDI LUCA di novembre, col riquadro rosso del servizio', 'worker WRK00003 2026/11', JSON.stringify(st),
      st.view === 'worker' && st.uid === 'WRK00003' && st.y === 2026 && st.m === 11 && st.box);
    c('N16', 'solo lettura: nessuna scrittura nel database', '0', String((await H.scritture(t)).length - s0), (await H.scritture(t)).length === s0);
    err = err.concat(await H.fine(t)); }
  { const t = await vista(H.URL, 1280, 'civile', 'a46c'); const o = await leggiODS(t.page);
    c('N17', 'anno civile 2026: anche ottobre? no (ottobre è in regola); stesse 2 righe col titolo dell\'anno', 'Anno civile 2026 (2)', o && o.tit, o && o.tit === '⚠️ Orari da sistemare — Anno civile 2026 (2)');
    err = err.concat(await H.fine(t)); }
  { const t = await vista(H.URL, 390, 'mese', 'a46t'); const o = await leggiODS(t.page);
    if (PNG) await t.page.locator('.ods-box').screenshot({ path: path.join(PNG, 'fo-rev46-orari-390.png') });
    c('N18', '390px: la pagina non scorre di lato e il riquadro sta nello schermo', '390', o && o.sw.join('/'), o && o.sw[0] <= o.sw[1]); err = err.concat(await H.fine(t)); }
  c('N09', 'nessun errore di pagina', '0', String(err.length) + ' ' + err.join(' / ').slice(0, 150), err.length === 0);
  await b.close(); H.riepilogo('fo-rev46');
})();
