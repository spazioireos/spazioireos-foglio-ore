// Prova delle regole del registro delle modifiche (Fase 2, P1, 25/12/2026).
// Uso: RULES=regole-25dic26.rules node test-registro.mjs  (progetto degli esterni)
//      USO=1 RULES=<percorso>/regole-usoint-25dic26.rules node test-registro.mjs  (USOINT)  — emulatore Firestore sulla porta 8085.
import fs from 'fs';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, addDoc, updateDoc, deleteDoc, collection, getDocs, serverTimestamp, Timestamp } from 'firebase/firestore';
const RULES = process.env.RULES; const USO = process.env.USO === '1';
let ok = 0, ko = 0; const righe = [];
async function prova(nome, atteso, fn) {
  try { if (atteso === 'permesso') await assertSucceeds(fn()); else await assertFails(fn()); ok++; righe.push('OK      | ' + nome + ' | ' + atteso); }
  catch (e) { ko++; righe.push('FALLITO | ' + nome + ' | ' + atteso + ' | ' + (e.message||'').slice(0,90)); }
}
const env = await initializeTestEnvironment({ projectId: 'demo-reg', firestore: { host: '127.0.0.1', port: 8085, rules: fs.readFileSync(RULES, 'utf8') } });
await env.clearFirestore();
const ADM = 'WRK42IBgJsZXgtaSxtP5cAAhJ4B3';
const riga = (uid, extra) => Object.assign({ quando: serverTimestamp(), uid, chi: 'x', app: 'Anagrafiche', rev: 'rev 17', azione: 'salvataggio scheda', oggetto: { tipo: 'persona', id: 'A1', nome: 'ROSSI MARIO' }, campi: [{ c: 'Comune di residenza', p: 'MILANO', d: 'DESIO' }], nCampi: 1 }, extra || {});
if (!USO) {
  await env.withSecurityRulesDisabled(async c => { const d = c.firestore();
    await setDoc(doc(d, 'users/' + ADM), { role: 'admin', email: 'spazioireos@gmail.com' });
    await setDoc(doc(d, 'users/W1'), { role: 'worker' });
    await setDoc(doc(d, 'registro/R0'), { quando: Timestamp.now(), uid: ADM, app: 'Anagrafiche', azione: 'salvataggio scheda' });
    await setDoc(doc(d, 'anagrafiche/A1'), { cognome: 'ROSSI' });
    await setDoc(doc(d, 'timesheets/W1__2026_12_0'), { workerUid: 'W1', year: 2026, month: 12, days: {} });
  });
  const adm = env.authenticatedContext(ADM, { email: 'spazioireos@gmail.com', email_verified: true }).firestore();
  const w1 = env.authenticatedContext('W1', { email: 'w1@prova.it', email_verified: true }).firestore();
  const anon = env.unauthenticatedContext().firestore();
  await prova('R01 amministrazione: aggiunge una riga', 'permesso', () => addDoc(collection(adm, 'registro'), riga(ADM)));
  await prova('R02 amministrazione: legge il registro', 'permesso', () => getDocs(collection(adm, 'registro')));
  await prova('R03 amministrazione: NON modifica una riga', 'negato', () => updateDoc(doc(adm, 'registro/R0'), { azione: 'altro' }));
  await prova('R04 amministrazione: NON cancella una riga', 'negato', () => deleteDoc(doc(adm, 'registro/R0')));
  await prova('R05 amministrazione: NON riscrive una riga esistente con set', 'negato', () => setDoc(doc(adm, 'registro/R0'), riga(ADM)));
  await prova('R06 ora scritta a mano (non del server): negata', 'negato', () => addDoc(collection(adm, 'registro'), riga(ADM, { quando: Timestamp.fromDate(new Date(2020, 0, 1)) })));
  await prova('R07 riga a nome di un altro uid: negata', 'negato', () => addDoc(collection(adm, 'registro'), riga('ALTRO')));
  await prova('R08 campo non previsto: negato', 'negato', () => addDoc(collection(adm, 'registro'), riga(ADM, { segreto: 1 })));
  await prova('R09 piu\' di 200 campi: negato', 'negato', () => addDoc(collection(adm, 'registro'), riga(ADM, { campi: Array.from({ length: 201 }, (_, i) => ({ c: 'g' + i })) })));
  await prova('R10 lavoratore: aggiunge la PROPRIA chiusura del mese', 'permesso', () => addDoc(collection(w1, 'registro'), riga('W1', { app: 'Fogli ore', azione: 'chiusura del mese', oggetto: { tipo: 'mese', uid: 'W1', mese: '2026-12' } })));
  // 26/12/2026 (Fase 2c): la riga ESATTA che scrive Fogli ore rev 49 alla chiusura del mese (stessi campi della libreria comune v2)
  await prova('R10b lavoratore: la riga di Fogli ore rev 49 (oggetto uid/nome/mese, campi dei servizi, nCampi) passa', 'permesso', () => addDoc(collection(w1, 'registro'), { quando: serverTimestamp(), uid: 'W1', chi: 'w1@prova.it', app: 'Fogli ore', rev: 'rev 49', azione: 'chiusura del mese', oggetto: { uid: 'W1', nome: 'BIANCHI ANNA', mese: 'Novembre 2026' }, campi: [{ c: '1° servizio — SCUOLA', p: 'aperto', d: 'chiuso · Dirette 8,00 · Indirette 1,00 · Totale 9,00 · Assenze 1 gg' }, { c: 'Ferie/permessi a completamento', p: '', d: 'Sì, assegnatemi ferie/permessi a completamento' }], nCampi: 2 }));
  await prova('R10c lavoratore: la stessa riga con la nota «scritta in ritardo» (coda del browser) passa', 'permesso', () => addDoc(collection(w1, 'registro'), { quando: serverTimestamp(), uid: 'W1', chi: 'w1@prova.it', app: 'Fogli ore', rev: 'rev 49', azione: 'chiusura del mese', oggetto: { uid: 'W1', nome: 'BIANCHI ANNA', mese: 'Novembre 2026' }, campi: [], nCampi: 0, nota: 'scritta in ritardo: salvataggio del 2026-12-01 10:00' }));
  await prova('R11 lavoratore: NON aggiunge la chiusura di un altro', 'negato', () => addDoc(collection(w1, 'registro'), riga('W1', { app: 'Fogli ore', azione: 'chiusura del mese', oggetto: { tipo: 'mese', uid: 'W2', mese: '2026-12' } })));
  await prova('R12 lavoratore: NON aggiunge altre azioni', 'negato', () => addDoc(collection(w1, 'registro'), riga('W1', { app: 'Fogli ore', azione: 'salvataggio', oggetto: { tipo: 'mese', uid: 'W1' } })));
  await prova('R13 lavoratore: NON scrive a nome di un\'altra app', 'negato', () => addDoc(collection(w1, 'registro'), riga('W1', { app: 'Anagrafiche', azione: 'chiusura del mese', oggetto: { uid: 'W1' } })));
  await prova('R14 lavoratore: NON legge il registro', 'negato', () => getDocs(collection(w1, 'registro')));
  await prova('R15 lavoratore: NON modifica la sua riga', 'negato', () => updateDoc(doc(w1, 'registro/R0'), { nota: 'x' }));
  await prova('R16 senza accesso: NON aggiunge', 'negato', () => addDoc(collection(anon, 'registro'), riga('X')));
  await prova('R17 senza accesso: NON legge', 'negato', () => getDocs(collection(anon, 'registro')));
  // Non regressione: le regole di prima restano
  await prova('Z01 amministrazione: legge ancora le anagrafiche', 'permesso', () => getDocs(collection(adm, 'anagrafiche')));
  await prova('Z02 lavoratore: scrive ancora il proprio foglio', 'permesso', () => updateDoc(doc(w1, 'timesheets/W1__2026_12_0'), { 'days.3': { t1f: '09:00', t1t: '12:00' } }));
  await prova('Z03 lavoratore: NON legge le anagrafiche', 'negato', () => getDocs(collection(w1, 'anagrafiche')));
} else {
  await env.withSecurityRulesDisabled(async c => { const d = c.firestore();
    await setDoc(doc(d, 'users/U1/kv/usoint-idx'), { v: '[]' });
    await setDoc(doc(d, 'users/U1/registro/R0'), { quando: Timestamp.now(), uid: 'U1', app: 'USOINT', azione: 'salvataggio lavoro' });
  });
  const u1 = env.authenticatedContext('U1').firestore(); const u2 = env.authenticatedContext('U2').firestore();
  await prova('U01 proprietario: legge e scrive kv come prima', 'permesso', async () => { await getDoc(doc(u1, 'users/U1/kv/usoint-idx')); await setDoc(doc(u1, 'users/U1/kv/usoint-p-1'), { v: '{}' }); });
  await prova('U02 proprietario: cancella una chiave kv come prima', 'permesso', () => deleteDoc(doc(u1, 'users/U1/kv/usoint-p-1')));
  await prova('U03 proprietario: legge tutte le chiavi kv (rientro)', 'permesso', () => getDocs(collection(u1, 'users/U1/kv')));
  await prova('U04 altro utente: NON legge kv', 'negato', () => getDoc(doc(u2, 'users/U1/kv/usoint-idx')));
  await prova('U05 proprietario: aggiunge una riga al registro', 'permesso', () => addDoc(collection(u1, 'users/U1/registro'), riga('U1', { app: 'USOINT', azione: 'salvataggio lavoro' })));
  await prova('U06 proprietario: legge il registro', 'permesso', () => getDocs(collection(u1, 'users/U1/registro')));
  await prova('U07 proprietario: NON modifica una riga', 'negato', () => updateDoc(doc(u1, 'users/U1/registro/R0'), { azione: 'x' }));
  await prova('U08 proprietario: NON cancella una riga', 'negato', () => deleteDoc(doc(u1, 'users/U1/registro/R0')));
  await prova('U09 ora scritta a mano: negata', 'negato', () => addDoc(collection(u1, 'users/U1/registro'), riga('U1', { quando: Timestamp.fromDate(new Date(2020, 0, 1)) })));
  await prova('U10 altro utente: NON aggiunge al registro di U1', 'negato', () => addDoc(collection(u2, 'users/U1/registro'), riga('U2')));
  await prova('U11 altro utente: NON legge il registro di U1', 'negato', () => getDocs(collection(u2, 'users/U1/registro')));
}
await env.cleanup();
console.log(righe.join('\n')); console.log('\nREGOLE ' + RULES + ': ' + ok + ' superati, ' + ko + ' falliti');
