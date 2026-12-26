// fo-rev48 — rev 48 (Christian, 19/12/2026: «Per i pulsanti tortora usa delle iconcine carine di fianco al nome, se possibile.» → «Nu* online e main»).
// Icone colorate accanto ai nomi dei pulsanti tortora fuori dalle tabelle (colIcona). Confronto con la rev 47 in /fo47/ sulle stesse schermate:
// stessi pulsanti salvo le icone, cambiano solo i tortora fuori dalle tabelle, stessi colori, larghezza della pagina identica. SOLO DATI INVENTATI.
// Uso: NODE_PATH=/opt/node-tools/node_modules PORTA=8340 node collaudo/fo-rev48.cjs
const H = require('./fo-a00-comune.cjs'); const { c } = H;
const U46 = H.URL.replace('/fo/', '/fo47/');
const norm = t => t.replace(/[\u2190-\u21ff\u2300-\u23ff\u25a0-\u27bf\u2900-\u29ff\u2b00-\u2bff\ufe0f]|[\u{1F300}-\u{1FAFF}]/gu, '').replace(/^\+\s/, '').replace(/\s+/g, ' ').trim();
const ADM = H.u('ADMIN0001', H.ADMIN, 'admin', 'AMMINISTRAZIONE', 'PROVA');
const W1 = H.u('WRK00001', 'rossi.prova@esempio.it', 'worker', 'ROSSI', 'MARIO');
const ED = H.u('EDT00001', 'editor.prova@esempio.it', 'editor', 'EDITORI', 'ELIO', { viewableWorkers: ['WRK00001'] });
const WD = H.u('WRK00002', 'dipendente.prova@esempio.it', 'worker', 'BIANCHI', 'ANNA');
const giorni = { 2: { t1f: '09:00', t1t: '13:00' }, 3: { t1f: '08:30', t1t: '12:30', iF: '16:00', iT: '17:00', mot: 'Riunione' }, 4: { absence: 'FERIE' }, 9: { t1f: '09:00', t1t: '13:00' } };
const docs = Object.assign({},
  H.ts('WRK00001', 2026, 11, 0, giorni, { workerName: 'ROSSI MARIO' }),
  H.ts('WRK00001', 2026, 11, 1, { 4: { absence: 'FERIE' }, 3: { t1f: '14:00', t1t: '15:30' } }, { workerName: 'ROSSI MARIO', sede: 'Casa di quartiere' }),
  { 'svccaps/WRK00001__0': { workerUid: 'WRK00001', serviceIdx: 0, maxHours: 100, periodType: 'civile', periodYear: 2026 },
    'lightsheets/LGT00001': { editorUid: 'EDT00001', editorName: 'EDITORI ELIO', name: 'LUCE LINA', ruolo: 'Insegnante/Istruttore', retrib: 'Retribuito', materia: 'MUSICA', comune: 'PROVOPOLI', sede: 'VIA LUCE 3', hours: { 2026: { 2: 3, 3: 4.5 } }, skip: {} } });
const COL = { xls: 'rgb(0, 139, 41)', doc: 'rgb(21, 72, 137)', del: 'rgb(150, 0, 24)', alt: 'rgb(216, 205, 176)' };
const TXT = { xls: 'rgb(255, 255, 255)', doc: 'rgb(255, 255, 255)', del: 'rgb(255, 255, 255)', alt: 'rgb(91, 42, 107)' };
const snap = p => p.evaluate(() => [...document.querySelectorAll('button')].filter(b => { const r = b.getBoundingClientRect(); return r.width && r.height && getComputedStyle(b).visibility !== 'hidden'; })
  .map(b => { const s = getComputedStyle(b); return { t: (b.innerText || '').replace(/\s+/g, ' ').trim(), k: b.getAttribute('data-col'), bg: s.backgroundColor, fg: s.color, dis: b.disabled, w: Math.round(b.getBoundingClientRect().width), tbl: !!b.closest('.tbl,.tbl-wrap') }; }));
const larg = p => p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
async function schermate(b, url, W) {
  const out = {}; const t = await H.apri(b, H.seme('r48-' + W + url.length, [ADM, W1, ED], docs), { viewport: { width: W, height: 900 }, url, oggi: '2026-11-20T10:00:00' }); const p = t.page;
  const prendi = async n => { await p.waitForTimeout(700); out[n] = { b: await snap(p), sw: await larg(p) }; };
  await p.waitForSelector('#app-login:not(.hide)'); await prendi('login');
  await H.entra(t, W1.auth.email); await p.waitForTimeout(800);
  for (const [n, fn] of [['home', () => { ws.view = 'home'; return renderWorker(); }], ['configura', () => { ws.addingService = true; ws.view = 'servizi'; return renderWorker(); }],
    ['foglio', () => { ws.addingService = false; ws.year = 2026; ws.month = 11; ws.si = 0; ws.view = 'foglio'; return renderWorker(); }],
    ['unico', () => { ws.year = 2026; ws.month = 11; ws.view = 'unico'; ws.fuExtra = {}; return renderWorker(); }]]) { await p.evaluate(fn); await prendi('lav-' + n); }
  await p.evaluate(() => auth.signOut()); await p.waitForTimeout(600);
  await H.entra(t, ED.auth.email); await p.waitForTimeout(800);
  await p.evaluate(() => { ws.view = 'light'; return renderWorker(); }); await prendi('editor-light');
  await p.evaluate(() => { ls.addOpen = true; ls.editId = null; return renderLightEditor(); }); await prendi('editor-light-nuovo');
  await p.evaluate(() => auth.signOut()); await p.waitForTimeout(600);
  await H.entra(t, H.ADMIN); await p.waitForTimeout(800);
  for (const [n, fn] of [['operatori', () => { as.view = 'list'; return renderAdmin(); }],
    ['scheda-mese', () => { as.view = 'worker'; as.uid = 'WRK00001'; as.name = 'ROSSI MARIO'; as.subTab = 'mese'; as.year = 2026; as.month = 11; return renderAdmin(); }],
    ['insieme', () => { as.view = 'insieme'; as.year = 2026; as.month = 11; return renderAdmin(); }], ['light', () => { as.view = 'light'; as.lightYear = 2026; return renderAdmin(); }],
    ['massimali', () => { as.view = 'massimali'; return renderAdmin(); }]]) { await p.evaluate(fn); await p.waitForTimeout(500); await prendi('admin-' + n); }
  // finestra «Correggi anagrafica servizio»: Salva rosso in alto, Annulla morello in fondo (rev 45)
  await p.evaluate(() => { as.view = 'worker'; as.uid = 'WRK00001'; as.name = 'ROSSI MARIO'; as.subTab = 'mese'; as.year = 2026; as.month = 11; return renderAdmin(); }); await p.waitForTimeout(600);
  const apriF = await p.evaluate(async () => { await openEditServizioAnag('WRK00001', 0); const m = document.getElementById('editanag-modal'); return m && getComputedStyle(m).display !== 'none' ? 'finestra aperta' : ''; });
  await p.waitForTimeout(600); out.finestra = { aperto: apriF, b: await snap(p) };
  out.err = await H.fine(t); return out;
}
const mappa = s => { const m = {}; s.b.forEach(x => { (m[x.t] = m[x.t] || []).push(x); }); return m; };
(async () => {
  const b = await H.chromium.launch(); let err = [];
  for (const W of [1280, 390]) {
    const A = await schermate(b, U46, W), B = await schermate(b, H.URL, W);
    err = err.concat(A.err, B.err);
    const nomi = Object.keys(A).filter(k => k !== 'err' && k !== 'finestra');
    let cambiati = [], soloAlt = true;
    for (const n of nomi) B[n].b.forEach((x, i) => { const y = A[n].b[i]; if (y && y.t !== x.t) { cambiati.push(y.t + ' → ' + x.t); if (x.k !== 'alt' || x.tbl) soloAlt = false; } });
    c('P00-' + W, W + 'px: cambiano solo le scritte dei pulsanti tortora fuori dalle tabelle (icona davanti)', '> 0, solo tortora', cambiati.length + ': ' + [...new Set(cambiati)].slice(0, 8).join(' · '), cambiati.length > 0 && soloAlt);
    let testiUg = true, swUg = true, keepUg = true, colOk = true, dett = [];
    for (const n of nomi) {
      const ta = A[n].b.map(x => norm(x.t)).join('|'), tb = B[n].b.map(x => norm(x.t)).join('|'); if (ta !== tb) { testiUg = false; dett.push(n + ': testi diversi'); }
      if (A[n].sw[0] !== B[n].sw[0]) { swUg = false; dett.push(n + ': larghezza ' + A[n].sw[0] + '→' + B[n].sw[0]); }
      B[n].b.forEach((x, i) => { const y = A[n].b[i];
        if (x.k === 'keep' || !x.k) { if (y && (y.bg !== x.bg || y.fg !== x.fg)) { keepUg = false; dett.push(n + ' keep «' + x.t.slice(0, 25) + '» ' + y.bg + '→' + x.bg); } }
        else if (!x.dis && (x.bg !== COL[x.k] || x.fg !== TXT[x.k])) { colOk = false; dett.push(n + ' «' + x.t.slice(0, 25) + '» ' + x.k + ' ' + x.bg + '/' + x.fg); } });
    }
    c('P01-' + W, W + 'px: in ogni schermata gli stessi pulsanti con le stesse scritte della rev 47, salvo le icone', 'identici', testiUg ? 'identici' : dett.filter(d => /testi/.test(d)).join('; '), testiUg);
    c('P02-' + W, W + 'px: larghezza della pagina identica alla rev 47 (nessuno scorrimento laterale nuovo)', 'identica', swUg ? nomi.map(n => n + ' ' + B[n].sw[0]).join(' ').slice(0, 200) : dett.filter(d => /larghezza/.test(d)).join('; '), swUg && nomi.every(n => B[n].sw[0] <= B[n].sw[1]));
    c('P03-' + W, W + 'px: i pulsanti lasciati com\'erano hanno gli stessi colori della rev 47', 'uguali', keepUg ? 'uguali' : dett.filter(d => /keep/.test(d)).slice(0, 6).join('; '), keepUg);
    c('P04-' + W, W + 'px: Excel verde #008B29, cancellare rosso #960018, gli altri tortora #d8cdb0 con scritta morello', 'colori giusti', colOk ? 'giusti' : dett.filter(d => !/keep|testi|larghezza/.test(d)).slice(0, 6).join('; '), colOk);
    if (W !== 1280) continue;
    const tipo = (n, testo) => { const x = B[n].b.find(z => z.t === testo); return x ? x.k : '(assente)'; };
    c('P05', 'Excel verdi: «📥 Backup Excel», «⬇️ Scarica Excel», «📥 Report excel» (anche nelle schermate light)', 'xls ×3',
      [tipo('admin-operatori', '📥 Backup Excel'), tipo('admin-insieme', '⬇️ Scarica Excel'), tipo('editor-light', '📥 Report excel')].join(' '),
      tipo('admin-operatori', '📥 Backup Excel') === 'xls' && tipo('admin-insieme', '⬇️ Scarica Excel') === 'xls' && tipo('editor-light', '📥 Report excel') === 'xls');
    c('P06', 'cancellare rossi: «🗑 Elimina servizio», «🗑 Elimina definitivamente», «🗑 Togli»', 'del ×3',
      [tipo('lav-configura', '🗑 Elimina servizio'), tipo('admin-light', '🗑 Elimina definitivamente'), tipo('admin-massimali', '🗑 Togli')].join(' '),
      tipo('lav-configura', '🗑 Elimina servizio') === 'del' && tipo('admin-light', '🗑 Elimina definitivamente') === 'del' && tipo('admin-massimali', '🗑 Togli') === 'del');
    const salva = B['lav-foglio'].b.find(x => /Salva/.test(x.t));
    c('P07', 'Salva del foglio rosso con scritta gialla come prima (rev 44)', 'rgb(225, 6, 0) / rgb(255, 230, 0)', salva ? salva.bg + ' / ' + salva.fg + ' ' + salva.k : '(assente)', salva && salva.k === 'keep' && salva.bg === 'rgb(225, 6, 0)' && salva.fg === 'rgb(255, 230, 0)');
    const blu = s => s.b.filter(x => x.bg === 'rgb(21, 72, 137)' && !/excel/i.test(x.t)), lb = blu(B['editor-light']).concat(blu(B['editor-light-nuovo'])), la = blu(A['editor-light']).concat(blu(A['editor-light-nuovo']));
    c('P08', 'schermate light: i pulsanti blu RAL 5005 (rev 33) restano blu (tranne «📥 Report excel», ora verde)', la.length + ' blu come nella rev 47', lb.map(x => x.t).join(' · ').slice(0, 160), lb.length === la.length && lb.length >= 2 && lb.every(x => x.k === 'keep'));
    const tb = B['lav-foglio'].b.filter(x => x.tbl); const tba = A['lav-foglio'].b.filter(x => x.tbl);
    c('P09', 'pulsanti dentro la tabella del mese: lasciati com\'erano', tba.length + ' uguali', tb.length + ' · keep=' + tb.every(x => x.k === 'keep'), tb.length === tba.length && tb.length > 0 && tb.every((x, i) => x.k === 'keep' && x.bg === tba[i].bg));
    const fa = A.finestra, fb = B.finestra, an = fb.b.find(x => x.t === 'Annulla'), sv = fb.b.find(x => /Salva correzione/.test(x.t));
    c('P10', 'finestra «Correggi anagrafica servizio»: Salva rosso e Annulla morello come prima', 'rosso · morello', fb.aperto + ' → ' + (sv ? sv.bg : '-') + ' · ' + (an ? an.bg + '/' + an.fg : '-'),
      !!fb.aperto && sv && sv.bg === 'rgb(225, 6, 0)' && an && an.bg === 'rgb(91, 42, 107)' && an.fg === 'rgb(255, 230, 0)' && an.k === 'keep');
    const alt = B['admin-operatori'].b.filter(x => x.k === 'alt').map(x => x.t);
    c('P11', 'altri pulsanti tortora (es. Esci, Backup JSON, Ripristina)', 'presenti', alt.slice(0, 8).join(' · '), ['🚪 Esci', '📥 Backup JSON'].every(s => alt.some(a => a.indexOf(s) >= 0)));
  }
  { const t = await H.apri(b, H.seme('r48-dop', [ADM, W1, ED], docs), { viewport: { width: 1280, height: 900 }, oggi: '2026-11-20T10:00:00' }); const p = t.page;
    await H.entra(t, H.ADMIN); await p.waitForTimeout(800);
    const giro = async () => { await p.evaluate(() => { as.view = 'list'; return renderAdmin(); }); await p.waitForTimeout(500); return (await snap(p)).filter(x => x.k === 'alt').map(x => x.t); };
    const g1 = await giro(); await p.evaluate(() => { as.view = 'insieme'; as.year = 2026; as.month = 11; return renderAdmin(); }); await p.waitForTimeout(400); const g2 = await giro(); await p.waitForTimeout(400); const g3 = await giro();
    const doppie = g3.filter(x => /(\u2b07\ufe0f|\u2795|\ud83d\udeaa|\u21a9\ufe0f|\ud83d\udd04).*(\u2b07\ufe0f|\u2795|\ud83d\udeaa|\u21a9\ufe0f|\ud83d\udd04)/u.test(x));
    c('P17', 'nessuna icona doppia dopo due ridisegni', 'stesse scritte, 0 doppie', (JSON.stringify(g1) === JSON.stringify(g3) ? 'uguali' : 'diverse') + ' · doppie ' + doppie.length, JSON.stringify(g1) === JSON.stringify(g2) && JSON.stringify(g1) === JSON.stringify(g3) && doppie.length === 0);
    err = err.concat(await H.fine(t)); }
  // ---------- comportamento: la cancellazione chiede ancora, l'Excel si scarica ancora, il riquadro della chiusura è com'era ----------
  { const t = await H.apri(b, H.seme('r48-az', [ADM, W1, ED], Object.assign({}, docs, H.ts('WRK00001', 2026, 11, 2, {}, { workerName: 'ROSSI MARIO', sede: 'Sede senza ore' }))), { viewport: { width: 1280, height: 900 }, oggi: '2026-11-20T10:00:00' }); const p = t.page;
    await H.entra(t, W1.auth.email); await p.waitForTimeout(800); await p.evaluate(() => { ws.addingService = true; ws.view = 'servizi'; return renderWorker(); }); await p.waitForTimeout(600);
    const prima = await H.dump(t); const nd = t.dialoghi.length; t.risposte.push(false);
    await p.locator('button[onclick="delServizio(2)"]').click(); await p.waitForTimeout(800);
    const dopo = await H.dump(t); const domanda = (t.dialoghi.slice(nd).find(d => d.tipo === 'confirm') || {}).msg || '';
    c('P12', '«🗑 Elimina servizio» (servizio senza ore) chiede ancora conferma; annullando non cambia niente', 'domanda · dati uguali', domanda.slice(0, 70) + ' · uguali=' + (JSON.stringify(prima) === JSON.stringify(dopo)), !!domanda && JSON.stringify(prima) === JSON.stringify(dopo));
    await p.evaluate(() => auth.signOut()); await p.waitForTimeout(600); await H.entra(t, H.ADMIN); await p.waitForTimeout(800);
    await p.evaluate(() => { as.view = 'list'; return renderAdmin(); }); await p.waitForTimeout(500);
    const dl = p.waitForEvent('download', { timeout: 20000 }).catch(() => null);
    await p.locator('button', { hasText: '📥 Backup Excel' }).first().click(); const f = await dl;
    c('P13', '«📥 Backup Excel» (verde) scarica ancora il file', 'Foglio Ore … .xlsx', f ? f.suggestedFilename() : '(nessun file)', !!f && /^Foglio Ore - .*rev(4[89]|[5-9]\d).*\.xlsx$/.test(f.suggestedFilename()));   /* rev 48 o successiva: attesa aggiornata */
    err = err.concat(await H.fine(t)); }
  { const s = H.seme('r48-chiu', [WD], Object.assign({}, H.ts('WRK00002', 2026, 11, 0, giorni, { workerName: 'BIANCHI ANNA' }), { 'residui/WRK00002': { dip: true } }));
    const ch = async url => { const t = await H.apri(b, s, { viewport: { width: 1280, height: 900 }, url, oggi: '2026-12-01T09:00:00' }); await H.entra(t, WD.auth.email);
      await t.page.waitForSelector('#chiu-box', { timeout: 10000 }); await t.page.waitForTimeout(500);
      const r = await t.page.evaluate(() => [...document.querySelectorAll('#chiusura-velo button')].map(b => { const st = getComputedStyle(b); return b.innerText.trim() + '|' + st.backgroundColor + '|' + st.color + '|' + (b.getAttribute('data-col') || ''); }));
      err = err.concat(await H.fine(t)); return r; };
    const a = await ch(U46), bb = await ch(H.URL);
    c('P14', 'riquadro «🔒 Chiudi il mese» (rev 19): pulsanti con gli stessi colori della rev 47', 'uguali', bb.map(x => x.split('|').slice(0, 2).join(' ')).join(' · ').slice(0, 160),
      a.length === bb.length && a.length > 0 && a.every((x, i) => x.split('|').slice(0, 3).join('|') === bb[i].split('|').slice(0, 3).join('|')) && bb.every(x => /\|keep$/.test(x))); }
  { // contrasto delle scritte
    const L = h => { const v = h.match(/\d+/g).slice(0, 3).map(n => { n /= 255; return n <= 0.03928 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
    const cr = (a, b2) => { const x = L(a), y = L(b2); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
    const r = ['alt', 'del', 'xls'].map(k => k + ' ' + cr(COL[k], TXT[k]).toFixed(2));
    c('P15', 'contrasto: morello su tortora e bianco su rosso ≥ 4,5; bianco sul verde RAL 6037 ≥ 4,4 (colore scelto da Christian)', '≥4,5 · ≥4,5 · ≥4,4', r.join(' · '),
      cr(COL.alt, TXT.alt) >= 4.5 && cr(COL.del, TXT.del) >= 4.5 && cr(COL.xls, TXT.xls) >= 4.4); }
  c('P16', 'errori di pagina (rev 47 e rev 48)', '0', err.length + ' ' + err.join(' | ').slice(0, 200), err.length === 0);
  await b.close(); H.riepilogo('fo-rev48');
})().catch(e => { console.error('ERRORE SCRIPT', e); process.exit(1); });
