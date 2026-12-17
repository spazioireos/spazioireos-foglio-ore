// fo-rev45 — rev 45 (Christian, 17/12/2026: «fai subito i Salva spostati in alto a destra del loro riquadro (usa il rosso acceso come colore pulsante)
// e «Annulla» lascialo in fondo con pulsante morello e scritta gialla. Se non utilizzabili siano grigiolini»). Per ogni pulsante che salva: in alto
// (sopra tutte le caselle del riquadro) e a destra del suo riquadro, rosso, non coperto e senza coprire caselle, e salva ancora; per ogni «Annulla»:
// in fondo (sotto tutte le caselle), morello con la scritta gialla, chiude senza scrivere. Confronto con la rev 44 in /fo44/. SOLO DATI INVENTATI.
// Uso: NODE_PATH=/opt/node-tools/node_modules node collaudo/fo-rev45.cjs [cartella-png]
const H = require('./fo-a00-comune.cjs'); const { c } = H; const path = require('path'); const fs = require('fs');
const PNG = process.argv[2] || ''; if (PNG) fs.mkdirSync(PNG, { recursive: true });
const U44 = H.URL.replace('/fo/', '/fo44/');
const ADM = H.u('ADMIN0001', H.ADMIN, 'admin', 'AMMINISTRAZIONE', 'PROVA');
const W = H.u('WRK00001', 'lavora@esempio.it', 'worker', 'ROSSI', 'MARIO');
const ED = H.u('EDT00001', 'editor@esempio.it', 'editor', 'EDITORI', 'ELIO');
const VW = H.u('VWR00001', 'guarda@esempio.it', 'viewer', 'VERDI', 'VERA');
const NU = H.u('NUO00001', 'nuovo@esempio.it', 'worker', '', '', { name: 'nuovo@esempio.it' });
const L = { 'lightsheets/L1': { editorUid: 'EDT00001', editorName: 'EDITORI ELIO', name: 'VERDI ANNA', ruolo: 'Impiegato', retrib: 'Retribuito', materia: '', comune: 'MILANO', sede: 'VIA ALFA 1', hours: { 2026: { 9: 4 } }, skip: {} } };
const seme = tag => H.seme('r45-' + tag, [ADM, W, ED, VW, NU], Object.assign({}, H.ts(W.auth.uid, 2026, 12, 0, { 3: { t1f: '08:00', t1t: '12:00' } }, { workerName: 'ROSSI MARIO' }), L));
const OGGI = '2026-12-15T09:00:00';
async function apri(b, url, chi, tag, Wd) { const t = await H.apri(b, seme(tag), { viewport: { width: Wd || 1280, height: 900 }, url, oggi: OGGI, dsf: PNG ? 2 : 1 }); await H.entra(t, chi.auth.email); return t; }
const clicca = (p, txt) => p.locator('button:visible', { hasText: txt }).first().click();
// posizione e aspetto di un pulsante (per testo) rispetto al suo riquadro (funzione che restituisce l'elemento)
const misura = (p, txt, boxJs) => p.evaluate(([txt, boxJs]) => {
  const b = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null).find(x => x.innerText.trim() === txt); if (!b) return null;
  const box = (new Function('b', 'return (' + boxJs + ')'))(b); if (!box) return { senzaBox: true };
  const r = b.getBoundingClientRect(), R = box.getBoundingClientRect(), s = getComputedStyle(b);
  const campi = [...box.querySelectorAll('input:not([type=checkbox]),select,textarea')].filter(x => x.offsetParent !== null).map(x => x.getBoundingClientRect());
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2; const el = document.elementFromPoint(cx, cy);
  const copre = campi.filter(q => !(q.right <= r.left || q.left >= r.right || q.bottom <= r.top || q.top >= r.bottom)).length;
  const sopra = campi.length ? Math.min.apply(null, campi.map(q => q.top)) : null, sotto = campi.length ? Math.max.apply(null, campi.map(q => q.bottom)) : null;
  return { bg: s.backgroundColor, col: s.color, bord: s.borderTopWidth + ' ' + s.borderTopStyle + ' ' + s.borderTopColor, fw: s.fontWeight, fs: s.fontSize, h: Math.round(r.height),
    dTop: Math.round(r.top - R.top), dDx: Math.round(R.right - r.right), dBot: Math.round(R.bottom - r.bottom), btnTop: Math.round(r.top), btnBot: Math.round(r.bottom),
    sopra: sopra == null ? null : Math.round(sopra), sotto: sotto == null ? null : Math.round(sotto), nCampi: campi.length, copre, visibile: !!el && (el === b || b.contains(el)),
    dentro: r.left >= 0 && r.right <= innerWidth + 0.5 };
}, [txt, boxJs]);
const rosso = s => s && s.bg === 'rgb(225, 6, 0)' && s.col === 'rgb(255, 230, 0)' && s.bord === '2px solid rgb(127, 0, 0)' && s.fw === '900' && s.h >= 40;
const morello = s => s && s.bg === 'rgb(91, 42, 107)' && s.col === 'rgb(255, 230, 0)' && s.bord === '2px solid rgb(59, 24, 70)' && s.fw === '800' && s.h >= 36;
const inAlto = s => s && !s.senzaBox && s.dTop <= 40 && s.dDx <= 30 && (s.sopra == null || s.btnBot <= s.sopra + 2) && s.copre === 0 && s.visibile;
const inFondo = s => s && !s.senzaBox && s.sotto != null && s.btnTop >= s.sotto - 2 && s.dBot <= 40 && s.copre === 0 && s.visibile;
const dS = s => !s ? 'non trovato' : s.senzaBox ? 'riquadro non trovato' : `${s.bg} · dall'alto ${s.dTop}px · da destra ${s.dDx}px · fondo pulsante ${s.btnBot} / prima casella ${s.sopra} · copre ${s.copre} · visibile ${s.visibile}`;
const dA = s => !s ? 'non trovato' : s.senzaBox ? 'riquadro non trovato' : `${s.bg} · ${s.col} · ${s.bord} · ${s.fw} · ${s.h}px · cima ${s.btnTop} / ultima casella ${s.sotto} · dal fondo ${s.dBot}px`;
const grigio = (p, sel) => p.evaluate(sel => { const b = document.querySelector(sel); if (!b) return null; const o = b.disabled; b.disabled = true; const s = getComputedStyle(b); const r = [s.backgroundColor, s.color, s.borderTopColor].join(' '); b.disabled = o; return r; }, sel);
const GRIGIO = 'rgb(229, 231, 235) rgb(156, 163, 175) rgb(203, 213, 225)';
const sc = p => p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
const shot = async (p, boxJs, nome) => { if (!PNG) return; const h = await p.evaluateHandle(js => (new Function('return (' + js + ')'))(), boxJs); const el = h.asElement(); if (el) await el.screenshot({ path: path.join(PNG, nome) }).catch(() => {}); };
const BOX = {
  servizio: "b.closest('div[style*=\"border-left:8px\"]')",
  light: "b.closest('div[style*=\"padding:14px;background:#EAF1F9\"]')",
  al: "document.querySelector('#al-modal > div')", svccap: "document.querySelector('#svccap-modal > div')", ea: "document.querySelector('#editanag-modal[style*=\"flex\"] > div')",
  viewer: "document.getElementById('viewer-checklist').parentElement", cn: "document.getElementById('cn-box')",
};
const SBOX = { servizio: "document.getElementById('ms-mans-0').closest('div[style*=\"border-left:8px\"]')", light: "document.getElementById('lo-cognome').closest('div[style*=\"padding:14px;background:#EAF1F9\"]')",
  al: "document.querySelector('#al-modal > div')", svccap: "document.querySelector('#svccap-modal > div')", ea: "document.querySelector('#editanag-modal[style*=\"flex\"] > div')", viewer: "document.getElementById('viewer-checklist').parentElement", cn: "document.getElementById('cn-box')" };
(async () => {
  const b = await H.chromium.launch(); let err = [];
  // ---------- rev 44: com'era ----------
  { const t = await apri(b, U44, W, 'w44'); await t.page.evaluate(() => { ws.view = 'servizi'; return renderWorker(); }); await t.page.waitForTimeout(800);
    const s = await misura(t.page, '💾 Salva servizio', BOX.servizio); await shot(t.page, SBOX.servizio, 'fo-rev44-servizio-prima.png');
    c('R00', 'rev 44: «💾 Salva servizio» stava in fondo al riquadro (sotto le caselle)', 'non in alto', dS(s), s && !inAlto(s)); err = err.concat(await H.fine(t)); }
  { const t = await apri(b, U44, ADM, 'a44'); const p = t.page; await p.evaluate(() => { as.year = 2026; as.view = 'massimali'; return renderAdmin(); }); await p.waitForTimeout(1000);
    await p.evaluate(() => openSvcCapForm('WRK00001', 0, 'ROSSI MARIO')); await p.waitForTimeout(800); const s = await misura(p, '💾 Salva massimale', BOX.svccap); const a = await misura(p, 'Annulla', BOX.svccap);
    await shot(p, SBOX.svccap, 'fo-rev44-massimale-prima.png');
    c('R00b', 'rev 44: «💾 Salva massimale» in fondo, «Annulla» bianco', 'non in alto · non morello', dS(s) + ' | ' + dA(a), s && !inAlto(s) && a && !morello(a)); err = err.concat(await H.fine(t)); }
  // ---------- rev 45: lavoratore, I miei servizi ----------
  { const t = await apri(b, H.URL, W, 'w45'); const p = t.page; await p.evaluate(() => { ws.view = 'servizi'; return renderWorker(); }); await p.waitForTimeout(800);
    const s = await misura(p, '💾 Salva servizio', BOX.servizio); await shot(p, SBOX.servizio, 'fo-rev45-servizio-dopo.png');
    c('S01', 'I miei servizi: «💾 Salva servizio» in alto a destra del riquadro, rosso, non coperto e senza coprire caselle', 'in alto a destra · rosso', dS(s), inAlto(s) && rosso(s));
    c('S01b', 'grigiolino se disabilitato', GRIGIO, await grigio(p, 'button.btn-salva-main[onclick^="saveServiceAnagrafica"]'), (await grigio(p, 'button.btn-salva-main[onclick^="saveServiceAnagrafica"]')) === GRIGIO);
    const del = await p.evaluate(() => !![...document.querySelectorAll('button')].find(x => x.innerText.includes('Elimina servizio')));
    c('S01c', '«🗑 Elimina servizio» resta in fondo al riquadro', 'presente', del, del);
    const n0 = (await H.scritture(t)).length; await clicca(p, '💾 Salva servizio'); await p.waitForTimeout(900); const n1 = (await H.scritture(t)).length; const msg = (t.dialoghi.slice(-1)[0] || {}).msg || '';
    c('S02', 'premendolo il servizio si salva come prima', '≥1 scrittura · …salvato…', (n1 - n0) + ' · ' + msg.slice(0, 70), n1 > n0 && /salvato/i.test(msg));
    await p.evaluate(() => { ws.view = 'servizi'; ws.addingService = true; return renderWorker(); }); await p.waitForTimeout(800);
    const nuovi = await p.evaluate(() => [...document.querySelectorAll('button')].filter(x => x.offsetParent && x.innerText.trim() === '💾 Salva servizio').length);
    c('S03', 'aggiungendo un servizio anche il riquadro nuovo ha il suo «💾 Salva servizio»', '2', nuovi, nuovi === 2);
    err = err.concat(await H.fine(t)); }
  // ---------- nome al primo accesso ----------
  { const t = await H.apri(b, seme('nu'), { viewport: { width: 1280, height: 900 }, oggi: OGGI, dsf: PNG ? 2 : 1 }); const p = t.page; await p.waitForSelector('#app-login:not(.hide)');
    await p.fill('#email', NU.auth.email); await p.fill('#password', H.PWD); await p.click('#auth-btn'); await p.waitForSelector('#cn-ok', { timeout: 15000 }).catch(() => {});
    const s = await misura(p, 'Salva e continua', BOX.cn); await shot(p, SBOX.cn, 'fo-rev45-nome-dopo.png');
    c('S04', '«Salva e continua» in alto a destra del riquadro «Come ti chiami?», rosso', 'in alto a destra · rosso', dS(s), inAlto(s) && rosso(s));
    c('S04b', 'grigiolino se disabilitato', GRIGIO, await grigio(p, '#cn-ok'), (await grigio(p, '#cn-ok')) === GRIGIO);
    await p.fill('#cn-cognome', 'NUOVI'); await p.fill('#cn-nome', 'NINO'); await p.click('#cn-ok'); await p.waitForTimeout(800);
    const d = await H.dump(t); const k = Object.keys(d).find(x => x.endsWith('users/NUO00001'));
    c('S05', 'premendolo il nome si salva come prima', 'NUOVI NINO', d[k] && d[k].name, d[k] && d[k].name === 'NUOVI NINO'); err = err.concat(await H.fine(t)); }
  // ---------- editor light ----------
  { const t = await apri(b, H.URL, ED, 'ed'); const p = t.page; await p.evaluate(() => { ws.view = 'light'; ls.schoolYear = 2026; ls.addOpen = true; return renderWorker(); }); await p.waitForTimeout(800);
    const top = await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => x.innerText.trim() === '💾 Salva le ore'); const tb = b && b.closest('.topbar'); if (!b || !tb) return null; const r = b.getBoundingClientRect(), R = tb.getBoundingClientRect(); return { dTop: Math.round(r.top - R.top), dDx: Math.round(R.right - r.right) }; });
    c('S06', '«💾 Salva le ore» resta in alto a destra della testata (come rev 44)', 'dall\'alto ≤ 30 · da destra ≤ 30', JSON.stringify(top), top && top.dTop <= 30 && top.dDx <= 30);
    const s = await misura(p, '💾 Salva', BOX.light); await shot(p, SBOX.light, 'fo-rev45-light-dopo.png');
    c('S07', 'Operatori light, «Nuovo operatore light»: «💾 Salva» in alto a destra del riquadro, rosso', 'in alto a destra · rosso', dS(s), inAlto(s) && rosso(s));
    await p.evaluate(() => openEditLightOp('L1')); await p.waitForTimeout(800); const s2 = await misura(p, '💾 Salva modifiche', BOX.light);
    c('S08', 'Operatori light, modifica: «💾 Salva modifiche» in alto a destra, rosso', 'in alto a destra · rosso', dS(s2), inAlto(s2) && rosso(s2));
    await p.fill('#lo-sede', 'VIA BETA 9'); await clicca(p, '💾 Salva modifiche'); await p.waitForTimeout(900);
    const d = await H.dump(t); const k = Object.keys(d).find(x => x.endsWith('lightsheets/L1'));
    c('S09', 'premendolo la modifica si salva come prima', 'VIA BETA 9', d[k].sede, d[k].sede === 'VIA BETA 9'); err = err.concat(await H.fine(t)); }
  // ---------- admin ----------
  { const t = await apri(b, H.URL, ADM, 'adm'); const p = t.page; await p.evaluate(() => { as.year = 2026; as.month = 12; });
    await p.evaluate(() => { as.view = 'light'; return renderAdmin(); }); await p.waitForTimeout(1000); await p.evaluate(() => adminEditLightOp('L1')); await p.waitForTimeout(800);
    let s = await misura(p, '💾 Salva', BOX.al), a = await misura(p, 'Annulla', BOX.al); await shot(p, SBOX.al, 'fo-rev45-admin-light-dopo.png');
    c('S10', 'Admin, finestra del light: «💾 Salva» in alto a destra, rosso', 'in alto a destra · rosso', dS(s), inAlto(s) && rosso(s));
    c('S11', 'Admin, finestra del light: «Annulla» in fondo, morello con la scritta gialla', 'in fondo · morello', dA(a), inFondo(a) && morello(a));
    c('S11b', '«Annulla» grigiolino se disabilitato', GRIGIO, await grigio(p, '#al-modal button.btn-annulla-main'), (await grigio(p, '#al-modal button.btn-annulla-main')) === GRIGIO);
    let n0 = (await H.scritture(t)).length; await p.fill('#al-sede', 'VIA NON SALVATA'); await clicca(p, 'Annulla'); await p.waitForTimeout(500);
    let aperta = await p.evaluate(() => document.getElementById('al-modal').style.display); let n1 = (await H.scritture(t)).length;
    c('S12', '«Annulla» chiude la finestra senza scrivere', 'none · 0 scritture', aperta + ' · ' + (n1 - n0), aperta === 'none' && n1 === n0);
    await p.evaluate(() => adminEditLightOp('L1')); await p.waitForTimeout(800); await p.fill('#al-sede', 'VIA GAMMA 3'); await clicca(p, '💾 Salva'); await p.waitForTimeout(900);
    let d = await H.dump(t); let k = Object.keys(d).find(x => x.endsWith('lightsheets/L1'));
    c('S13', 'premendo «💾 Salva» si salva come prima', 'VIA GAMMA 3', d[k].sede, d[k].sede === 'VIA GAMMA 3');
    await p.evaluate(() => { as.view = 'massimali'; return renderAdmin(); }); await p.waitForTimeout(1000); await p.evaluate(() => openSvcCapForm('WRK00001', 0, 'ROSSI MARIO')); await p.waitForTimeout(800);
    s = await misura(p, '💾 Salva massimale', BOX.svccap); a = await misura(p, 'Annulla', BOX.svccap); await shot(p, SBOX.svccap, 'fo-rev45-massimale-dopo.png');
    const tit = await p.evaluate(() => document.getElementById('svccap-title').textContent);
    c('S14', 'Admin, massimale: «💾 Salva massimale» in alto a destra (accanto al titolo «' + tit + '»), rosso', 'in alto a destra · rosso', dS(s), inAlto(s) && rosso(s) && tit === 'Imposta massimale');
    c('S15', 'Admin, massimale: «Annulla» in fondo, morello', 'in fondo · morello', dA(a), inFondo(a) && morello(a));
    n0 = (await H.scritture(t)).length; await p.fill('#svccap-hours', '55'); await clicca(p, 'Annulla'); await p.waitForTimeout(500);
    aperta = await p.evaluate(() => document.getElementById('svccap-modal').style.display); n1 = (await H.scritture(t)).length;
    c('S16', '«Annulla» chiude senza scrivere', 'none · 0 scritture', aperta + ' · ' + (n1 - n0), aperta === 'none' && n1 === n0);
    await p.evaluate(() => openSvcCapForm('WRK00001', 0, 'ROSSI MARIO')); await p.waitForTimeout(800); await p.fill('#svccap-hours', '100'); await clicca(p, '💾 Salva massimale'); await p.waitForTimeout(900);
    d = await H.dump(t); k = Object.keys(d).find(x => /svccaps\/WRK00001__0$/.test(x));
    c('S17', 'premendo «💾 Salva massimale» il tetto si salva come prima', '100', k ? d[k].maxHours : 'assente', k && +d[k].maxHours === 100);
    await p.evaluate(() => openSvcCapForm('WRK00001', 0, 'ROSSI MARIO')); await p.waitForTimeout(800); const tit2 = await p.evaluate(() => document.getElementById('svccap-title').textContent);
    c('S17b', 'col tetto già messo il titolo diventa «Modifica massimale» come prima', 'Modifica massimale', tit2, tit2 === 'Modifica massimale'); await p.evaluate(() => closeSvcCapForm());
    await p.evaluate(() => openEditServizioAnag('WRK00001', 0)); await p.waitForTimeout(800); s = await misura(p, '💾 Salva correzione', BOX.ea); a = await misura(p, 'Annulla', BOX.ea); await shot(p, SBOX.ea, 'fo-rev45-correzione-dopo.png');
    c('S18', 'Admin, correzione del servizio: «💾 Salva correzione» in alto a destra, rosso', 'in alto a destra · rosso', dS(s), inAlto(s) && rosso(s));
    c('S19', 'Admin, correzione del servizio: «Annulla» in fondo, morello', 'in fondo · morello', dA(a), inFondo(a) && morello(a));
    n0 = (await H.scritture(t)).length; await clicca(p, 'Annulla'); await p.waitForTimeout(500); n1 = (await H.scritture(t)).length;
    aperta = await p.evaluate(() => [...document.querySelectorAll('#editanag-modal')].map(x => x.style.display).join(','));
    c('S20', '«Annulla» chiude senza scrivere', 'none · 0 scritture', aperta + ' · ' + (n1 - n0), !/flex/.test(aperta) && n1 === n0);
    await p.evaluate(() => openEditServizioAnag('WRK00001', 0)); await p.waitForTimeout(800); await p.fill('#ea-det', 'VIA DELTA 4'); await clicca(p, '💾 Salva correzione'); await p.waitForTimeout(1200);
    d = await H.dump(t); const kk = Object.keys(d).filter(x => /timesheets\/WRK00001__/.test(x)); const det = kk.map(x => d[x].dettagli).filter(Boolean);
    c('S21', 'premendo «💾 Salva correzione» l\'anagrafica si corregge come prima', 'VIA DELTA 4', det.join(','), det.length > 0 && det.every(x => x === 'VIA DELTA 4'));
    await p.evaluate(() => { try { closeEditAnag() } catch (e) {} });
    await p.evaluate(() => manageViewer('VWR00001', 'VERDI VERA')); await p.waitForTimeout(900); s = await misura(p, '💾 Salva assegnazioni', BOX.viewer); await shot(p, SBOX.viewer, 'fo-rev45-assegnazioni-dopo.png');
    c('S22', 'Admin, assegnazioni del visualizzatore: «💾 Salva assegnazioni» in alto a destra del riquadro, rosso', 'in alto a destra · rosso', dS(s), inAlto(s) && rosso(s));
    const nSalva = await p.evaluate(() => [...document.querySelectorAll('button')].filter(x => x.innerText.trim() === '💾 Salva assegnazioni').length);
    c('S23', 'un solo «💾 Salva assegnazioni» (non più anche in fondo)', '1', nSalva, nSalva === 1);
    const val = await p.evaluate(() => { const cb = document.querySelector('#viewer-checklist input[type=checkbox]'); if (cb) cb.checked = true; return cb ? cb.value : ''; }); await clicca(p, '💾 Salva assegnazioni'); await p.waitForTimeout(900);
    d = await H.dump(t); k = Object.keys(d).find(x => x.endsWith('users/VWR00001'));
    c('S24', 'premendolo le assegnazioni si salvano come prima', '[' + val + ']', JSON.stringify(d[k].viewableWorkers), !!val && JSON.stringify(d[k].viewableWorkers) === JSON.stringify([val]));
    err = err.concat(await H.fine(t)); }
  // ---------- foglio e foglio unico: il 💾 principale non si è mosso ----------
  for (const fu of [false, true]) { const t = await apri(b, H.URL, W, fu ? 'fu' : 'fg'); const p = t.page; await p.evaluate(fu => { ws.year = 2026; ws.month = 12; ws.view = fu ? 'unico' : 'foglio'; return renderWorker(); }, fu); await p.waitForTimeout(900);
    const id = fu ? '#btn-save-u' : '#btn-save'; const r = await p.evaluate(id => { const b = document.querySelector(id); if (!b) return null; const R = b.parentElement.getBoundingClientRect(), x = b.getBoundingClientRect(); return { dDx: Math.round(R.right - x.right), top: Math.round(x.top), bg: getComputedStyle(b).backgroundColor }; }, id);
    c(fu ? 'S26' : 'S25', (fu ? 'Foglio unico' : 'Foglio del servizio') + ': il 💾 principale resta a destra della barra in alto, rosso', 'da destra ≤ 20 · in cima (< 260px) · rosso', JSON.stringify(r), r && r.dDx <= 20 && r.top < 260 && r.bg === 'rgb(225, 6, 0)'); err = err.concat(await H.fine(t)); }
  // ---------- telefono ----------
  { const t = await apri(b, H.URL, W, 'w390', 390); const p = t.page; await p.evaluate(() => { ws.view = 'servizi'; return renderWorker(); }); await p.waitForTimeout(800); const s = await misura(p, '💾 Salva servizio', BOX.servizio); const a = await sc(p);
    if (PNG) await shot(p, SBOX.servizio, 'fo-rev45-servizio-390.png');
    c('S27', '390px, I miei servizi: Salva in alto a destra dentro lo schermo, pagina senza scorrimento laterale', '390 · in alto a destra', a[0] + ' · ' + dS(s), a[0] <= a[1] && inAlto(s) && s.dentro); err = err.concat(await H.fine(t)); }
  { const t = await apri(b, H.URL, ADM, 'a390', 390); const p = t.page; await p.evaluate(() => { as.year = 2026; as.view = 'massimali'; return renderAdmin(); }); await p.waitForTimeout(1000);
    await p.evaluate(() => openSvcCapForm('WRK00001', 0, 'ROSSI MARIO')); await p.waitForTimeout(800); const s = await misura(p, '💾 Salva massimale', BOX.svccap), an = await misura(p, 'Annulla', BOX.svccap); const a = await sc(p);
    if (PNG) await shot(p, SBOX.svccap, 'fo-rev45-massimale-390.png');
    c('S28', '390px, finestra del massimale: Salva in alto a destra, Annulla in fondo, niente scorrimento laterale', '390 · in alto · in fondo', a[0] + ' · ' + dS(s) + ' | ' + dA(an), a[0] <= a[1] && inAlto(s) && s.dentro && inFondo(an) && an.dentro);
    await p.evaluate(() => closeSvcCapForm()); await p.evaluate(() => manageViewer('VWR00001', 'VERDI VERA')); await p.waitForTimeout(900); const v = await misura(p, '💾 Salva assegnazioni', BOX.viewer); const a2 = await sc(p);
    c('S29', '390px, assegnazioni: Salva in alto a destra dentro lo schermo', '390 · in alto a destra', a2[0] + ' · ' + dS(v), a2[0] <= a2[1] && inAlto(v) && v.dentro); err = err.concat(await H.fine(t)); }
  { const t = await apri(b, H.URL, ED, 'e390', 390); const p = t.page; await p.evaluate(() => { ws.view = 'light'; ls.schoolYear = 2026; ls.addOpen = true; return renderWorker(); }); await p.waitForTimeout(800); const s = await misura(p, '💾 Salva', BOX.light);
    c('S30', '390px, modulo light: Salva in alto a destra dentro lo schermo', 'in alto a destra', dS(s), inAlto(s) && s.dentro); err = err.concat(await H.fine(t)); }
  c('S31', 'nessun errore di pagina', '0', err.length + (err.length ? ' ' + err.join(' | ') : ''), err.length === 0);
  await b.close(); H.riepilogo('fo-rev45');
})().catch(e => { console.error(e); process.exit(2); });
