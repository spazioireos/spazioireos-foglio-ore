// fo-rev37 — operatori light dell'editor (Christian, 12/12/2026): «💾 Salva» con lo stato del salvataggio, avviso uscendo
// («Esci» e chiusura della pagina) con ore non salvate, «📥 Excel» → «📥 Report excel», «🔎 Query» → «🔎 Filtri», Report excel
// nello standard A4 (ExcelJS) con importi e note, importi e note nella Stampa A4. Confronto con la rev 36 in /fo36/.
// SOLO DATI INVENTATI. Uso: NODE_PATH=/opt/node-tools/node_modules node collaudo/fo-rev37.cjs
// Serve LibreOffice (soffice) e pdfinfo/pdftotext per controllare i file come pagine stampate.
const H = require('./fo-a00-comune.cjs');
const { c } = H;
const fs = require('fs'), path = require('path'), cp = require('child_process');
const EJ = require(path.join(__dirname, '../../rendicontazione-usoint/collaudo/comune/.strumenti/node_modules/exceljs'));
const U36 = H.URL.replace('/fo/', '/fo36/');
const ED = H.u('EDT00001', 'editor@esempio.it', 'editor', 'EDITORI', 'ELIO');
const L = {
  'lightsheets/L1': { editorUid: 'EDT00001', editorName: 'EDITORI ELIO', name: 'ROSSI MARIO', ruolo: 'Insegnante/Istruttore', retrib: 'Retribuito', materia: 'MUSICA', comune: 'MILANO', sede: 'VIA ALFA 1', hours: { 2026: { 9: 4, 10: 5.5 }, 2027: { 0: 3 } }, skip: {},
    importi: { 2026: { ora: 22.5, forf: 1234.56, note: 'PAGATO CON BONIFICO' } } },
  'lightsheets/L2': { editorUid: 'EDT00001', editorName: 'EDITORI ELIO', name: 'BIANCHI ANNA', ruolo: 'Impiegato', retrib: 'Volontario', materia: '', comune: 'DESIO', sede: 'VIA BETA 2', hours: { 2026: { 9: 6 } }, skip: {} },
};
const OUT = path.join(H.OUT || path.join(__dirname, 'out'), 'rev37'); fs.mkdirSync(OUT, { recursive: true });
async function apri(browser, url, tag, Lw) {
  const t = await H.apri(browser, H.seme('r37-' + tag, [ED], L), { viewport: { width: Lw || 1280, height: 900 }, url, oggi: '2026-12-12T09:00:00' });
  await H.entra(t, ED.auth.email); return t;
}
async function editorLight(t, sy) { const p = t.page; await p.evaluate(sy => { ws.view = 'light'; ls.schoolYear = sy || 2026; return renderWorker(); }, sy); await p.waitForSelector('input[data-row]'); await p.waitForTimeout(300); }
const ore = async (t, id) => { const d = await H.dump(t); const k = Object.keys(d).find(x => x.endsWith('lightsheets/' + id)); return (d[k] || {}).hours || {}; };
const stato = p => p.evaluate(() => { const x = document.querySelector('.ls-stato-in'); return x ? x.textContent : ''; });
const cella = (p, i) => p.locator('input[data-row]').nth(i);
const guasto = (p, on) => p.evaluate(on => { window.__fakefb = Object.assign(window.__fakefb || {}, { failWrites: on }); }, on);
function pdf(file) {
  const dir = path.join(OUT, 'pdf'); fs.mkdirSync(dir, { recursive: true });
  cp.execSync(`soffice --headless --convert-to pdf --outdir "${dir}" "${file}"`, { stdio: 'ignore' });
  const f = path.join(dir, path.basename(file).replace(/\.xlsx$/, '.pdf'));
  const info = cp.execSync(`pdfinfo "${f}"`).toString(); const txt = cp.execSync(`pdftotext -layout "${f}" -`).toString();
  return { pagine: +(info.match(/Pages:\s+(\d+)/) || [0, 0])[1], formato: (info.match(/Page size:\s+([^\n]+)/) || ['', ''])[1], txt, f };
}
(async () => {
  const browser = await H.chromium.launch(); let errori = [];
  { const t = await apri(browser, U36, 'e36'); await editorLight(t); const r = await t.page.evaluate(() => document.body.innerText);
    c('J00', 'rev 36: nessun 💾 Salva nella pagina light; pulsanti «📥 Excel» e «🔎 Query»', 'senza 💾 · Excel · Query', (/💾 Salva le ore/.test(r) ? '💾' : 'senza 💾') + ' · ' + (/📥 Excel/.test(r) ? 'Excel' : '-') + ' · ' + (/🔎 Query/.test(r) ? 'Query' : '-'), !/💾 Salva le ore/.test(r) && /📥 Excel/.test(r) && /🔎 Query/.test(r));
    errori = errori.concat(await H.fine(t)); }
  { const t = await apri(browser, H.URL, 'e'); const p = t.page; await editorLight(t);
    const r = await p.evaluate(() => document.body.innerText);
    c('J01', 'Targhetta rev 37', H.REV, (r.match(/rev \d+ · \d\d[a-z]{3}\d\d/) || [''])[0], r.includes(H.REV));
    c('J02', 'Pulsanti «📥 Report excel» e «🔎 Filtri» (niente «📥 Excel» o «Query»)', 'Report excel · Filtri', (/📥 Report excel/.test(r) ? 'Report excel' : '-') + ' · ' + (/🔎 Filtri/.test(r) ? 'Filtri' : '-') + (/Query|📥 Excel\b/.test(r) ? ' · RESTA Query/Excel' : ''), /📥 Report excel/.test(r) && /🔎 Filtri/.test(r) && !/Query/.test(r) && !/📥 Excel\b/.test(r));
    await p.click('#led-qbtn'); await p.waitForTimeout(300);
    const q = await p.evaluate(() => document.getElementById('led-query').innerText + ' | ' + document.getElementById('led-qbtn').textContent);
    c('J03', 'Riquadro dei filtri: titolo, pulsante di chiusura e Report excel', '🔎 Filtri sulle ore… · ✕ Chiudi i filtri · 📥 Report excel', q.slice(0, 80) + ' … ' + q.slice(-20), /🔎 Filtri sulle ore degli operatori light/.test(q) && /✕ Chiudi i filtri/.test(q) && /📥 Report excel/.test(q) && !/query/i.test(q));
    const sb = await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => x.textContent.trim() === '💾 Salva le ore'); if (!b) return null; const r = b.getBoundingClientRect(), cs = getComputedStyle(b); return cs.backgroundColor + ' ' + Math.round(r.height); });
    /* dalla rev 44 il pulsante principale del salvataggio è rosso vivo (#e10600) con la scritta gialla: attesa aggiornata, non aggirata */
    c('J04', 'Pulsante «💾 Salva le ore» nella testata (rosso dalla rev 44), stato «✓ Tutto salvato»', 'rgb(225, 6, 0) · ✓ Tutto salvato', sb + ' · ' + await stato(p), sb && /rgb\(225, 6, 0\)/.test(sb) && /✓ Tutto salvato/.test(await stato(p)));
    // BIANCHI è la prima riga (ordine alfabetico): SET 2026 = colonna 0
    await cella(p, 1).click(); await p.keyboard.press('Control+A'); await p.keyboard.type('7'); await p.waitForTimeout(2300);
    const s1 = await stato(p);
    t.risposte.push(true); const d0 = t.dialoghi.length;
    await p.click('button:text-is("💾 Salva le ore")'); await p.waitForTimeout(900);
    let h = await ore(t, 'L2');
    c('J05', 'Mentre scrive: «✏️ Modifiche da salvare…»; 💾 Salva → salvato, «✅ Tutto salvato.»', '✏️… · 7 · ✅', s1 + ' · ' + JSON.stringify(h) + ' · ' + t.dialoghi.slice(d0).map(x => x.msg).join('|'), /Modifiche da salvare/.test(s1) && h[2026][10] === 7 && t.dialoghi.slice(d0).some(x => /Tutto salvato/.test(x.msg)) && /✓ Tutto salvato \(alle/.test(await stato(p)));
    await guasto(p, true);
    const d1 = t.dialoghi.length; await cella(p, 2).click(); await p.keyboard.press('Control+A'); await p.keyboard.type('2,5'); await p.keyboard.press('Tab'); await p.waitForTimeout(800);
    h = await ore(t, 'L2'); const bs = await cella(p, 2).evaluate(x => x.style.boxShadow);
    c('J06', 'Linea caduta: avviso «Ore NON salvate», casella con cornice rossa, stato rosso, database invariato', 'avviso · cornice · ⚠️ … · nov assente', t.dialoghi.slice(d1).map(x => x.msg).join('|').slice(0, 40) + ' · ' + bs + ' · ' + await stato(p) + ' · ' + JSON.stringify(h[2026]),
      t.dialoghi.slice(d1).some(x => /Ore NON salvate/.test(x.msg)) && /220, 38, 38|dc2626/.test(bs) && /Ore NON salvate/.test(await stato(p)) && h[2026][11] === undefined);
    await editorLight(t); const v = await cella(p, 2).evaluate(x => x.value + ' ' + x.style.boxShadow);
    c('J07', 'Ridisegnando la pagina l\'ora non salvata resta a video con la cornice rossa', '2,50 · cornice', v, /^2,50 .*(220, 38, 38|dc2626)/.test(v));
    const bu = await p.evaluate(() => { const e = new Event('beforeunload', { cancelable: true }); window.dispatchEvent(e); return e.defaultPrevented; });
    c('J08', 'Chiudendo la pagina con ore non salvate il browser chiede conferma', 'true', bu, bu === true);
    t.risposte.push(false); const d2 = t.dialoghi.length;
    await p.click('button:has-text("Esci")'); await p.waitForTimeout(9500);
    const dentro = await p.evaluate(() => !document.getElementById('app-main').classList.contains('hide'));
    const dm = t.dialoghi.slice(d2).map(x => x.msg).join('|');
    c('J09', '«Esci» con ore non salvate: domanda «ORE NON SALVATE (operatori light)… LE PERDI»; ANNULLA resta dentro', 'domanda · dentro', dm.slice(0, 70) + ' · ' + (dentro ? 'dentro' : 'uscito'), /ORE NON SALVATE \(operatori light\)/.test(dm) && /LE PERDI/.test(dm) && dentro);
    await guasto(p, false); const d3 = t.dialoghi.length;
    await p.click('button:text-is("💾 Salva le ore")'); await p.waitForTimeout(900);
    h = await ore(t, 'L2'); const bs2 = await cella(p, 2).evaluate(x => x.style.boxShadow);
    c('J10', 'Tornata la linea, 💾 Salva rimanda l\'ora: nel database, cornice tolta, «✅ Tutto salvato.»', '2.5 · senza cornice · ✅', JSON.stringify(h[2026]) + ' · ' + (bs2 || 'nessuna') + ' · ' + t.dialoghi.slice(d3).map(x => x.msg).join('|'), h[2026][11] === 2.5 && !bs2 && t.dialoghi.slice(d3).some(x => /Tutto salvato/.test(x.msg)));
    await guasto(p, true); await cella(p, 3).click(); await p.keyboard.press('Control+A'); await p.keyboard.type('1'); await p.keyboard.press('Tab'); await p.waitForTimeout(700);
    await guasto(p, false); await p.evaluate(() => window.dispatchEvent(new Event('online'))); await p.waitForTimeout(2600);
    h = await ore(t, 'L2');
    c('J11', 'Linea caduta e poi tornata: l\'ora riparte da sola (evento «online»)', 'DIC 2026 = 1 · ✓', JSON.stringify(h[2026]) + ' · ' + await stato(p), h[2026][12] === 1 && /✓ Tutto salvato/.test(await stato(p)));
    const bu2 = await p.evaluate(() => { const e = new Event('beforeunload', { cancelable: true }); window.dispatchEvent(e); return e.defaultPrevented; });
    c('J12', 'Senza ore in sospeso la chiusura della pagina non chiede niente', 'false', bu2, bu2 === false);
    const w0 = (await H.scritture(t)).length; await cella(p, 0).click(); await p.keyboard.press('Tab'); await p.waitForTimeout(500);
    c('J13', 'Entrare e uscire da una casella senza scrivere: nessuna scrittura', w0 + '', (await H.scritture(t)).length, (await H.scritture(t)).length === w0);
    // Report excel del riepilogo
    const [dl] = await Promise.all([p.waitForEvent('download'), p.click('button:has-text("📥 Report excel") >> nth=0')]);
    const fx = path.join(OUT, dl.suggestedFilename()); await dl.saveAs(fx);
    c('J14', 'Nome del Report excel secondo la convenzione', 'Report ore light - tutti - as 2026-2027 - 12dic26 - rev37 - HH.MM.xlsx', dl.suggestedFilename(), new RegExp('^Report ore light - tutti - as 2026-2027 - 12dic26 - ' + H.REV.replace(/^rev (\d+).*$/, 'rev$1') + ' - \\d\\d\\.\\d\\d\\.xlsx$').test(dl.suggestedFilename()));
    const wb = new EJ.Workbook(); await wb.xlsx.readFile(fx); const w1 = wb.getWorksheet('Ore light'), w2 = wb.getWorksheet('Importi e note');
    const ps = w1 && w1.pageSetup;
    c('J15', 'Impostazioni di stampa: A4 orizzontale, 1 pagina in larghezza, intestazione ripetuta, centrato; autore Christian', '9 · landscape · 1×0 · righe intestazione · centrato · Christian',
      ps && [ps.paperSize, ps.orientation, ps.fitToWidth + '×' + ps.fitToHeight, ps.printTitlesRow, ps.horizontalCentered, wb.creator].join(' · '),
      ps && ps.paperSize === 9 && ps.orientation === 'landscape' && ps.fitToPage && ps.fitToWidth === 1 && ps.fitToHeight === 0 && /^\d+:\d+$/.test(ps.printTitlesRow) && ps.horizontalCentered && wb.creator === 'Christian');
    const val = []; w1.eachRow(rw => val.push(rw.values.slice(1).map(x => (x && x.richText) ? x.richText.map(y => y.text).join('') : x).join('|')));
    const rRossi = val.find(x => /^MUSICA\|/.test(x)) || '', tot = val.find(x => /^TOTALE GENERALE/.test(x)) || '';
    c('J16', 'Numeri: ROSSI (SET 4, OTT 5,5, GEN 3 = 12,5) e totale generale (BIANCHI 6+7+2,5+1 = 16,5 → 29)', 'MUSICA … 12.5 · TOTALE GENERALE 10|12.5|2.5|1|3|(mesi vuoti senza 0)… 29', rRossi + ' · ' + tot, /\|4\|5\.5\|\|\|3\|/.test(rRossi) && /\|12\.5$/.test(rRossi) && /\|29$/.test(tot) && /\|10\|12\.5\|2\.5\|1\|3\|\|/.test(tot));
    const imp = []; w2.eachRow(rw => imp.push(rw.values.slice(1).join('|')));
    let fmt; w2.eachRow(rw => { if (rw.getCell(1).value === 'ROSSI MARIO') fmt = rw.getCell(3).numFmt; });
    c('J17', 'Foglio «Importi e note»: ROSSI 22,50 € · 1.234,56 € · nota, formato in euro', 'ROSSI MARIO|MUSICA|22.5|1234.56|PAGATO CON BONIFICO · € #,##0.00', (imp.find(x => /ROSSI MARIO/.test(x)) || '') + ' · ' + fmt, imp.some(x => x === 'ROSSI MARIO|MUSICA|22.5|1234.56|PAGATO CON BONIFICO') && /€/.test(fmt));
    const P1 = pdf(fx);
    c('J18', 'Come pagine stampate (LibreOffice): A4, intestazione e totale presenti, colonne intere', 'A4 · ≥2 pagine · titolo · TOTALE GENERALE · Ago 2027', P1.pagine + ' pagine · ' + P1.formato, /A4/.test(P1.formato) && P1.pagine >= 2 && /Riepilogo ore operatori light/.test(P1.txt) && /TOTALE GENERALE/.test(P1.txt) && /Ago\s*2027/.test(P1.txt) && /Importi e note/.test(P1.txt));
    // Report excel dei filtri
    const [dl2] = await Promise.all([p.waitForEvent('download'), p.click('#led-query >> button:has-text("📥 Report excel")')]);
    const fx2 = path.join(OUT, dl2.suggestedFilename()); await dl2.saveAs(fx2);
    const wb2 = new EJ.Workbook(); await wb2.xlsx.readFile(fx2); const s2 = wb2.worksheets[0];
    const P2 = pdf(fx2);
    c('J19', 'Report excel dei filtri: nome, foglio «Filtri in corso», A4 e totale', 'Filtri ore light - 12dic26 - rev37 - HH.MM.xlsx · Filtri in corso · A4 · TOTALE',
      dl2.suggestedFilename() + ' · ' + s2.name + ' · ' + P2.formato + ' · ' + P2.pagine + ' p.', new RegExp('^Filtri ore light - 12dic26 - ' + H.REV.replace(/^rev (\d+).*$/, 'rev$1') + ' - \\d\\d\\.\\d\\d\\.xlsx$').test(dl2.suggestedFilename()) && s2.name === 'Filtri in corso' && s2.pageSetup.paperSize === 9 && s2.pageSetup.fitToWidth === 1 && /A4/.test(P2.formato) && /TOTALE/.test(P2.txt) && /Filtri sulle ore degli operatori light/.test(P2.txt));
    // Stampa A4 con importi e note
    const [pop] = await Promise.all([p.waitForEvent('popup'), p.evaluate(() => { window.print = () => {}; return printLightA4(); })]);
    await pop.waitForLoadState(); const st = await pop.evaluate(() => document.body.innerText); await pop.close().catch(() => {});
    c('J20', 'Stampa A4: tabella «Importi e note — Anno scolastico 2026-2027» con € 22,50 · € 1.234,56 · nota', 'presente', /Importi e note — Anno scolastico 2026-2027/.test(st) + ' · ' + /€ 22,50/.test(st) + ' · ' + /€ 1\.234,56/.test(st) + ' · ' + /PAGATO CON BONIFICO/.test(st), /Importi e note — Anno scolastico 2026-2027/.test(st) && /€ 22,50/.test(st) && /€ 1\.234,56/.test(st) && /PAGATO CON BONIFICO/.test(st));
    await p.screenshot({ path: path.join(OUT, 'editor-1280.png') });
    // Esci senza niente in sospeso
    const d4 = t.dialoghi.length; await p.click('button:has-text("Esci")'); await p.waitForTimeout(1200);
    const fuori = await p.evaluate(() => document.getElementById('app-main').classList.contains('hide'));
    c('J21', '«Esci» senza ore in sospeso: nessuna domanda, esce', '0 domande · uscito', (t.dialoghi.length - d4) + ' · ' + (fuori ? 'uscito' : 'dentro'), t.dialoghi.length === d4 && fuori);
    errori = errori.concat(await H.fine(t)); }
  { const t = await apri(browser, H.URL, 'esc'); const p = t.page; await editorLight(t);
    await guasto(p, true); await cella(p, 1).click(); await p.keyboard.press('Control+A'); await p.keyboard.type('3'); await p.keyboard.press('Tab'); await p.waitForTimeout(700);
    t.risposte.push(true); await p.click('button:has-text("Esci")'); await p.waitForTimeout(9500);
    const fuori = await p.evaluate(() => document.getElementById('app-main').classList.contains('hide'));
    c('J22', '«Esci» con ore non salvate e OK: esce (scelta dell\'utente)', 'uscito', fuori ? 'uscito' : 'dentro', fuori);
    errori = errori.concat(await H.fine(t)); }
  { const t = await apri(browser, H.URL, 'tel', 390); const p = t.page; await editorLight(t);
    const m = await p.evaluate(() => ({ w: document.documentElement.scrollWidth, s: [...document.querySelectorAll('button')].some(b => b.textContent.trim() === '💾 Salva le ore' && b.getBoundingClientRect().right <= 390), st: !!document.querySelector('.ls-stato-in') }));
    await p.screenshot({ path: path.join(OUT, 'editor-390.png'), fullPage: false });
    c('J23', '390px: niente scorrimento laterale della pagina, 💾 Salva e stato visibili', '390 · sì · sì', m.w + ' · ' + m.s + ' · ' + m.st, m.w <= 390 && m.s && m.st);
    errori = errori.concat(await H.fine(t)); }
  c('J24', 'Nessun errore di pagina', '0', errori.length, errori.length === 0, errori.join(' | '));
  await browser.close(); H.riepilogo('fo-rev37');
})().catch(e => { console.error(e); process.exit(1); });
