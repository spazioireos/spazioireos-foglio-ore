// fo-audit-b-telefono — Collaudo B dell'audit del 29/11/2026: un LAVORATORE dal telefono (390×844, tocco),
// con tocchi e battiture vere: accesso, apertura del foglio, giornata con due fasce, ore indirette con motivo,
// assenza, correzione, orario non valido, fascia incompleta, fascia rovesciata, sovrapposizione, 💾, controllo
// del mese, autorizzazione, uscita e rientro, linea caduta, doppio tocco sul 💾. Conta i passi.
// SOLO DATI INVENTATI. Uso: NODE_PATH=/opt/node-tools/node_modules node collaudo/fo-audit-b-telefono.cjs
const H = require('./fo-a00-comune.cjs');
const { c } = H;
const OUT = H.OUT + '/flussi'; try { require('fs').mkdirSync(OUT, { recursive: true }); } catch (e) {}

async function apriTel(browser, seed) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, acceptDownloads: true });
  await ctx.route('**/*', r => { const x = r.request().url(); if (x.startsWith(H.BASE) || x.startsWith('data:') || x.startsWith('blob:') || x === 'about:blank') return r.continue(); return r.abort(); });
  await ctx.addInitScript(s => { window.__FAKEFB_SEED__ = s; }, seed);
  const page = await ctx.newPage();
  const t = { ctx, page, errori: [], dialoghi: [], risposte: [] };
  page.on('pageerror', e => t.errori.push('pageerror: ' + e.message));
  page.on('dialog', async dg => {
    t.dialoghi.push({ tipo: dg.type(), msg: dg.message() });
    let r = t.risposte.length ? t.risposte.shift() : true;
    if (dg.type() === 'alert') return dg.accept();
    return r === false ? dg.dismiss() : dg.accept();
  });
  await page.clock.setFixedTime(new Date('2026-11-20T10:00:00'));
  await page.goto(H.URL);
  return t;
}

(async () => {
  const browser = await H.chromium.launch();
  const W1 = H.u('WRK00001', 'rossi.prova@esempio.it', 'worker', 'ROSSI', 'MARIO');
  const ADM = H.u('ADMIN0001', H.ADMIN, 'admin', 'AMMINISTRAZIONE', 'PROVA');
  const docs = Object.assign({}, H.ts('WRK00001', 2026, 11, 0, {}, { workerName: 'ROSSI MARIO' }));
  const t = await apriTel(browser, H.seme('b-tel', [ADM, W1], docs));
  const p = t.page;
  let passi = 0; const passo = n => { passi += (n || 1); };
  const giorno = async d => (await H.dump(t))['timesheets/WRK00001__2026_11_0'].days[d] || null;
  const riga = d => p.locator('.tbl tbody tr').nth(d - 1);
  const cella = (d, fld) => riga(d).locator('input[data-fld="' + fld + '"]');
  const scrivi = async (d, fld, txt) => { await cella(d, fld).scrollIntoViewIfNeeded(); await cella(d, fld).tap(); passo(); await p.keyboard.type(txt); passo(); };
  const esci = async () => { await p.locator('.topbar h1').first().tap().catch(() => {}); await p.waitForTimeout(800); };

  // 1. accesso
  await p.waitForSelector('#app-login:not(.hide)');
  await p.tap('#email'); await p.keyboard.type(W1.auth.email); await p.tap('#password'); await p.keyboard.type(H.PWD); await p.tap('#auth-btn'); passo(5);
  await p.waitForSelector('#app-main:not(.hide)'); await p.waitForTimeout(600);
  const passiAccesso = passi;
  // 2. home → servizi già configurati → foglio del servizio
  await p.locator('button.homecard').nth(1).tap(); passo(); await p.waitForTimeout(600);
  const btnSvc = p.locator('[onclick*="ws.si=0"]').first();
  const vedoSvc = await btnSvc.isVisible().catch(() => false);
  c('B01', 'dalla home al servizio', 'il servizio configurato si vede', vedoSvc ? 'visibile' : 'non visibile', vedoSvc);
  await btnSvc.scrollIntoViewIfNeeded(); await btnSvc.tap(); passo();
  await p.waitForSelector('.tbl tbody tr'); await p.waitForTimeout(500);
  const meseSel = await p.locator('select').first().evaluate(s => s.options[s.selectedIndex].text);
  c('B02', 'il foglio apre il mese di oggi', 'Novembre', meseSel, meseSel === 'Novembre');
  const passiApertura = passi - passiAccesso;
  // tabella più larga dello schermo? e il campo è comodo da toccare?
  const mis = await p.evaluate(() => { const w = document.querySelector('.tbl-wrap'); const ti = document.querySelector('.tbl input.ti'); const r = ti.getBoundingClientRect(); return { sw: document.documentElement.scrollWidth, tab: w ? w.scrollWidth : 0, vis: w ? w.clientWidth : 0, tiW: Math.round(r.width), tiH: Math.round(r.height), y: Math.round(document.querySelector('.tbl').getBoundingClientRect().top + scrollY) }; });
  c('B03', 'tabella del mese sul telefono', 'la pagina non scorre di lato; la tabella scorre nel suo riquadro', 'pagina ' + mis.sw + ' · tabella ' + mis.tab + ' in ' + mis.vis + ' · casella ora ' + mis.tiW + '×' + mis.tiH + ' · tabella parte a y=' + mis.y, mis.sw <= 390);

  // 3. giornata con due fasce (lunedì 16)
  const p0 = passi;
  await scrivi(16, 't1f', '0830'); await scrivi(16, 't1t', '12:30'); await scrivi(16, 't2f', '14'); await scrivi(16, 't2t', '16:00');
  await cella(16, 't1f').tap(); await p.waitForTimeout(900);
  const g16 = await giorno(16);
  c('B04', 'due fasce scritte col tocco (anche «0830» e «14»)', '08:30-12:30 + 14:00-16:00 nel database', JSON.stringify(g16), g16 && g16.t1f === '08:30' && g16.t1t === '12:30' && g16.t2f === '14:00' && g16.t2t === '16:00');
  c('B05', 'passi per una giornata con due fasce', 'contati', (passi - p0) + ' tocchi/battiture', true);
  // 4. ore indirette con motivo (martedì 17)
  const p1 = passi;
  await scrivi(17, 't1f', '09:00'); await scrivi(17, 't1t', '12:00');
  const btnInd = riga(17).locator('button[onclick^="openInd"]');
  await btnInd.scrollIntoViewIfNeeded(); await btnInd.tap(); passo(); await p.waitForTimeout(500);
  await scrivi(17, 'iF', '15:00'); await scrivi(17, 'iT', '16:00'); await cella(17, 't1f').tap(); await p.waitForTimeout(600);
  const selMot = p.locator('#mot-mot-17');
  const motAttivo = await selMot.isEnabled();
  await selMot.scrollIntoViewIfNeeded(); await selMot.selectOption({ index: 3 }); passo(2); await p.waitForTimeout(900);
  const g17 = await giorno(17);
  c('B06', 'ore indirette 15-16 con motivo', 'iF/iT salvati e motivo scelto', JSON.stringify(g17).slice(0, 160), g17 && g17.iF === '15:00' && g17.iT === '16:00' && !!g17.mot && motAttivo);
  c('B07', 'passi per una giornata con ore indirette e motivo', 'contati', (passi - p1) + ' tocchi/battiture (compresa la conferma «ATTENZIONE»)', true);
  // 4b. indirette SENZA motivo (mercoledì 18): l'app lo impedisce o lo segnala?
  const b18 = riga(18).locator('button[onclick^="openInd"]'); await b18.scrollIntoViewIfNeeded(); await b18.tap(); await p.waitForTimeout(400);
  await scrivi(18, 'iF', '10:00'); await scrivi(18, 'iT', '11:00'); await cella(18, 't1f').tap(); await p.waitForTimeout(900);
  const g18 = await giorno(18);
  const avvisiMot = t.dialoghi.filter(d => /motiv/i.test(d.msg) && !/ATTENZIONE/.test(d.msg)).length;
  const rosso18 = await p.locator('#mot-mot-18').evaluate(x => x.classList.contains('sl-err')).catch(() => false);   /* dalla rev 25 il motivo mancante è segnato in rosso e blocca l'autorizzazione */
  c('B08', 'ore indirette SENZA motivo', 'segnalato (rev 25: casella del motivo in rosso)', 'salvate ' + JSON.stringify(g18) + ' · motivo in rosso ' + rosso18, rosso18);
  // 5. assenza (giovedì 19)
  const sAss = riga(19).locator('select[onchange^="onAbs"]');
  await sAss.scrollIntoViewIfNeeded(); await sAss.selectOption('FERIE'); passo(2); await p.waitForTimeout(900);
  let g19 = await giorno(19); for (let t = 0; t < 10 && !(g19 && g19.absence === 'FERIE'); t++) { await p.waitForTimeout(500); g19 = await giorno(19); } // l'assenza si scrive in un batch: sotto carico serve più di 900 ms
  const disab19 = await cella(19, 't1f').isDisabled();
  c('B09', 'assenza FERIE', 'salvata e orari del giorno bloccati', JSON.stringify(g19) + ' · orari bloccati ' + disab19, g19 && g19.absence === 'FERIE' && disab19);
  // 6. correzione (16: uscita 12:30 → 13:00)
  await cella(16, 't1t').tap(); passo(); await p.keyboard.press('Control+A'); await p.keyboard.type('13:00'); passo(); await cella(16, 't1f').tap(); await p.waitForTimeout(900);
  let g16b = await giorno(16); for (let t = 0; t < 10 && !(g16b && g16b.t1t === '13:00'); t++) { await p.waitForTimeout(500); g16b = await giorno(16); } // il salvataggio parte 600 ms dopo: sotto carico serve più di 900 ms
  c('B10', 'correzione di un orario', 't1t 13:00', JSON.stringify(g16b), g16b.t1t === '13:00');
  // 7. orario non valido (20)
  const d0 = t.dialoghi.length;
  await scrivi(20, 't1f', '25:00'); await cella(20, 't1t').tap(); await p.waitForTimeout(700);
  const g20 = await giorno(20); const al = t.dialoghi.slice(d0).map(d => d.msg).join('|');
  c('B11', 'orario impossibile 25:00', 'rifiutato con avviso, niente nel database', 'avviso: ' + /non è un orario valido/.test(al) + ' · db ' + JSON.stringify(g20), /non è un orario valido/.test(al) && (!g20 || !g20.t1f));
  // 8. fascia incompleta (20: solo entrata)
  await cella(20, 't1f').tap(); await p.keyboard.type('09:00'); await cella(21, 't1f').tap(); await p.waitForTimeout(800);
  const g20b = await giorno(20);
  const tot20 = await riga(20).evaluate(r => r.innerText.replace(/\s+/g, ' ').slice(-60));
  const rosso20 = await cella(20, 't1t').evaluate(x => x.classList.contains('ti-err'));   /* dalla rev 25 */
  c('B12', 'fascia incompleta (solo entrata 09:00)', 'segnalata al lavoratore (rev 25: uscita in rosso)', 'db ' + JSON.stringify(g20b) + ' · uscita in rosso ' + rosso20, rosso20);
  // 9. fascia rovesciata (21: 14:00 → 09:00)
  const d1 = t.dialoghi.length;
  await scrivi(21, 't1f', '14:00'); await scrivi(21, 't1t', '09:00'); await cella(21, 't2f').tap(); await p.waitForTimeout(800);
  const g21 = await giorno(21);
  c('B13', 'fascia rovesciata 14:00 → 09:00', 'segnalata', 'db ' + JSON.stringify(g21) + ' · avvisi: ' + (t.dialoghi.length - d1), (t.dialoghi.length - d1) > 0 ? true : 'PARZIALE');
  // 10. sovrapposizione (23: 09-12 e 11-13)
  const d2 = t.dialoghi.length;
  await scrivi(23, 't1f', '09:00'); await scrivi(23, 't1t', '12:00'); await scrivi(23, 't2f', '11:00'); await scrivi(23, 't2t', '13:00'); await cella(23, 't1f').tap(); await p.waitForTimeout(900);
  const g23 = await giorno(23); const al2 = t.dialoghi.slice(d2).map(d => d.msg).join('|');
  c('B14', 'sovrapposizione 09-12 e 11-13', 'avviso e casella svuotata', 'avviso ' + /Sovrapposizione/.test(al2) + ' · db ' + JSON.stringify(g23), /Sovrapposizione/.test(al2));
  // 11. 💾 (doppio tocco)
  const nScr0 = (await H.scritture(t)).length;
  const bSave = p.locator('#btn-save'); await bSave.scrollIntoViewIfNeeded(); await bSave.tap(); await bSave.tap().catch(() => {}); passo(); await p.waitForTimeout(1200);
  const txtSave = await bSave.textContent().catch(() => '');
  c('B15', '💾 Salva toccato due volte', 'conferma visibile, niente errori', 'pulsante «' + txtSave.trim() + '» · scritture ' + ((await H.scritture(t)).length - nScr0), /Salvat/.test(txtSave));
  // 12. controllo del mese: totali contro un ricalcolo indipendente
  // 16: 08:30-13:00 (4,5) + 14:00-16:00 (2) = 6,5 · 17: 09-12 (3) + ind 1 · 18: ind 1 · 23: 09-12 (3) (la 2ª fascia è stata tolta) → ord 12,5 ind 2
  const totTxt = await p.locator('body').innerText();
  const att = { ord: 4.5 + 2 + 3 + 3, ind: 2 };
  const g23b = await giorno(23);
  const totVideo = (totTxt.match(/Totale ore:\s*([\d.,]+)/) || [])[1];
  c('B16', 'totale del mese contro un ricalcolo fatto a mano', (att.ord + att.ind).toFixed(2).replace('.', ',') + ' (ordinarie ' + att.ord + ' + indirette ' + att.ind + ')',
    'a video «Totale ore: ' + totVideo + '» · giorno 23 ' + JSON.stringify(g23b), totVideo === (att.ord + att.ind).toFixed(2).replace('.', ','));
  await p.screenshot({ path: OUT + '/b-mese-390.png', fullPage: true });
  // 13. autorizzazione del servizio
  const chk = p.locator('#chk-conf-0'); const hoChk = await chk.count();
  if (hoChk) { await chk.scrollIntoViewIfNeeded(); await chk.tap(); passo(); }
  const bAut = p.locator('[onclick="confirmMonth(0)"]').first();
  const hoAut = await bAut.count();
  if (hoAut) { await bAut.scrollIntoViewIfNeeded(); await bAut.tap(); passo(2); await p.waitForTimeout(1000); }
  const bloccata = t.dialoghi.some(d => /Prima di autorizzare/.test(d.msg)) && (await H.dump(t))['timesheets/WRK00001__2026_11_0'].workerConfirmed !== true;
  c('B17a', 'autorizzazione con giorni da sistemare (18 senza motivo, 20 senza uscita, 21 rovesciato)', 'rifiutata con l\'elenco (rev 25)', 'rifiutata ' + bloccata, bloccata);
  // si sistemano i tre giorni col tocco, poi si autorizza
  await selMot.count(); const m18 = p.locator('#mot-mot-18'); await m18.scrollIntoViewIfNeeded(); await m18.selectOption({ index: 2 }); passo(2); await p.waitForTimeout(700);
  await cella(20, 't1t').tap(); passo(); await p.keyboard.type('12:00'); passo(); await cella(21, 't1t').tap(); passo(); await p.keyboard.press('Control+A'); await p.keyboard.type('18:00'); passo(); await cella(22, 't1f').tap(); await p.waitForTimeout(500);
  // giorno 23: la sovrapposizione ha svuotato l'uscita della 2ª fascia e l'entrata 11:00 è rimasta a metà (rev 25: in rosso): si toglie
  await cella(23, 't2f').tap(); passo(); await p.keyboard.press('Control+A'); await p.keyboard.press('Delete'); passo(); await cella(22, 't1f').tap(); await p.waitForTimeout(900);
  if (!(await chk.isChecked().catch(() => true))) { await chk.tap(); passo(); }
  await bAut.scrollIntoViewIfNeeded(); await bAut.tap(); passo(2); await p.waitForTimeout(1200);
  const ts = (await H.dump(t))['timesheets/WRK00001__2026_11_0'];
  c('B17', 'autorizzazione del servizio dal telefono', 'workerConfirmed nel database', 'spunta ' + hoChk + ' · pulsante ' + hoAut + ' · workerConfirmed ' + ts.workerConfirmed, ts.workerConfirmed === true);
  // 14. uscita e rientro: tutto c'è ancora
  await p.evaluate(() => esci()); await p.waitForSelector('#app-login:not(.hide)'); passo();
  await p.fill('#email', W1.auth.email); await p.fill('#password', H.PWD); await p.click('#auth-btn'); await p.waitForSelector('#app-main:not(.hide)');
  await H.apriFoglio(t, 2026, 11, 0);
  const v16 = await cella(16, 't1t').inputValue(); const v17 = await cella(17, 'iF').inputValue();
  c('B18', 'dopo uscita e rientro', 'gli orari ci sono ancora', '16 t1t=' + v16 + ' · 17 iF=' + v17, v16 === '13:00' && v17 === '15:00');
  // 15. linea caduta su un mese nuovo (dicembre non bloccato: il blocco parte il 1/12)
  await t.page.evaluate(() => { ws.month = 12; ws.year = 2026; ws.si = 0; ws.view = 'foglio'; return renderWorker(); }); await p.waitForTimeout(800);
  await p.evaluate(() => { __fakefb.failWrites = true; });
  await scrivi(1, 't1f', '09:00'); await scrivi(1, 't1t', '12:00'); await cella(2, 't1f').tap(); await p.waitForTimeout(1500);
  const banda = await p.locator('#banda-salv').isVisible().catch(() => false);
  await p.evaluate(() => { __fakefb.failWrites = false; });
  await p.locator('#btn-save').tap(); await p.waitForTimeout(1500);
  const dic = (await H.dump(t))['timesheets/WRK00001__2026_12_0'];
  const bandaDopo = await p.locator('#banda-salv').isVisible().catch(() => false);
  c('B19', 'linea caduta e ripresa', 'banda rossa, poi 💾 salva e la banda sparisce', 'banda ' + banda + ' · dopo 💾 db ' + JSON.stringify(dic && dic.days && dic.days[1]) + ' · banda dopo ' + bandaDopo, banda && dic && dic.days[1] && dic.days[1].t1t === '12:00' && !bandaDopo);
  c('B20', 'passi totali', 'contati', 'accesso ' + passiAccesso + ' · dal login al foglio ' + passiApertura + ' · totale ' + passi, true);
  const e = await H.fine(t);
  c('B21', 'errori di pagina', '0', e.length + ' ' + e.join('|').slice(0, 200), e.length === 0);
  console.log('DIALOGHI', JSON.stringify(t.dialoghi.map(d => d.msg.slice(0, 90))));
  await browser.close();
  H.riepilogo('fo-audit-b-telefono');
})().catch(e => { console.error('ERRORE SCRIPT', e); process.exit(1); });
