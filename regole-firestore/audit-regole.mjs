// Audit 29/11/2026: casi in più sulle regole Firestore di Fogli ore. Solo dati inventati.
// Uso (emulatore su 8085): RULES=<file> node audit-regole.mjs
// Stampa PERMESSO/NEGATO per ogni caso e, per regole-29nov26.rules, lo confronta con l'atteso (G1 e G2 dell'audit).
import fs from 'fs';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';
const RULES = process.env.RULES || 'regole-29nov26.rules';
const env = await initializeTestEnvironment({ projectId: 'demo-sp-fogliore', firestore: { host: '127.0.0.1', port: 8085, rules: fs.readFileSync(RULES, 'utf8') } });
const ATTESO = { X1: 'P', X2: 'N', X3: 'P', X4: 'N', X5: 'N', X6: 'N', X7: 'P', X8: 'P', X9: 'N', X10: 'N', X11: 'P', X12: 'N', X13: 'N', X14: 'P', X15: 'P', X16: 'N', X17: 'P', X18: 'P', X19: 'N' };
const out = []; let ko = 0;
async function prova(id, desc, fn) {
  let r; try { await assertSucceeds(fn()); r = 'PERMESSO'; } catch (e) { try { await assertFails(fn()); r = 'NEGATO'; } catch (e2) { r = 'ERRORE ' + e2.message; } }
  let seg = '';
  if (/regole-29nov26/.test(RULES)) { const ok = r[0] === ATTESO[id]; if (!ok) ko++; seg = ok ? '  [come atteso]' : '  [NON COME ATTESO: ' + ATTESO[id] + ']'; }
  out.push(id + ' | ' + desc + ' → ' + r + seg);
}
await env.clearFirestore();
await env.withSecurityRulesDisabled(async c => { const d = c.firestore();
  await setDoc(doc(d, 'users/WRK42IBgJsZXgtaSxtP5cAAhJ4B3'), { name: 'AMM', role: 'admin', email: 'spazioireos@gmail.com' });
  await setDoc(doc(d, 'users/uidW1'), { name: 'w1@esempio.it', role: 'worker', email: 'w1@esempio.it' });
  await setDoc(doc(d, 'users/uidDIS'), { name: 'DIS', role: 'disabled' });
  await setDoc(doc(d, 'users/uidED'), { name: 'ED', role: 'editor', viewableWorkers: [] });
  await setDoc(doc(d, 'users/uidED2'), { name: 'ED2', role: 'editor', viewableWorkers: [] });
  await setDoc(doc(d, 'timesheets/uidW1__2026_9_0'), { workerUid: 'uidW1', year: 2026, month: 9, serviceIdx: 0, days: { 2: { t1f: '09:00', t1t: '12:00' } }, meseChiuso: true, workerConfirmed: true });
  await setDoc(doc(d, 'timesheets/uidW1__2026_10_0'), { workerUid: 'uidW1', year: 2026, month: 10, serviceIdx: 0, days: {} });
  await setDoc(doc(d, 'timesheets/uidW1__2026_10_1'), { workerUid: 'uidW1', year: 2026, month: 10, serviceIdx: 1, days: {}, mansione: 'X' });
  await setDoc(doc(d, 'timesheets/uidW1__2026_11_0'), { workerUid: 'uidW1', year: 2026, month: 11, serviceIdx: 0, days: { 2: { t1f: '09:00', t1t: '12:00' } } });
  await setDoc(doc(d, 'locks/2026_11'), { locked: true, year: 2026, month: 11 });
});
const W1 = env.authenticatedContext('uidW1', { email: 'w1@esempio.it' }).firestore();
const DIS = env.authenticatedContext('uidDIS', { email: 'dis@esempio.it' }).firestore();
const ED = env.authenticatedContext('uidED', { email: 'ed@esempio.it' }).firestore();
const ADM = env.authenticatedContext('WRK42IBgJsZXgtaSxtP5cAAhJ4B3', { email: 'spazioireos@gmail.com' }).firestore();
const ANON = env.unauthenticatedContext().firestore();
await prova('X1', 'operatore corregge il PROPRIO nome (set merge su users esistente: riquadro «chiedi nome»)', () => setDoc(doc(W1, 'users/uidW1'), { cognome: 'ROSSI', nome: 'MARIO', name: 'ROSSI MARIO' }, { merge: true }));
await prova('X2', 'operatore si promuove admin (update role)', () => updateDoc(doc(W1, 'users/uidW1'), { role: 'admin' }));
await prova('X3', 'operatore DISATTIVATO scrive il proprio foglio di un mese aperto (limite dichiarato, non toccato)', () => setDoc(doc(DIS, 'timesheets/uidDIS__2026_10_0'), { workerUid: 'uidDIS', year: 2026, month: 10, days: {} }));
await prova('X4', 'operatore scrive nel mese BLOCCATO dall\'admin (locks)', () => updateDoc(doc(W1, 'timesheets/uidW1__2026_11_0'), { 'days.3': { t1f: '09:00', t1t: '10:00' } }));
await prova('X5', 'operatore si riapre da solo il mese CHIUSO (meseChiuso:false)', () => updateDoc(doc(W1, 'timesheets/uidW1__2026_9_0'), { meseChiuso: false }));
await prova('X6', 'operatore CANCELLA il proprio foglio di un mese CHIUSO', () => deleteDoc(doc(W1, 'timesheets/uidW1__2026_9_0')));
await prova('X7', 'un OPERATORE crea un foglio light a nome di un editor (limite dichiarato)', () => setDoc(doc(W1, 'lightsheets/LX1'), { editorUid: 'uidED2', name: 'FINTO' }));
await prova('X8', 'editor crea un foglio light con editorUid di un ALTRO editor (limite dichiarato)', () => setDoc(doc(ED, 'lightsheets/LX2'), { editorUid: 'uidED2', name: 'FINTO2' }));
await prova('X9', 'utente NON autenticato legge locks', () => getDoc(doc(ANON, 'locks/2026_11')));
await prova('X10', 'utente NON autenticato legge un foglio ore', () => getDoc(doc(ANON, 'timesheets/uidW1__2026_10_0')));
await prova('X11', 'nuovo iscritto si crea users con role worker e un nome qualunque', () => setDoc(doc(env.authenticatedContext('uidNEW', { email: 'n@esempio.it' }).firestore(), 'users/uidNEW'), { role: 'worker', name: 'SPAZIOIREOS ADMIN' }));
await prova('X12', 'operatore cambia nome E ruolo insieme', () => setDoc(doc(W1, 'users/uidW1'), { name: 'ROSSI MARIO', role: 'admin' }, { merge: true }));
await prova('X13', 'operatore cambia il nome di un COLLEGA', () => setDoc(doc(W1, 'users/uidDIS'), { name: 'X' }, { merge: true }));
await prova('X14', 'operatore aggiorna il proprio foglio di un mese APERTO', () => updateDoc(doc(W1, 'timesheets/uidW1__2026_10_0'), { 'days.5': { t1f: '09:00', t1t: '12:00' } }));
await prova('X15', 'operatore cancella il proprio foglio vuoto di un mese aperto («Elimina servizio»)', () => deleteDoc(doc(W1, 'timesheets/uidW1__2026_10_1')));
await prova('X16', 'operatore CREA un foglio nuovo in un mese BLOCCATO', () => setDoc(doc(W1, 'timesheets/uidW1__2026_11_5'), { workerUid: 'uidW1', year: 2026, month: 11, serviceIdx: 5, days: { 4: { t1f: '09:00', t1t: '18:00' } } }));
await prova('X17', 'ADMIN modifica il foglio di un mese chiuso (riapertura)', () => updateDoc(doc(ADM, 'timesheets/uidW1__2026_9_0'), { meseChiuso: false, workerConfirmed: false }));
await prova('X18', 'operatore CHIUDE il proprio mese aperto (meseChiuso:true: la chiusura deve funzionare)', () => updateDoc(doc(W1, 'timesheets/uidW1__2026_10_0'), { workerConfirmed: true, meseChiuso: true, meseChiusoAt: '2026-11-01T10:00:00Z' }));
await prova('X19', 'dopo la chiusura l\'operatore cambia ancora le ore di quel mese', () => updateDoc(doc(W1, 'timesheets/uidW1__2026_10_0'), { 'days.6': { t1f: '09:00', t1t: '12:00' } }));
console.log(out.join('\n'));
if (/regole-29nov26/.test(RULES)) console.log('\nNON COME ATTESO: ' + ko);
await env.cleanup();
