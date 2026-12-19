// V Formule App sui DATI VERI (19/12/2026). Nessun dato qui dentro: legge un backup JSON di Fogli ore passato come argomento (il backup vero
// sta solo nella cartella privata del Drive e si scarica nello scratchpad). Uso: node collaudo/vfa-reale.cjs <backup Fogli ore>
// Per ogni giorno di ogni foglio: ore di Fogli ore (calcOrd + calcInd) = Dipendenti (foOreEntry) = Collaboratori (foOreEntry) = ricalcolo
// indipendente in minuti interi. Per ogni persona e mese: totale di Dipendenti (foAggregaMese) e di Collaboratori (foAggMese) = ricalcolo
// (più servizi sommati, assenza contata una volta per giorno = 0 ore). Conta gli orari non validi. Stampa solo conteggi, nessun nome.
const fs = require('fs'), path = require('path');
const { carica } = require('./vfa-estrai.cjs');
const FO = carica(path.join(__dirname, '..', 'index.html'), ['function R2(', 'function normTRead(', 'function parseT(', 'function calcOrd(', 'function calcInd('], ['parseT', 'calcOrd', 'calcInd']);
const DIP = carica('/home/user/ore-mensili-dipendenti/index.html', ['const FO_FASCE =', 'function foNorm(', 'function foParseMin(', 'function foOreEntry(', 'function foAggregaMese('], ['foParseMin', 'foOreEntry', 'foAggregaMese']);
const COL = carica('/home/user/ore-e-importi-collaboratori/index.html', ['var FO_FASCE=', 'function foNorm(', 'function foParseMin(', 'function foOreEntry(', 'function foAggMese('], ['foParseMin', 'foOreEntry', 'foAggMese']);
const bk = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
function minuti(v) { if (v == null) return null; let t = String(v).trim(); if (!t) return null; t = t.replace(/[.,hH]/g, ':'); let h, m;
  if (t.includes(':')) { const p = t.split(':'); if (p.length !== 2 || !/^\d{1,2}$/.test(p[0]) || !/^\d{0,2}$/.test(p[1])) return NaN; h = +p[0]; m = p[1] === '' ? 0 : +p[1]; }
  else if (/^\d{1,2}$/.test(t)) { h = +t; m = 0; } else if (/^\d{3}$/.test(t)) { h = +t[0]; m = +t.slice(1); } else if (/^\d{4}$/.test(t)) { h = +t.slice(0, 2); m = +t.slice(2); } else return NaN;
  if (h > 23 || m > 59) return NaN; return h * 60 + m; }
const F = [['t1f', 't1t'], ['t2f', 't2t'], ['t3f', 't3t'], ['t4f', 't4t'], ['iF', 'iT'], ['iF2', 'iT2']];
let giorni = 0, dFO = 0, dDIP = 0, dCOL = 0, nonValidi = 0, mesi = 0, mDIP = 0, mCOL = 0; const es = [];
const perMese = {};
(bk.timesheets || []).forEach(doc => { const d = doc.data || doc; const days = d.days || {}; const k = (d.workerUid || doc.id.split('__')[0]) + '|' + d.year + '|' + d.month;
  (perMese[k] = perMese[k] || []).push(days);
  Object.keys(days).forEach(g => { const e = days[g] || {}; giorni++;
    let ind = 0, bad = false; F.forEach(([a, b]) => { const x = minuti(e[a]), y = minuti(e[b]); if ((e[a] && Number.isNaN(x)) || (e[b] && Number.isNaN(y))) bad = true; if (x != null && y != null && !Number.isNaN(x) && !Number.isNaN(y) && y > x) ind += y - x; });
    if (bad) { nonValidi++; return; }
    const fo = (FO.calcOrd(e) + FO.calcInd(e)) * 60, dp = DIP.foOreEntry(e) * 60, cl = COL.foOreEntry(e) * 60;
    if (Math.abs(fo - ind) > 1e-6) { dFO++; if (es.length < 4) es.push('FO giorno: ' + JSON.stringify(e) + ' ' + fo + ' vs ' + ind); }
    if (Math.abs(dp - ind) > 1e-6) dDIP++; if (Math.abs(cl - ind) > 1e-6) dCOL++; }); });
Object.keys(perMese).forEach(k => { const L = perMese[k]; mesi++; let sm = 0; const gg = {};
  L.forEach(days => Object.keys(days).forEach(g => { gg[g] = gg[g] || []; gg[g].push(days[g] || {}); }));
  Object.keys(gg).forEach(g => { const v = gg[g]; if (v.some(e => e.absence)) return; v.forEach(e => F.forEach(([a, b]) => { const x = minuti(e[a]), y = minuti(e[b]); if (x != null && y != null && !Number.isNaN(x) && !Number.isNaN(y) && y > x) sm += y - x; })); });
  const att = Math.floor((10 * sm + 3) / 6) / 100; const r = DIP.foAggregaMese(L), q = COL.foAggMese(L); const qt = q && q.tot != null ? q.tot : q;
  if (Math.abs(r.tot - att) > 0.0051) { mDIP++; if (es.length < 8) es.push('DIP mese ' + k.split('|').slice(1).join('-') + ': ' + r.tot + ' vs ' + att); }
  if (Math.abs(qt - att) > 0.0051) { mCOL++; if (es.length < 8) es.push('COL mese ' + k.split('|').slice(1).join('-') + ': ' + qt + ' vs ' + att); } });
let ok = 0, ko = 0; const c = (id, d, a, e, cond) => { cond ? ok++ : ko++; console.log(`${cond ? 'SUPERATO' : 'FALLITO '} ${id} | ${d} | atteso ${a} | effettivo ${e}`); };
c('R01', `ore del giorno di Fogli ore = ricalcolo in minuti (${giorni} giorni veri, ${nonValidi} con orari non validi esclusi)`, '0 differenze', dFO, dFO === 0);
c('R02', 'ore del giorno lette da Dipendenti = ricalcolo', '0 differenze', dDIP, dDIP === 0);
c('R03', 'ore del giorno lette da Collaboratori («TS») = ricalcolo', '0 differenze', dCOL, dCOL === 0);
c('R04', `totale del mese per persona in Dipendenti (foAggregaMese) = ricalcolo (${mesi} persona-mese, servizi sommati, assenze una volta)`, '0 differenze', mDIP, mDIP === 0);
c('R05', 'totale del mese per persona in Collaboratori (foAggMese) = ricalcolo', '0 differenze', mCOL, mCOL === 0);
c('R06', 'orari non validi nel database', '0', nonValidi, nonValidi === 0);
if (es.length) console.log('Esempi (senza nomi): ' + es.join(' ; '));
console.log(`\n=== vfa-reale Fogli ore: ${ok} superati, ${ko} falliti ===`);
