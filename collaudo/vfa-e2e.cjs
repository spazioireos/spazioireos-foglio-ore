// V Formule App — Fogli ore, parte 2: i totali che l'app MOSTRA (admin e lavoratore) contro un ricalcolo indipendente
// fatto in minuti interi sugli stessi dati inventati. Schermate: Quadro anno civile e scolastico, Per mese, Anno civile
// dell'operatore, Vista d'insieme (mese e anno), Attribuzioni (massimali), foglio unico del lavoratore.
// SOLO DATI INVENTATI. Uso: NODE_PATH=/opt/node-tools/node_modules node collaudo/vfa-e2e.cjs
const H = require('./fo-a00-comune.cjs');
const { c } = H;
let seme = 7; const rnd = () => { seme = (seme * 1103515245 + 12345) % 2147483648; return seme / 2147483648; }; const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
function minuti(v) { if (v == null) return null; const t = String(v).trim().replace(/[.,;hH]/g, ':'); if (!t) return null; let h, m;
  if (t.includes(':')) { const p = t.split(':'); h = +p[0]; m = p[1] === '' ? 0 : +p[1]; } else if (t.length <= 2) { h = +t; m = 0; } else if (t.length === 3) { h = +t[0]; m = +t.slice(1); } else { h = +t.slice(0, 2); m = +t.slice(2); }
  return h * 60 + m; }
const DIR = [['t1f', 't1t'], ['t2f', 't2t'], ['t3f', 't3t'], ['t4f', 't4t']], IND = [['iF', 'iT'], ['iF2', 'iT2']];
const minF = (e, F) => F.reduce((t, [a, b]) => { const x = minuti(e[a]), y = minuti(e[b]); return (x != null && y != null && y > x) ? t + y - x : t; }, 0);
const cent = (min) => Math.floor((10 * min + 3) / 6);
const dec = (min) => { if (min <= 0) return ''; const k = cent(min); return Math.floor(k / 100) + ',' + String(k % 100).padStart(2, '0'); };
function scrivi(min) { const h = Math.floor(min / 60), m = min % 60, H2 = String(h).padStart(2, '0'), M = String(m).padStart(2, '0');
  const f = [H2 + ':' + M, H2 + M, H2 + '.' + M, h + 'h' + M, h + ':' + M]; if (h < 10) f.push(h + M); if (m === 0) f.push(String(h)); return f[ri(0, f.length - 1)]; }
function giorno() { const e = {}; let t = ri(84, 108) * 5;
  for (const [a, b] of DIR.slice(0, ri(1, 2))) { const f = t + ri(6, 50) * 5; e[a] = scrivi(t); e[b] = scrivi(f); t = f + ri(0, 10) * 5; }
  if (rnd() < .5) { const s = ri(180, 216) * 5, f = s + ri(1, 24) * 5; e.iF = scrivi(s); e.iT = scrivi(f); e.mot = 'Programmazione'; }
  if (rnd() < .2) e.perm = ['1h', '1,5h', '2h', '2,5h'][ri(0, 3)]; if (rnd() < .2) e.spole = String(ri(1, 3)); if (rnd() < .3) e.pausa = '1'; if (rnd() < .08) e.nonImp = 'X';
  return e; }
const MESI = [[2026, 9], [2026, 10], [2026, 11], [2026, 12], [2027, 1], [2027, 2]];
const W = [['WRK00001', 'ROSSI', 'MARIO', 2], ['WRK00002', 'VERDI', 'LUCA', 1], ['WRK00003', 'BIANCHI', 'ANNA', 3]];
const docs = {}, ATT = {};   // ATT[uid][y_m] = {si:{o,i,perm,sp,pa,ni,gg:Set}, abs:{giorno:tipo}, gg:Set}
for (const [uid, , , ns] of W) { ATT[uid] = {};
  for (const [y, m] of MESI) { const nd = new Date(y, m, 0).getDate(); const A = ATT[uid][y + '_' + m] = { svc: {}, abs: {}, gg: new Set() };
    const days = []; for (let s = 0; s < ns; s++) days.push({});
    for (let d = 1; d <= nd; d++) {
      if (rnd() < .07) { const tp = ['FERIE', 'MALATTIA'][ri(0, 1)]; days.forEach(x => x[d] = { absence: tp }); A.abs[d] = tp; continue; }
      days.forEach(x => { if (rnd() < .45) x[d] = giorno(); }); }
    // un mese in cui un servizio ha SOLO un permesso (nessuna ora): il permesso deve contare lo stesso
    if (uid === 'WRK00003' && y === 2026 && m === 11) { days[2] = { 5: { perm: '2h' } }; }
    days.forEach((dd, si) => { const k = 'timesheets/' + uid + '__' + y + '_' + m + '_' + si;
      docs[k] = { workerUid: uid, workerName: '', year: y, month: m, serviceIdx: si, mansione: ['Educatore/Assistente', 'Insegnante/Istruttore', 'Altro'][si], sede: 'Scuola', dettagli: 'VIA ' + (si + 1), comune: 'PROVOPOLI', alunno: '', days: dd };
      const S = A.svc[si] = { o: 0, i: 0, perm: 0, sp: 0, pa: 0, ni: 0, gg: new Set() };
      for (const d in dd) { const e = dd[d]; if (+d > nd) continue; if (e.perm) S.perm += parseFloat(e.perm.replace(',', '.'));
        if (e.spole) S.sp += +e.spole; if (e.pausa) S.pa += +e.pausa; if (e.absence) continue; if (e.nonImp) S.ni++;
        const o = minF(e, DIR), i = minF(e, IND); S.o += o; S.i += i; if (o + i > 0) { S.gg.add(+d); A.gg.add(+d); } } }); } }
docs['svccaps/WRK00001__0'] = { workerUid: 'WRK00001', serviceIdx: 0, maxHours: 400, periodType: 'civile', periodYear: 2026 };
docs['svccaps/WRK00002__0'] = { workerUid: 'WRK00002', serviceIdx: 0, maxHours: 300, periodType: 'scolastico', periodYear: 2026 };
const ADM = H.u('ADMIN0001', H.ADMIN, 'admin', 'AMMINISTRAZIONE', 'PROVA');
const UT = W.map(([id, cg, nm]) => H.u(id, cg.toLowerCase() + '@esempio.it', 'worker', cg, nm));
const somma = (uid, mesi, f) => mesi.reduce((t, [y, m]) => { const A = ATT[uid][y + '_' + m]; return t + (A ? Object.values(A.svc).reduce((u, S) => u + f(S), 0) : 0); }, 0);
const OI = S => S.o + S.i;
const civ = MESI.filter(([y]) => y === 2026), sc = MESI;   // a.s. 2026/27 = set 2026 → ago 2027 (qui fino a febbraio)
const num = s => s === '—' || s === '' || s == null ? '' : s.trim();

(async () => {
  const browser = await H.chromium.launch();
  const t = await H.apri(browser, H.seme('vfa', [ADM].concat(UT), docs), { viewport: { width: 1400, height: 900 }, oggi: '2027-03-20T10:00:00' });
  await H.entra(t, H.ADMIN); await t.page.waitForTimeout(800); const p = t.page;
  const vai = async (o, aspetta) => { await p.evaluate(o => { Object.assign(as, o); renderAdmin(); }, o); if (aspetta) await p.waitForFunction(a => document.getElementById('app-main').innerText.includes(a), aspetta, { timeout: 30000 }).catch(() => {}); await p.waitForTimeout(800); };
  // ---- Quadro anno civile 2026 e scolastico 2026/27
  for (const [vista, o, mesiQ, col] of [['quadro', { view: 'quadro', year: 2026 }, civ, m => m[1] - 1], ['quadroSc', { view: 'quadroSc', scolYear: 2026 }, sc, m => (m[1] + 3) % 12]]) {
    await vai(o, 'ANNO'); await p.waitForSelector('table.qtbl tbody tr', { timeout: 30000 }).catch(() => {});
    const righe = await p.$$eval('table.qtbl tbody tr', rs => rs.map(r => [...r.querySelectorAll('td')].map(x => x.innerText.trim())));
    let bad = []; if (process.env.DBG) console.log('DBG quadro', JSON.stringify(righe.slice(0, 2)));
    for (const [uid, cg, nm] of W) { const r = righe.find(x => x[0] === cg + ' ' + nm); if (!r) { bad.push(cg + ' manca'); continue; }
      // rev 28: i mesi si quadrano sull'ANNO (centesimi che mancano o avanzano: uno per mese, dal mese più grande; a parità il primo)
      const cm = mesiQ.map(mm => { const x = somma(uid, [mm], OI); return x > 0 ? cent(x) : 0; }), totC = cent(somma(uid, mesiQ, OI));
      let d = totC - cm.reduce((a, b) => a + b, 0); const ord = cm.map((x, i) => i).filter(i => cm[i] > 0).sort((a, b) => cm[b] - cm[a] || a - b);
      if (d !== 0 && Math.abs(d) <= ord.length) for (let k = 0; k < Math.abs(d); k++) cm[ord[k]] += Math.sign(d);
      const dc = k => k <= 0 ? '' : Math.floor(k / 100) + ',' + String(k % 100).padStart(2, '0');
      mesiQ.forEach((mm, j) => { const att = dc(cm[j]); if (num(r[1 + col(mm)]) !== att) bad.push(cg + ' ' + mm.join('/') + ': ' + r[1 + col(mm)] + '≠' + att); });
      const anno = dec(somma(uid, mesiQ, OI)); if (num(r[r.length - 1]) !== anno) bad.push(cg + ' ANNO ' + r[r.length - 1] + '≠' + anno);
      const sommaVis = mesiQ.reduce((t2, mm) => { const v = num(r[1 + col(mm)]); return t2 + (v ? Math.round(parseFloat(v.replace(',', '.')) * 100) : 0); }, 0);
      if (sommaVis !== totC) bad.push(cg + ' somma dei mesi a video ' + sommaVis + '≠ANNO ' + totC); }
    c('E-' + vista, 'Quadro ' + (vista === 'quadro' ? 'anno civile 2026' : 'anno scolastico 2026/27') + ': ogni mese e l\'ANNO', 'uguali al ricalcolo in minuti, mesi quadrati sull\'ANNO (rev 28)', bad.length + ' ' + bad.slice(0, 4).join(' · '), bad.length === 0); }
  // ---- Per mese (operatore) — tutti i mesi di tutti
  { let bad = [];
    for (const [uid, cg, nm] of W) for (const [y, m] of MESI) { await vai({ view: 'worker', uid, name: cg + ' ' + nm, subTab: 'mese', year: y, month: m }, 'TOTALE MESE');
      const tx = await p.$eval('#app-main', e => e.innerText.replace(/\s+/g, ' ')); const A = ATT[uid][y + '_' + m];
      const o = Object.values(A.svc).reduce((t2, S) => t2 + S.o, 0), i = Object.values(A.svc).reduce((t2, S) => t2 + S.i, 0);
      const perm = Object.values(A.svc).reduce((t2, S) => t2 + S.perm, 0), sp = Object.values(A.svc).reduce((t2, S) => t2 + S.sp, 0), pa = Object.values(A.svc).reduce((t2, S) => t2 + S.pa, 0);
      const g = (re) => (tx.match(re) || [, '?'])[1]; if (process.env.DBG && uid === 'WRK00001' && m === 9) { const k = tx.indexOf('TOTALE MESE'); console.log('DBG mese', tx.slice(k, k + 400)); }
      const eff = [g(/Ordinarie: ([\d,]+)/), g(/Indirette: ([\d,]+)/), g(/ORDINARIE \+ INDIRETTE: ([\d,]+) ore/), g(/Permessi: ([\d,]+h|—)/), g(/Spole: (\d+|—)/), g(/Pause pranzo: (\d+|—)/)];
      const att = [dec(o) || '0,00', dec(i) || '0,00', dec(o + i) || '0,00', perm ? String(perm).replace('.', ',') + 'h' : '—', sp ? String(sp) : '—', pa ? String(pa) : '—'];
      if (eff.join('|') !== att.join('|')) bad.push(cg + ' ' + m + '/' + y + ': ' + eff.join('|') + ' ≠ ' + att.join('|'));
      const ab = Object.keys(A.abs).length; if (ab > 0 && !new RegExp('Assenze[^0-9]{0,40}' + ab + ' ?gg').test(tx)) bad.push(cg + ' ' + m + '/' + y + ' assenze ' + ab + ' non trovate'); }
    c('E-mese', 'Per mese: ordinarie, indirette, totale, permessi, spole, pause, assenze (3 operatori × 6 mesi)', 'uguali al ricalcolo', bad.length + ' ' + bad.slice(0, 3).join(' · '), bad.length === 0); }
  // ---- Anno civile dell'operatore (tabella annuale)
  { let bad = [];
    for (const [uid, cg, nm] of W) { await vai({ view: 'worker', uid, name: cg + ' ' + nm, subTab: 'civile', year: 2026 }, 'Totale');
      const foot = await p.$$eval('#app-main tfoot tr td', x => x.map(y => y.innerText.trim()));
      const o = somma(uid, civ, S => S.o), i = somma(uid, civ, S => S.i); const ab = civ.reduce((t2, [y, m]) => t2 + Object.keys(ATT[uid][y + '_' + m].abs).length, 0);
      if (num(foot[1]) !== (dec(o) || '0,00') || num(foot[2]) !== (dec(i) || '0,00') || foot[3] !== ab + 'gg') bad.push(cg + ': ' + foot.slice(0, 4).join('|') + ' ≠ ' + [dec(o), dec(i), ab + 'gg'].join('|')); }
    c('E-civile', 'Anno civile 2026 dell\'operatore: riga Totale (ordinarie, indirette, assenze)', 'uguali al ricalcolo', bad.length + ' ' + bad.join(' · '), bad.length === 0); }
  // ---- Vista d'insieme: mese di novembre 2026 e anno civile 2026
  for (const [per, mesiV, lab] of [['mese', [[2026, 11]], 'novembre 2026'], ['civile', civ, 'anno civile 2026']]) {
    await vai({ view: 'insieme', viPer: per, year: 2026, month: 11 }, 'TOTALE ANNO'); let bad = [];
    const tab = await p.evaluate(() => [...document.querySelectorAll('#app-main table')].filter(t => /Mese \/ Servizio/.test(t.innerText)).map(t => ({ nome: t.closest('div[style*="border-radius:12px"]') ? t.closest('div[style*="border-radius:12px"]').querySelector('span').innerText.trim() : '', righe: [...t.querySelectorAll('tr')].map(r => [...r.querySelectorAll('td')].map(x => x.innerText.trim())) })));
    for (const [uid, cg, nm] of W) { const T = tab.find(x => x.nome === cg + ' ' + nm); if (!T) { bad.push(cg + ' manca'); continue; }
      const tot = T.righe.find(r => /TOTALE ANNO/.test(r[0] || '')) || [];
      const o = somma(uid, mesiV, S => S.o), i = somma(uid, mesiV, S => S.i), perm = somma(uid, mesiV, S => S.perm), sp = somma(uid, mesiV, S => S.sp), pa = somma(uid, mesiV, S => S.pa), ni = somma(uid, mesiV, S => S.ni);
      const gg = mesiV.reduce((t2, [y, m]) => t2 + ATT[uid][y + '_' + m].gg.size, 0);
      const att = [dec(o), dec(i), dec(o + i) || '0,00', gg ? String(gg) : '', perm ? dec(Math.round(perm * 60)) : '', sp ? String(sp) : '', pa ? String(pa) : '', ni ? String(ni) : ''];
      const eff = tot.slice(1, 9).map(num);
      if (eff.join('|') !== att.join('|')) bad.push(cg + ': ' + eff.join('|') + ' ≠ ' + att.join('|'));
      for (const [y, m] of mesiV) { const r = T.righe.find(x => new RegExp('Totale ' + ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'][m - 1]).test(x[0] || ''));
        const A = ATT[uid][y + '_' + m]; const mo = Object.values(A.svc).reduce((t2, S) => t2 + OI(S), 0), mp = Object.values(A.svc).reduce((t2, S) => t2 + S.perm, 0);
        if (!r) { bad.push(cg + ' ' + m + ' riga mese manca'); continue; }
        if (num(r[3]) !== (dec(mo) || '0,00') || num(r[5]) !== (mp ? dec(Math.round(mp * 60)) : '')) bad.push(cg + ' ' + m + '/' + y + ' riga mese: ore ' + r[3] + ' perm ' + r[5] + ' ≠ ' + dec(mo) + ' perm ' + (mp ? dec(Math.round(mp * 60)) : '—')); } }
    c('E-insieme-' + per, 'Vista d\'insieme ' + lab + ': righe dei mesi e TOTALE ANNO (ordinarie, indirette, ore, giorni, permessi, spole, pause, non imp.)', 'uguali al ricalcolo', bad.length + ' ' + bad.slice(0, 3).join(' · '), bad.length === 0); }
  // ---- Excel della Vista d'insieme (anno civile 2026) e Backup Excel: i numeri scritti nei fogli
  { const XLSX = require('/home/user/ore-mensili-dipendenti/collaudo/.strumenti/node_modules/xlsx');
    await vai({ view: 'insieme', viPer: 'civile', year: 2026, month: 11 }, 'TOTALE ANNO');
    const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 30000 }), p.evaluate(() => exportInsieme())]);
    const f = H.OUT + '/vfa-insieme.xlsx'; await dl.saveAs(f); const wb = XLSX.readFile(f); const aoa = XLSX.utils.sheet_to_json(wb.Sheets['Voci del periodo'] || wb.Sheets[wb.SheetNames[0]], { header: 1 });   // rev 38: foglio «Voci del periodo», intestazione sotto il titolo (attesa aggiornata)
    const hd = aoa.find(x => x && x.includes('TOTALE ORE')) || aoa[0], iTot = hd.indexOf('TOTALE ORE'), iP = hd.indexOf('Permessi (h)'), iO = hd.indexOf('Ordinarie'); let bad = [];
    for (const [uid, cg, nm, ns] of W) for (let si = 0; si < ns; si++) { const r = aoa.find(x => x[0] === cg + ' ' + nm && x[1] === ['1°', '2°', '3°'][si] + ' servizio') || aoa.find(x => x[0] === cg + ' ' + nm && String(x[1]).startsWith(String(si + 1)));
      const tot = civ.reduce((t2, [y, m]) => t2 + OI(ATT[uid][y + '_' + m].svc[si]), 0), pe = civ.reduce((t2, [y, m]) => t2 + ATT[uid][y + '_' + m].svc[si].perm, 0);
      if (!r) { bad.push(cg + ' ' + (si + 1) + '° riga manca'); continue; }
      if (Math.abs(r[iTot] - cent(tot) / 100) > 1e-9 || Math.abs((r[iP] || 0) - pe) > 1e-9) bad.push(cg + ' ' + (si + 1) + '°: tot ' + r[iTot] + ' perm ' + r[iP] + ' ≠ ' + cent(tot) / 100 + ' perm ' + pe); }
    c('E-xls-insieme', 'Excel della Vista d\'insieme 2026: TOTALE ORE e Permessi per operatore e servizio', 'uguali al ricalcolo (al centesimo)', bad.length + ' ' + bad.slice(0, 3).join(' · '), bad.length === 0);
    await vai({ view: 'list' }, 'Backup Excel');
    const [dl2] = await Promise.all([p.waitForEvent('download', { timeout: 60000 }), p.click('button:has-text("Backup Excel")')]);
    const f2 = H.OUT + '/vfa-backup.xlsx'; await dl2.saveAs(f2); const wb2 = XLSX.readFile(f2); let bad2 = [], nTot = 0;
    for (const [uid, cg, nm, ns] of W) { const sh = wb2.Sheets[cg + ' ' + nm]; if (!sh) { bad2.push(cg + ' foglio manca'); continue; } const a = XLSX.utils.sheet_to_json(sh, { header: 1 });
      let mese = null, si = -1;
      for (const r of a) { const t0 = String(r[0] || ''); const mm = t0.match(/^(\w+) (\d{4}) · (\d+)°/); if (mm) { mese = [+mm[2], ['Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno', 'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'].indexOf(mm[1]) + 1]; si = +mm[3] - 1; continue; }   // rev 38: «Mese anno · N° servizio — …» (attesa aggiornata)
        if (r[1] === 'TOTALI' && mese && ATT[uid][mese.join('_')]) { nTot++; const S = ATT[uid][mese.join('_')].svc[si]; if (!S) continue; const tot = r[r.length - 1];
          if (Math.abs(tot - cent(OI(S)) / 100) > 1e-9) bad2.push(cg + ' ' + mese.join('/') + ' ' + (si + 1) + '°: ' + tot + '≠' + cent(OI(S)) / 100); } } }
    c('E-xls-backup', 'Backup Excel: riga TOTALI di ogni mese e servizio', 'uguali al ricalcolo (al centesimo)', bad2.length + ' su ' + nTot + ' ' + bad2.slice(0, 3).join(' · '), bad2.length === 0 && nTot > 0); }
  // ---- Attribuzioni: consumo dei massimali
  { await vai({ view: 'massimali', year: 2026 }, 'restano'); const tx = await p.$eval('#app-main', e => e.innerText.replace(/\s+/g, ' '));
    const c1 = somma('WRK00001', civ, S => 0) + civ.reduce((t2, [y, m]) => t2 + OI(ATT.WRK00001[y + '_' + m].svc[0]), 0);
    const c2 = sc.reduce((t2, [y, m]) => t2 + OI(ATT.WRK00002[y + '_' + m].svc[0]), 0);
    const a1 = dec(c1) + ' / 400,00 h · restano ' + dec(400 * 60 - c1) + ' h', a2 = dec(c2) + ' / 300,00 h · restano ' + dec(300 * 60 - c2) + ' h';
    c('E-massimali', 'Attribuzioni: consumato e residuo (civile 2026 per ROSSI 1°, a.s. 2026/27 per VERDI 1°)', a1 + ' · ' + a2, (tx.match(/[\d,]+ \/ 400,00 h · restano [\d,]+ h/) || ['?'])[0] + ' · ' + (tx.match(/[\d,]+ \/ 300,00 h · restano [\d,]+ h/) || ['?'])[0], tx.includes(a1) && tx.includes(a2)); }
  const e1 = await H.fine(t); c('E-errori-admin', 'errori di pagina (admin)', '0', e1.length + ' ' + e1.join('|').slice(0, 120), e1.length === 0);
  // ---- Lavoratore: foglio unico di novembre 2026 (piede e riquadro per servizio)
  { const t2 = await H.apri(browser, H.seme('vfa-w', [ADM].concat(UT), docs), { viewport: { width: 1400, height: 900 }, oggi: '2026-11-25T10:00:00' });
    await H.entra(t2, 'rossi@esempio.it'); await t2.page.waitForTimeout(800);
    await t2.page.evaluate(() => { ws.year = 2026; ws.month = 11; ws.view = 'unico'; ws.fuExtra = {}; return renderWorker(); }); await t2.page.waitForTimeout(1800);
    const foot = await t2.page.$eval('#fu-foot', e => e.innerText.replace(/\s+/g, ' ')).catch(() => '');
    const A = ATT.WRK00001['2026_11']; const o = Object.values(A.svc).reduce((t3, S) => t3 + S.o, 0), i = Object.values(A.svc).reduce((t3, S) => t3 + S.i, 0);
    const att = 'Ordinarie ' + (dec(o) || '0,00') + ' + Indirette ' + (dec(i) || '0,00') + ' = ✅ ' + (dec(o + i) || '0,00') + ' ore · Assenze: ' + Object.keys(A.abs).length + 'gg';
    c('E-unico', 'foglio unico del lavoratore: piede del mese', att, foot.slice(0, 120), foot.includes(att));
    // totale del giorno in ore:minuti nel foglio del servizio (il lavoratore vede ore e minuti)
    await t2.page.evaluate(() => { ws.year = 2026; ws.month = 11; ws.si = 0; ws.view = 'foglio'; return renderWorker(); }); await t2.page.waitForTimeout(1500);
    const celle = await t2.page.$$eval('.tbl tbody tr', rs => rs.map(r => { const c3 = r.querySelectorAll('td'); return c3.length ? c3[c3.length - 1].innerText.trim() : ''; }));
    const dd = (docs['timesheets/WRK00001__2026_11_0'] || {}).days || {}; let bad = [];
    for (let d = 1; d <= 30; d++) { const e = dd[d]; if (!e || e.absence) continue; const mm = minF(e, DIR) + minF(e, IND); if (!mm) continue; const att2 = Math.floor(mm / 60) + ':' + String(mm % 60).padStart(2, '0');
      if (!celle.some(x => x === att2 || x.startsWith(att2 + ' '))) { bad.push('g' + d + ' ' + att2); if (process.env.DBG) console.log('DBG giorno', d, JSON.stringify(e), celle.length); } }
    if (process.env.DBG) console.log('DBG celle', JSON.stringify(celle.slice(0, 40)));
    c('E-giorno-hm', 'foglio del servizio: totale di ogni giorno in ore:minuti', 'ogni giorno presente e giusto', bad.length + ' ' + bad.slice(0, 5).join(' '), bad.length === 0);
    const e2 = await H.fine(t2); c('E-errori-lav', 'errori di pagina (lavoratore)', '0', String(e2.length), e2.length === 0); }
  await browser.close();
  H.riepilogo('vfa-e2e');
})().catch(e => { console.error('ERRORE SCRIPT', e); process.exit(1); });
