// fo-rev22 — rev 22: nella «🔎 Vista d'insieme» ogni servizio, mese per mese, mostra ordinarie, indirette, ore lavorate,
// giorni lavorati, permessi e dove si svolge (sede · via · comune · alunno). Confronto con la rev 21 congelata in /fo21/.
// FO_PNG=cartella salva l'anteprima. SOLO DATI INVENTATI.
const H = require('./fo-a00-comune.cjs');
const { c } = H;
const PNG = process.env.FO_PNG || '';
(async () => {
  const browser = await H.chromium.launch();
  const ADM = H.u('ADMIN0001', H.ADMIN, 'admin', 'AMMINISTRAZIONE', 'PROVA');
  const W1 = H.u('WRK00001', 'rossi.prova@esempio.it', 'worker', 'ROSSI', 'MARIO');
  // servizio 1: 3 giorni, uno con indirette e uno con permesso; il 20 FERIE (scritta su tutti e due i servizi)
  const d0 = { 3: { t1f: '09:00', t1t: '13:00' }, 4: { t1f: '09:00', t1t: '12:00', iF: '14:00', iT: '15:30', mot: 'Riunione' },
    5: { t1f: '900', t1t: '1100', perm: '2' }, 20: { absence: 'FERIE' } };
  const d1 = { 4: { t1f: '16:00', t1t: '18:00' }, 6: { t1f: '14.30', t1t: '17.30' }, 20: { absence: 'FERIE' } };
  const docs = Object.assign({},
    H.ts('WRK00001', 2026, 11, 0, d0, { workerName: 'ROSSI MARIO', mansione: 'Educatore/Assistente', sede: 'Scuola primaria', dettagli: 'VIA DELLE PROVE 1', comune: 'PROVOPOLI', alunno: 'A.B.' }),
    H.ts('WRK00001', 2026, 11, 1, d1, { workerName: 'ROSSI MARIO', mansione: 'Insegnante/Istruttore', sede: 'Casa di quartiere', dettagli: 'PIAZZA FINTA 2', comune: 'PROVOPOLI' }));
  const vista = async (url, viewport) => {
    const t = await H.apri(browser, H.seme('r22' + Math.random(), [ADM, W1], docs), { url, viewport });
    await H.entra(t, H.ADMIN);
    await t.page.evaluate(() => { as.view = 'insieme'; as.viPer = 'mese'; as.year = 2026; as.month = 11; renderAdmin(); });
    await t.page.waitForTimeout(2500);
    return t;
  };
  // rev 21
  { const t = await vista(H.BASE + 'fo21/index.html');
    const th = await t.page.$$eval('#app-main thead th', a => a.map(x => x.textContent.replace(/\s+/g, ' ').trim()));
    c('V00', 'rev 21 · colonne della Vista d\'insieme', 'senza Ordinarie/Indirette/Giorni/Permessi', th.join(' | '), !th.some(x => /Ordinarie|Permessi/.test(x)));
    await t.ctx.close(); }
  const t = await vista(H.URL);
  const p = t.page;
  const th = await p.$$eval('#app-main thead th', a => a.map(x => x.textContent.replace(/\s+/g, ' ').trim()));
  c('V01', 'Colonne nuove', 'Mese / Servizio | Ordinarie | Indirette | Ore lavorate | Giorni lavorati | Permessi (h) | Spole | Pause | Non imp. | Giorni assenza', th.join(' | '),
    th.length === 10 && /Ordinarie/.test(th[1]) && /Indirette/.test(th[2]) && /Ore lavorate/.test(th[3]) && /Giorni ?lavorati/.test(th[4]) && /Permessi/.test(th[5]) && /Spole/.test(th[6]));
  const righe = await p.$$eval('#app-main tbody tr', a => a.map(tr => Array.from(tr.children).map(td => td.textContent.replace(/\s+/g, ' ').trim())));
  const r0 = righe.find(r => /^Serv\.? ?1|1° servizio|EDUCATORE/i.test(r[0]) && r.length === 10) || [];
  const r1 = righe.find(r => /INSEGNANTE/i.test(r[0]) && r.length === 10) || [];
  const tm = righe.find(r => /Totale novembre/i.test(r[0])) || [];
  c('V02', 'Servizio 1: ordinarie 9, indirette 1,5, ore 10,5, giorni 3, permessi 2', '9,00 · 1,50 · 10,50 · 3 · 2,00', r0.slice(1, 6).join(' · '),
    r0[1] === '9,00' && r0[2] === '1,50' && r0[3] === '10,50' && r0[4] === '3' && r0[5] === '2,00');
  c('V03', 'Sotto il servizio: dove si svolge', 'SCUOLA PRIMARIA · VIA DELLE PROVE 1 · PROVOPOLI · A.B.', r0[0], /SCUOLA PRIMARIA · VIA DELLE PROVE 1 · PROVOPOLI · A\.B\./.test(r0[0] || ''));
  c('V04', 'Servizio 2: ordinarie 5, indirette —, giorni 2', '5,00 · — · 5,00 · 2 · —', r1.slice(1, 6).join(' · '), r1[1] === '5,00' && r1[2] === '—' && r1[3] === '5,00' && r1[4] === '2' && r1[5] === '—');
  c('V05', 'Totale del mese: giorni lavorati senza doppioni (il 4 su due servizi conta 1)', '14,00 · 1,50 · 15,50 · 4 · 2,00 · … · FERIE 1', tm.slice(1).join(' · '),
    tm[1] === '14,00' && tm[2] === '1,50' && tm[3] === '15,50' && tm[4] === '4' && tm[5] === '2,00' && /FERIE 1/.test(tm[9] || ''));
  const ta = righe.find(r => /TOTALE ANNO/.test(r[0])) || [];
  c('V06', 'Totale finale coerente col mese', '14,00 · 1,50 · 15,50 · 4 · 2,00', ta.slice(1, 6).join(' · '), ta[1] === '14,00' && ta[3] === '15,50' && ta[4] === '4' && ta[5] === '2,00');
  // l'export Excel non cambia (colonne di prima)
  const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 8000 }).catch(() => null), p.evaluate(() => exportInsieme())]);
  c('V07', 'Export Excel della Vista d\'insieme ancora prodotto', 'un file .xlsx', dl ? dl.suggestedFilename() : 'nessuno', !!dl);
  if (PNG) { const el = await p.$('#app-main > div:last-child > div'); await (el || p).screenshot({ path: PNG + '/Anteprima vista insieme - 27nov26 - rev22.png' }); }
  c('V08', 'Errori di pagina', '0', t.errori.length + ' ' + t.errori.join(' | '), t.errori.length === 0);
  await t.ctx.close();
  { const t2 = await vista(H.URL, { width: 390, height: 844 });
    const ok = await t2.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
    c('V09', 'A 390px la pagina non scorre di lato (la tabella scorre nel suo riquadro)', 'sì', ok, ok);
    await t2.ctx.close(); }
  await browser.close();
  H.riepilogo('fo-rev22');
})();
