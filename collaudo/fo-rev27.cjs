// fo-rev27 — al dipendente si ricorda che cosa ha risposto chiudendo il mese (Christian, 01/12/2026:
// «Bisogna ricordare al dipendente cosa ha risposto … Metti un + blu elettrico»). Confronto con la rev 26 in /fo26/.
// SOLO DATI INVENTATI. Uso: NODE_PATH=/opt/node-tools/node_modules node collaudo/fo-rev27.cjs
const H = require('./fo-a00-comune.cjs');
const { c } = H;
const OUT = H.OUT + '/rev27'; try { require('fs').mkdirSync(OUT, { recursive: true }); } catch (e) {}
const U26 = H.URL.replace('/fo/', '/fo26/');
const ore = { 3: { t1f: '09:00', t1t: '12:00' } };
const chiuso = (x) => Object.assign({ workerConfirmed: true, meseChiuso: true, meseChiusoAt: '2026-12-01T09:30:00.000Z' }, x || {});
// tre persone: dipendente che chiede (due servizi: «no» e «si» → vince «si»), dipendente che lascia così, esterno senza risposta
const CASI = {
  si: { u: H.u('WRK00001', 'rossi@esempio.it', 'worker', 'ROSSI', 'MARIO'), dip: true,
    docs: () => { const d = Object.assign({}, H.ts('WRK00001', 2026, 11, 0, ore), H.ts('WRK00001', 2026, 11, 1, ore, { mansione: 'Insegnante/Istruttore' }));
      Object.assign(d['timesheets/WRK00001__2026_11_0'], chiuso({ completamento: 'no' })); Object.assign(d['timesheets/WRK00001__2026_11_1'], chiuso({ completamento: 'si' })); return d; } },
  no: { u: H.u('WRK00002', 'verdi@esempio.it', 'worker', 'VERDI', 'LUCA'), dip: true,
    docs: () => { const d = H.ts('WRK00002', 2026, 11, 0, ore); Object.assign(d['timesheets/WRK00002__2026_11_0'], chiuso({ completamento: 'no' })); return d; } },
  est: { u: H.u('WRK00003', 'bianchi@esempio.it', 'worker', 'BIANCHI', 'ANNA'), dip: false,
    docs: () => { const d = H.ts('WRK00003', 2026, 11, 0, ore); Object.assign(d['timesheets/WRK00003__2026_11_0'], chiuso()); return d; } },
};
async function apri(browser, url, caso, L) {
  const k = CASI[caso]; const d = k.docs(); if (k.dip) d['residui/' + k.u.auth.uid] = { dip: true };
  const t = await H.apri(browser, H.seme('r27-' + caso + L, [k.u], d), { viewport: { width: L, height: L < 800 ? 844 : 900 }, url, oggi: '2026-12-01T12:00:00' });
  await H.entra(t, k.u.auth.email); await t.page.waitForTimeout(900);
  return t;
}
const banda = (p) => p.evaluate(() => { const b = [...document.querySelectorAll('div')].filter(x => x.textContent.startsWith('🔒 Mese chiuso e autorizzato')).pop();
  if (!b) return null; const piu = b.querySelector('.chiu-piu'); const r = b.querySelector('.chiu-risp');
  return { testo: b.innerText.replace(/\s+/g, ' ').trim(), piu: piu ? getComputedStyle(piu).color : '', fs: r ? parseFloat(getComputedStyle(r).fontSize) : 0,
    dentro: b.getBoundingClientRect().right <= innerWidth + 1, sw: document.documentElement.scrollWidth }; });
async function vista(t, v) { await t.page.evaluate(([v]) => { ws.year = 2026; ws.month = 11; ws.si = 0; ws.view = v; return renderWorker(); }, [v]); await t.page.waitForTimeout(1200); }
(async () => {
  const browser = await H.chromium.launch();
  { const t = await apri(browser, U26, 'si', 1280); await vista(t, 'foglio'); const b = await banda(t.page);
    c('S00', 'rev 26: banda del mese chiuso', 'nessun ricordo della risposta (prima)', b && b.testo, !!b && !/hai risposto/.test(b.testo)); await H.fine(t); }
  for (const L of [1280, 390]) {
    for (const v of ['foglio', 'unico']) {
      const t = await apri(browser, H.URL, 'si', L); await vista(t, v); const b = await banda(t.page);
      c('S01-' + v + '-' + L, 'dipendente che chiede (' + v + ')', '«hai risposto: + Sì, assegnatemi ferie/permessi a completamento», + blu elettrico', b && (b.testo + ' | ' + b.piu),
        !!b && /hai risposto: \+ Sì, assegnatemi ferie\/permessi a completamento\./.test(b.testo) && b.piu === 'rgb(0, 51, 255)');
      c('S02-' + v + '-' + L, 'grafica', 'scritta ≥ 12,5px, banda nello schermo, niente scorrimento laterale', b && JSON.stringify({ fs: b.fs, dentro: b.dentro, sw: b.sw }), !!b && b.fs >= 12.5 && b.dentro && b.sw <= L);
      if (v === 'foglio' && L === 390) await t.page.screenshot({ path: OUT + '/si-390.png' });
      if (v === 'unico' && L === 1280) { const el = await t.page.$('.chiu-risp'); if (el) await (await el.evaluateHandle(x => x.parentElement)).asElement().screenshot({ path: OUT + '/si-1280.png' }); }
      const sc = (await H.scritture(t)).filter(x => !/^users\//.test(x.path)); const e = await H.fine(t);
      c('S03-' + v + '-' + L, 'solo lettura ed errori', '0 scritture, 0 errori', sc.length + ' · ' + e.length, sc.length === 0 && e.length === 0);
    }
    { const t = await apri(browser, H.URL, 'no', L); await vista(t, 'foglio'); const b = await banda(t.page);
      c('S04-' + L, 'dipendente che lascia così', '«hai risposto: No, lascio così», senza +', b && b.testo, !!b && /hai risposto: No, lascio così\./.test(b.testo) && !b.piu);
      if (L === 390) await t.page.screenshot({ path: OUT + '/no-390.png' }); await H.fine(t); }
    { const t = await apri(browser, H.URL, 'est', L); await vista(t, 'foglio'); const b = await banda(t.page);
      c('S05-' + L, 'esterno (nessuna domanda)', 'banda come prima, senza riga della risposta', b && b.testo, !!b && !/hai risposto/.test(b.testo)); await H.fine(t); }
  }
  await browser.close();
  H.riepilogo('fo-rev27');
})().catch(e => { console.error('ERRORE SCRIPT', e); process.exit(1); });
