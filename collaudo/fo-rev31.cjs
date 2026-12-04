// fo-rev31 — le bande rosse/blu fisse in basso non coprono più il fondo della pagina (Christian, 04/12/2026, sul rilievo (i)
// dell'audit: «cerca di togliere il disguido»). Confronto con la rev 30 in /fo30/. SOLO DATI INVENTATI.
// Uso: NODE_PATH=/opt/node-tools/node_modules node collaudo/fo-rev31.cjs
const H = require('./fo-a00-comune.cjs');
const { c } = H;
const U30 = H.URL.replace('/fo/', '/fo30/');
const ADM = H.u('ADMIN0001', H.ADMIN, 'admin', 'AMMINISTRAZIONE', 'PROVA');
const W = H.u('WRK00001', 'rossi@esempio.it', 'worker', 'ROSSI', 'MARIO');
const docs = () => Object.assign({}, H.ts('WRK00001', 2026, 11, 0, { 2: { t1f: '09:00', t1t: '12:00' } }));
/* misura: in fondo alla pagina, l'ultimo comando visibile sta sopra le bande? */
const misura = p => p.evaluate(() => {
  window.scrollTo(0, document.documentElement.scrollHeight);
  const bande = ['banda-salv', 'banda-ass', 'banda-lett'].map(id => document.getElementById(id)).filter(e => e && getComputedStyle(e).display !== 'none');
  const top = bande.length ? Math.min(...bande.map(e => e.getBoundingClientRect().top)) : innerHeight;
  const el = [...document.querySelectorAll('button, input, select, a, textarea')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden' && !e.closest('#banda-salv,#banda-ass,#banda-lett,.revtag'); });
  const ult = el.sort((a, b) => b.getBoundingClientRect().bottom - a.getBoundingClientRect().bottom)[0];
  const r = ult.getBoundingClientRect();
  return { bande: bande.length, top: Math.round(top), fondo: Math.round(r.bottom), cosa: (ult.innerText || ult.value || ult.tagName).trim().slice(0, 30), pad: document.body.style.paddingBottom, sh: document.documentElement.scrollHeight, sw: document.documentElement.scrollWidth, w: innerWidth };
});
async function apri(browser, url, L, tag) {
  const t = await H.apri(browser, H.seme('r31-' + tag, [ADM, W], docs()), { viewport: { width: L, height: L < 800 ? 844 : 900 }, url });
  await t.page.clock.setFixedTime(new Date('2026-11-20T12:00:00')).catch(() => {});
  await H.entra(t, W.auth.email);
  return t;
}
async function accendi(t, vista) {
  const p = t.page;
  await p.evaluate(v => { ws.year = 2026; ws.month = 11; ws.si = 0; ws.view = v; return renderWorker(); }, vista); await p.waitForTimeout(900);
  const senza = await misura(p);
  await p.evaluate(() => { __fakefb.failWrites = true; });
  await p.evaluate(() => { bandaSalvataggio(true); bandaSalvataggio(true, 'assenza'); }); await p.waitForTimeout(400);
  const con = await misura(p);
  return { senza, con };
}
(async () => {
  const browser = await H.chromium.launch();
  { const t = await apri(browser, U30, 390, 'v30'); const m = await accendi(t, 'foglio');
    c('T00', 'rev 30 a 390px: con le bande accese il fondo della pagina resta coperto', 'ultimo comando sotto l\'inizio delle bande', JSON.stringify(m.con), m.con.bande === 2 && m.con.fondo > m.con.top);
    await H.fine(t); }
  let errori = [];
  for (const L of [1280, 390]) for (const v of ['foglio', 'unico']) {
    const t = await apri(browser, H.URL, L, v + L); const m = await accendi(t, v);
    c('T01-' + v + L, v + ' ' + L + 'px: bande spente, nessuno spazio aggiunto', 'paddingBottom vuoto', JSON.stringify(m.senza), m.senza.pad === '' && m.senza.bande === 0);
    c('T02-' + v + L, v + ' ' + L + 'px: due bande accese, in fondo alla pagina l\'ultimo comando sta sopra le bande', 'fondo ≤ inizio bande', JSON.stringify(m.con), m.con.bande === 2 && m.con.fondo <= m.con.top && m.con.sw <= m.con.w);
    /* chiudendo le bande con la ✕ lo spazio sparisce */
    await t.page.evaluate(() => { document.querySelectorAll('#banda-salv button, #banda-ass button').forEach(b => b.click()); }); await t.page.waitForTimeout(300);
    const m2 = await misura(t.page);
    c('T03-' + v + L, v + ' ' + L + 'px: chiuse con la ✕, lo spazio in fondo sparisce', 'paddingBottom vuoto, altezza come prima', JSON.stringify(m2), m2.bande === 0 && m2.pad === '' && m2.sh === m.senza.sh);
    errori = errori.concat(await H.fine(t));
  }
  /* la banda blu (lettura caduta) si somma alle altre */
  { const t = await apri(browser, H.URL, 390, 'lett'); const p = t.page;
    await p.evaluate(() => { ws.year = 2026; ws.month = 11; ws.si = 0; ws.view = 'foglio'; return renderWorker(); }); await p.waitForTimeout(900);
    await p.evaluate(() => { bandaSalvataggio(true); }); await p.waitForTimeout(200);
    await p.evaluate(() => { const b = document.getElementById('banda-lett') || (function(){ const d = document.createElement('div'); d.id = 'banda-lett'; d.textContent = 'x'; document.body.appendChild(d); return d; })(); b.style.display = 'flex'; bandeImpila(); }); await p.waitForTimeout(200);
    const m = await misura(p);
    c('T04', '390px: banda rossa + blu, il fondo resta visibile', 'fondo ≤ inizio delle bande', JSON.stringify(m), m.bande === 2 && m.fondo <= m.top);
    errori = errori.concat(await H.fine(t)); }
  c('T05', 'nessun errore di pagina', '0', errori.join(' | ') || '0', errori.length === 0);
  H.riepilogo('fo-rev31');
  await browser.close();
})().catch(e => { console.error(e); process.exit(2); });
