// fo-rev36 — operatori light: «Importo orario lordo», «Importo forfettario lordo», «Altre note» per ANNO SCOLASTICO, nella riga dell'editor e nella
// scheda «Modifica ore» dell'admin (Christian, 12/12/2026). Confronto con la rev 35 in /fo35/. SOLO DATI INVENTATI.
// Uso: NODE_PATH=/opt/node-tools/node_modules node collaudo/fo-rev36.cjs
const H = require('./fo-a00-comune.cjs');
const { c } = H;
const U35 = H.URL.replace('/fo/', '/fo35/');
const ADM = H.u('ADMIN0001', H.ADMIN, 'admin', 'AMMINISTRAZIONE', 'PROVA');
const ED = H.u('EDT00001', 'editor@esempio.it', 'editor', 'EDITORI', 'ELIO');
const L = {
  'lightsheets/L1': { editorUid: 'EDT00001', editorName: 'EDITORI ELIO', name: 'ROSSI MARIO', ruolo: 'Insegnante/Istruttore', retrib: 'Retribuito', materia: 'MUSICA', comune: 'MILANO', sede: 'VIA ALFA 1', hours: { 2026: { 9: 2.5, 10: 3 }, 2027: { 0: 4 } }, skip: {},
    importi: { 2025: { ora: 18, note: 'ANNO PRIMA' } } },
  'lightsheets/L2': { editorUid: 'EDT00001', editorName: 'EDITORI ELIO', name: 'BIANCHI ANNA', ruolo: 'Impiegato', retrib: 'Volontario', materia: '', comune: 'DESIO', sede: 'VIA BETA 2', hours: { 2026: { 9: 6 } }, skip: {} }
};
async function apri(browser, url, chi, tag, Lw) {
  const t = await H.apri(browser, H.seme('r36-' + tag, [ADM, ED], L), { viewport: { width: Lw || 1280, height: 900 }, url, oggi: '2026-12-12T09:00:00' });
  await H.entra(t, chi.auth.email); return t;
}
async function editorLight(t, sy) { const p = t.page; await p.evaluate(sy => { ws.view = 'light'; ls.schoolYear = sy || 2026; return renderWorker(); }, sy); await p.waitForSelector('input[data-row]'); await p.waitForTimeout(300); }
async function adminLight(t, y, from, to) { const p = t.page; await p.evaluate(([y, f, tt]) => { as.view = 'light'; as.lightYear = y; as.lightFrom = f; as.lightTo = tt; return renderAdmin(); }, [y, from, to]); await p.waitForTimeout(1200); }
const db = async t => (await H.dump(t));
const imp = (d, id) => { const k = Object.keys(d).find(x => x.endsWith('lightsheets/' + id)); return ((d[k] || {}).importi) || {}; };
const box = (p, i) => p.evaluate(i => { const b = document.querySelectorAll('.limp')[i]; if (!b) return null; return { t: b.innerText.replace(/\s+/g, ' '), v: [...b.querySelectorAll('input')].map(x => x.value) }; }, i);
async function scrivi(p, sel, testo) { await p.click(sel); await p.keyboard.press('Control+A'); await p.keyboard.type(testo); await p.keyboard.press('Tab'); await p.waitForTimeout(500); }
(async () => {
  const browser = await H.chromium.launch(); let errori = [];
  { const t = await apri(browser, U35, ED, 'e35'); await editorLight(t); const n = await t.page.locator('.limp').count();
    c('I00', 'rev 35: nessuna casella di importi o note', '0', n, n === 0); await H.fine(t); }
  { const t = await apri(browser, H.URL, ED, 'e'); const p = t.page; await editorLight(t, 2026);
    const r = await p.evaluate(() => document.body.innerText);
    c('I01', 'Targhetta rev 36', H.REV, (r.match(/rev \d+ · \d\d[a-z]{3}\d\d/) || [''])[0], r.includes(H.REV));
    const b0 = await box(p, 0), b1 = await box(p, 1);
    c('I02', 'Una riga per scheda con l\'anno scolastico 2026-2027 e le tre caselle vuote', '2 righe · Anno scolastico 2026-2027 · Importo orario lordo · Importo forfettario lordo · Altre note (0/200)', JSON.stringify([b0, b1]),
      b0 && b1 && /Anno scolastico 2026-2027/.test(b0.t) && /Importo orario lordo/.test(b0.t) && /Importo forfettario lordo/.test(b0.t) && /Altre note \(0\/200\)/.test(b0.t) && b0.v.every(x => x === ''));
    const st = await p.evaluate(() => { const i = document.querySelector('.limp input.limp-eur'); const cs = getComputedStyle(i); return cs.backgroundColor + ' ' + cs.borderTopColor + ' ' + cs.height; });
    c('I03', 'Caselle giallino con cornice ambra, alte almeno 34px', 'rgb(255, 253, 231) rgb(245, 158, 11) ≥34px', st, /rgb\(255, 253, 231\) rgb\(245, 158, 11\)/.test(st) && parseFloat(st.split(' ').pop()) >= 34);
    // ROSSI è la seconda riga in ordine alfabetico (BIANCHI, ROSSI)
    const R = '.limp >> nth=1';
    await scrivi(p, `${R} >> input[data-campo=ora]`, '22,5');
    let v = (await box(p, 1)).v; let d = imp(await db(t), 'L1');
    c('I04', '«22,5» → «€ 22,50» a video e 22.5 nel database (anno 2026)', '€ 22,50 · 22.5', v[0] + ' · ' + JSON.stringify(d['2026']), v[0] === '€ 22,50' && d['2026'] && d['2026'].ora === 22.5);
    await scrivi(p, `${R} >> input[data-campo=forf]`, '1.234,56');
    v = (await box(p, 1)).v; d = imp(await db(t), 'L1');
    c('I05', '«1.234,56» → «€ 1.234,56» e 1234.56', '€ 1.234,56 · 1234.56', v[1] + ' · ' + (d['2026'] || {}).forf, v[1] === '€ 1.234,56' && d['2026'].forf === 1234.56);
    await scrivi(p, `${R} >> input[data-campo=forf]`, '1234.5');
    v = (await box(p, 1)).v; d = imp(await db(t), 'L1');
    c('I06', 'Modifica di un importo già scritto: chiede conferma e salva «1234.5» → € 1.234,50', 'domanda · € 1.234,50', t.dialoghi.filter(x => /aveva gi/.test(x.msg)).length + ' · ' + v[1], t.dialoghi.filter(x => /aveva gi/.test(x.msg)).length === 1 && v[1] === '€ 1.234,50' && d['2026'].forf === 1234.5);
    const nAl = t.dialoghi.length; await scrivi(p, `${R} >> input[data-campo=ora]`, 'abc');
    v = (await box(p, 1)).v; d = imp(await db(t), 'L1');
    c('I07', 'Testo non numerico rifiutato: avviso e casella come prima, database invariato', 'avviso · € 22,50 · 22.5', (t.dialoghi.slice(nAl).map(x => x.msg).join('|').slice(0, 60)) + ' · ' + v[0] + ' · ' + d['2026'].ora, /Importo non valido/.test(t.dialoghi.slice(nAl).map(x => x.msg).join('|')) && v[0] === '€ 22,50' && d['2026'].ora === 22.5);
    await p.click(`${R} >> input[data-campo=ora]`); await p.keyboard.press('Control+A'); await p.keyboard.type('-5'); await p.keyboard.press('Tab'); await p.waitForTimeout(400);
    d = imp(await db(t), 'L1'); v = (await box(p, 1)).v;
    c('I08', 'Negativo rifiutato', '€ 22,50 · 22.5', v[0] + ' · ' + d['2026'].ora, v[0] === '€ 22,50' && d['2026'].ora === 22.5);
    const lungo = 'NOTA LUNGA '.repeat(30);
    await p.click(`${R} >> input[data-campo=note]`); await p.keyboard.type(lungo); await p.waitForTimeout(100);
    const cont = await p.evaluate(() => document.querySelectorAll('.limp')[1].querySelector('.limp-cont').textContent);
    await p.keyboard.press('Tab'); await p.waitForTimeout(500); d = imp(await db(t), 'L1');
    c('I09', 'Altre note: si fermano a 200 caratteri, contatore aggiornato, salvate', '(200/200) · 200 caratteri', cont + ' · ' + ((d['2026'] || {}).note || '').length, cont === '(200/200)' && d['2026'].note.length === 200);
    const pre = t.dialoghi.length;
    await scrivi(p, `${R} >> input[data-campo=note]`, 'PAGATO CON BONIFICO MENSILE');
    d = imp(await db(t), 'L1');
    c('I10', 'Cambiare la nota non chiede conferma; salvata', 'nessuna domanda · PAGATO CON BONIFICO MENSILE', (t.dialoghi.length - pre) + ' · ' + d['2026'].note, t.dialoghi.length === pre && d['2026'].note === 'PAGATO CON BONIFICO MENSILE');
    await p.click(`${R} >> input[data-campo=note]`); await p.keyboard.press('Control+A'); await p.keyboard.press('Delete'); t.risposte.push(false); await p.keyboard.press('Tab'); await p.waitForTimeout(500);
    d = imp(await db(t), 'L1'); v = (await box(p, 1)).v;
    c('I11', 'Svuotare la nota chiede conferma; Annulla la rimette', 'domanda · nota intatta', v[2] + ' · ' + d['2026'].note, /cancellare/.test(t.dialoghi[t.dialoghi.length - 1].msg) && v[2] === 'PAGATO CON BONIFICO MENSILE' && d['2026'].note === 'PAGATO CON BONIFICO MENSILE');
    t.risposte.push(true); await p.click(`${R} >> input[data-campo=forf]`); await p.keyboard.press('Control+A'); await p.keyboard.press('Delete'); await p.keyboard.press('Tab'); await p.waitForTimeout(500);
    d = imp(await db(t), 'L1');
    c('I12', 'Svuotare un importo con conferma lo toglie dal database (gli altri campi restano)', 'forf assente · ora 22.5 · anno 2025 intatto', JSON.stringify(d), !('forf' in d['2026']) && d['2026'].ora === 22.5 && d['2025'].ora === 18 && d['2025'].note === 'ANNO PRIMA');
    const pre2 = t.dialoghi.length; await p.click(`${R} >> input[data-campo=ora]`); await p.keyboard.press('Tab'); await p.waitForTimeout(300);
    const w = (await H.scritture(t)).length;
    await p.click(`${R} >> input[data-campo=ora]`); await p.keyboard.press('Tab'); await p.waitForTimeout(300);
    c('I13', 'Entrare e uscire senza scrivere: nessuna domanda, nessuna scrittura', '0 domande · scritture invariate', (t.dialoghi.length - pre2) + ' · ' + w + '→' + (await H.scritture(t)).length, t.dialoghi.length === pre2 && w === (await H.scritture(t)).length);
    const ore = JSON.stringify(Object.values(await db(t)).filter(x => x && x.hours).map(x => x.hours));
    c('I14', 'Ore delle schede non toccate', 'identiche al seme', ore, ore === JSON.stringify([L['lightsheets/L1'].hours, L['lightsheets/L2'].hours]));
    await editorLight(t, 2025); v = (await box(p, 1)).v;
    c('I15', 'Anno scolastico 2025-2026: valori suoi (€ 18,00 · ANNO PRIMA), non quelli del 2026', '€ 18,00 ·  · ANNO PRIMA', v.join(' · '), v[0] === '€ 18,00' && v[1] === '' && v[2] === 'ANNO PRIMA');
    await editorLight(t, 2026); v = (await box(p, 1)).v;
    c('I16', 'Ridisegnando il 2026: € 22,50 e la nota', '€ 22,50 ·  · PAGATO…', v.join(' · '), v[0] === '€ 22,50' && v[2] === 'PAGATO CON BONIFICO MENSILE');
    await p.reload(); await H.entra(t, ED.auth.email); await editorLight(t, 2026); v = (await box(p, 1)).v;
    c('I17', 'Dopo il ricaricamento i valori restano', '€ 22,50 · PAGATO…', v.join(' · '), v[0] === '€ 22,50' && v[2] === 'PAGATO CON BONIFICO MENSILE');
    await p.evaluate(() => { const i = document.querySelector('input[data-row]'); i.focus(); }); await p.keyboard.type('1'); await p.keyboard.press('Tab'); await p.waitForTimeout(600);
    d = await db(t); const k = Object.keys(d).find(x => x.endsWith('lightsheets/L2'));
    c('I18', 'Scrivere un\'ora funziona come prima', 'BIANCHI SET 2026 = 1', JSON.stringify(d[k].hours), d[k].hours['2026'][9] === 1 || d[k].hours[2026][9] === 1);
    errori = errori.concat(await H.fine(t)); }
  { const t = await apri(browser, H.URL, ED, 'cad'); const p = t.page; await editorLight(t, 2026);
    await p.evaluate(() => { __fakefb.fail = true; }).catch(() => {});
    await p.evaluate(() => { window.__fakefb = Object.assign(window.__fakefb || {}, { failWrites: true }); });
    await scrivi(p, '.limp >> nth=0 >> input[data-campo=ora]', '10');
    const m = t.dialoghi.map(x => x.msg).join('|'); const v = (await box(p, 0)).v;
    c('I19', 'Scrittura caduta: avviso «NON salvato», casella torna com\'era', 'avviso · casella vuota', m.slice(0, 80) + ' · «' + v[0] + '»', /NON salvato|Errore salvataggio/.test(m) && v[0] === '');
    errori = errori.concat(await H.fine(t)); }
  { const t = await apri(browser, H.URL, ADM, 'a'); const p = t.page; await adminLight(t, 2026, 0, 13);
    const n = await p.locator('.limp').count(); const tx = await p.evaluate(() => [...document.querySelectorAll('.limp')].map(b => b.innerText.replace(/\s+/g, ' ').slice(0, 40)));
    c('I20', 'Admin, anno civile 2026 gen→dic: due anni scolastici per scheda (2025-2026 e 2026-2027)', '4 riquadri', n + ' ' + JSON.stringify(tx), n === 4 && /2025-2026/.test(tx[0]) && /2026-2027/.test(tx[1]));
    const vals = await p.evaluate(() => [...document.querySelectorAll('.limp')].map(b => [...b.querySelectorAll('input')].map(x => x.value).join('|')));
    c('I21', 'Admin vede i valori scritti (ROSSI 2025: € 18,00 / ANNO PRIMA)', 'presente', JSON.stringify(vals), vals.some(x => x === '€ 18,00||ANNO PRIMA'));
    // admin corregge: ROSSI 2025-2026 orario 19
    const idx = vals.findIndex(x => x === '€ 18,00||ANNO PRIMA');
    t.risposte.push(true); await scrivi(p, `.limp >> nth=${idx} >> input[data-campo=ora]`, '19'); await p.waitForTimeout(1000);
    const d = imp(await db(t), 'L1');
    c('I22', 'Admin corregge l\'importo (con conferma): 19 nel database', '19', JSON.stringify(d['2025']), d['2025'].ora === 19 && d['2025'].note === 'ANNO PRIMA');
    await adminLight(t, 2026, 9, 13); const n2 = await p.locator('.limp').count();
    c('I23', 'Admin, periodo SET→DIC 2026: un solo anno scolastico per scheda', '2 riquadri', n2, n2 === 2);
    errori = errori.concat(await H.fine(t)); }
  for (const Lw of [390, 1280]) { const t = await apri(browser, H.URL, ED, 'g' + Lw, Lw); const p = t.page; await editorLight(t, 2026);
    const g = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, w: innerWidth, piccole: [...document.querySelectorAll('.limp *')].filter(e => e.childNodes.length && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 12.5).length,
      vis: (() => { const b = document.querySelector('.limp').getBoundingClientRect(); return b.left >= 0 && b.left < innerWidth; })() }));
    c('I24-' + Lw, Lw + 'px: pagina non scorre di lato, riquadro visibile, nessuna scritta sotto 12,5px nel riquadro', 'sw ≤ w · visibile · 0', JSON.stringify(g), g.sw <= g.w && g.vis && g.piccole === 0);
    await p.screenshot({ path: H.OUT + '/fo-rev36-editor-' + Lw + '.png', fullPage: false });
    errori = errori.concat(await H.fine(t)); }
  c('I25', 'Nessun errore di pagina', '0', errori.join(' | ') || '0', errori.length === 0);
  H.riepilogo('fo-rev36'); await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
