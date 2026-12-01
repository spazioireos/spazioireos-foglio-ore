// Estrae dal file di un'app le funzioni e le costanti indicate e le esegue in un contesto isolato (vm).
// Serve al V Formule App: si prova il codice VERO dell'app, non una copia riscritta a mano.
const fs = require('fs'), vm = require('vm');
function pezzo(src, inizio) {
  const i = src.indexOf(inizio); if (i < 0) throw new Error('non trovato: ' + inizio);
  // funzione: da «function NOME(» fino alla graffa che chiude; costante: fino al «;» di fine riga
  if (/^(async )?function /.test(inizio)) {
    let j = src.indexOf('{', i), liv = 0, k = j, str = null;
    for (; k < src.length; k++) {
      const ch = src[k];
      if (str) { if (ch === '\\') { k++; continue; } if (ch === str) str = null; continue; }
      if (ch === '"' || ch === "'" || ch === '`') { str = ch; continue; }
      if (ch === '/' && src[k + 1] === '/') { k = src.indexOf('\n', k); continue; }
      if (ch === '{') liv++; else if (ch === '}') { liv--; if (liv === 0) break; }
    }
    return src.slice(i, k + 1);
  }
  const f = src.indexOf('\n', i); return src.slice(i, f < 0 ? undefined : f);
}
function carica(file, inizi, esporta) {
  const src = fs.readFileSync(file, 'utf8');
  const codice = inizi.map(x => pezzo(src, x)).join('\n') + '\n;({' + esporta.join(',') + '})';
  return vm.runInNewContext(codice, { Math, Number, String, parseInt, parseFloat, isNaN, isFinite, Object, Array, Date, Set, JSON });
}
module.exports = { carica, pezzo };
