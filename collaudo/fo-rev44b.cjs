// fo-rev44b — rev 44, seconda parte (Christian, 16/12/2026: «adegua anche i vari box o pagine delle app» → «Tutti i Salva»): i pulsanti che salvano
// nei riquadri e nelle finestre hanno l'aspetto del 💾 principale (rosso vivo, scritta gialla; grigiolino da disabilitati). Testi e comportamento invariati.
// Confronto con la rev 43 in /fo43/. SOLO DATI INVENTATI. Uso: NODE_PATH=/opt/node-tools/node_modules node collaudo/fo-rev44b.cjs [cartella-png]
const H = require('./fo-a00-comune.cjs'); const { c } = H; const path = require('path'); const fs = require('fs');
const PNG = process.argv[2] || ''; if (PNG) fs.mkdirSync(PNG, { recursive: true });
const U43 = H.URL.replace('/fo/', '/fo43/');
const ADM = H.u('ADMIN0001', H.ADMIN, 'admin', 'AMMINISTRAZIONE', 'PROVA');
const W = H.u('WRK00001', 'lavora@esempio.it', 'worker', 'ROSSI', 'MARIO');
const ED = H.u('EDT00001', 'editor@esempio.it', 'editor', 'EDITORI', 'ELIO');
const VW = H.u('VWR00001', 'guarda@esempio.it', 'viewer', 'VERDI', 'VERA');
const NU = H.u('NUO00001', 'nuovo@esempio.it', 'worker', '', '', { name: 'nuovo@esempio.it' });
const L = { 'lightsheets/L1': { editorUid: 'EDT00001', editorName: 'EDITORI ELIO', name: 'VERDI ANNA', ruolo: 'Impiegato', retrib: 'Retribuito', materia: '', comune: 'MILANO', sede: 'VIA ALFA 1', hours: { 2026: { 9: 4 } }, skip: {} } };
const seme = tag => H.seme('r44b-' + tag, [ADM, W, ED, VW, NU], Object.assign({}, H.ts(W.auth.uid, 2026, 12, 0, { 3: { t1f: '08:00', t1t: '12:00' } }, { workerName: 'ROSSI MARIO' }), L));
const OGGI = '2026-12-15T09:00:00';
async function apri(b, url, chi, tag, Wd) { const t = await H.apri(b, seme(tag), { viewport: { width: Wd || 1280, height: 900 }, url, oggi: OGGI }); await H.entra(t, chi.auth.email); return t; }
const stile = (p, txt) => p.evaluate(txt => { const b = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null).find(x => x.innerText.trim() === txt); if (!b) return null;
  const s = getComputedStyle(b), r = b.getBoundingClientRect(); return { bg: s.backgroundColor, col: s.color, bord: s.borderTopWidth + ' ' + s.borderTopStyle + ' ' + s.borderTopColor, fw: s.fontWeight, fs: s.fontSize, h: Math.round(r.height), dentro: r.left >= 0 && r.right <= innerWidth + 0.5 }; }, txt);
const rosso = s => s && s.bg === 'rgb(225, 6, 0)' && s.col === 'rgb(255, 230, 0)' && s.bord === '2px solid rgb(127, 0, 0)' && s.fw === '900' && s.fs === '15px' && s.h >= 40;
const desc = s => s ? [s.bg, s.col, s.bord, s.fw, s.fs, s.h + 'px'].join(' · ') : 'non trovato';
const sc = p => p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
const shot = async (p, txt, nome) => { if (!PNG) return; if (!(await stile(p, txt))) return; const l = p.locator('button:visible', { hasText: txt }).first(); const bb = await l.boundingBox(); if (!bb) return;
  const vw = p.viewportSize().width; await p.screenshot({ path: path.join(PNG, nome), clip: { x: Math.max(0, Math.min(vw - 900, bb.x - 400)), y: Math.max(0, bb.y - 140), width: Math.min(900, vw), height: 220 } }); };
const clicca = (p, txt) => p.locator('button:visible', { hasText: txt }).first().click();
(async () => {
  const b = await H.chromium.launch(); let err = [];
  // rev 43: com'era (pagina dei servizi del lavoratore)
  { const t = await apri(b, U43, W, 'w43'); await t.page.evaluate(() => { ws.view = 'servizi'; return renderWorker(); }); await t.page.waitForTimeout(800); const s = await stile(t.page, '💾 Salva servizio');
    c('B00', 'rev 43: «💾 Salva servizio» era verde', 'rgb(29, 158, 117)', s ? s.bg : 'non trovato', s && s.bg === 'rgb(29, 158, 117)'); err = err.concat(await H.fine(t)); }
  // lavoratore: 💾 Salva servizio
  { const t = await apri(b, H.URL, W, 'w44'); const p = t.page; await p.evaluate(() => { ws.view = 'servizi'; return renderWorker(); }); await p.waitForTimeout(800);
    const s = await stile(p, '💾 Salva servizio'); await shot(p, '💾 Salva servizio', 'fo44b-servizio-1280.png');
    c('B01', 'I miei servizi: «💾 Salva servizio» rosso con la scritta gialla', 'rosso', desc(s), rosso(s));
    const n0 = (await H.scritture(t)).length; await clicca(p, '💾 Salva servizio'); await p.waitForTimeout(900);
    const n1 = (await H.scritture(t)).length; const msg = (t.dialoghi.slice(-1)[0] || {}).msg || '';
    c('B02', 'premendolo il servizio si salva come prima (scrittura e avviso «salvato»)', '≥1 scrittura · …salvato…', (n1 - n0) + ' · ' + msg.slice(0, 80), n1 > n0 && /salvato/i.test(msg));
    err = err.concat(await H.fine(t)); }
  // lavoratore senza nome: «Salva e continua»
  { const t = await H.apri(b, seme('nu'), { viewport: { width: 1280, height: 900 }, oggi: OGGI }); const p = t.page; await p.waitForSelector('#app-login:not(.hide)');
    await p.fill('#email', NU.auth.email); await p.fill('#password', H.PWD); await p.click('#auth-btn'); await p.waitForSelector('#cn-ok', { timeout: 15000 }).catch(() => {});
    const s = await p.evaluate(() => { const b = document.getElementById('cn-ok'); if (!b) return null; const s = getComputedStyle(b); const o = { bg: s.backgroundColor, col: s.color, bord: s.borderTopWidth + ' ' + s.borderTopStyle + ' ' + s.borderTopColor, fw: s.fontWeight, fs: s.fontSize, h: Math.round(b.getBoundingClientRect().height) };
      b.disabled = true; const d = getComputedStyle(b); o.dbg = d.backgroundColor; o.dcol = d.color; b.disabled = false; return o; });
    if (PNG && s) await p.screenshot({ path: path.join(PNG, 'fo44b-nome-1280.png') });
    c('B03', 'Primo accesso senza nome: «Salva e continua» rosso, grigiolino da disabilitato', 'rosso · rgb(229, 231, 235)/rgb(156, 163, 175)', desc(s) + ' · ' + (s ? s.dbg + '/' + s.dcol : ''), rosso(s) && s.dbg === 'rgb(229, 231, 235)' && s.dcol === 'rgb(156, 163, 175)');
    await p.fill('#cn-cognome', 'NUOVI'); await p.fill('#cn-nome', 'NINO'); await p.click('#cn-ok'); await p.waitForTimeout(800);
    const d = await H.dump(t); const k = Object.keys(d).find(x => x.endsWith('users/NUO00001'));
    c('B04', 'premendolo il nome si salva come prima', 'NUOVI NINO', d[k] && d[k].name, d[k] && d[k].name === 'NUOVI NINO'); err = err.concat(await H.fine(t)); }
  // editor light: modulo «Aggiungi operatore light» e modifica
  { const t = await apri(b, H.URL, ED, 'ed'); const p = t.page; await p.evaluate(() => { ws.view = 'light'; ls.schoolYear = 2026; ls.addOpen = true; return renderWorker(); }); await p.waitForTimeout(800);
    const s = await stile(p, '💾 Salva'); await shot(p, '💾 Salva', 'fo44b-light-aggiungi-1280.png');
    c('B05', 'Operatori light, «Aggiungi operatore light»: «💾 Salva» rosso', 'rosso', desc(s), rosso(s));
    await p.evaluate(() => openEditLightOp('L1')); await p.waitForTimeout(800); const s2 = await stile(p, '💾 Salva modifiche');
    c('B06', 'Operatori light, modifica: «💾 Salva modifiche» rosso', 'rosso', desc(s2), rosso(s2));
    await p.fill('#lo-sede', 'VIA BETA 9'); await clicca(p, '💾 Salva modifiche'); await p.waitForTimeout(900);
    const d = await H.dump(t); const k = Object.keys(d).find(x => x.endsWith('lightsheets/L1'));
    c('B07', 'premendolo la modifica si salva come prima', 'VIA BETA 9', d[k].sede, d[k].sede === 'VIA BETA 9'); err = err.concat(await H.fine(t)); }
  // admin: finestra del light, massimale, correzione del servizio, assegnazioni del visualizzatore
  { const t = await apri(b, H.URL, ADM, 'adm'); const p = t.page; await p.evaluate(() => { as.year = 2026; as.month = 12; });
    await p.evaluate(() => { as.view = 'light'; return renderAdmin(); }); await p.waitForTimeout(1000); await p.evaluate(() => adminEditLightOp('L1')); await p.waitForTimeout(800); let s = await stile(p, '💾 Salva'); await shot(p, '💾 Salva', 'fo44b-admin-light-1280.png');
    c('B08', 'Admin, finestra dell\'operatore light: «💾 Salva» rosso', 'rosso', desc(s), rosso(s));
    await p.fill('#al-sede', 'VIA GAMMA 3'); await clicca(p, '💾 Salva'); await p.waitForTimeout(900);
    let d = await H.dump(t); let k = Object.keys(d).find(x => x.endsWith('lightsheets/L1'));
    c('B09', 'premendolo si salva come prima', 'VIA GAMMA 3', d[k].sede, d[k].sede === 'VIA GAMMA 3');
    await p.evaluate(() => { as.view = 'massimali'; return renderAdmin(); }); await p.waitForTimeout(1000); await p.evaluate(() => openSvcCapForm('WRK00001', 0, 'ROSSI MARIO')); await p.waitForTimeout(800); s = await stile(p, '💾 Salva massimale'); await shot(p, '💾 Salva massimale', 'fo44b-massimale-1280.png');
    c('B10', 'Admin, massimale: «💾 Salva massimale» rosso', 'rosso', desc(s), rosso(s));
    await p.fill('#svccap-hours', '100'); await clicca(p, '💾 Salva massimale'); await p.waitForTimeout(900);
    d = await H.dump(t); k = Object.keys(d).find(x => /svccaps\/WRK00001__0$/.test(x));
    c('B11', 'premendolo il massimale si salva come prima', '100', k ? d[k].maxHours : 'assente', k && +d[k].maxHours === 100);
    await p.evaluate(() => openEditServizioAnag('WRK00001', 0)); await p.waitForTimeout(800); s = await stile(p, '💾 Salva correzione');
    c('B12', 'Admin, correzione del servizio: «💾 Salva correzione» rosso', 'rosso', desc(s), rosso(s));
    await p.evaluate(() => { try { closeEditAnag() } catch (e) {} });
    await p.evaluate(() => manageViewer('VWR00001', 'VERDI VERA')); await p.waitForTimeout(900); s = await stile(p, '💾 Salva assegnazioni'); await shot(p, '💾 Salva assegnazioni', 'fo44b-assegnazioni-1280.png');
    c('B13', 'Admin, assegnazioni del visualizzatore: «💾 Salva assegnazioni» rosso', 'rosso', desc(s), rosso(s));
    const val = await p.evaluate(() => { const cb = document.querySelector('#viewer-checklist input[type=checkbox]'); if (cb) cb.checked = true; return cb ? cb.value : ''; }); await clicca(p, '💾 Salva assegnazioni'); await p.waitForTimeout(900);
    d = await H.dump(t); k = Object.keys(d).find(x => x.endsWith('users/VWR00001'));
    c('B14', 'premendolo le assegnazioni si salvano come prima', 'viewableWorkers = [' + val + '] (la persona spuntata)', JSON.stringify(d[k].viewableWorkers), !!val && JSON.stringify(d[k].viewableWorkers) === JSON.stringify([val]));
    err = err.concat(await H.fine(t)); }
  // telefono
  { const t = await apri(b, H.URL, W, 'w390', 390); await t.page.evaluate(() => { ws.view = 'servizi'; return renderWorker(); }); await t.page.waitForTimeout(800); const s = await stile(t.page, '💾 Salva servizio'); const a = await sc(t.page);
    c('B15', '390px, I miei servizi: pulsante rosso dentro lo schermo, la pagina non scorre di lato', '390 · dentro', a[0] + ' · ' + (s && s.dentro), a[0] <= a[1] && rosso(s) && s.dentro); err = err.concat(await H.fine(t)); }
  { const t = await apri(b, H.URL, ADM, 'a390', 390); await t.page.evaluate(() => { as.year = 2026; as.view = 'massimali'; return renderAdmin(); }); await t.page.waitForTimeout(1000); await t.page.evaluate(() => openSvcCapForm('WRK00001', 0, 'ROSSI MARIO')); await t.page.waitForTimeout(800); const s = await stile(t.page, '💾 Salva massimale'); const a = await sc(t.page);
    c('B16', '390px, finestra del massimale: pulsante rosso dentro lo schermo, la pagina non scorre di lato', '390 · dentro', a[0] + ' · ' + (s && s.dentro), a[0] <= a[1] && rosso(s) && s.dentro); err = err.concat(await H.fine(t)); }
  c('B17', 'nessun errore di pagina', '0', err.length + (err.length ? ' ' + err.join(' | ') : ''), err.length === 0);
  await b.close(); H.riepilogo('fo-rev44b');
})().catch(e => { console.error(e); process.exit(2); });
