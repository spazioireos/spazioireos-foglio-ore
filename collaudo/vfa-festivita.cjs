// F1 dell'audit del 10/12/2026 (Christian: «sì»): le festività di Fogli ore e di Dipendenti sono scritte
// in due app diverse (gemelle). Questo script estrae il codice VERO delle due app e le confronta giorno
// per giorno, anni 2020-2040, più un riferimento indipendente (date di Pasquetta note e regole scritte a mano).
// Solo prova: nessuna app viene toccata.  Uso: node collaudo/vfa-festivita.cjs
const path = require('path');
const fs = require('fs'), vm = require('vm');
// Estrazione propria (come vfa-estrai.cjs, ma salta anche i commenti /* */: in Dipendenti contengono apostrofi)
function pezzo(src, inizio) {
  const i = src.indexOf(inizio); if (i < 0) throw new Error('non trovato: ' + inizio);
  if (!/^function /.test(inizio)) { const f = src.indexOf('\n', i); return src.slice(i, f); }
  let k = src.indexOf('{', i), liv = 0, str = null;
  for (; k < src.length; k++) {
    const ch = src[k];
    if (str) { if (ch === '\\') { k++; continue; } if (ch === str) str = null; continue; }
    if (ch === '/' && src[k + 1] === '/') { k = src.indexOf('\n', k); continue; }
    if (ch === '/' && src[k + 1] === '*') { k = src.indexOf('*/', k) + 1; continue; }
    if (ch === '"' || ch === "'" || ch === '`') { str = ch; continue; }
    if (ch === '{') liv++; else if (ch === '}') { liv--; if (liv === 0) break; }
  }
  return src.slice(i, k + 1);
}
function carica(file, inizi, esporta) {
  const src = fs.readFileSync(file, 'utf8');
  return vm.runInNewContext(inizi.map(x => pezzo(src, x)).join('\n') + '\n;({' + esporta.join(',') + '})', { Math, Date, Object, String, JSON });
}
const FO = process.env.FO_FILE || path.join(__dirname, '..', 'index.html');
const DIP = process.env.DIP_FILE || path.join(__dirname, '..', '..', 'ore-mensili-dipendenti', 'index.html');
const fo = carica(FO, ['const FIXED_HOLIDAYS', 'function easterMonday', 'function isHoliday'], ['isHoliday']);
const dip = carica(DIP, ['function pasqua', 'function festivitaSet', 'function fuoriMilano', 'function festivitaDip'], ['festivitaSet', 'festivitaDip']);
let ok = 0, ko = 0; const err = [];
function chk(id, cond, msg) { if (cond) ok++; else { ko++; err.push(id + ' ' + msg); } }

// Riferimento indipendente: elenco fisso scritto a mano + Pasquetta da tabella nota + 4/10 dal 2026
const FISSE = ['1-1', '6-1', '25-4', '1-5', '2-6', '15-8', '1-11', '7-12', '8-12', '25-12', '26-12'];
const PASQUETTA = { 2020: '13-4', 2021: '5-4', 2022: '18-4', 2023: '10-4', 2024: '1-4', 2025: '21-4', 2026: '6-4',
  2027: '29-3', 2028: '17-4', 2029: '2-4', 2030: '22-4', 2031: '14-4', 2032: '29-3', 2033: '18-4', 2034: '10-4',
  2035: '26-3', 2036: '14-4', 2037: '6-4', 2038: '26-4', 2039: '11-4', 2040: '2-4' };
function rif(y, m, d) { const k = d + '-' + m; return FISSE.includes(k) || PASQUETTA[y] === k || (y >= 2026 && k === '4-10'); }

let giorni = 0, diffFoDip = [], diffRif = [];
for (let y = 2020; y <= 2040; y++) {
  const s = dip.festivitaSet(y);
  for (let m = 1; m <= 12; m++) {
    const n = new Date(y, m, 0).getDate();
    for (let d = 1; d <= n; d++) {
      giorni++;
      const a = !!fo.isHoliday(y, m, d), b = !!s[m + '-' + d], r = rif(y, m, d);
      if (a !== b) diffFoDip.push(y + '-' + m + '-' + d + ' FO=' + a + ' DIP=' + b);
      if (a !== r || b !== r) diffRif.push(y + '-' + m + '-' + d + ' rif=' + r + ' FO=' + a + ' DIP=' + b);
    }
  }
}
chk('F01', diffFoDip.length === 0, 'Fogli ore e Dipendenti diversi: ' + diffFoDip.slice(0, 8).join(' | '));
chk('F02', diffRif.length === 0, 'diversi dal riferimento indipendente: ' + diffRif.slice(0, 8).join(' | '));
chk('F03', !fo.isHoliday(2025, 10, 4) && !dip.festivitaSet(2025)['10-4'], '4 ottobre 2025 non deve essere festivo');
chk('F04', fo.isHoliday(2026, 10, 4) && dip.festivitaSet(2026)['10-4'], '4 ottobre 2026 deve essere festivo');
chk('F05', fo.isHoliday(2024, 4, 1) && dip.festivitaSet(2024)['4-1'], 'Pasquetta 2024 = 1 aprile (caso del «32 marzo»)');
chk('F06', !fo.isHoliday(2026, 4, 5) && !dip.festivitaSet(2026)['4-5'], 'la domenica di Pasqua non è nell\'elenco (ver124)');
// Eccezione dichiarata (ver230): in Dipendenti chi lavora fuori Milano non ha il 7/12; Fogli ore lo tiene festivo per tutti
const fuori = { ana: { festa712: 'NO' } }, milano = { ana: { festa712: '' } };
let ecc = [];
for (let y = 2020; y <= 2040; y++) {
  const a = dip.festivitaDip(y, fuori), b = dip.festivitaSet(y), c = dip.festivitaDip(y, milano);
  const ka = Object.keys(a).sort().join(), kb = Object.keys(b).filter(k => k !== '12-7').sort().join();
  if (ka !== kb || a['12-7'] || JSON.stringify(c) !== JSON.stringify(b)) ecc.push(y);
}
chk('F07', ecc.length === 0, 'fuori Milano deve togliere SOLO il 7/12: anni ' + ecc.join(','));
chk('F08', fo.isHoliday(2026, 12, 7), 'Fogli ore: il 7/12 resta festivo per tutti (scelta di Christian, ver230)');
console.log('Giorni confrontati: ' + giorni + ' (2020-2040)');
err.forEach(e => console.log('  ✗ ' + e));
console.log('vfa-festivita: ' + ok + ' superati, ' + ko + ' falliti');
process.exit(ko ? 1 : 0);
