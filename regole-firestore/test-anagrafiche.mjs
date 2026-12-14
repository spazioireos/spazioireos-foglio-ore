// Prova delle regole del Foglio Anagrafiche (03/12/2026). Uso: RULES=regole-03dic26.rules node test-anagrafiche.mjs
// (con l'emulatore Firestore acceso sulla porta 8085, come test-regole.mjs)
import fs from 'fs';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, deleteDoc, collection, getDocs } from 'firebase/firestore';
const RULES = process.env.RULES || 'regole-03dic26.rules';
const ADMIN = 'spazioireos@gmail.com';
let ok = 0, ko = 0; const righe = [];
async function prova(nome, atteso, fn) {
  try { if (atteso === 'permesso') await assertSucceeds(fn()); else await assertFails(fn()); ok++; righe.push('OK      | ' + nome + ' | ' + atteso); }
  catch (e) { ko++; righe.push('FALLITO | ' + nome + ' | ' + atteso); }
}
const env = await initializeTestEnvironment({ projectId: 'demo-sp-anag', firestore: { host: '127.0.0.1', port: 8085, rules: fs.readFileSync(RULES, 'utf8') } });
await env.clearFirestore();
await env.withSecurityRulesDisabled(async c => {
  const d = c.firestore();
  await setDoc(doc(d, 'users/uidADMIN'), { name: 'AMMINISTRAZIONE', role: 'admin', email: ADMIN });
  await setDoc(doc(d, 'users/uidW1'), { name: 'ROSSI MARIO', role: 'worker' });
  await setDoc(doc(d, 'users/uidVIEW'), { name: 'BIANCHI ANNA', role: 'viewer', viewableWorkers: ['uidW1'] });
  await setDoc(doc(d, 'users/uidED'), { name: 'NERI LUCA', role: 'editor' });
  await setDoc(doc(d, 'anagrafiche/A1'), { cognome: 'ROSSI', nome: 'MARIO', cf: 'XXX' });
});
const adm = env.authenticatedContext('uidADMIN', { email: ADMIN }).firestore();
const w1 = env.authenticatedContext('uidW1', { email: 'rossi@esempio.it' }).firestore();
const vw = env.authenticatedContext('uidVIEW', { email: 'bianchi@esempio.it' }).firestore();
const ed = env.authenticatedContext('uidED', { email: 'neri@esempio.it' }).firestore();
const anon = env.unauthenticatedContext().firestore();
await prova('A01 admin legge una scheda', 'permesso', () => getDoc(doc(adm, 'anagrafiche/A1')));
await prova('A02 admin legge tutto l\'elenco', 'permesso', () => getDocs(collection(adm, 'anagrafiche')));
await prova('A03 admin crea una scheda', 'permesso', () => setDoc(doc(adm, 'anagrafiche/A2'), { cognome: 'VERDI' }));
await prova('A04 admin modifica', 'permesso', () => setDoc(doc(adm, 'anagrafiche/A1'), { cognome: 'ROSSI', nome: 'MARIO', email: 'x@y.it' }));
await prova('A05 operatore NON legge la propria né altre', 'negato', () => getDoc(doc(w1, 'anagrafiche/A1')));
await prova('A06 operatore NON legge l\'elenco', 'negato', () => getDocs(collection(w1, 'anagrafiche')));
await prova('A07 operatore NON scrive', 'negato', () => setDoc(doc(w1, 'anagrafiche/A9'), { cognome: 'X' }));
await prova('A08 visualizzatore NON legge', 'negato', () => getDoc(doc(vw, 'anagrafiche/A1')));
await prova('A09 editor NON legge', 'negato', () => getDocs(collection(ed, 'anagrafiche')));
await prova('A10 senza accesso NON legge', 'negato', () => getDoc(doc(anon, 'anagrafiche/A1')));
await prova('A11 operatore NON cancella', 'negato', () => deleteDoc(doc(w1, 'anagrafiche/A1')));
await prova('A12 report-ore-mensile ancora solo admin (operatore negato)', 'negato', () => getDoc(doc(w1, 'report-ore-mensile/uidADMIN')));
// 14/12/2026: incarichi dei titolari di partita IVA (regole-14dic26.rules): stesso trattamento delle anagrafiche
if (/incarichiPiva/.test(fs.readFileSync(RULES, 'utf8'))) {
  await prova('P01 admin crea un incarico', 'permesso', () => setDoc(doc(adm, 'incarichiPiva/I1'), { anaId: 'A1', tariffa: 25 }));
  await prova('P02 admin legge l\'elenco degli incarichi', 'permesso', () => getDocs(collection(adm, 'incarichiPiva')));
  await prova('P03 admin cancella un incarico', 'permesso', () => deleteDoc(doc(adm, 'incarichiPiva/I1')));
  await prova('P04 operatore NON legge gli incarichi', 'negato', () => getDocs(collection(w1, 'incarichiPiva')));
  await prova('P05 operatore NON scrive un incarico', 'negato', () => setDoc(doc(w1, 'incarichiPiva/I9'), { tariffa: 99 }));
  await prova('P06 editor e visualizzatore NON leggono', 'negato', () => getDocs(collection(ed, 'incarichiPiva')));
  await prova('P07 visualizzatore NON legge un incarico', 'negato', () => getDoc(doc(vw, 'incarichiPiva/I1')));
  await prova('P08 senza accesso NON legge', 'negato', () => getDoc(doc(anon, 'incarichiPiva/I1')));
}
await env.cleanup();
console.log(righe.join('\n')); console.log('\nREGOLE ' + RULES + ': ' + ok + ' superati, ' + ko + ' falliti');
