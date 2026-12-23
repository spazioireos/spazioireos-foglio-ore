// Prova delle regole del 23/12/2026 (Fase 0, F2): l'amministrazione e' spazioireos@gmail.com CON LA MAIL CONFERMATA.
// Uso: RULES=regole-23dic26.rules node test-23dic26.mjs (emulatore Firestore acceso sulla porta 8085).
// Sulle regole di prima (regole-14dic26b.rules) i controlli N01-N09 e N11-N13 risultano FALLITI: e' la differenza voluta.
import fs from 'fs';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, collection, getDocs } from 'firebase/firestore';
const RULES = process.env.RULES || 'regole-23dic26.rules';
const ADMIN = 'spazioireos@gmail.com';
let ok = 0, ko = 0; const righe = [];
async function prova(nome, atteso, fn) {
  try { if (atteso === 'permesso') await assertSucceeds(fn()); else await assertFails(fn()); ok++; righe.push('OK      | ' + nome + ' | ' + atteso); }
  catch (e) { ko++; righe.push('FALLITO | ' + nome + ' | ' + atteso); }
}
const env = await initializeTestEnvironment({ projectId: 'demo-sp-23dic', firestore: { host: '127.0.0.1', port: 8085, rules: fs.readFileSync(RULES, 'utf8') } });
await env.clearFirestore();
await env.withSecurityRulesDisabled(async c => {
  const d = c.firestore();
  await setDoc(doc(d, 'users/WRK42IBgJsZXgtaSxtP5cAAhJ4B3'), { name: 'AMMINISTRAZIONE', role: 'admin', email: ADMIN });
  await setDoc(doc(d, 'residui/uidW1'), { tetto: 100, usate: 10, restano: 90 });
  await setDoc(doc(d, 'report-ore-mensile/WRK42IBgJsZXgtaSxtP5cAAhJ4B3'), { dipendenti: [] });
  await setDoc(doc(d, 'anagrafiche/A1'), { cognome: 'ROSSI' });
  await setDoc(doc(d, 'incarichiPiva/I1'), { anaId: 'A1' });
  await setDoc(doc(d, 'allegatiPiva/G1'), { anaId: 'A1' });
  await setDoc(doc(d, 'allegatiPiva/G1/parti/0000'), { i: 0, b64: 'QUJD' });
});
const conf = env.authenticatedContext('WRK42IBgJsZXgtaSxtP5cAAhJ4B3', { email: ADMIN, email_verified: true }).firestore();
const nonConf = env.authenticatedContext('uidFINTO', { email: ADMIN, email_verified: false }).firestore();
const altro = env.authenticatedContext('uidALTRO', { email: ADMIN, email_verified: true }).firestore();
const senza = env.authenticatedContext('uidFINTO2', { email: ADMIN }).firestore();
// Amministrazione con la mail confermata: tutto come prima
await prova('P01 mail confermata: legge un residuo', 'permesso', () => getDoc(doc(conf, 'residui/uidW1')));
await prova('P02 mail confermata: scrive un residuo', 'permesso', () => setDoc(doc(conf, 'residui/uidW2'), { tetto: 50 }));
await prova('P03 mail confermata: legge Dipendenti', 'permesso', () => getDoc(doc(conf, 'report-ore-mensile/WRK42IBgJsZXgtaSxtP5cAAhJ4B3')));
await prova('P04 mail confermata: scrive Dipendenti', 'permesso', () => setDoc(doc(conf, 'report-ore-mensile/WRK42IBgJsZXgtaSxtP5cAAhJ4B3'), { dipendenti: [1] }));
await prova('P05 mail confermata: legge le anagrafiche', 'permesso', () => getDocs(collection(conf, 'anagrafiche')));
await prova('P06 mail confermata: legge gli incarichi P.IVA', 'permesso', () => getDocs(collection(conf, 'incarichiPiva')));
await prova('P07 mail confermata: legge i documenti firmati e i pezzi', 'permesso', async () => { await getDocs(collection(conf, 'allegatiPiva')); await getDocs(collection(conf, 'allegatiPiva/G1/parti')); });
await prova('P08 mail confermata: scrive il proprio users con ruolo admin', 'permesso', () => setDoc(doc(conf, 'users/WRK42IBgJsZXgtaSxtP5cAAhJ4B3'), { role: 'admin', name: 'AMM' }));
// Stessa mail NON confermata (o senza l'indicazione): niente
await prova('N01 mail non confermata: NON legge un residuo', 'negato', () => getDoc(doc(nonConf, 'residui/uidW1')));
await prova('N02 mail non confermata: NON scrive un residuo', 'negato', () => setDoc(doc(nonConf, 'residui/uidW3'), { tetto: 1 }));
await prova('N03 mail non confermata: NON legge Dipendenti', 'negato', () => getDoc(doc(nonConf, 'report-ore-mensile/WRK42IBgJsZXgtaSxtP5cAAhJ4B3')));
await prova('N04 mail non confermata: NON legge le anagrafiche', 'negato', () => getDocs(collection(nonConf, 'anagrafiche')));
await prova('N05 mail non confermata: NON legge gli incarichi P.IVA', 'negato', () => getDocs(collection(nonConf, 'incarichiPiva')));
await prova('N06 mail non confermata: NON legge i documenti firmati', 'negato', () => getDocs(collection(nonConf, 'allegatiPiva')));
await prova('N07 mail non confermata: NON legge i pezzi dei documenti', 'negato', () => getDocs(collection(nonConf, 'allegatiPiva/G1/parti')));
await prova('N08 mail non confermata: NON si crea users con ruolo admin', 'negato', () => setDoc(doc(nonConf, 'users/uidFINTO'), { role: 'admin', name: 'X' }));
await prova('N09 token senza l\'indicazione: NON legge le anagrafiche', 'negato', () => getDocs(collection(senza, 'anagrafiche')));
// Stessa mail confermata ma ALTRO account (codice diverso): niente (strada B)
await prova('N11 altro account con la stessa mail confermata: NON legge le anagrafiche', 'negato', () => getDocs(collection(altro, 'anagrafiche')));
await prova('N12 altro account con la stessa mail confermata: NON legge Dipendenti', 'negato', () => getDoc(doc(altro, 'report-ore-mensile/WRK42IBgJsZXgtaSxtP5cAAhJ4B3')));
await prova('N13 altro account con la stessa mail confermata: NON si crea users con ruolo admin', 'negato', () => setDoc(doc(altro, 'users/uidALTRO'), { role: 'admin', name: 'X' }));
// La mail non confermata puo' ancora registrarsi come operatore normale (come chiunque)
await prova('N10 mail non confermata: si crea users con ruolo worker', 'permesso', () => setDoc(doc(nonConf, 'users/uidFINTO'), { role: 'worker', name: 'X' }));
await env.cleanup();
console.log(righe.join('\n')); console.log('\nREGOLE ' + RULES + ': ' + ok + ' superati, ' + ko + ' falliti');
