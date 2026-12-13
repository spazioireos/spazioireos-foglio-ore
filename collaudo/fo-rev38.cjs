// fo-rev38 — «⬇️ Scarica Excel» della Vista d'insieme e «📥 Backup Excel» nello standard A4 di Christian (ExcelJS), 12/12/2026.
// Confronto con la rev 37 in /fo37/: gli stessi numeri, formato nuovo. SOLO DATI INVENTATI.
// Uso: NODE_PATH=/opt/node-tools/node_modules node collaudo/fo-rev38.cjs   (servono LibreOffice, pdfinfo, pdftotext, unzip)
const H = require('./fo-a00-comune.cjs');
const { c } = H;
const fs = require('fs'), path = require('path'), cp = require('child_process');
const STR = path.join(__dirname, '../../rendicontazione-usoint/collaudo/comune/.strumenti/node_modules/');
const EJ = require(STR + 'exceljs'), XLSX = require(STR + 'xlsx');
const U37 = H.URL.replace('/fo/', '/fo37/');
const ADM = H.u('ADMIN0001', H.ADMIN, 'admin', 'AMMINISTRAZIONE', 'PROVA');
const W1 = H.u('WRK00001', 'w1@esempio.it', 'worker', 'ROSSI', 'MARIO'), W2 = H.u('WRK00002', 'w2@esempio.it', 'worker', 'VERDI', 'LUCA');
const g = (a, b, extra) => Object.assign({ t1f: a, t1t: b }, extra || {});
const D = Object.assign({},
  H.ts('WRK00001', 2026, 10, 0, { 5: g('08:00', '12:00'), 6: g('09:00', '13:30', { iF: '14:00', iT: '15:00', mot: 'Formazione' }), 12: g('08:00', '11:00') }, { workerName: 'ROSSI MARIO', alunno: 'A.B.' }),
  H.ts('WRK00001', 2026, 11, 0, { 3: g('08:00', '12:00'), 4: g('08:00', '12:15', { perm: '1,5' }), 10: { absence: 'FERIE' }, 17: g('14:00', '18:00', { spole: '2' }) }, { workerName: 'ROSSI MARIO' }),
  H.ts('WRK00001', 2026, 11, 1, { 5: g('15:00', '17:30'), 10: { absence: 'FERIE' }, 18: g('15:00', '18:00') }, { workerName: 'ROSSI MARIO', mansione: 'Animatore', sede: 'Centro', comune: 'DESIO' }),
  H.ts('WRK00002', 2026, 11, 0, { 2: g('08:00', '14:00'), 9: g('08:00', '14:00', { nonImp: '1' }), 23: g('09:00', '12:30') }, { workerName: 'VERDI LUCA' }));
const RVF = H.REV.split(' ')[0] + H.REV.split(' ')[1]; // «rev39»: la revisione nei nomi dei file si legge dal file (attesa aggiornata, non aggirata)
const OUT = path.join(H.OUT || path.join(__dirname, 'out'), 'rev38'); fs.mkdirSync(OUT, { recursive: true });
async function apri(browser, url, tag) { const t = await H.apri(browser, H.seme('r38-' + tag, [ADM, W1, W2], D), { url, oggi: '2026-12-12T09:00:00' }); await H.entra(t, ADM.auth.email); return t; }
async function insieme(t, per, y, m) { await t.page.evaluate(([per, y, m]) => { as.view = 'insieme'; as.viPer = per; as.year = y; as.month = m; return renderAdmin(); }, [per, y, m]); await t.page.waitForTimeout(1500); }
async function scarica(t, fn, nome) { const [dl] = await Promise.all([t.page.waitForEvent('download', { timeout: 30000 }), t.page.evaluate(fn)]); const f = path.join(OUT, nome + ' - ' + dl.suggestedFilename()); await dl.saveAs(f); return { f, nome: dl.suggestedFilename() }; }
function pdf(file) {
  const dir = path.join(OUT, 'pdf'); fs.mkdirSync(dir, { recursive: true });
  cp.execSync(`soffice --headless --convert-to pdf --outdir "${dir}" "${file}"`, { stdio: 'ignore' });
  const f = path.join(dir, path.basename(file).replace(/\.xlsx$/, '.pdf'));
  const info = cp.execSync(`pdfinfo "${f}"`).toString();
  return { pagine: +(info.match(/Pages:\s+(\d+)/) || [0, 0])[1], formato: (info.match(/Page size:\s+([^\n]+)/) || ['', ''])[1], txt: cp.execSync(`pdftotext -layout "${f}" -`).toString(), f };
}
const righe = ws => { const a = []; ws.eachRow({ includeEmpty: false }, r => a.push(r.values.slice(1).map(v => (v && v.richText) ? v.richText.map(x => x.text).join('') : v))); return a; };
const n2 = v => (typeof v === 'number' ? Math.round(v * 100) / 100 : (v === '' || v == null ? 0 : v));
(async () => {
  const browser = await H.chromium.launch(); let errori = [];
  // rev 37: i numeri di riferimento
  const t0 = await apri(browser, U37, 'r37'); await insieme(t0, 'mese', 2026, 11);
  const v37 = await scarica(t0, () => exportInsieme(), 'r37'); const wb37 = XLSX.readFile(v37.f); const a37 = XLSX.utils.sheet_to_json(wb37.Sheets[wb37.SheetNames[0]], { header: 1 });
  await t0.page.evaluate(() => { as.view = 'list'; return renderAdmin(); }); await t0.page.waitForTimeout(800);
  const b37 = await (async () => { const [dl] = await Promise.all([t0.page.waitForEvent('download', { timeout: 30000 }), t0.page.click('button:has-text("Backup Excel")')]); const f = path.join(OUT, 'r37 - ' + dl.suggestedFilename()); await dl.saveAs(f); return f; })();
  const wbB37 = XLSX.readFile(b37);
  c('K00', 'rev 37: Excel della Vista con un foglio solo, senza impostazioni di stampa', '1 foglio · nessun pageSetup', wb37.SheetNames.join(',') + ' · ' + (/pageSetup/.test(cp.execSync(`unzip -p "${v37.f}" xl/worksheets/sheet1.xml`).toString()) ? 'pageSetup' : 'nessun pageSetup'), wb37.SheetNames.length === 1);
  errori = errori.concat(await H.fine(t0));
  const t = await apri(browser, H.URL, 'r38'); const p = t.page;
  const r = await p.evaluate(() => document.body.innerText);
  c('K01', 'Targhetta rev 38', H.REV, (r.match(/rev \d+ · \d\d[a-z]{3}\d\d/) || [''])[0], r.includes(H.REV));
  await insieme(t, 'mese', 2026, 11);
  const v = await scarica(t, () => exportInsieme(), 'r38');
  const wb = new EJ.Workbook(); await wb.xlsx.readFile(v.f); const s1 = wb.getWorksheet('Ore per mese'), s2 = wb.getWorksheet('Voci del periodo');
  const ps = s1 && s1.pageSetup;
  c('K02', 'Vista d\'insieme: nome, due fogli, A4, 1 pagina in larghezza, intestazione ripetuta, autore Christian', 'Vista d\'insieme - Novembre 2026 - 12dic26 - rev38 - HH.MM.xlsx · Ore per mese + Voci del periodo · 9 · 1×0',
    v.nome + ' · ' + wb.worksheets.map(x => x.name).join(' + ') + ' · ' + (ps && [ps.paperSize, ps.fitToWidth + '×' + ps.fitToHeight, ps.printTitlesRow, wb.creator].join(' · ')),
    new RegExp("^Vista d'insieme - Novembre 2026 - 12dic26 - " + RVF + " - \\d\\d\\.\\d\\d\\.xlsx$").test(v.nome) && s1 && s2 && ps.paperSize === 9 && ps.fitToPage && ps.fitToWidth === 1 && ps.fitToHeight === 0 && /^\d+:\d+$/.test(ps.printTitlesRow) && wb.creator === 'Christian' && s2.pageSetup.paperSize === 9);
  // stessi numeri della rev 37, riga per riga (operatore + servizio)
  const h37 = a37[0]; const ix = k => h37.indexOf(k);
  const V = righe(s2); const hV = V.find(x => x.includes('TOTALE ORE')); const iv = k => hV.indexOf(k);
  const cmp = [['TOTALE ORE', 'TOTALE ORE'], ['Ordinarie', 'Ordinarie'], ['Indirette', 'Indirette'], ['Assenze (gg)', 'Assenze (gg)'], ['Permessi (h)', 'Permessi (h)'], ['Spole (n.)', 'Spole (n.)'], ['Pause pranzo (n.)', 'Pause pranzo (n.)'], ['Non imput. (gg)', 'Non imput. (gg)']];
  let diff = [], nr = 0;
  a37.slice(1).forEach(x => { const y = V.find(z => z[0] === x[0] && z[1] === x[1]); if (!y) { diff.push(x[0] + ' ' + x[1] + ' manca'); return; } nr++;
    cmp.forEach(([k37, k38]) => { if (n2(x[ix(k37)]) !== n2(y[iv(k38)])) diff.push(x[0] + ' ' + x[1] + ' ' + k37 + ': ' + x[ix(k37)] + ' → ' + y[iv(k38)]); }); });
  c('K03', 'Foglio «Voci del periodo»: per ogni operatore e servizio gli stessi numeri della rev 37 (8 colonne)', nr + ' righe, 0 differenze', nr + ' righe · ' + diff.length + ' differenze ' + diff.slice(0, 3).join(' | '), nr === a37.length - 1 && nr === 3 && diff.length === 0);
  const M = righe(s1); const hM = M.find(x => x.includes('TOTALE ORE')); const iT = hM.indexOf('TOTALE ORE');
  const sub = M.find(x => x[0] === 'Totale ROSSI MARIO'), gen = M.find(x => x[0] === 'TOTALE GENERALE');
  const rossi = M.filter(x => x[0] === 'ROSSI MARIO').reduce((s, x) => s + x[iT], 0), tutti = M.filter(x => /^(ROSSI MARIO|VERDI LUCA)$/.test(x[0])).reduce((s, x) => s + x[iT], 0);
  c('K04', 'Totale per operatore (solo con più servizi) e TOTALE GENERALE = somma delle righe', 'ROSSI ' + n2(rossi) + ' · generale ' + n2(tutti) + ' · nessun totale per VERDI', (sub && sub[iT]) + ' · ' + (gen && gen[iT]) + ' · ' + !!M.find(x => x[0] === 'Totale VERDI LUCA'),
    sub && n2(sub[iT]) === n2(rossi) && gen && n2(gen[iT]) === n2(tutti) && !M.find(x => x[0] === 'Totale VERDI LUCA'));
  const P1 = pdf(v.f);
  c('K05', 'Vista (mese) come pagine stampate: A4, titolo, totali, i due fogli', 'A4 · Vista d\'insieme — Novembre 2026 · TOTALE GENERALE', P1.pagine + ' p. · ' + P1.formato, /A4/.test(P1.formato) && /Vista d'insieme — Novembre 2026/.test(P1.txt) && (P1.txt.match(/TOTALE GENERALE/g) || []).length === 2);
  await insieme(t, 'civile', 2026, 11);
  const vc = await scarica(t, () => exportInsieme(), 'civ'); const wbc = new EJ.Workbook(); await wbc.xlsx.readFile(vc.f); const sc = wbc.getWorksheet('Ore per mese');
  const P2 = pdf(vc.f);
  c('K06', 'Vista anno civile 2026: «Ore per mese» orizzontale, 12 mesi interi su una pagina in larghezza', 'landscape · Gen…Dic · A4', sc.pageSetup.orientation + ' · ' + P2.pagine + ' p. · ' + P2.formato, sc.pageSetup.orientation === 'landscape' && /Gen/.test(P2.txt) && /Dic/.test(P2.txt) && /A4/.test(P2.formato) && /Anno civile 2026/.test(P2.txt));
  // Backup Excel
  await p.evaluate(() => { as.view = 'list'; return renderAdmin(); }); await p.waitForTimeout(800);
  const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 30000 }), p.click('button:has-text("Backup Excel")')]);
  const fb = path.join(OUT, 'r38 - ' + dl.suggestedFilename()); await dl.saveAs(fb);
  const wbB = new EJ.Workbook(); await wbB.xlsx.readFile(fb);
  const sR = wbB.worksheets.find(x => /ROSSI/.test(x.name));
  c('K07', 'Backup Excel: nome, un foglio per operatore, A4 orizzontale, 1 pagina in larghezza, intestazione ripetuta', 'Foglio Ore - 12dic26 - rev38 - HH.MM.xlsx · ROSSI MARIO + VERDI LUCA · landscape',
    dl.suggestedFilename() + ' · ' + wbB.worksheets.map(x => x.name).join(' + ') + ' · ' + (sR && [sR.pageSetup.orientation, sR.pageSetup.fitToWidth, sR.pageSetup.printTitlesRow].join(' · ')),
    new RegExp("^Foglio Ore - 12dic26 - " + RVF + " - \\d\\d\\.\\d\\d\\.xlsx$").test(dl.suggestedFilename()) && wbB.worksheets.length === 2 && sR && sR.pageSetup.orientation === 'landscape' && sR.pageSetup.fitToWidth === 1 && /^\d+:\d+$/.test(sR.pageSetup.printTitlesRow));
  // stessi TOTALI della rev 37
  const tot37 = []; wbB37.SheetNames.forEach(n => XLSX.utils.sheet_to_json(wbB37.Sheets[n], { header: 1 }).forEach(x => { if (x[1] === 'TOTALI') tot37.push(n + ':' + x[x.length - 1]); }));
  const tot38 = []; wbB.worksheets.forEach(w => righe(w).forEach(x => { if (x[1] === 'TOTALI') tot38.push(w.name + ':' + x[20]); }));
  c('K08', 'Backup Excel: le righe TOTALI di ogni mese e servizio uguali alla rev 37', tot37.join(' · '), tot38.join(' · '), tot37.length === 4 && tot37.join() === tot38.join());
  const xml = cp.execSync(`unzip -p "${fb}" xl/worksheets/sheet1.xml`).toString();
  c('K09', 'Backup Excel: ogni mese e ogni servizio su una pagina nuova (ROSSI: ottobre, novembre 1°, novembre 2° → 2 salti)', '2 salti', (xml.match(/<brk /g) || []).length, (xml.match(/<brk /g) || []).length === 2);
  const PB = pdf(fb);
  c('K10', 'Backup come pagine stampate: A4, intestazione e TOTALI, ottobre e novembre su pagine distinte', 'A4 · ≥3 pagine · Ottobre 2026 · Novembre 2026', PB.pagine + ' p. · ' + PB.formato, /A4/.test(PB.formato) && PB.pagine >= 3 && /Ottobre 2026/.test(PB.txt) && /Novembre 2026/.test(PB.txt) && /Motivazione 1/.test(PB.txt) && /TOTALI/.test(PB.txt));
  c('K11', 'Date dentro i file in gg/mm/aa (kng, punto 8)', 'Dati al 12/12/26', (righe(s1).find(x => /Dati al/.test(String(x[0]))) || [''])[0], /Dati al 12\/12\/26 /.test((righe(s1).find(x => /Dati al/.test(String(x[0]))) || [''])[0]));
  errori = errori.concat(await H.fine(t));
  c('K12', 'Nessun errore di pagina', '0', errori.length, errori.length === 0, errori.join(' | '));
  await browser.close(); H.riepilogo('fo-rev38');
})().catch(e => { console.error(e); process.exit(1); });
