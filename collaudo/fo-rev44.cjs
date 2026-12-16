// fo-rev44 — pulsante principale del salvataggio rosso vivo con la scritta gialla, in alto a destra, grigiolino se non utilizzabile
// (Christian, 16/12/2026: «il pulsante salva sia in rosso vivo e scritta gialla in alto a dx, ben visibile e si schiarisca o diventi grigiolino
// se non utilizzabile», uguale in tutte le app). Confronto con la rev 43 in /fo43/. SOLO DATI INVENTATI.
// Uso: NODE_PATH=/opt/node-tools/node_modules node collaudo/fo-rev44.cjs [cartella-png]
const H = require('./fo-a00-comune.cjs'); const { c } = H; const path = require('path'); const fs = require('fs');
const PNG = process.argv[2] || ''; if (PNG) fs.mkdirSync(PNG, { recursive: true });
const U43 = H.URL.replace('/fo/', '/fo43/');
const ADM = H.u('ADMIN0001', H.ADMIN, 'admin', 'AMMINISTRAZIONE', 'PROVA');
const W = H.u('WRK00001', 'lavora@esempio.it', 'worker', 'ROSSI', 'MARIO');
const ED = H.u('EDT00001', 'editor@esempio.it', 'editor', 'EDITORI', 'ELIO');
const D = { 3: { t1f: '08:00', t1t: '12:00' }, 5: { absence: 'FERIE' } };
const L = { 'lightsheets/L1': { editorUid: 'EDT00001', editorName: 'EDITORI ELIO', name: 'VERDI ANNA', ruolo: 'Impiegato', retrib: 'Retribuito', materia: 'MUSICA', comune: 'MILANO', sede: 'VIA ALFA 1', hours: { 2026: { 9: 4 } }, skip: {} } };
const seme = (tag, extra) => H.seme('r44-' + tag, [ADM, W, ED], Object.assign({}, H.ts(W.auth.uid, 2026, 12, 0, D, { workerName: 'ROSSI MARIO' }), L, extra || {}));
const OGGI = '2026-12-15T09:00:00';
async function lav(b, url, Wd, tag, extra) { const t = await H.apri(b, seme(tag, extra), { viewport: { width: Wd, height: 900 }, url, oggi: OGGI }); await H.entra(t, W.auth.email); await H.apriFoglio(t, 2026, 12, 0); return t; }
async function edi(b, url, Wd, tag) { const t = await H.apri(b, seme(tag), { viewport: { width: Wd, height: 900 }, url, oggi: OGGI }); await H.entra(t, ED.auth.email);
  await t.page.evaluate(() => { ws.view = 'light'; ls.schoolYear = 2026; return renderWorker(); }); await t.page.waitForSelector('input[data-row]'); await t.page.waitForTimeout(300); return t; }
const unico = async t => { await t.page.evaluate(() => { ws.view = 'unico'; return renderWorker(); }); await t.page.waitForTimeout(800); };
// aspetto e posizione del pulsante: colori calcolati, e se è l'ultimo a destra nella sua riga
const stile = (p, sel) => p.evaluate(sel => { const b = typeof sel === 'string' && sel[0] === '#' ? document.querySelector(sel) : [...document.querySelectorAll('button')].find(x => x.innerText.trim() === sel);
  if (!b) return null; const s = getComputedStyle(b), r = b.getBoundingClientRect(), par = b.parentElement, pr = par.getBoundingClientRect();
  const fr = [...par.children].filter(x => x !== b && x.getBoundingClientRect().width > 0);
  const destra = fr.every(x => { const q = x.getBoundingClientRect(); return q.right <= r.right + 0.5 || q.top >= r.bottom - 1 || q.bottom <= r.top + 1; });
  return { bg: s.backgroundColor, col: s.color, bord: s.borderTopWidth + ' ' + s.borderTopStyle + ' ' + s.borderTopColor, fw: s.fontWeight, fs: s.fontSize, h: Math.round(r.height), sh: s.boxShadow, cur: s.cursor,
    destra, scarto: Math.round(pr.right - parseFloat(getComputedStyle(par).paddingRight) - r.right), dentro: r.left >= 0 && r.right <= innerWidth + 0.5, txt: b.innerText.trim(), vis: s.display !== 'none', dis: b.disabled }; }, sel);
const rosso = s => s && s.bg === 'rgb(225, 6, 0)' && s.col === 'rgb(255, 230, 0)' && s.bord === '2px solid rgb(127, 0, 0)' && s.fw === '900' && s.fs === '15px' && s.h >= 40 && /rgba\(0, 0, 0, 0\.3\)/.test(s.sh);
const grigio = s => s && s.bg === 'rgb(229, 231, 235)' && s.col === 'rgb(156, 163, 175)' && /rgb\(203, 213, 225\)/.test(s.bord) && s.sh === 'none' && s.cur === 'default';
const desc = s => s ? [s.bg, s.col, s.bord, s.fw, s.fs, s.h + 'px', s.destra ? 'a destra' : 'NON a destra', 'scarto ' + s.scarto].join(' · ') : 'non trovato';
const sc = p => p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
const shot = async (p, sel, nome) => { if (!PNG) return; const b = typeof sel === 'string' && sel[0] === '#' ? p.locator(sel) : p.locator('button', { hasText: sel }).first();
  const bb = await b.boundingBox(); if (!bb) return; const vw = p.viewportSize().width; const x = Math.max(0, Math.min(vw - 900, bb.x + bb.width - 900));
  await p.screenshot({ path: path.join(PNG, nome), clip: { x, y: Math.max(0, bb.y - 70), width: Math.min(900, vw), height: 180 } }); };
(async () => {
  const b = await H.chromium.launch(); let err = [];
  // rev 43: com'era
  const a = await lav(b, U43, 1280, 'f43'); const fa = await stile(a.page, '#btn-save'); await unico(a); const ua = await stile(a.page, '#btn-save-u'); err = err.concat(await H.fine(a));
  const ea = await edi(b, U43, 1280, 'e43'); const la = await stile(ea.page, '💾 Salva le ore'); err = err.concat(await H.fine(ea));
  c('S00', 'rev 43: i tre pulsanti erano verdi', 'verde ×3', [fa.bg, ua.bg, la.bg].join(' | '), fa.bg === 'rgb(29, 158, 117)' && ua.bg === 'rgb(29, 158, 117)' && la.bg === 'rgb(21, 128, 61)');
  // foglio del servizio
  const t = await lav(b, H.URL, 1280, 'f44'); const p = t.page; const fb = await stile(p, '#btn-save'); await shot(p, '#btn-save', 'fo44-foglio-1280.png');
  c('S01', 'foglio: «💾 Salva» rosso vivo, scritta gialla, bordo rosso scuro, 900, 15px, alto ≥ 40px, ombra', 'rgb(225,6,0) · rgb(255,230,0) · 2px solid rgb(127,0,0)', desc(fb), rosso(fb));
  c('S02', 'foglio: il pulsante è il più a destra della sua riga, testo invariato', 'a destra · ' + fa.txt, (fb.destra ? 'a destra' : 'no') + ' · scarto ' + fb.scarto + ' · ' + fb.txt, fb.destra && fb.scarto <= 2 && fb.txt === fa.txt);
  const r = p.locator('.tbl tbody tr').first(); await r.locator('input[data-fld="t1f"]').fill('900'); await r.locator('input[data-fld="t1t"]').fill('1300');
  await p.click('#btn-save'); await p.waitForTimeout(250);
  const dur = await stile(p, '#btn-save'); const d1 = await H.dump(t); const k = Object.keys(d1).find(x => x.endsWith('timesheets/WRK00001__2026_12_0'));
  c('S03', 'premendo 💾 l\'ora scritta arriva nel database', '09:00-13:00', JSON.stringify(d1[k].days[1] || {}), d1[k].days[1] && d1[k].days[1].t1f === '09:00' && d1[k].days[1].t1t === '13:00');
  c('S04', 'subito dopo: «✓ Salvato!» (conferma come prima)', '✓ Salvato!', dur.txt, dur.txt === '✓ Salvato!');
  await p.waitForTimeout(1700); const dopo = await stile(p, '#btn-save');
  c('S05', 'poi torna «💾 Salva» rosso con la scritta gialla (non resta verde)', '💾 Salva · rosso', dopo.txt + ' · ' + desc(dopo), dopo.txt === '💾 Salva' && rosso(dopo) && !dopo.dis);
  const dis = await p.evaluate(() => { const b = document.getElementById('btn-save'); b.disabled = true; const s = getComputedStyle(b); const o = [s.backgroundColor, s.color, s.borderTopColor, s.boxShadow, s.cursor]; b.disabled = false; return o; });
  c('S06', 'non utilizzabile (disabilitato, durante il salvataggio): grigiolino, scritta grigia, niente ombra', 'rgb(229,231,235) · rgb(156,163,175) · rgb(203,213,225) · none · default', dis.join(' · '),
    dis[0] === 'rgb(229, 231, 235)' && dis[1] === 'rgb(156, 163, 175)' && dis[2] === 'rgb(203, 213, 225)' && dis[3] === 'none' && dis[4] === 'default');
  // foglio unico
  await unico(t); const ub = await stile(p, '#btn-save-u'); await shot(p, '#btn-save-u', 'fo44-unico-1280.png');
  c('S07', 'foglio unico: «💾 Salva» rosso con la scritta gialla, il più a destra, testo invariato', 'rosso · a destra · ' + ua.txt, desc(ub) + ' · ' + ub.txt, rosso(ub) && ub.destra && ub.scarto <= 2 && ub.txt === ua.txt);
  const bs = await p.evaluate(() => { const b = document.getElementById('btn-save-u'); b.disabled = true; const s = getComputedStyle(b); const o = [s.backgroundColor, s.color]; b.disabled = false; return o; });
  c('S08', 'foglio unico: grigiolino quando disabilitato', 'rgb(229,231,235) · rgb(156,163,175)', bs.join(' · '), bs[0] === 'rgb(229, 231, 235)' && bs[1] === 'rgb(156, 163, 175)');
  await p.click('#btn-save-u'); await p.waitForTimeout(400); const uu = await stile(p, '#btn-save-u');
  c('S09', 'foglio unico: premendo 💾 conferma «✓ Salvato!» e niente errori', '✓ Salvato!', uu.txt, uu.txt === '✓ Salvato!');
  err = err.concat(await H.fine(t));
  // operatori light dell'editor
  const e = await edi(b, H.URL, 1280, 'e44'); const lb = await stile(e.page, '💾 Salva le ore'); await shot(e.page, '💾 Salva le ore', 'fo44-light-1280.png');
  c('S10', 'light: «💾 Salva le ore» rosso con la scritta gialla, ultimo a destra nella testata (dopo Home ed Esci)', 'rosso · a destra', desc(lb), rosso(lb) && lb.destra);
  const cel = e.page.locator('input[data-row="L1"]').nth(1); await cel.click(); await cel.fill('2,5');
  await e.page.locator('button', { hasText: '💾 Salva le ore' }).click(); await e.page.waitForTimeout(900);
  const dl = await H.dump(e); const kl = Object.keys(dl).find(x => x.endsWith('lightsheets/L1')); const msg = (e.dialoghi.slice(-1)[0] || {}).msg || '';
  c('S11', 'light: premendo «💾 Salva le ore» l\'ora arriva nel database e dice «✅ Tutto salvato.»', '{9:4,10:2.5} · ✅ Tutto salvato.', JSON.stringify(dl[kl].hours[2026]) + ' · ' + msg, dl[kl].hours[2026][10] === 2.5 && msg === '✅ Tutto salvato.');
  err = err.concat(await H.fine(e));
  // mese bloccato: il pulsante resta nascosto come prima
  const bl = await lav(b, H.URL, 1280, 'lk', { 'locks/2026_12': { locked: true } }); const sb = await stile(bl.page, '#btn-save');
  c('S12', 'mese bloccato dall\'admin: «💾 Salva» nascosto come prima', 'nascosto', sb ? (sb.vis ? 'visibile' : 'nascosto') : 'assente', !sb || !sb.vis); err = err.concat(await H.fine(bl));
  // telefono
  const m = await lav(b, H.URL, 390, 'm'); const mf = await stile(m.page, '#btn-save'); const s1 = await sc(m.page); if (PNG) await m.page.screenshot({ path: path.join(PNG, 'fo44-foglio-390.png') });
  await unico(m); const mu = await stile(m.page, '#btn-save-u'); const s2 = await sc(m.page); err = err.concat(await H.fine(m));
  const m2 = await edi(b, H.URL, 390, 'em'); const ml = await stile(m2.page, '💾 Salva le ore'); const s3 = await sc(m2.page); if (PNG) await m2.page.screenshot({ path: path.join(PNG, 'fo44-light-390.png') }); err = err.concat(await H.fine(m2));
  c('S13', '390px: i tre pulsanti rossi, dentro lo schermo, la pagina non scorre di lato', '390 ×3 · dentro', [s1[0], s2[0], s3[0]].join(',') + ' · ' + [mf.dentro, mu.dentro, ml.dentro].join(','),
    s1[0] <= s1[1] && s2[0] <= s2[1] && s3[0] <= s3[1] && mf.dentro && mu.dentro && ml.dentro && rosso(mf) && rosso(mu) && rosso(ml));
  c('S14', 'nessun errore di pagina', '0', err.length + (err.length ? ' ' + err.join(' | ') : ''), err.length === 0);
  await b.close(); H.riepilogo('fo-rev44');
})().catch(e => { console.error(e); process.exit(2); });
