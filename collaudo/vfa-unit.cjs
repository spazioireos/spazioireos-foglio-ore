// V Formule App — Fogli ore, parte 1: le formule prese dal file VERO dell'app e confrontate con un ricalcolo
// indipendente (minuti interi, nessuna funzione dell'app riusata). Più le due app che leggono le stesse ore:
// Dipendenti (foParseMin/foOreEntry/foAggregaMese) e Collaboratori (foParseMin/foOreEntry/foAggMese).
// SOLO DATI INVENTATI (generati a caso con un seme fisso). Uso: node collaudo/vfa-unit.cjs
const path = require('path');
const { carica } = require('./vfa-estrai.cjs');
const FO = carica(path.join(__dirname, '..', 'index.html'),
  ['function R2(', 'function normTRead(', 'function parseT(', 'function fmtH(', 'function fmtDec(', 'function calcOrd(', 'function calcInd(',
   'function absByDay(', 'function absStats(', 'const FIXED_HOLIDAYS=', 'function easterMonday(', 'function isHoliday(', 'function daysIn('],
  ['R2', 'normTRead', 'parseT', 'fmtH', 'fmtDec', 'calcOrd', 'calcInd', 'absByDay', 'absStats', 'easterMonday', 'isHoliday', 'daysIn']);
const DIP = carica('/home/user/ore-mensili-dipendenti/index.html', ['const FO_FASCE =', 'function foNorm(', 'function foParseMin(', 'function foOreEntry(', 'function foAggregaMese('],
  ['foParseMin', 'foOreEntry', 'foAggregaMese']);
const COL = carica('/home/user/ore-e-importi-collaboratori/index.html', ['var FO_FASCE=', 'function foNorm(', 'function foParseMin(', 'function foOreEntry(', 'function foAggMese('],
  ['foParseMin', 'foOreEntry', 'foAggMese']);

let n = 0, ko = 0; const reg = [];
function c(id, cosa, atteso, eff, ok) { n++; if (!ok) ko++; reg.push({ id, cosa, atteso, eff, stato: ok ? 'SUPERATO' : 'FALLITO' }); console.log((ok ? 'OK ' : 'KO ') + id + ' · ' + cosa + ' → atteso ' + atteso + ' | effettivo ' + eff); }
let seme = 20261201; const rnd = () => { seme = (seme * 1103515245 + 12345) % 2147483648; return seme / 2147483648; }; const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));

/* ===== ricalcolo indipendente: minuti interi ===== */
// regola storica scritta nel CLAUDE.md: «900» = 09:00, «130» = 01:30, «14.30», «14h30», «9» = 09:00; ora 0-23, minuti 0-59
function minuti(v) {
  if (v === null || v === undefined) return null; let s = String(v).trim(); if (s === '') return null;
  const t = s.replace(/[.,;hH]/g, ':');
  let h, m;
  if (t.includes(':')) { const p = t.split(':'); if (p.length !== 2 || !/^\d+$/.test(p[0]) || !/^\d*$/.test(p[1])) return 'NV'; h = +p[0]; m = p[1] === '' ? 0 : +p[1]; }
  else if (/^\d{1,4}$/.test(t)) { if (t.length <= 2) { h = +t; m = 0; } else if (t.length === 3) { h = +t[0]; m = +t.slice(1); } else { h = +t.slice(0, 2); m = +t.slice(2); } }
  else return 'NV';
  return (h <= 23 && m <= 59) ? h * 60 + m : 'NV';
}
const DIR = [['t1f', 't1t'], ['t2f', 't2t'], ['t3f', 't3t'], ['t4f', 't4t']], IND = [['iF', 'iT'], ['iF2', 'iT2']];
function minFasce(e, fasce) { let t = 0; for (const [a, b] of fasce) { const x = minuti(e[a]), y = minuti(e[b]); if (typeof x === 'number' && typeof y === 'number' && y > x) t += y - x; } return t; }
const centesimi = (min) => Math.floor((10 * min + 3) / 6);            // minuti → centesimi d'ora, arrotondati a metà in su
const dec = (min) => { if (min <= 0) return ''; const c2 = centesimi(min); return Math.floor(c2 / 100) + ',' + String(c2 % 100).padStart(2, '0'); };
const hm = (min) => Math.floor(min / 60) + ':' + String(min % 60).padStart(2, '0');

/* ===== orari scritti in tutti i formati ammessi ===== */
function scrivi(min) {
  const h = Math.floor(min / 60), m = min % 60, H = String(h).padStart(2, '0'), M = String(m).padStart(2, '0');
  const f = [H + ':' + M, h + ':' + M, H + M, H + '.' + M, h + '.' + M, H + 'h' + M, H + ',' + M, ' ' + H + ':' + M + ' '];
  if (h < 10) f.push(h + M);                 // 930 = 09:30
  if (m === 0) f.push(String(h), H, h + ':'); // 9 = 09:00
  return f[ri(0, f.length - 1)];
}
function giornoCaso() {
  const e = {};
  let t = ri(6 * 60, 9 * 60) / 5 * 5 | 0; t = t - t % 5;
  for (const [a, b] of DIR.slice(0, ri(1, 3))) { const s = t, f = s + ri(1, 48) * 5; if (f > 23 * 60 + 55) break; e[a] = scrivi(s); e[b] = scrivi(f); t = f + ri(0, 12) * 5; }
  if (rnd() < .5) { const s = ri(14 * 12, 18 * 12) * 5, f = s + ri(1, 30) * 5; if (f <= 23 * 60 + 59) { e.iF = scrivi(s); e.iT = scrivi(f); e.mot = 'Programmazione'; } }
  if (rnd() < .15) { const s = ri(19 * 12, 20 * 12) * 5, f = s + ri(1, 20) * 5; e.iF2 = scrivi(s); e.iT2 = scrivi(f); e.mot2 = 'Riunione'; }
  if (rnd() < .2) e.perm = ['1h', '1,5h', '2h', '2,5h', '3h'][ri(0, 4)];
  if (rnd() < .2) e.spole = String(ri(1, 5)); if (rnd() < .3) e.pausa = String(ri(1, 2));
  if (rnd() < .05) { const x = minuti(e.t1f); e.t1t = scrivi(Math.max(0, x - 60)); }     // fascia rovesciata: vale 0
  return e;
}

/* 1. lettura degli orari ammessi */
{ let bad = [], tot = 0;
  for (let i = 0; i < 6000; i++) { const min = ri(0, 23 * 60 + 59); const s = scrivi(min); const p = FO.parseT(s); tot++;
    if (p === null || Math.abs(p * 60 - min) > 1e-6) bad.push(s + '→' + p); }
  c('U01', 'parseT su 6000 orari validi in tutti i formati storici', '0 differenze col ricalcolo in minuti', bad.length + ' su ' + tot + ' ' + bad.slice(0, 4).join(' '), bad.length === 0); }
/* 2. ore del giorno (dirette e indirette) */
{ let bo = 0, bi = 0; for (let i = 0; i < 20000; i++) { const e = giornoCaso();
    if (Math.abs(FO.calcOrd(e) * 60 - minFasce(e, DIR)) > 1e-6) bo++; if (Math.abs(FO.calcInd(e) * 60 - minFasce(e, IND)) > 1e-6) bi++; }
  c('U02', 'calcOrd / calcInd su 20000 giorni a caso (fasce rovesciate comprese: valgono 0)', '0 differenze', bo + ' / ' + bi, bo === 0 && bi === 0); }
/* 3. fmtDec e fmtH sui totali di un mese sommati come fa l'app (somma di decimali) */
{ let bd = [], bh = [], casi = 0;
  for (let i = 0; i < 4000; i++) { let s = 0, sm = 0; const gg = ri(1, 31); for (let d = 0; d < gg; d++) { const e = giornoCaso(); s += FO.calcOrd(e) + FO.calcInd(e); sm += minFasce(e, DIR) + minFasce(e, IND); }
    casi++; const fd = FO.fmtDec(s), fh = FO.fmtH(s);
    if (fd !== dec(sm)) bd.push(sm + 'min ' + fd + '≠' + dec(sm)); if (sm > 0 && fh !== hm(sm)) bh.push(sm + 'min ' + fh + '≠' + hm(sm)); }
  c('U03', 'fmtDec (centesimi) sul totale del mese, 4000 mesi a caso', '0 differenze', bd.length + ' ' + bd.slice(0, 3).join(' '), bd.length === 0);
  c('U04', 'fmtH (ore:minuti) sul totale del mese, 4000 mesi a caso', '0 differenze', bh.length + ' ' + bh.slice(0, 3).join(' '), bh.length === 0); }
/* 3b. fmtH su un singolo giorno: tutte le durate possibili da 1 minuto a 24 ore con inizio a caso */
{ let bh = []; for (let dur = 1; dur <= 23 * 60; dur++) { for (let k = 0; k < 3; k++) { const s = ri(0, 24 * 60 - 1 - dur); const e = { t1f: scrivi(s), t1t: scrivi(s + dur) };
      const v = FO.calcOrd(e); if (FO.fmtH(v) !== hm(dur)) bh.push(e.t1f + '-' + e.t1t + ' ' + FO.fmtH(v)); } }
  c('U05', 'fmtH di un giorno: ogni durata da 1 min a 23 h, 3 inizi a caso', '0 differenze (mai «x:60»)', bh.length + ' ' + bh.slice(0, 4).join(' '), bh.length === 0); }
/* 4. assenze: una volta sola per giorno */
{ let bad = 0; for (let i = 0; i < 2000; i++) { const nd = [28, 29, 30, 31][ri(0, 3)], nsv = ri(1, 4), L = []; const vero = {};
    for (let s = 0; s < nsv; s++) L.push({ days: {} });
    for (let d = 1; d <= nd; d++) if (rnd() < .2) { const tp = ['FERIE', 'MALATTIA', 'PERM. LUTTO'][ri(0, 2)]; vero[d] = tp; L.forEach(t => t.days[d] = { absence: tp }); }
    const st = FO.absStats(FO.absByDay(L, nd)); const g = Object.keys(vero).length; const per = {}; Object.values(vero).forEach(t => per[t] = (per[t] || 0) + 1);
    if (st.giorni !== g || JSON.stringify(Object.keys(per).sort().map(k => [k, per[k]])) !== JSON.stringify(Object.keys(st.perTipo).sort().map(k => [k, st.perTipo[k]]))) bad++; }
  c('U06', 'assenza scritta su 1-4 servizi: contata una volta per giorno, per tipo', '0 differenze su 2000 mesi', String(bad), bad === 0); }
/* 5. festività */
{ const PASQUA = { 2024: '3-31', 2025: '4-20', 2026: '4-5', 2027: '3-28', 2028: '4-16', 2029: '4-1', 2030: '4-21', 2031: '4-13', 2032: '3-28', 2033: '4-17', 2034: '4-9', 2035: '3-25' };
  let bad = [];
  for (const y in PASQUA) { const [m, d] = PASQUA[y].split('-').map(Number); const lun = new Date(+y, m - 1, d + 1); const [ed, em] = FO.easterMonday(+y);
    if (ed !== lun.getDate() || em !== lun.getMonth() + 1) bad.push(y + ': app ' + ed + '/' + em + ' vero ' + lun.getDate() + '/' + (lun.getMonth() + 1)); }
  c('U07', 'Lunedì dell\'Angelo 2024-2035 contro le date note di Pasqua', '0 differenze', bad.length + ' ' + bad.join(' '), bad.length === 0);
  const FISSE = [[1, 1], [1, 6], [4, 25], [5, 1], [6, 2], [8, 15], [11, 1], [12, 7], [12, 8], [12, 25], [12, 26]];
  let b2 = [];
  for (let y = 2024; y <= 2030; y++) for (let m = 1; m <= 12; m++) for (let d = 1; d <= FO.daysIn(m, y); d++) {
    const [pm, pd] = PASQUA[y].split('-').map(Number); const lun = new Date(y, pm - 1, pd + 1);
    const atteso = FISSE.some(([fm, fd]) => fm === m && fd === d) || (y >= 2026 && m === 10 && d === 4) || (lun.getMonth() + 1 === m && lun.getDate() === d);
    if (FO.isHoliday(y, m, d) !== atteso) b2.push(d + '/' + m + '/' + y); }
  c('U08', 'giorni festivi 2024-2030 (fisse + Sant\'Ambrogio + 4 ottobre dal 2026 + Lunedì dell\'Angelo)', '0 differenze', b2.length + ' ' + b2.slice(0, 5).join(' '), b2.length === 0); }
/* 6. R2 */
{ const casi = [[67.5 * 22.99, '1551.83'], [162.5 * 22.99, '3735.88'], [0.615, '0.62'], [2.675, '2.68'], [-1551.825, '-1551.83'], [1.005, '1.01'], [0, '0'], [10 / 60 * 3, '0.5']];
  const bad = casi.filter(([v, a]) => String(FO.R2(v)) !== a).map(([v, a]) => v + '→' + FO.R2(v) + '≠' + a);
  c('U09', 'R2 sui casi noti (terzo decimale 5)', '0 differenze', bad.length + ' ' + bad.join(' '), bad.length === 0); }

/* ===== 7. le altre due app sulle STESSE ore ===== */
{ let dd = [], dc = [];
  for (let i = 0; i < 20000; i++) { const e = giornoCaso(); const a = (FO.calcOrd(e) + FO.calcInd(e)) * 60;
    const b = DIP.foOreEntry(e) * 60, k = COL.foOreEntry(e) * 60; if (Math.abs(a - b) > 1e-6) dd.push(JSON.stringify(e)); if (Math.abs(a - k) > 1e-6) dc.push(JSON.stringify(e)); }
  c('X01', 'ore del giorno: Fogli ore = Dipendenti, 20000 giorni a caso con orari validi', '0 differenze', dd.length + ' ' + dd.slice(0, 2).join(' '), dd.length === 0);
  c('X02', 'ore del giorno: Fogli ore = Collaboratori («TS»), stessi giorni', '0 differenze', dc.length + ' ' + dc.slice(0, 2).join(' '), dc.length === 0); }
{ let bd = 0, bc = 0, es = '';
  for (let i = 0; i < 1500; i++) { const nd = [28, 30, 31][ri(0, 2)], L = []; let sm = 0; const ns = ri(1, 3);
    for (let s = 0; s < ns; s++) L.push({});
    for (let d = 1; d <= nd; d++) { if (rnd() < .12) { L.forEach(x => x[d] = { absence: 'FERIE' }); continue; } L.forEach(x => { if (rnd() < .5) { const e = giornoCaso(); x[d] = e; sm += minFasce(e, DIR) + minFasce(e, IND); } }); }
    const r = DIP.foAggregaMese(L), q = COL.foAggMese(L); const fo = R2c(sm);
    if (Math.abs(r.tot - fo) > 0.0051) { bd++; es = es || (r.tot + ' vs ' + fo); } if (Math.abs((q.tot != null ? q.tot : q) - fo) > 0.0051) bc++; }
  function R2c(min) { return centesimi(min) / 100; }
  c('X03', 'totale del mese (più servizi, assenze su tutti): Dipendenti = ricalcolo in minuti', 'scarto ≤ mezzo centesimo, 1500 mesi', bd + ' ' + es, bd === 0);
  c('X04', 'totale del mese: Collaboratori = ricalcolo in minuti', 'scarto ≤ mezzo centesimo, 1500 mesi', String(bc), bc === 0); }

/* ===== 8. orari NON validi già nel database (dati storici o scritti prima della rev 18) ===== */
{ const NV = ['25:00', '24:00', '9:75', '9.75', '14 30', "9'30", '930a', '9a:30', '12345', '-1:00', '0:60', '1:2:3', 'abc', '9:5'];
  const righe = NV.map(s => { const f = FO.parseT(s), d = DIP.foParseMin(s), k = COL.foParseMin(s), m = minuti(s);
    return s + ' → Fogli ore ' + (f === null ? '∅' : (Math.round(f * 600) / 10) + ' min') + ' · Dipendenti ' + (d === null ? '∅' : d + ' min') + ' · Collaboratori ' + (k === null ? '∅' : k + ' min') + ' · regola ' + m; });
  righe.forEach(r => console.log('   ' + r));
  const diversi = NV.filter(s => { const f = FO.parseT(s), d = DIP.foParseMin(s); const fm = f === null ? null : Math.round(f * 60); return fm !== d; });
  reg.push({ id: 'X05', cosa: 'orari non validi: come li leggono le tre app', stato: 'INFORMATIVO', eff: diversi.join(' | ') });
  console.log('INFO X05 · orari NON validi letti in modo diverso fra Fogli ore e Dipendenti: ' + diversi.join(' | ')); }

console.log('RIEPILOGO vfa-unit: ' + JSON.stringify({ pianificati: n, superati: n - ko, falliti: ko }));
require('fs').writeFileSync(path.join(__dirname, 'out', 'vfa-unit.json'), JSON.stringify(reg, null, 1));
