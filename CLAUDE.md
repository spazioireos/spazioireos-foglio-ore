# Istruzioni per Claude — app "Fogli ore" (la usano gli ESTERNI)

Qui i **collaboratori esterni compilano le proprie ore**. ⚠️ **È un'app multi-utente in uso da
altre persone: massima prudenza.** Non è nel menù della pagina integrata come sezione di lavoro,
c'è solo una scorciatoia per aprirla.

- **Unico file**: `index.html` (**560 KB**, 573.100 byte, misurato il 16/12/2026, rev 44), JavaScript con **template string** (NON JSX/Babel).
- **Dati**: Firebase progetto `spazio-ireos-foglio-ore`, **condiviso con l'app Dipendenti**
  (collection diverse, ma stesso login e stesse regole di sicurezza). Registrazione **aperta**,
  con **ruoli**: admin / worker / editor / viewer / disabled. Admin: `spazioireos@gmail.com`.
- **Collection**: `users`, `timesheets`, `lightsheets`, `svccaps`, `caps`, `locks`.
  - `users`: doc-id = uid; campi `cognome`, `nome`, `name` ("COGNOME NOME"), `role`.
  - `timesheets`: doc-id `<uid>__<anno>_<mese>_<serviceIdx>` (mese 1-12, serviceIdx 0-19 →
    **più documenti per mese, da sommare**). Campi `workerUid`, `year`, `month`, `days`.
    Dalla **rev 19** anche `meseChiuso`, `meseChiusoAt` e, per i dipendenti, `completamento`
    (`"si"`/`"no"`) — la chiusura del mese, letta anche dall'app Dipendenti.
  - `residui` (sola lettura, la scrive Dipendenti): dalla **rev 19** il campo `dip:true` dice che la
    persona è un **dipendente**.
  - `days` = mappa giorno → entry con fasce `t1f/t1t`…`t4f/t4t`, `iF/iT`, `iF2/iT2`, più
    `absence`, `perm`, `spole`, `pausa`, `nonImp` (questi quattro NON sono ore lavorate).
- ⚠️ **Due trappole già verificate**:
  1. **Le ore non sono memorizzate**: si calcolano dagli orari "HH:MM". Nel database ci sono
     **formati storici** (`900` = 09:00, `130` = 01:30, `14.30`, `14h30`, `9`): un parser
     che accetta solo `HH:MM` conta MENO ore del vero.
  2. **Un'assenza è scritta su TUTTI i servizi** dello stesso giorno: va contata **una volta
     sola** per giorno, altrimenti risulta moltiplicata.
- **Codici assenza**: `FERIE`, `MALATTIA`, `MALATTIA FIGLIO`, `PERM. ELETTORALE`,
  `PERM. LUTTO`, `ALTRO AUTORIZ.` → quel giorno vale **0 ore**.
- **Operatori "light"** (`lightsheets`): NON stanno in `timesheets`, non hanno dettaglio
  giornaliero né assenze. Per loro il confronto con altre app non è possibile.
- **Numero di revisione**: targhetta `.revtag` fissa in **basso a destra** (l'alto a destra è
  occupato dai pulsanti Esci/Home), `pointer-events:none` così non blocca nulla.
  **Attuale: rev 50 · 27dic26 — sul ramo di lavoro, da portare su `main` col «main»/«Nu\*» di Christian** (su `main` la rev 49).
  🛡️ **rev 50 (27/12/2026; Christian: «Nu\*» al passaggio delle altre app alla libreria comune v3, una alla volta, cominciando da Fogli ore)**: unica modifica, si carica
  la **libreria comune v3** (`…/comune/v3/gestionale.js`) al posto della v2: la riprova delle righe del registro rimaste in attesa nel browser non le manda più due volte
  (collaudo del 27/12, B14-C7: con la v2 due riprova insieme, per esempio due schede che rientrano nello stesso momento, scrivevano 4 righe invece di 2). Le righe in attesa
  lasciate dalla rev 49 (v2, senza segno «k») si mandano una volta sola. `foReg`, `foRegPuo`, `foRegRiprova`, pagina, dati e calcoli invariati; nessuna dicitura nuova.
  **Provato**: `collaudo/fo-rev50.cjs` **13/0** (banco comune 8340, confronto con la rev 49 in `/fo49/`: là 4 righe; tre cicli con 2 righe; chiusura del mese con rev 50;
  registro rifiutato → in attesa → al rientro una riga sola anche con una riprova in più; riga della v2; senza libreria; testo e larghezza identici a 1280 e 390px; 0 errori).
  ⚠️ Attese aggiornate, non aggirate: `fo-rev49` R04 (revisione letta dal file) e R07 (blocca `gestionale-v*.js`). ⚠️ Non verificato con Firebase vero.
  Prima: **rev 49 · 26dic26 — portata su `main` il 26/12/2026 insieme a Collaboratori rev 46 e alla pagina integrata rev 23 («Nu\*»)** (prima su `main` la rev 48).
  📜 **rev 49 (26/12/2026, Fase 2, passo 2c; Christian: «Prepara il passo 2c»)**: REGISTRO DELLE MODIFICHE con la libreria comune **v2** (`<script>` di
  `https://spazioireos.github.io/rendicontazione-usoint/comune/v2/gestionale.js` dopo Firebase; senza libreria l'app funziona come prima). Funzioni nuove accanto a `FO_REV`:
  `foReg(azione, oggetto, campi, nota)` (scrive nella collection `registro` con `GSI.registro.scrivi`, destinazione «esterni»), `foRegPuo` (il lavoratore scrive SOLO
  «chiusura del mese»; le altre azioni solo l'account `ADMIN_EMAIL` con ruolo admin: sono le regole `regole-25dic26.rules`), `foRegRiprova` (righe in attesa, 2,5 s dopo
  l'accesso), `foUtenteDi`, `foCambi`, `foRuoloTxt`. Si registrano solo gli EVENTI CHIAVE, DOPO l'azione riuscita: **chiusura del mese** del lavoratore (oggetto `{uid, nome,
  mese}`, una riga per servizio «aperto → chiuso · Dirette … · Indirette … · Totale … · Assenze … gg» e, per i dipendenti, la risposta sul completamento); dell'admin:
  **riapertura del mese**, **blocco / sblocco del mese**, **modifica nome operatore**, **cambio di ruolo**, **operatore disattivato / riattivato / eliminato**,
  **correzione anagrafica del servizio**, **massimale impostato / modificato / tolto**, **assegnazioni del visualizzatore**, **trasferimento operatori light**,
  **modifica / eliminazione operatore light**, **correzione ore** e **correzione importi** di un operatore light, **ripristino da backup** (questa si aspetta, al più 10 s,
  perché poi la pagina si ricarica). Le ore battute NON si registrano (l'app salva da sola). Se la riga non si scrive resta in attesa nel browser e parte al prossimo
  accesso. Pagina, pulsanti, dati e calcoli invariati; nessuna dicitura a video nuova (diciture del registro scritte da Claude: azioni ed etichette dei campi).
  **Provato**: `collaudo/fo-rev49.cjs` **28/0** (confronto con la rev 48 in `/fo48/`: chiusura con riga valida per le regole, registro rifiutato → riga in attesa e scritta al
  rientro, senza libreria, 12 azioni dell'admin, lavoratore ed editor senza righe, testo e larghezza identici a 1280 e 390px, 0 errori); emulatore `test-registro.mjs`
  **22/0** (R10b/R10c: la riga esatta della chiusura passa le regole pubblicate). Batteria a zero falliti: vedi `collaudo/LEGGIMI.md`. ⚠️ Non verificato con Firebase vero.
  Prima: **rev 48 · 19dic26 — portata su `main` il 19/12/2026 («Nu\* online e main»)** (prima su `main` la rev 47).
  🙂 **rev 48 (19/12/2026, Christian: «Per i pulsanti tortora usa delle iconcine carine di fianco al nome, se possibile.» → «Nu\* online e main»)**: solo i pulsanti tortora
  (`data-col=alt`) fuori dalle tabelle (`table`, `.tbl-wrap`) prendono un'icona colorata accanto al nome, messa dallo script dei colori (funzione nuova `colIcona`, chiamata
  da `colGiro`; tabelle `ICO_G`/`ICO_T`, stesso codice di Collaboratori rev 40, USOINT ver189, Dipendenti ver245): simbolo in bianco e nero davanti → emoji (← → ⬅️, ✎ → ✏️,
  ✔ → ✅, «+ » → ➕…) e alcune scritte senza simbolo ricevono un'icona davanti (Esci 🚪, Accedi 🔑, Registrati 📝, Chiudi ↩️…). Solo il testo del pulsante, una volta;
  colori, funzioni, larghezze invariati. ⚠️ Icone scelte da Claude. **Provato**: `collaudo/fo-rev48.cjs` **23/0** (confronto con la rev 47 in `/fo47/` su 12 schermate a 1280 e
  390px: stessi pulsanti salvo le icone, cambiano solo i tortora fuori dalle tabelle, stessi colori, larghezza identica, nessuna icona doppia dopo due ridisegni, «🗑 Elimina
  servizio» chiede ancora conferma, «📥 Backup Excel» scarica ancora, 0 errori). Batteria a zero falliti: `fo-a01` 27 · `a02` 33 · `a03` 38 · `a04` 50 · `a05` 22 · `a06` 10 ·
  `a07` 8 · `fo-rev18` 41 · `rev19` 41 · `rev25` 27 · `rev27` 17 · `rev29` 23 · `rev33` 26 · `rev34` 17 · `rev35` 25 · `rev36` 27 · `rev37` 25 · `rev38` 13 · `rev40` 24 · `rev42` 11 ·
  `rev44` 15 · `rev44b` 18 · `rev45` 38 · `rev46` 19 · `rev47` 21 · `vfa-unit` 13 · `vfa-e2e` 13 · `fo-audit-a-admin` 26 · `fo-audit-b-telefono` 22. ⚠️ Attesa aggiornata, non aggirata:
  `fo-rev47` P01 (icone tolte prima del confronto) e P13 (revisione nel nome del file). ⚠️ Non verificato con Firebase vero né su un telefono vero.
  Prima: **rev 47 · 18dic26 — approvata da Christian e portata su `main` il 18/12/2026 («Nu\*» sull'anteprima)** (prima su `main` la rev 46).
  🎨 **rev 47 (18/12/2026, Christian: «in tutti i progetti ove ci sono report excel da caricare o scaricare il pulsante sia verde ral 6037, se vi sono word il pulsante sia
  blu ral 5005. Eventuali altri pulsanti già non segnalati, siano color tortora ral 1020 …», «restano come sono i pulsanti per i quali già ti ho chiesto specifiche modifiche,
  ad esempio SALVA», «Elimina divenga rosso #960018», «le regole di cambio colore pulsante si applicano a tutte le app eccetto comandi precedenti»)**: solo colori dei pulsanti,
  testi e funzioni invariati; stesse regole di USOINT ver187 e Dipendenti ver243. Uno `<script>` semplice prima di `</body>` dà ai soli `<button>` l'attributo **`data-col`**
  (`colTipo`, `colGiro`, MutationObserver con un giro per fotogramma; le caselle delle ore light usano `data-col` per altro e non si toccano: il foglio di stile guarda solo
  `button[...]`): **`xls`** Excel verde RAL 6037 `#008B29`, scritta bianca («📥 Backup Excel», «⬇️ Scarica Excel», e «📥 Report excel» delle schermate light, che era blu);
  **`doc`** Word blu RAL 5005 (in Fogli ore nessuno); **`del`** cancellare rosso `#960018`, scritta bianca («🗑 Elimina servizio», «🗑 Elimina definitivamente», «🗑 Togli», i 🗑);
  **`alt`** tutti gli altri tortora chiaro `#d8cdb0`, scritta morello `#5b2a6b` grassetto (bordo = ombra interna di 2px, così i pulsanti non si allargano); non utilizzabili
  grigiolini. Diventano tortora anche tre pulsanti che avevano un colore loro: «🔒 Chiudi ‹mese›» dell'admin (era rosso), «✅ Autorizzo e chiudo il mese» / «✅ Autorizzo questo
  servizio» (erano verdi), «Disattiva operatore» (era rosa): approvati da Christian con l'anteprima. **`keep`** (come prima): Salva rosso e Annulla morello (rev 44/45), i pulsanti
  blu RAL 5005 delle schermate light (rev 33), il riquadro della chiusura del mese (rev 19), le bande, le linguette e la scelta Mese / Anno civile / Anno scolastico, «Solo i giorni
  compilati» acceso, le schede della home e dei servizi, i comandi dentro la tabella del mese, i link dell'accesso; `data-col-tieni` su un pulsante lo lascia com'è. Contrasto:
  morello su tortora 6,68:1, bianco su #960018 9,09:1, ⚠️ bianco sul verde RAL 6037 4,44:1 (colore scelto da Christian). **Provato**: `collaudo/fo-rev47.cjs` **21/0** (confronto
  con la rev 46 in `/fo46/` su 12 schermate a 1280 e 390px: stessi pulsanti con le stesse scritte, larghezza della pagina identica, i «keep» con gli stessi colori; «🗑 Elimina
  servizio» chiede ancora conferma; «📥 Backup Excel» scarica ancora; finestra «Correggi anagrafica servizio» con Salva rosso e Annulla morello; 0 errori). Batteria sulla rev 47
  a zero falliti, nessuna attesa da aggiornare: `fo-a01` 27 · `a02` 33 · `a03` 38 · `a04` 50 · `a05` 22 · `a06` 10 · `a07` 8 · `fo-rev18` 41 · `rev19` 41 · `rev25` 27 ·
  `rev27` 17 · `rev29` 23 · `rev33` 26 · `rev34` 17 · `rev35` 25 · `rev36` 27 · `rev37` 25 · `rev38` 13 · `rev40` 24 · `rev42` 11 · `rev44` 15 · `rev44b` 18 · `rev45` 38 ·
  `rev46` 19 · `vfa-unit` 13 · `vfa-e2e` 13 · `fo-audit-a-admin` 26 · `fo-audit-b-telefono` 22. ⚠️ Non verificato con Firebase vero né su un telefono vero.
  Prima: **rev 46 · 18dic26 — approvata da Christian e portata su `main` il 18/12/2026 («Nu\* per portare la rev 46 di Fogli ore su main»)** (prima su `main` la rev 45).
  ℹ️ **rev 46 (18/12/2026, Christian: «In fogli ore alla domanda finale che si fa al lavoratore chiedi, se vuole ferie e permessi, di rientrare e compilare»
  → «Va bene A, ma facciamo capire che diamo se maturati»)**: nel riquadro della chiusura del mese, solo per i **dipendenti**, dentro il riquadro azzurro
  della domanda e sotto le due risposte (invariate, `completamento` come prima: Dipendenti non cambia) una riga ambra (classe `chiu-matur`, #FFF3DF, bordo
  2px #C77E00, 14px): «ℹ️ Ferie e permessi si assegnano **solo se li hai maturati**. Se vuoi ferie o permessi, rientra nel foglio di ‹mese› e scrivili tu
  prima di chiudere.» col pulsante «👀 Rivedi il foglio di ‹mese›» (`chiuRivedi`, lo stesso di sopra). ⚠️ Dicitura nuova, scritta da Claude. **Provato**:
  `collaudo/fo-rev46.cjs` (confronto con la rev 45 in `/fo45/`); `fo-rev19` 41 · `rev27` 17 · `rev34` 17 · `rev35` 25 · `rev45` 38 · `fo-a01` 27 · `a04` 50 · `rev25` 27 · `rev26` 21 · `rev29` 23 · `rev38` 13 · `vfa-e2e` 13 · `fo-a03` 38 · `a07` 8 · `fo-audit-a-admin` 26 a zero falliti.
  ➕ **Stessa rev 46** (Christian: «aggiungi nella «🔎 Vista d'insieme» un riquadro «⚠️ Orari da sistemare» con una riga per persona e servizio, da toccare
  per aprire il foglio. Solo lettura, nessun dato cambiato»): funzione nuova `buildOrariDaSistemare(docs,workers,perLabel)`, chiamata subito dopo
  `buildAutorizzazioni`. Per ogni foglio del periodo (worker/editor) con `problemiMese` (le stesse regole della rev 25: entrata senza uscita e viceversa,
  uscita non dopo l'entrata, ore indirette senza motivo) una riga «NOME · Mese anno · N° servizio — SEDE» e sotto, in rosso, i giorni (al più 6, poi
  «… e altri N»); toccando la riga si apre il foglio di quel mese (`as.view='worker'`, linguetta «Per mese»). Titolo «⚠️ Orari da sistemare — ‹periodo›
  (N)», riquadro bianco col bordo rosso #DC2626 e la testata #FDECEC (classi `ods-box`, `ods-tbl`). Senza fogli da sistemare il riquadro non compare.
  Solo lettura, nessun calcolo toccato. ⚠️ Dicitura nuova, scritta da Claude: la riga di spiegazione. **Provato**: `fo-rev46` **19/0** (N10-N18: confronto
  con la rev 45, mese e anno civile, chi è in regola non compare, la riga apre il foglio, 0 scritture, 390px senza scorrimento laterale).
  Prima: **rev 45 · 17dic26 — approvata da Christian e portata su `main` il 17/12/2026 («metti su main cio' che hai fatto»)** (su `main` la rev 44).
  🚫 **Decisione di Christian del 24/12/2026 («la frase non va bene. Lascia come prima»)**: la riga ambra «ℹ️ Ferie e permessi si assegnano **solo se li hai maturati**…» della chiusura del mese (rev 46) resta com'è; respinta l'aggiunta «solo per arrivare alle ore del contratto … le ore in più diventerebbero straordinario». Non riproporla.
  ✅ **Decisione di Christian del 17/12/2026 («va bene, tieni tutte e tre le scelte»)**: in «Come ti chiami?» il pulsante «Salva e continua» resta in alto a destra, prima delle caselle anche nell'ordine del tasto Tab. Non riproporre lo spostamento.
  🔴 **rev 45 (17/12/2026, Christian: «fai subito i Salva spostati in alto a destra del loro riquadro (usa il rosso acceso come colore pulsante) e «Annulla»
  lascialo in fondo con pulsante morello e scritta gialla. Se non utilizzabili siano grigiolini»; prima: «in tutte le app il pulsante SALVA stesse in alto a destra
  della pagina o del box o della tabella interessata, purché in posizione non nascosta e non nascondente»)**: solo posizione e aspetto, testi, funzioni, `id` e dati invariati.
  Classe nuova **`.salva-testa`** (riga del titolo in flex, il Salva a destra con `margin-left:auto`; al telefono va a capo restando a destra; nessun `position`).
  **Spostati nella riga del titolo, a destra**: «💾 Salva servizio» (I miei servizi: era in fondo al riquadro accanto a «🗑 Elimina servizio», che resta in fondo),
  «💾 Salva» / «💾 Salva modifiche» del modulo light dell'editor (era in fondo alla fila delle caselle), «💾 Salva assegnazioni» (visualizzatore: era in fondo alla
  pagina; ora nella riga di «1️⃣ Operatori ordinari che … può vedere:», uno solo), «Salva e continua» del nome al primo accesso (`#cn-ok`, era a tutta larghezza
  sotto le caselle; ora accanto a «Come ti chiami?», `#cn-testa`; «Lo faccio dopo» resta in fondo). Nelle tre finestre dell'admin il titolo sta in una riga col
  posto del Salva (`#editanag-salva`, `#svccap-salva`, `#al-salva`, riempiti all'apertura): «💾 Salva correzione», «💾 Salva massimale» (il titolo «Imposta /
  Modifica massimale» cambia come prima), «💾 Salva» della finestra light dell'admin. **Già in alto a destra, non toccati**: `#btn-save`, `#btn-save-u` (barra
  sotto la testata, a destra), «💾 Salva le ore» (testata degli operatori light). **«Annulla»** delle tre finestre (correzione, massimale, light dell'admin):
  in fondo a destra, classe nuova **`btn-annulla-main`** (fondo morello `#5b2a6b`, scritta `#ffe600`, bordo 2px `#3b1846`, 800, 15px, alto almeno 38px, angoli
  8px; disabilitato grigiolino `#e5e7eb`/`#9ca3af`/`#cbd5e1`); prima bianco (`btn-o`) o grigio `#eee` a metà larghezza accanto al Salva. Non ci sono altri
  «Annulla» fatti a pulsante; i `confirm()` del browser non si toccano. **Provato**: `collaudo/fo-rev45.cjs` **38/0** (confronto con la rev 44 in `/fo44/`:
  per ogni Salva distanza dall'alto e da destra del riquadro, sopra tutte le caselle, non coperto e senza coprire caselle, rosso, grigiolino da disabilitato,
  salva ancora; per ogni Annulla in fondo, morello, chiude senza scrivere; 390px senza scorrimento laterale; 0 errori). `fo-a00` accetta `dsf` (anteprime nitide).
  Batteria sulla rev 45 a zero falliti: `fo-a01` 27 · `a02` 33 · `a03` 38 · `a04` 50 · `a05` 22 · `a06` 10 · `a07` 8 · `fo-rev18` 41 · `rev19` 41 · `rev25` 27 · `rev32` 21 · `rev33` 26 · `rev34` 17 · `rev35` 25 · `rev36` 27 · `rev37` 25 · `rev40` 24 · `rev41` 10 · `rev44` 15 · `rev44b` 18 · `vfa-unit` 13 · `vfa-e2e` 13 · `fo-audit-a-admin` 26 · `fo-audit-b-telefono` 22 · `fo-audit-tour` 104. Nessuna attesa da aggiornare. ⚠️ Non verificato con Firebase vero né su un telefono vero.
  Prima: **rev 44 · 16dic26 — approvata da Christian e portata su `main` il 16/12/2026 («Tutto su main»)** (prima su `main` la rev 43).
  🔴 **rev 44 (16/12/2026, Christian: «d'ora in poi in tutte le app il pulsante salva sia in rosso vivo e scritta gialla in alto a dx, ben visibile e si schiarisca
  o diventi grigiolino se non utilizzabile», poi «parti» sull'anteprima)**: solo aspetto del pulsante **principale** del salvataggio, uguale in tutte le app. Classe nuova
  **`btn-salva-main`** (in fondo al `<style>`): fondo `#e10600`, scritta `#ffe600`, bordo 2px `#7f0000`, peso 900, 15px, alto almeno 40px, imbottitura 8px 18px, angoli 8px,
  ombra `0 2px 6px rgba(0,0,0,.3)`; **disabilitato** (`:disabled`) grigiolino `#e5e7eb`, scritta `#9ca3af`, bordo `#cbd5e1`, niente ombra. Vale per `#btn-save` (foglio del
  servizio, era verde `#1D9E75`), `#btn-save-u` (foglio unico, idem) e «💾 Salva le ore» degli operatori light dell'editor (era verde `#15803D`; ora **ultimo a destra**
  della testata, dopo «🏠 Home» ed «Esci»). Testi invariati; il pulsante resta nascosto nel mese bloccato; `margin-left:auto` come prima. Il pulsante è sempre utilizzabile
  (l'app salva anche da sola), quindi è grigio solo mentre salva («Salvataggio...»); «✓ Salvato!» (verde scuro) ed «Errore!» restano come conferme di un attimo, poi torna rosso
  (`btn.style.background=""` invece del verde). **Non toccati** i pulsanti dentro i moduli («💾 Salva servizio», «Salva massimale», …). **Provato**: `collaudo/fo-rev44.cjs`
  **15/0** (confronto con la rev 43 in `/fo43/`; colori calcolati, posizione, ora scritta e salvata col 💾 nel foglio e nel light, foglio unico, mese bloccato, 390px senza
  scorrimento laterale, 0 errori). Batteria a zero falliti: `fo-a01` 27 · `a02` 33 · `a03` 38 · `a04` 50 · `a05` 22 · `a06` 10 · `a07` 8 · `fo-rev18` 41 · `rev19` 41 · `rev22` 10 ·
  `rev23` 6 · `rev24` 16 · `rev25` 27 · `rev26` 21 · `rev27` 17 · `rev28` 11 · `rev29` 23 · `rev30` 23 · `rev31` 15 · `rev32` 21 · `rev33` 26 · `rev34` 17 · `rev35` 25 · `rev36` 27 ·
  `rev37` 25 · `rev38` 13 · `rev39` 9 · `rev40` 24 · `rev41` 10 · `rev42` 11 · `rev43` 9 · `vfa-unit` 13 · `vfa-e2e` 13 · `fo-audit-a-admin` 26. ⚠️ Attesa aggiornata, non aggirata:
  `fo-rev37` J04 (il pulsante «💾 Salva le ore» era atteso verde). ⚠️ Non verificato con Firebase vero né su un telefono vero.
  ➕ **Stessa rev 44, seconda parte** (Christian: «adegua anche i vari box o pagine delle app» → «Tutti i Salva»): con la stessa classe `btn-salva-main` (rosso pieno,
  15px, alto 40px: sono tutti in moduli e finestre, nessuno in una tabella densa) anche **«💾 Salva servizio»** (I miei servizi, era verde), **«💾 Salva correzione»** e
  **«💾 Salva massimale»** (finestre dell'admin, erano `btn-p` verdi), **«💾 Salva assegnazioni»** (visualizzatore, era marrone), **«💾 Salva» / «💾 Salva modifiche»** del
  modulo degli operatori light dell'editor e **«💾 Salva»** della finestra dell'admin sui light (erano blu RAL 5005); **«Salva e continua»** del nome al primo accesso
  con le stesse regole scritte su `#cn-ok` (era verde; da disabilitato, durante il salvataggio, grigiolino). Testi, posizioni e funzioni invariati.
  **Non toccati** (non sono salvataggi del riquadro, da decidere con Christian se servisse): «✔ Autorizzo le ore e chiudo …» (chiusura del mese, `#chiu-ok`), l'autorizzazione
  del servizio (spunta), «🔄 Trasferisci selezionati» (light a un altro editor), «Applica a tutti i mesi», «📌 Tieni questo risultato»; i backup («📥 Backup JSON», «📂 Ripristina…»)
  e gli export non sono salvataggi. **Provato**: `collaudo/fo-rev44b.cjs` **18/0** (confronto con la rev 43 in `/fo43/`: colori di ogni pulsante, e ognuno salva ancora:
  servizio, nome, modifica del light dell'editor e dell'admin, massimale, assegnazioni; 390px; 0 errori). Batteria rieseguita sulla seconda parte a zero falliti, la stessa
  di sopra più `fo-rev44` 15 · `fo-rev44b` 18 · `fo-audit-b-telefono` 22.
  Prima: **rev 43 · 15dic26 — approvata da Christian e portata su `main` il 15/12/2026 («rev 43 di Fogli ore su main»), da verificare da lui con Firebase vero** (prima su `main` la rev 42).
  📏 **rev 43 (15/12/2026, Christian: «abbassa l'interlinea anche nella vista admin»)**: solo aspetto. Nella scheda dell'operatore dell'admin (e del visualizzatore),
  linguetta «Per mese», le righe del foglio sono più basse: celle `.admin-mode .tbl td` con imbottitura 1px 4px (era 5px 4px), caselle `.ti` 3px (era 5px, alte 27px
  invece di 31), tendine `.sl` e `.mot` 3px, cella della motivazione (sola lettura) imbottitura 1px 7px e interlinea 1,1 (era 4px 7px e 1,25). Al telefono le caselle
  restano alte 40px (rev 3, §10.6). Misurato: riga tipica da 42 a 30px a 1280 (tabella del mese da 1389 a 1009px), da 52 a 44px a 390; larghezze, totali, testi e
  caselle (tutte in sola lettura) identici alla rev 42. **Provato**: `collaudo/fo-rev43.cjs` **9/0** (confronto con la rev 42 in `/fo42/`). Batteria: `fo-a01` 27/0 · `a02` 33/0 · `a03` 38/0 · `a04` 50/0 · `a05` 22/0 ·
  `a06` 10/0 · `a07` 8/0 · `fo-rev18` 41/0 · `rev19` 41/0 · `rev25` 27/0 · `rev26` 21/0 · `rev29` 23/0 · `rev30` 23/0 · `rev31` 15/0 · `rev34` 17/0 · `rev35` 25/0 · `rev40` 24/0 ·
  `rev41` 10/0 · `rev42` 11/0 · `vfa-e2e` 13/0 · `fo-audit-a-admin` 26/0.
  Prima: **rev 42 · 15dic26 — approvata da Christian e portata su `main` il 15/12/2026 («porta la rev42 su main»), da verificare da lui con Firebase vero** (prima su `main` la rev 41).
  📏 **rev 42 (15/12/2026, Christian: «abbassa l'interline anche nel foglio ore lavoratori, inoltre il box dei totali operatori light "Σ Totale per mese" sia incorniciato
  con azzurro celeste elettrico»)**: solo aspetto, nessun dato o calcolo toccato. (1) **Foglio del servizio e foglio unico**: nei giorni con le ore indirette chiuse il
  pulsante «🔒 apri indirette» sta **al posto** della casella (classe `ind-chiuso`, alto 28px), non più sopra: la casella c'è ancora, disabilitata e nascosta (classe
  `ti-nasc`), e si vede quando si apre (con le indirette aperte il pulsante «🔓 ⚠ SOLO NON-FRONTALI» resta sopra la casella come prima). Riga tipica da 48 a 33px
  (telefono da 69 a 45px), tabella del mese da 1550 a 1121px. (2) **Foglio unico**: il pulsante «➕ AGGIUNGI RIGA NEL GIORNO SE DEVI INSERIRE UN ALTRO SERVIZIO» (testo
  identico) è largo 170px invece di al più 110px e va a capo in 3 righe invece di 10: riga da 139 a 54px, tabella da 4261 a ~1770px. ⚠️ A 1280px le altre colonne del
  foglio unico si stringono di qualche pixel (ENTR./USC. da 77 a 72px); a 390px la tabella è larga 1111px invece di 1017 e scorre nel suo riquadro (la pagina no).
  (3) **«Σ Totale per mese»** degli operatori light (admin, `.al-totmese`): cornice **3px azzurro celeste elettrico `#00BFFF`** (era 2px blu `#154889`), imbottitura
  1px più stretta così i totali restano sotto i loro mesi.
  Caselle delle ore come prima (28px al computer, 40px al telefono, §10.6). **Provato**: `collaudo/fo-rev42.cjs` **11/0** (confronto con la rev 41 in `/fo41/`;
  totali identici, apertura delle indirette e ora indiretta salvata, testo del pulsante identico, 390px senza scorrimento laterale, 0 errori). Batteria: `fo-a01` 27/0 · `a02` 33/0 · `a03` 38/0 · `a04` 50/0 · `a05` 22/0 · `a06` 10/0 · `a07` 8/0 · `fo-rev18` 41/0 · `rev19` 41/0 · `rev25` 27/0 ·
  `rev31` 15/0 · `rev33` 26/0 · `rev34` 17/0 · `rev35` 25/0 · `rev40` 24/0 · `rev41` 10/0 · `vfa-e2e` 13/0. ⚠️ Attese aggiornate, non aggirate: `fo-a04` G-390-foglio e `fo-rev25` R15 (la tabella del mese a 390px è 894px: si
  controlla che non superi 906), `fo-rev34` Q01 (targhetta: rev 34 o successiva).
  Prima: **rev 41 · 15dic26 — approvata da Christian e portata su `main` il 15/12/2026 («Porta la rev 41 di Fogli ore su main»), da verificare da lui con Firebase vero** (prima su `main` la rev 40).
  📏 **rev 41 (15/12/2026, Christian: «l'interlinea è sempre molto alta, abbassala»)**: solo aspetto, operatori light. Pagina dell'editor: imbottiture verticali
  delle righe da 7-9px a 2px e interlinea 1,05 (riga del nome, riga del servizio, riga del «Σ TOTALE»); i pulsanti «✏️ Modifica» e 🗑 più bassi; la riga «💶 Anno
  scolastico» con le etichette **accanto** alle caselle (prima sopra: due righe) in `limpBox`, che vale anche per l'admin; riquadri dell'admin e del visualizzatore
  (`al-box`) con imbottitura 5px. Caselle delle ore e degli importi **ancora alte 34px** (§10.6), nome sempre a 28px, colori e testi identici. Misurato: tabella
  dell'editor da 792 a 552px. **Provato**: `collaudo/fo-rev41.cjs` **10/0** (confronto con la rev 40 in `/fo40/`; totali identici, ora scritta e salvata, 390px
  senza scorrimento laterale, 0 errori). Batteria: `fo-rev32` 21/0 · `rev33` 26/0 · `rev36` 27/0 · `rev37` 25/0 · `rev38` 13/0 · `rev39` 9/0 · `rev40` 24/0 ·
  `fo-a01` 27/0 · `a04` 50/0 · `a05` 22/0 · `vfa-e2e` 13/0.
  Prima: **rev 40 · 15dic26 — approvata da Christian e portata su `main` il 15/12/2026 («nu\*rev40 su main»), da verificare da lui con Firebase vero** (prima su `main` la rev 39).
  🟨 **rev 40 (15/12/2026, Christian: «nell'app Fogli ore, i nominativi degli operatori light abbiano pt almeno raddoppiati e sfondo ambra chiaro. Non si vede nulla.
  Ogni loro box sia incorniciato bene visibile in ambra»)**: solo aspetto, nessun dato o calcolo toccato. **Pagina dell'editor**: la riga col nome della persona passa da
  14px bianco su blu RAL 5005 a **28px** (900) blu scuro `#0E3460` su **ceruleo chiaro `#DDF1FA`** (classi `lp-nome-riga`, `lp-nome-td`; il nome sta in `.lp-nome-in`,
  che a telefono va a capo dentro lo schermo); ogni persona (nome, righe dei servizi, importi e note, totale) sta in un suo `<tbody class="lp-box">` con la **cornice ceruleo
  4px `#007BA7`**, e fra due persone uno spazio di 12px (`tbody.lp-sep`). **Linguetta ⚡ dell'admin e vista del visualizzatore**: il riquadro di ogni persona ha la cornice
  ceruleo 4px (era grigia 1px, classe `al-box`) e il nome a 28px su ceruleo chiaro (`al-nome`; era 14px). Restano: cornice rossa dei totali per persona, celle gialle col
  bordo ambra, testate blu dei mesi. ⚠️ A 390px (preesistente, non toccato) la scritta «TOTALE NOME» della riga del totale sta a destra fuori schermo: si vede scorrendo la
  tabella (ma ora c'è la riga dei totali qui sotto).
  ➕ **Stessa rev 40** (Christian: «ci sia inoltre una finestrina da cui possa scegliere che operatore light vedere. i totali del singolo operatore light siano su una riga
  ben visibile o incorniciata»): (1) tendina **«👤 Operatore da vedere»** (`lightVediSel`, classi `lv-sel`/`lv-select`, bordo ambra, alta 40px) sopra la tabella
  dell'editor e sopra l'elenco dell'admin e del visualizzatore: «Tutti (N)» o un nome; stato in memoria `ls.vedi`, `as.lightVedi`, `vs.lightVedi` (si perde ricaricando);
  con un nome scelto l'admin e il visualizzatore non mostrano il «TOTALE COMPLESSIVO LIGHT». Il riquadro 🔎 Filtri e i Report restano su tutti. (2) Editor: la riga dei
  totali della persona (`lp-tot-riga`) ha a sinistra «Σ TOTALE» 18px col nome sotto (prima «TOTALE NOME» a destra, fuori schermo a telefono), sotto ogni mese il totale
  del mese della persona (`pm-‹persona›-‹colonna›`, «—» se nessuna ora; si aggiornano scrivendo: `recalcLightPerson` usa `data-col`) a 18px e il totale a 22px, nella cornice
  rossa di sempre. ⚠️ Diciture nuove, scritte da Claude: «👤 Operatore da vedere:», «Tutti (N)», «Σ TOTALE». Colori: Christian ha chiesto di provare verde o ceruleo al posto
  dell'ambra e dopo le anteprime ha scelto «3 ceruleo» (cornice `#007BA7`, sfondo del nome `#DDF1FA`). La tendina resta col bordo ambra (si sceglie lì, §10.6).
  **Provato**: `collaudo/fo-rev40.cjs` **24/0** (confronto con la rev 39 in `/fo39/`; editor 1280 e 390px, admin 1280 e 390px, visualizzatore; ora scritta e totali
  come prima, totali per mese, tendina con l'apostrofo; 0 errori). Batteria: `fo-rev32` 21/0 · `rev33` 26/0 · `rev36` 27/0 · `rev37` 25/0 · `rev38` 13/0 · `rev39` 9/0 ·
  `fo-a01` 27/0 · `a03` 38/0 · `a04` 50/0 · `a05` 22/0 · `vfa-e2e` 13/0.
  Prima: **rev 39 · 13dic26 — approvata da Christian e portata su `main` il 13/12/2026 («nu\* main tutte insieme»), da verificare da lui con Firebase vero e i suoi modelli Word** (su `main` la rev 38).
  📄 **rev 39 (13/12/2026, audit del sistema contrattuale, M8; Christian: «m8 fallo come ritieni giusto per me»)**: per l'**admin**, nei riquadri degli importi
  degli operatori light (linguetta «⚡ Operatori light», `limpBox` con `chi="adm"`), una riga grigia di sola lettura (`limpAttoRiga`, `limpAtto`, `limpNorm`,
  classe `.limp-atto`): «📄 Da Collaboratori (dati di questo browser, sola lettura): atto «…» dal … al …: € X l'ora» (o «(a corpo)»), con «⚠ diverso
  dall'importo orario scritto qui (€ Y)» quando non coincide. I dati si leggono da `spazioireos_opoc` (stessa origine), per nome, l'atto che copre l'anno
  scolastico (la proroga tacita spuntata sposta la fine). **Niente si scrive e niente si blocca**: gli editor lavorano da altri computer, dove i dati di
  Collaboratori non ci sono, e continuano a scrivere gli importi come prima (scelta di Claude, dichiarata: bloccare le caselle li lascerebbe senza dato).
  ⚠️ Diciture nuove, scritte da Claude: la riga e l'avviso. **Provato**: `collaudo/fo-rev39.cjs` **9/0** (confronto con la rev 38 in `/fo38/`).
  Prima: **rev 38 · 12dic26 — approvata da Christian e portata su `main` il 12/12/2026 («Nu\*»)** (prima su `main` la rev 37).
  📊 **rev 38 (12/12/2026, Christian: «Parti» sull'adeguamento di tutti gli Excel allo standard A4 del §10.9, e la kng punto 8: date gg/mm/aa, importi
  in € con due decimali)**: gli altri due Excel di Fogli ore passano a ExcelJS (`xa4Report`). **Nessun numero cambia** (misurato contro la rev 37).
  1. **«⬇️ Scarica Excel» della Vista d'insieme** (`exportInsieme`): «Vista d'insieme - ‹periodo› - ggmmmaa - rev38 - HH.MM.xlsx» (prima «Spazio Ireos
     Vista d'insieme ‹periodo›.xlsx», senza data, revisione e ora). Due fogli: **«Ore per mese»** (operatore, servizio, «Mansione e luogo» = mansione ·
     sede · via · comune · alunno in una colonna che va a capo, un mese per colonna, TOTALE ORE) e **«Voci del periodo»** (ordinarie, indirette, totale,
     assenze gg, permessi h, spole, pause, non imputabili). Prima era un foglio solo largo 27 colonne: stampato su una pagina in larghezza sarebbe stato
     illeggibile. In più, per chi ha **più servizi**, la riga «Totale ‹NOME›», e il **TOTALE GENERALE** (le assenze stanno nella riga del primo servizio,
     come a video, quindi i totali non le contano due volte). Titolo «Vista d'insieme — ‹periodo›», A4 secondo la larghezza (anno civile o scolastico:
     orizzontale), intestazione ripetuta, note in fondo.
  2. **«📥 Backup Excel»** (`exportExcel`): stesso nome «Foglio Ore - ggmmmaa - rev38 - HH.MM.xlsx», un foglio per operatore (nome del foglio senza «:»,
     doppioni numerati), stesse 21 colonne (G, Giorno, fasce, indirette con motivazione, assenza, permesso, spole, non imp., Tot), A4 orizzontale, una
     pagina in larghezza, righe basse (9 pt, `compatta`), **ogni mese e ogni servizio su una pagina nuova** (riga «‹Mese anno› · ‹N° servizio› — ‹mansione
     / sede …›», al posto delle due righe «═══ Mese ═══» e «  N° servizio — …»), domeniche e festivi in rosa, riga TOTALI evidenziata.
  3. Modulo `xa4`: date in **gg/mm/aa** (`XA4_FMT.data`, `xa4Oggi`; «Dati al 12/12/26»), righe con fondo proprio (`fondo`), salto pagina (`salto`), righe
     basse (`compatta`), scritte di gruppi e totali a sinistra su una riga. Vale anche per i due Report excel della rev 37 («Dati al» ora in gg/mm/aa).
  ⚠️ Diciture nuove, scritte da Claude: titoli, nomi dei fogli, «Mansione e luogo», «Totale ‹NOME›», «TOTALE GENERALE», le note in fondo. **Provato**:
  `collaudo/fo-rev38.cjs` **13/0** (confronto con la rev 37 in `/fo37/`: «Voci del periodo» con gli stessi numeri della rev 37 in 8 colonne per ogni
  operatore e servizio; totali = somme; Backup con le stesse righe TOTALI; 2 salti pagina; tutti i file convertiti in PDF con LibreOffice: A4, colonne intere,
  12 mesi su una pagina in larghezza; date gg/mm/aa; 0 errori). ⚠️ Attese aggiornate, non aggirate: `vfa-e2e` (legge il foglio «Voci del periodo» e la riga
  «Mese anno · N° servizio»), `fo-audit-a-admin` A10 (cerca la riga TOTALI invece della cella U35), `fo-rev37` J14/J19 (revisione letta dal file).
  Prima: **rev 37 · 12dic26 — su `main` dal 12/12/2026 («Nu\*»)**.
  💾 **rev 37 (12/12/2026, Christian: «Gli editor come salvano?» → «Serve far salvare, serve che il pulsante excel si chiami Report excel, serve che
  Query si chiami Filtri» → «Pulsante 💾 + stato», «Ovunque nei light»; «Allerta se escono senza salvare»; e sull'export «2, si»)**: pagina degli
  operatori light dell'editor.
  1. **Salvataggio**: resta quello all'uscita dalla casella, in più il pulsante verde **«💾 Salva le ore»** nella testata (non «💾 Salva»: con il modulo «Aggiungi operatore light» aperto c'è già il suo «💾 Salva») (`lightSalva`: chiude la casella in
     scrittura, aspetta il suo salvataggio e rimanda le ore non arrivate; poi «✅ Tutto salvato.» oppure «⚠️ N ore NON salvate: non c'è collegamento…»)
     e la riga di stato sotto la testata (`.ls-stato-in`, stessi testi e colori di `#fo-stato`, aggiornata da `statoAgg`). Le ore e le saltate passano da
     **`_lightScrivi`** (conta i salvataggi in corso in `_inVolo`; le ore non arrivate restano in **`_lpend`**, chiave `opId|tipo|anno|ci`, e a video con la
     **cornice rossa**, anche ridisegnando la pagina); nuovi tentativi da soli ogni 20 s e al ritorno della linea (`lpRiprova`); `_lsDirty` = casella in
     scrittura («✏️ Modifiche da salvare…»). Stato nuovo «⚠️ Ore NON salvate: premi 💾 Salva le ore» (senza linea «📵 Connessione assente: ore NON salvate. Non
     chiudere la pagina: premi 💾 Salva le ore quando torna la linea»). Importi e note (`saveLightImp`) contano anch'essi fra i salvataggi in corso.
  2. **Uscita**: chiudendo la pagina con ore non arrivate o una casella in scrittura il browser chiede conferma (`beforeunload`); **«Esci»** salva la
     casella in scrittura, riprova le ore non arrivate (al più 8 s) e, se restano, chiede «⚠️ ORE NON SALVATE (operatori light): N ore non sono arrivate
     nel database. Se esci adesso LE PERDI. Premi ANNULLA, aspetta che torni la linea e premi 💾 Salva le ore. Vuoi uscire lo stesso?». ⚠️ Le ore light **non**
     hanno il giornale sul dispositivo della rev 35: uscendo lo stesso si perdono (lo dice la domanda). Il passaggio a 🏠 Home non perde niente (la
     pagina resta aperta e riprova).
  3. **Nomi**: «📥 Excel» → **«📥 Report excel»** (anche dentro il riquadro dei filtri), «🔎 Query» → **«🔎 Filtri»**, «✕ Chiudi la query» → «✕ Chiudi i
     filtri», titolo «🔎 Filtri sulle ore degli operatori light», «📌 Filtri N tenuti», «Filtri in corso», conferma «Togliere i filtri N tenuti?…», Stampa
     «Filtri ore light». I nomi interni (`lq…`, `ls.q`) non cambiano.
  4. **Report excel nello standard A4 di Christian (§10.9)**, con **ExcelJS** caricata solo al clic (`xa4Carica`, modulo `xa4Report`/`xa4Foglio`):
     «Report ore light - ‹tutti o nome› - as AAAA-AAAA - ggmmmaa - rev37 - HH.MM.xlsx» con il foglio «Ore light» (gruppo per persona, materia, ruolo ·
     retribuzione, comune · sede, mesi, totale; subtotale per persona e TOTALE GENERALE con i totali dei mesi; ore saltate se accese) e il foglio
     **«Importi e note»** (operatore, materia, importo orario lordo e forfettario lordo in €, altre note dell'anno scolastico); «Filtri ore light -
     ggmmmaa - rev37 - HH.MM.xlsx» con un foglio per filtri (in corso e tenuti). A4 orizzontale o verticale secondo la larghezza, una pagina in larghezza,
     intestazione ripetuta, centrato, piè di pagina «Pagina N di M», righe alternate, autore Christian. ⚠️ Prima il riepilogo si chiamava «Riepilogo ore
     light - ‹chi› - AS …xlsx» (senza data, revisione e ora) e aveva i totali per persona senza i mesi: ora c'è anche il totale generale.
  5. **Stampa A4** dell'editor: sotto la tabella delle ore la tabella **«Importi e note — Anno scolastico …»** (`_lightImpHtml`; `_lightReportPersons` porta
     anche `imp`).
  ⚠️ Diciture nuove, scritte da Claude: «💾 Salva le ore» (tua la parola «salvare»), gli stati e gli avvisi del salvataggio, la domanda di «Esci», le scritte dei
  Report excel (titoli, nota delle ore, nomi dei fogli), il titolo della tabella degli importi nella Stampa. «Report excel» e «Filtri» sono tuoi. Regole Firestore e
  dati non toccati; nessun calcolo delle ore cambia. **Provato**: `collaudo/fo-rev37.cjs` **25/0** (confronto con la rev 36 in `/fo36/`: salvataggio col 💾,
  linea caduta, ridisegno, chiusura della pagina, «Esci» con ANNULLA e con OK, ripresa da sola, Report excel letti con ExcelJS e convertiti in PDF con
  LibreOffice (A4, 1 pagina in larghezza, intestazioni, totali), Stampa A4 con gli importi, 390px, 0 errori). Batteria sulla rev 37 a zero falliti: `fo-a01` 27 · `a02` 33 · `a03` 38 · `a04` 50 · `a05` 22 ·
  `a06` 10 · `a07` 8 · `fo-rev32` 21 · `rev33` 26 · `rev35` 25 · `rev36` 27 · `vfa-unit` 13 · `vfa-e2e` 13. ⚠️ Attese aggiornate, non aggirate: `fo-rev32` (Query → Filtri,
  «📥 Report excel», nome del file «Filtri ore light»), `fo-a05` D15 (il «💾 Salva» del modulo si cerca col testo esatto).
  💶 **rev 36 (12/12/2026, Christian: «nei box delle ore compilate dagli editor inserisci anche una cella Importo orario lordo (se conosciuto). Importo
  forfettario lordo (se conosciuto) Altre note (se valide per tutto il periodo). Gli importi li voglio formato valuta con due decimali, mentre le altre note
  con campo testo max 200 caratteri» → «Anno scolastico», «Riga editor + admin»)**: operatori light. Dato nuovo nella scheda `lightsheets`:
  **`importi`** = `{ "<anno scolastico di inizio>": { ora, forf, note } }` (numeri in euro al centesimo, testo ≤ 200). Editor: sotto la riga di ogni
  scheda, nella tabella dell'anno scolastico scelto, la riga «💶 Anno scolastico AAAA-AAAA» con tre caselle giallino/ambra (alte 34px): «Importo orario
  lordo», «Importo forfettario lordo» (si mostrano «€ 1.234,56»; si scrive 12,50 · 1234.5 · 1.234,56; testo e negativi rifiutati con avviso) e «Altre
  note» (max 200, contatore «(n/200)»). Admin: nelle schede «Modifica ore» della linguetta ⚡ Operatori light, un riquadro per ogni anno scolastico toccato
  dal periodo (gen→ago = anno prima, set→dic = anno). Salvataggio all'uscita dalla casella (`saveLightImp`, `update` col percorso `importi.<anno>.<campo>`;
  vuoto = campo tolto); cambiare o svuotare un importo, o svuotare la nota, chiede conferma con la domanda delle ore («Questa cella aveva già un valore…»);
  linea caduta = «⚠️ Dato NON salvato. Non c'è collegamento…» e la casella torna com'era. Funzioni nuove `parseEuro`, `eurTxt`, `limpDi`, `limpBox`,
  `saveLightImp`; classe `.limp`. **Non entra in nessun calcolo**; ore, Query, Excel e Stampa A4 invariati (l'export è da decidere con Christian). Regole
  Firestore non toccate (l'editor scrive già ogni campo delle sue schede). ⚠️ Diciture nuove, scritte da Claude: «💶 Anno scolastico …», i segnaposto «se
  conosciuto» / «se valide per tutto il periodo» (parole di Christian), l'avviso dell'importo non valido e quello della linea caduta. **Provato**:
  `collaudo/fo-rev36.cjs` **27/0** (confronto con la rev 35 in `/fo35/`; editor, admin, anni scolastici distinti, conferme, 200 caratteri, linea caduta,
  ricaricamento, 390 e 1280px); batteria `fo-a01`…`a07`, `fo-rev32`, `rev33`, `rev35` (S01 ora legge la targhetta dal file), `vfa-unit`, `vfa-e2e` a zero falliti.
  Prima: **rev 36 · 12dic26 — su `main` dal 12/12/2026 («Nu\*»)**.
  Prima: **rev 35 · 09dic26 — approvata da Christian e portata su `main` il 09/12/2026 («Porta»)** (prima su `main` la rev 33; comprende la rev 34).
  🔴 **rev 35 (09/12/2026, «INTERVENTO PRIORITARIO – VERIFICA E MESSA IN SICUREZZA DEL SALVATAGGIO DEI FOGLI ORE»; backup vero delle 21.51)**:
  **CAUSA VERA DEL CASO FERRARI**, verificata col backup e con l'**emulatore ufficiale** (`regole-03dic26.rules`): il novembre dell'operatrice
  era chiuso **su tutti e due i servizi** (04/12 16.59) e **nessun suo foglio di dicembre esisteva**. Con le regole pubblicate il 03/12 un
  `update` su un foglio che **non esiste** risponde **«permission-denied»** («Null value error»: la regola legge `resource.data`), non più
  «not-found»; `saveTS` creava il foglio (`set`) solo dopo un «not-found», quindi il **primo foglio di un mese nuovo** (nato copiando il
  servizio dal mese prima: la cache non è `null`, si passa da `update`) **non veniva mai creato**. Ogni ora scritta era rifiutata, con la banda
  «il collegamento è caduto»; uscire e rientrare non serviva. Misurato sul backup: nessun foglio di dicembre creato dopo il 03/12; a rischio
  anche chi non ha ancora chiuso novembre (lo incontrerà aprendo dicembre) e **tutti a gennaio**. Correzione in `_saveTS0`: se l'`update` è
  rifiutato, si legge il foglio e, **se non c'è**, lo si crea intero (`set`), come fino al 03/12. Regole non toccate.
  ➕ **Protezioni contro la perdita silenziosa** (stessa rev):
  1. **Giornale locale** (`localStorage` «fo_pend_<uid>», solo per quell'account, fuori dai dati): ogni giorno scritto e non ancora confermato
     dal database resta sul dispositivo; al **prossimo accesso da qui** (`giornaleRecupera`, 1,5 s dopo l'ingresso) l'app lo **rimanda** se quel
     giorno nel database è ancora quello di prima («base»), altrimenti **chiede** quale tenere; per un mese chiuso o bloccato **non cancella**
     e dice di chiedere la riapertura; senza linea riprova al prossimo accesso. Funzioni `giornaleSync`, `giornaleTogli`, `_gDel`, `_dbSnap`,
     `_js` (confronto stabile), variabile `_dbDays`.
  2. **Stato del salvataggio sempre visibile** (`#fo-stato`, in basso a sinistra sopra le bande, solo per worker/editor; `statoAgg`): «✏️ Modifiche
     da salvare…», «⏳ Salvataggio in corso…», «⏳ Il database non ha ancora confermato: non chiudere la pagina» (dopo 8 s), «✓ Tutto salvato
     (alle HH.MM)», «⚠️ Errore di salvataggio: leggi la banda rossa», «📵 Connessione assente…», «🔄 Recupero delle ore rimaste non salvate…».
     ⚠️ «Salvato» solo dopo la conferma del database (la promessa di Firestore si risolve all'arrivo sul server).
  3. **Nuovi tentativi da soli** (`riprova`): quando torna la linea (evento `online`) e ogni 20 s finché la banda rossa è accesa; non sui fogli
     rifiutati per mese chiuso (`_negati`).
  4. **Chiusura della pagina** con ore non confermate: il browser chiede conferma (`beforeunload`); «Esci lo stesso» non le perde più: la domanda
     ora dice «restano solo su questo dispositivo: te le rimando al prossimo accesso da qui».
  5. **Registro degli errori** di salvataggio sul dispositivo (`localStorage` «fo_errlog», ultimi 30).
  `saveTS` è ora un involucro (contatore dei salvataggi in corso, giornale, stato) di `_saveTS0`, che resta quella di prima salvo la correzione.
  ⚠️ Diciture nuove, scritte da Claude: tutti i testi dello stato, dei tre avvisi del recupero, della domanda sul conflitto e la frase di «Esci».
  **Provato**: `collaudo/fo-rev35.cjs` **25/0** con la finta Firestore che ora imita le regole vere (`updateMissing:'denied'` in `fakefb.js`):
  il caso reale (rev 33 e rev 34: il foglio di dicembre non nasce mai; rev 35: nasce e il giorno è nel database), compilazione progressiva,
  modifica, salvataggi ravvicinati, indirette col motivo, assenza su due servizi, ricaricamento, nuova scheda, linea caduta e ripresa da sola,
  database lento (11 s), ricaricamento con ore pendenti (recuperate), sessione chiusa da fuori (recuperate), «Esci lo stesso» (recuperate),
  due sessioni sullo stesso giorno (domanda), mese chiuso (non cancella), 390 px, 0 errori; confronto con la rev 34 (S00: ore perse).
  ⚠️ Non verificato con Firebase vero né su telefoni veri. I dati di dicembre già scritti da FERRARI e mai arrivati **non sono recuperabili**
  dal database (non ci sono mai entrati); restano solo se la sua pagina è ancora aperta.
  Prima: **rev 34 · 09dic26** (sul ramo, mai su `main`):
  🔓 **rev 34 (09/12/2026, caso reale di un'operatrice: «riesco a scrivere le ore ma il sistema non me le salva, mi appare ORE NON SALVATE - il
  collegamento è caduto … e io la linea ce l'ho»; Christian: «Nu\*» per prepararla)**: dal 03/12 le regole (`regole-03dic26.rules`) rifiutano
  le modifiche dell'operatore a un foglio con `meseChiuso:true`. Se un mese risultava chiuso **solo su alcuni servizi** (chiusura rimasta a metà,
  o riapertura dell'admin di un servizio solo: `adminReopenMonth` è per servizio) l'app lo considerava aperto: (a) le ore scritte sul foglio già
  chiuso venivano rifiutate e la banda diceva «il collegamento è caduto»; (b) «✔ Autorizzo le ore e chiudo» riscriveva anche il foglio già chiuso,
  veniva rifiutata e diceva «Non c'è collegamento»: **operatrice bloccata per sempre**, da ogni dispositivo. Correzioni:
  1. `chiudiMese` **salta i fogli già chiusi** (sia le ore in sospeso sia la scrittura della chiusura): una chiusura rimasta a metà si completa.
  2. Foglio del servizio: un servizio con `meseChiuso:true` in un mese non chiuso del tutto è in **sola lettura** (`_svcChiuso`) con la fascia
     verde «🔒 Questo servizio è già chiuso e autorizzato — per modificarlo chiedi all'amministratore di riaprirlo.»
  3. Foglio unico: se qualche servizio del mese è già chiuso, **sola lettura** (`_parzChiuso`) con «🔒 Alcuni servizi di questo mese sono già
     chiusi e autorizzati: qui puoi solo consultare. Gli altri servizi si compilano dal foglio del servizio («I miei servizi»).»
  4. Banda e avviso: un rifiuto del database (`permission-denied`, funzione `erroreChiuso`, variabili `_bandaPerm`/`_bandaPermAss`) dice
     «⚠️ ORE NON SALVATE — questo foglio è già chiuso (mese chiuso o bloccato): non si può più modificare. Se serve, chiedi all'amministratore di
     riaprirlo.» (e la variante per l'assenza); la linea caduta dice come prima «il collegamento è caduto».
  5. **Secondo innesco trovato** (Christian: «Non deve più accadere che un dipendente mi scriva quanto dice Ferrari»): in «I miei servizi» il pulsante
     **«Applica a tutti i mesi»** (`applyServiceToAllMonths`) saltava solo i mesi bloccati dall'admin e riscriveva anche quelli **chiusi** dal
     lavoratore: rifiuto del database, banda «collegamento caduto» e intanto «Fatto! Dati aggiornati su N mesi». Ora salta anche i mesi con
     `meseChiuso:true` (contati fra i «saltati perché chiusi») e guarda l'esito di ogni scrittura: se qualcuna non arriva lo dice («⚠️ Dati
     aggiornati su X mese/i su N: … NON salvato/i»).
  6. **Assenza** in un mese con un servizio già chiuso: l'assenza va su tutti i servizi del giorno, quindi non si può scrivere; ora l'app lo dice
     subito («⚠️ Non posso segnare l'assenza del giorno … è già chiuso e autorizzato … chiedi all'amministratore di riaprirlo.») e non scrive niente.
  7. **«↩ Riapri» dell'amministratore riapre TUTTI i servizi chiusi del mese** di quel lavoratore (un batch), non più il solo servizio premuto: era
     così che nasceva il mese «chiuso a metà» (lo dimostra la prova rev 19, R23-R26: l'admin riapriva il servizio 0, il servizio 1 restava chiuso e,
     con le regole vere, la richiusura sarebbe stata rifiutata). ⚠️ Dicitura della conferma adattata, scritta da Claude: «Riaprire il mese chiuso dal
     lavoratore? Si riaprono tutti i servizi chiusi di questo mese (N): …».
  **Controllo di tutte le scritture del lavoratore sui fogli** (saveTS e i suoi 23 punti, assenza, chiusura, «Applica a tutti i mesi», elimina
  servizio, configurazione del servizio): ognuna ora rispetta le stesse condizioni delle regole (mese bloccato, mese chiuso, foglio proprio).
  Regole Firestore **non toccate**. ⚠️ Diciture nuove, scritte da Claude: le due fasce verdi e i testi del rifiuto. ⚠️ Limite: un'assenza scelta
  su un servizio aperto, in un giorno in cui un altro servizio è già chiuso, resta rifiutata (scrive su tutti i servizi del giorno); ora lo dice.
  **Provato**: `collaudo/fo-rev34.cjs` **17/0** con la finta Firestore che imita la regola (confronto con la rev 33 in `/fo33/`: lì la chiusura
  fallisce sempre con «Non c'è collegamento» e «Applica a tutti i mesi» accende la banda della linea caduta). ⚠️ Non verificato con Firebase vero: per sbloccare subito l'operatrice basta che l'admin riapra il
  servizio rimasto chiuso («↩ Riapri»).
  Prima: **rev 33 · 04dic26 — approvata da Christian e portata su `main` il 04/12/2026 («Nu\* per tutto»)** (prima su `main` la rev 32).
  🔵 **rev 33 (04/12/2026, Christian: «Usiamo ral 5005 in luogo del marroncino delle schede operatori light»)**: nelle schermate degli operatori
  light (pagina dell'editor con la sua tabella, il modulo «Aggiungi operatore light» e la «🔎 Query»; i pulsanti «🗂️ VAI A OPERATORI LIGHT DI CUI TI
  OCCUPI» in home e in testata; la linguetta «⚡ Operatori light» dell'admin) il marroncino diventa **blu RAL 5005 `#154889`**: `#B87333` → `#154889`,
  scuri `#8A531F`/`#9C5F28`/`#5A3E1B`/`#4A3310` → `#0E3460`, testata dei mesi `#C6A664` → `#C9DAF0`, fondi `#F7F0E2`/`#F3E9D6` → `#EAF1F9`, bordi
  `#D8C7A8` → `#B5C9E3`. **Restano**: giallo dei totali, cornice rossa dei totali per persona, cornice ambra delle celle (rev 32), rosa delle ore
  saltate, verde della Stampa A4, e il marroncino nel resto dell'app (foglio ore, pannelli admin). Solo colori. **Provato**: `collaudo/fo-rev33.cjs`
  ➕ **Stessa rev 33** (Christian: «Manca il totale per mese nell'operatore light trattato da più editor, mettilo sotto ogni mese»): nella linguetta
  «⚡ Operatori light» dell'admin, sotto le schede «Modifica ore» di una persona con **più schede** (più editor o più materie), il riquadro
  **«Σ Totale per mese — NOME (N schede, M editor)»** (classe `.al-totmese`, celle `.al-tm`) con la stessa griglia dei mesi, così ogni totale sta
  sotto il suo mese; «—» se nessuna scheda ha ore quel mese; con «Mostra ore saltate» una riga rosa col totale delle saltate. Si aggiorna quando
  l'admin corregge un'ora. Con una scheda sola non compare (scelta di Claude: sarebbe uguale alla scheda). Solo lettura. ⚠️ Dicitura nuova, scritta
  da Claude: il titolo del riquadro.
  ➕ **Stessa rev 33** (Christian: «Le ore light abbiano la virgola e due decimali»): nelle caselle delle ore light (e delle ore saltate) dell'editor
  e dell'admin i numeri si mostrano con la virgola e due decimali («2,50», «12,75»; funzione `lightTxt`, accanto a `parseLightVal`); dopo aver scritto
  «1,5» la casella dell'editor mostra «1,50». Il dato salvato è lo stesso numero (1.5). Entrare e uscire da una casella senza cambiarla non chiede niente.
  **Provato**: `collaudo/fo-rev33.cjs` **26/0** (batteria sulla rev 33 a zero falliti: `fo-a01`…`a07`, `fo-rev25`…`rev32`, `vfa-unit`, `vfa-e2e`, `fo-audit-a/b/tour`) (confronto con la rev 32 in `/fo32/`; 0 colori marroncini nelle schermate light a 1280 e 390px,
  foglio del lavoratore identico; totali per mese 4,00 · 5,00 · 0,75 allineati alle colonne a 1280 e 390px, saltate, aggiornamento dopo una correzione).
  Prima: **rev 32 · 04dic26 — approvata da Christian e portata su `main` il 04/12/2026 («Nu\* main»)** (prima su `main` la rev 31).
  🔎 **rev 32 (04/12/2026, Christian: «negli operatori light consenti di leggere meglio le ore mensili: ingrandisci font, grassettalo ed inoltre
  incornicia con ambra le celle editabili. consenti agli editor di fare molteplici query di ogni tipo» → «Query sui light», «Anche admin»)**:
  1. **Celle delle ore mensili dei light**: nella tabella dell'editor 20px in grassetto (800) con cornice ambra 2px `#f59e0b` (larghe 62px, erano
     52px a 17px/600 col bordo giallo); nelle schede «Modifica ore» dell'admin 16px grassetto con la stessa cornice (erano 10px), tabella con
     larghezza minima 56px a mese che scorre nel suo riquadro. ⚠️ Le celle delle **ore saltate** restano col bordo rosa (distinguono le saltate).
  2. **«🔎 Query» dell'editor** (pagina degli operatori light, accanto a Stampa A4 / Excel): riquadro `#led-query` (`lqBox`, `renderLightQuery`,
     funzioni `lqCalc`, `lqCols`, `lqVal`, `lqDescr`, `lqTabella`, `lqSet`, `lqSpunta`, `lqTutti`, `lqAzzera`, `lqTieni`, `lqTogli`, `lqStampa`,
     `lqExcel`; stato `ls.q`, `ls.qOpen`, `ls.qPin`, `ls._ops`). Filtri a scelta multipla (persone, materia/servizio, ruolo, retribuzione,
     comune, sede: nessuna spunta = tutti), anno scolastico o civile, dal/al mese, «Raggruppa per», righe di dettaglio, ore saltate; risultato
     con totali per mese e TOTALE. «📌 Tieni questo risultato» mette da parte la query (si ricalcola sui dati di adesso; «✕ Togli» con
     conferma) per farne altre e confrontarle; Stampa A4 ed Excel («Query ore light - ggmmmaa - revN - HH.MM.xlsx», un foglio per query,
     autore Christian) le portano tutte. Scrivendo un'ora nella tabella la query si aggiorna da sola. **Sola lettura**: solo i light
     dell'editor, nessuna scrittura (le query tenute stanno in memoria, si perdono ricaricando). ⚠️ Diciture nuove, scritte da Claude: titolo,
     spiegazione, etichette, pulsanti, conferma di «Togli».
  **Provato**: `collaudo/fo-rev32.cjs` **21/0** (confronto con la rev 31 in `/fo31/`; filtri singoli e multipli, raggruppamenti, Set-Dic, anno civile con saltate, Excel letto, Stampa, «Togli», 0 scritture, ora scritta che aggiorna la query, editor 1280 e 390px, admin 1280 e 390px). Batteria sulla rev 32 a zero falliti: `fo-a01`…`a07`, `fo-rev25`…`rev31`, `vfa-unit`, `vfa-e2e`, `fo-audit-a/b/tour`.
  Prima: **rev 31 · 04dic26 — approvata da Christian e portata su `main` il 04/12/2026 («Nu\* main»)** (prima su `main` la rev 30).
  📏 **rev 31 (04/12/2026, Christian sul rilievo (i) dell'audit: «cerca di togliere il disguido»)**: le bande fisse in basso (ORE e ASSENZA
  rosse, LETTURA blu) potevano coprire il pulsante in fondo alla pagina (per esempio «✅ Autorizzo e chiudo il mese»). Ora `bandeImpila()` mette
  in fondo al `body` uno spazio alto quanto le bande accese (+8px, `paddingBottom`); bande spente o chiuse con la ✕ → spazio tolto. Testi, colori
  e posizione delle bande identici. **Provato**: `collaudo/fo-rev31.cjs` **15/0** (confronto con la rev 30 in `/fo30/`: a 390px il pulsante restava
  sotto le bande; foglio e foglio unico a 1280 e 390px, banda blu, ✕, 0 errori). Nessuna dicitura nuova. Batteria sulla rev 31: 24 script, **617/617** (`fo-a01`…`a07`, `fo-rev18…31`, `fo-audit-a/b/tour`, `vfa-unit`, `vfa-e2e`).
  Prima: **rev 30 · 03dic26 — approvata da Christian e portata su `main` il 03/12/2026 («Nu\*»)** (prima su `main` la rev 29).
  🔍 **rev 30 (03/12/2026, Christian: «Come admin di Fogli ore, quando apro il mese di una persona, posso vedere, del suo o dei suoi ts solo le righe
  (giorni) compilati? … riduzione uso lettura personale»; su `main` dal 03/12/2026: «Nu\*»)**: nella scheda dell'operatore, linguetta «Per mese», sotto anno e mese il pulsante
  **«🔍 Solo i giorni compilati»** (acceso diventa blu, «📅 Mostra tutti i giorni»): le tabelle di ogni servizio mostrano solo i giorni con orari, assenza,
  permesso, spole, pausa o non imputabile (`_dayHasContent` + `nonImp`; opzione nuova `soloCompilati` di `buildTable`, funzione `toggleSoloComp`, stato
  `as.soloComp` ricordato in questo browser nella chiave `fo_soloComp`, fuori dai dati). Sotto ogni tabella «Nascosti N giorni senza dati. I totali sono
  quelli di tutto il mese.»: i totali (riga TOTALI, TOTALE MESE) restano quelli del mese intero. **Solo vista**: nessun dato, calcolo, regola toccati; il
  lavoratore, l'editor e il visualizzatore vedono il foglio come prima. ⚠️ Diciture nuove, scritte da Claude: i due testi del pulsante, il suggerimento e
  la nota sotto la tabella. **Provato**: `collaudo/fo-rev30.cjs` **23/0** (confronto con la rev 29 in `/fo29/`, 1280 e 390px, cambio mese, ricaricamento,
  0 scritture, 0 errori). Batteria sulla rev 30 a zero falliti: `fo-a01`…`a07`, `fo-rev25`…`rev29`, `vfa-unit`, `vfa-e2e`, `fo-audit-a-admin`.
  Prima: **rev 29 · 03dic26 — approvata da Christian e portata su `main` il 03/12/2026 («Nu\*»)** (prima su `main` la rev 28).
  🟡 **rev 29 (03/12/2026, proposta O1 del collaudo integrato del 02/12, Christian: «Ok O1»; su `main` dal 03/12/2026: «Nu\*»)**: nel riquadro **«✔ Chi ha autorizzato»** della
  Vista d'insieme, un **dipendente** (`residui/<uid>.dip`, letto con `chiuDipendente`) che da novembre 2026 (`CHIUSURA_DAL`) ha autorizzato
  tutti i servizi ma **non ha risposto** sulla domanda del completamento è **🟡 «autorizzato il … · manca la risposta sul completamento»**
  invece del 🟢 (stato nuovo `manca` in `autStatoMese`, che ora riceve dipendente, anno, mese e mese bloccato; si usa `chiuTsChiuso`, la
  stessa regola della chiusura e di `foChiusuraMese` in Dipendenti). Contato fra i 🟡. Restano 🟢: gli esterni, i mesi prima di novembre
  2026, chi ha risposto, il mese chiuso, il mese **bloccato** dall'admin (conta come chiuso, rev 19). Se `residui` non si legge, nessun
  cambio. **Solo lettura**, nessun dato o calcolo toccato. ⚠️ Diciture nuove, scritte da Claude: «manca la risposta sul completamento» e
  la legenda «🟡 autorizzati solo alcuni servizi, oppure (dipendenti) manca la risposta sul completamento». **Provato**: `collaudo/fo-rev29.cjs`
  **23/0** (confronto con la rev 28 in `/fo28/`, mese e anno civile, 1280 e 390px, 0 scritture, 0 errori). Batteria sulla rev 29: 21 script a zero falliti (`fo-a01`…`a07`, `fo-rev18…28`, `fo-audit-a/b/tour`, `vfa-unit`, `vfa-e2e`).
  Prima: **rev 28 · 02dic26 — approvata da Christian e portata su `main` il 02/12/2026 («Nu\* per main rev28, applica 1»)** (prima su `main` la rev 27).
  🧮 **rev 28 (02/12/2026, Christian: «2, correggi» sui centesimi dei Quadri, poi «Nu\* per main rev28, applica 1»)**: **quadratura dei
  centesimi** nelle tabelle dell'admin. Funzione nuova `quadraCent(vals, tot)` (accanto a `fmtDec`): ogni riga si arrotonda per conto suo come
  prima; i centesimi che separano la somma delle righe dal totale arrotondato vanno sulla **riga più grande** (se sono più di uno, uno per riga
  partendo dalla più grande; a parità la prima). Così la colonna **somma esatta al totale**, che resta il valore giusto. Vale nel **Quadro anno
  civile** e nel **Quadro anno scolastico** (mesi → ANNO) e nella **tabella annuale dell'operatore** (`buildAnnualTable`: mesi → Totale nelle
  colonne Ord., Ind. e Tot.; servizi → mese mostrato). Esempio: 0,33 + 0,33 + 0,33 + 0,67 = 1,66 contro ANNO 1,67 → dicembre diventa 0,68; i due
  servizi di dicembre 0,34 + 0,34. **Nessun calcolo delle ore cambia** (totali, Per mese, Vista d'insieme, Excel identici); cambiano di un centesimo
  solo alcuni valori mostrati nelle righe. ⚠️ **Limiti dichiarati**: un mese del Quadro può differire di 1 centesimo dallo stesso mese nella vista
  «Per mese» (accettato con l'opzione 1); dentro una riga della tabella annuale «Tot.» può differire di 1 centesimo da «Ord.» + «Ind.» mostrati
  (la quadratura è per colonna, come prima). **Sui dati veri (backup del 01/12/2026, nello scratchpad)**: prima 2 tabelle su 34 e 2 mesi su 100
  non sommavano; ora 0 e 0, con 4 valori spostati di 1 centesimo. Nessuna dicitura nuova. **Provato**: `collaudo/fo-rev28.cjs` **11/0** (confronto
  con la rev 27 in `/fo27/`, Quadro civile e scolastico, anno civile dell'operatore, 1280 e 390px, 0 scritture, 0 errori); `vfa-e2e` aggiornato
  (i mesi dei Quadri si confrontano con un ricalcolo indipendente della quadratura e devono sommare all'ANNO: **aggiornato, non aggirato**).
  Prima: **rev 27 · 01dic26 — approvata da Christian e portata su `main` il 01/12/2026 («Nu\* per portare su main Fogli ore rev 27 e Dipendenti ver212»)** (prima su `main` la rev 26).
  ➕ **rev 27, prima parte (01/12/2026, Christian: «Bisogna ricordare al dipendente cosa ha risposto. La busta icona non mi piace. Metti un + blu elettrico»)**: nella banda verde
  del mese chiuso (foglio del servizio e foglio unico) il dipendente legge anche la risposta data chiudendo il mese: «Alla domanda su ferie/permessi a
  completamento hai risposto: **+ Sì, assegnatemi ferie/permessi a completamento**.» (il «+» blu elettrico `#0033ff`, classe `chiu-piu`) oppure «… hai risposto:
  **No, lascio così**.». Con risposte diverse su più servizi vale «sì» (come in Dipendenti e nel riepilogo della rev 26). Chi non ha risposto (esterni,
  mesi chiusi prima della domanda) vede la banda come prima. Funzioni nuove `chiuRisposta`, `chiuRispostaRiga`, classe `chiu-risp` (13px). **Solo lettura**,
  nessun dato, calcolo o regola toccati. ⚠️ Dicitura nuova, scritta da Claude: «Alla domanda su ferie/permessi a completamento hai risposto:» (le due
  risposte sono le frasi già nel riquadro della chiusura). **Provato**: `collaudo/fo-rev27.cjs` **17/0** (confronto con la rev 26 in `/fo26/`, foglio e
  foglio unico a 1280 e 390px, 0 scritture, 0 errori).
  🔎 **rev 27 — V Formule App su Fogli ore (01/12/2026, Christian: «/v-formule-app Fogli ore»)**: tre difetti trovati col ricalcolo indipendente
  in minuti interi e corretti, **nessun calcolo delle ore cambia** (`calcOrd`/`calcInd`/`parseT` identiche):
  1. **`fmtH`** (totale del giorno in ore:minuti che vede il lavoratore): per certe coppie di orari usciva «11:60» invece di «12:00» (08:05-20:05,
     03:59-08:59, 03:28-19:28: misurati 3 su 3.800 giorni). Ora arrotonda il totale in minuti.
  2. **`easterMonday`**: con Pasqua il 31 marzo (2024) dava il «32 marzo» invece del 1° aprile. Dal 2025 al 2035 nessun anno ci cade: nessun foglio vero
     cambia.
  3. **Vista d'insieme**: un servizio che nel mese ha **solo permessi** (nessuna ora, spola o pausa) spariva dalle righe e i suoi permessi mancavano dal
     totale del mese e dell'anno (misurato: 6,00 invece di 8,00; l'Excel della vista invece li aveva). Ora la riga compare (anche con soli «non imp.»).
  **Provato**: `collaudo/vfa-unit.cjs` **13/0** (formule estratte dal file vero: lettura degli orari in tutti i formati storici, ore del giorno, centesimi,
  ore:minuti, assenze una volta per giorno, festività 2024-2030, `R2`; e le stesse ore lette da Dipendenti e Collaboratori: 0 differenze su 20.000 giorni
  e 1.500 mesi) e `collaudo/vfa-e2e.cjs` **13/0** (Quadro civile e scolastico, Per mese, Anno civile, Vista d'insieme mese e anno, Attribuzioni, Excel
  della vista e Backup Excel, foglio unico e totale del giorno del lavoratore, tutto contro il ricalcolo). ⚠️ **Restano da decidere** (non toccati):
  (a) nei Quadri la somma dei mesi a video può differire di qualche centesimo dall'ANNO (ognuno è arrotondato per conto suo; l'ANNO è quello giusto)
  — ✅ **chiuso dalla rev 28** (quadratura); (b) orari **non validi** già nel database («25:00», «9:75», «0:60», «-1:00», «14 30», «9'30») sono letti
  in modo diverso da Fogli ore e da Dipendenti/Collaboratori — ✅ **verificato sul backup vero del 01/12/2026: 0 orari non validi** (le ore delle tre
  app coincidono); Christian: «3, lascia».
  Prima: **rev 26 · 01dic26 — approvata da Christian e portata su `main` il 01/12/2026 («Nu\* main»)** (prima su `main` la rev 25).
  🟢 **rev 26 (01/12/2026, Christian: «In Fogli ore vedo un riepilogo di chi ha autorizzato il mese?» → «Nu\* ok vista di insieme»; su `main` dal 01/12/2026: «Nu\* main»)**: in cima alla
  **«🔎 Vista d'insieme»** dell'admin il riquadro **«✔ Chi ha autorizzato — ‹periodo›»** (funzioni `autStatoMese`, `autData`, `autIcona`, `autTesto`,
  `buildAutorizzazioni`, classi `aut-box`/`aut-tbl`). Per ogni operatore (worker/editor) con fogli nel periodo: 🟢 mese autorizzato o chiuso (ogni foglio
  con dati ha `workerConfirmed` o `meseChiuso`) · 🟡 autorizzati solo alcuni servizi («autorizzato 1 servizio su 2») · 🔴 ore presenti ma non autorizzate ·
  ⚪ nessuna ora. Periodo «Mese»: contatori e una riga per persona con la data («mese chiuso il 01/12/2026») e, per i dipendenti, «chiede ferie/permessi a
  completamento» / «lascia così»; «🔒 mese bloccato dall'amministratore» se c'è il `locks`. Anno civile / scolastico: una griglia persona × mese (🔒 sui mesi
  bloccati, suggerimento in ogni casella). Toccando una riga o una casella si apre il foglio di quel mese. **Solo lettura**: nessun dato, calcolo, regola o
  dicitura esistente toccati; chi non ha fogli nel periodo non compare. ⚠️ Diciture nuove, scritte da Claude: titolo, legenda, testi delle righe.
  **Provato**: `collaudo/fo-rev26.cjs` **21/0** (confronto con la rev 25 in `/fo25/`, 1280 e 390px, 0 scritture, 0 errori). Batteria sulla rev 26 a zero falliti: `fo-a01` 27 · `a02` 33 · `a03` 38 · `a04` 50 ·
  `a05` 22 · `a06` 10 · `a07` 8 · `fo-rev18` 41 · `rev19` 41 · `rev22` 10 · `rev23` 6 · `rev24` 16 · `rev25` 27 · `fo-audit-b` 22 · `fo-audit-a` 26 ·
  `fo-audit-tour` 104. ⚠️ **Attese aggiornate, non aggirate** (invecchiate col 1° dicembre, non per la rev 26): `fo-a03` C02 legge il mese di oggi;
  `fo-a05` gira con la data del 19/11/2026 (opzione nuova `oggi` di `apri` in `fo-a00`), perché dal 1/12 il riquadro della chiusura di novembre copre la pagina.
  Prima: **rev 25 · 29nov26 — approvata da Christian e portata su `main` il 29/11/2026 («1 Nu\*»)** (comprende la rev 24; prima su `main` la rev 23 · 29nov26, approvata il 29/11/2026: «Nu\*»; prima la rev 22, «Nu\* main»; prima la rev 21). ✅ **PUBBLICATE il 03/12/2026**: Christian ha incollato in console `regole-firestore/regole-03dic26.rules` (= le 29nov26 + `anagrafiche`), su sua conferma in chat («regole pubblicate»); ⚠️ il testo in console **non** è stato riletto da Claude. Prove `test-anagrafiche.mjs` 12/0 e `test-regole.mjs` 60/60 sull'emulatore. Da qui valgono **anche** le correzioni G1/G2 della rev 25 (nome al primo accesso, mesi chiusi o bloccati intoccabili dal database).
  ✅ **rev 25 (29/11/2026, su `main` dal 29/11/2026: «1 Nu\*»; risposte di Christian all'audit: «B1 non è gravissimo però va risolto. B2 motivo sia obbligatorio. C io voglio
  risultati per admin in centesimi. D verifica eventuali sistemazioni. E correggi se possibile. F correggere se possibile. G1 sistema.
  G2 sistema. K ok tuoi miglioramenti»)**. Nessun calcolo delle ore cambia (`calcOrd`/`calcInd` identiche).
  1. **B1 + B2 — fasce a metà, rovesciate, ore indirette senza motivo**: funzioni nuove `FASCE_CTRL`, `problemiGiorno`, `problemiMese`,
     `segnaRiga`, `segnaMot`, `avvisoProblemi` (accanto a `calcInd`). Le caselle da sistemare sono **rosse** (classi `ti-err`/`sl-err`,
     ombra interna: la tabella non cambia misura) nel foglio, nel foglio unico e nella vista dell'admin; scrivendo una fascia rovesciata
     compare subito «⚠️ Giorno ‹g›: nella ‹fascia› l'uscita (…) non è dopo l'entrata (…). Correggi gli orari: così quella fascia vale 0
     ore.»; **`confirmMonth` e `chiudiMese` si rifiutano** finché ci sono giorni da sistemare («⚠️ Prima di autorizzare / Prima di chiudere
     il mese sistema questi giorni: • giorno 5: manca l'uscita della 1ª fascia diretta …»). Il **motivo delle ore indirette è obbligatorio**
     (Christian: «B2 motivo sia obbligatorio»): ore indirette complete senza motivo = giorno da sistemare. L'admin vede sopra il foglio di
     ogni servizio il riquadro «⚠️ Orari da sistemare (finché restano, il lavoratore non può autorizzare il servizio né chiudere il mese):
     giorno … · …». ⚠️ I dati già scritti **non** vengono toccati; mesi già autorizzati o chiusi restano tali (il controllo vale alla
     prossima autorizzazione/chiusura).
  2. **C — totale del giorno in centesimi per l'admin e il visualizzatore** (`buildTable(…, {centesimi:true})`): «6,50» invece di «6:30».
     Il lavoratore continua a vedere ore e minuti (Christian: «per admin»).
  3. **D — telefono**: sotto i 900px il riquadro «💡 Come funziona questa pagina?» del foglio (`fog`) e del foglio unico (`fun`) parte
     **chiuso** (un tocco lo apre; sul computer aperto come prima) e «📋 Come compilare il foglio» è un `<details>` chiuso sul telefono e
     aperto sul computer, **con gli stessi testi**. Misurato a 390px: la tabella del mese parte a **584px** invece di 998.
  4. **E — elenco operatori dell'admin**: casella **«🔎 Cerca operatore (cognome o nome)»** (`cercaNorm`, `cercaNasc`, `filtraOp`, valore in
     `as.cerca`; accenti ignorati, filtra senza ridisegnare); sotto i 600px la scheda dell'operatore va su **due righe** (nome sopra, che si
     tocca per aprire il foglio; pulsanti sotto, classe `wk-az`): prima a 390px toccare la scheda nel mezzo apriva «✏️ CORREGGI NOME».
  5. **F — comandi da 40px**: sotto i 900px pulsanti, tendine e caselle **fuori dalle tabelle del mese** hanno `min-height:40px`; dentro
     le tabelle niente cambia (tabella del mese ancora 906px a 390).
  6. **G1 — nome al primo accesso**: se il database nega il permesso, il riquadro dice «⚠️ Il nome non si è potuto salvare (permesso negato).
     Premi «Lo faccio dopo»: lo correggerà l'amministratore.» invece del falso «Non c'è collegamento». La correzione vera sta nelle **regole**
     (`regole-firestore/regole-29nov26.rules`, da pubblicare in console: l'operatore può cambiare **solo** cognome, nome e name del proprio
     documento).
  7. **G2 — fogli dei mesi chiusi o bloccati intoccabili anche nel database** (`regole-29nov26.rules`): l'operatore non modifica né cancella
     un foglio di un mese **chiuso** (`meseChiuso`) o **bloccato** (`locks`), e non ne crea uno nuovo in un mese bloccato; l'admin resta
     libero. Nell'app, «🗑 Elimina servizio» del lavoratore controlla **prima** i mesi: se il servizio è anche in un mese chiuso o bloccato
     dice «Non puoi eliminare questo servizio: è anche in un mese già chiuso (‹mese anno›). Se serve, chiedi all'amministratore.» senza
     cancellare niente (prima avrebbe cancellato a metà).
  ⚠️ **Diciture nuove, scritte da Claude**: gli avvisi dei punti 1, 6, 7, il riquadro dell'admin, il segnaposto della ricerca.
  **Provato**: `collaudo/fo-rev25.cjs` **27/0** (confronto con la rev 24 in `/fo24/`); regole: `test-regole.mjs` **60/60** su
  `regole-29nov26.rules` (e ancora 60/60 su quelle pubblicate: N3 ora scrive un mese non bloccato) e `audit-regole.mjs` **19 casi su 19
  come atteso**. ✅ **Le regole sono pubblicate dal 03/12/2026** (dentro `regole-03dic26.rules`): il nome al primo accesso si salva e i mesi
  chiusi o bloccati non sono più scrivibili dall'operatore nemmeno dal database. ⚠️ Non verificato con Firebase vero né su un telefono vero.
  🔎 **rev 24 (29/11/2026, audit integrale chiesto da Christian: «AUDIT INTEGRALE E COLLAUDO MANIACALE DELLA WEBAPP FOGLI ORE»)**: tre
  correzioni tecniche, nessun dato, calcolo, regola o dicitura di Christian toccati.
  1. **Anno civile / Anno scolastico dell'admin**: a 360-390px la pagina scorreva di lato (405px). La tabella sta ora in un riquadro che
     scorre da sé (`buildAnnualTable`) e sotto i 480px (e i 380px) si stringono solo gli spazi laterali delle celle: a 360 e 390px entra
     intera, a 320px scorre nel suo riquadro. Totali identici alla rev 23.
  2. **Totale del mese dell'admin**: «Pause pranzo» era scritto **due volte** (riga doppia arrivata con un caricamento a mano): tolta.
  3. **Autorizzazione del servizio con la linea caduta** (`confirmMonth`): prima risultava «✔ Mese autorizzato» a video (e il mese
     in sola lettura) anche se nel database non era arrivato niente. Ora si guarda l'esito di `saveTS`: se fallisce, cache e pagina
     tornano com'erano e compare «⚠️ Autorizzazione NON salvata. Non c'è collegamento: riprova quando torna la linea.» (⚠️ **dicitura
     nuova, scritta da Claude**; la seconda frase è quella della rev 14). La pagina si ridisegna subito come prima (con Firestore vero
     una scrittura a linea caduta resta in attesa: non si blocca niente).
  **Provato**: `collaudo/fo-rev24.cjs` **16/0** (confronto con la rev 23 in `/fo23/`); batteria `fo-a01`…`fo-a07`, `fo-rev18/19/22/23`
  a zero falliti (in `fo-rev23` la targhetta ora si legge dal file); giro grafico `fo-audit-tour` **104/104** (360 · 390 · 768 · 1280px,
  tutte le schermate di admin, lavoratore, lavoratore nuovo, editor, visualizzatore). ⚠️ **Non verificato con Firebase vero** né su un
  telefono vero (Chromium in emulazione tocco).
  🧭 **Rilievi dell'audit** (✅ dalla **rev 25** chiusi (a)-(g) e la cancellazione di (h); restano (h) disattivato e (i)), misurati: (a) 🔴 il riquadro «chiedi nome al primo accesso»
  della rev 15 **non può salvare con le regole pubblicate** (l'operatore non ha `update` sul proprio `users`: emulatore, X1 NEGATO) e dice
  «Non c'è collegamento», che è falso → proposta di regola pronta (dalla rev 25 confluita in `regole-firestore/regole-29nov26.rules`) (60/60 + X1
  permesso, X2/X12/X13 negati), **non pubblicata**; (b) fascia senza uscita e fascia rovesciata (14:00→09:00) accettate in silenzio, valgono
  0 ore e né lavoratore né admin lo vedono; (c) ore indirette senza motivo accettate senza avviso (l'admin lo vede solo nella Vista
  d'insieme, «(senza motivo)»); (d) a 390px toccare la scheda di un operatore nel mezzo apre «✏️ CORREGGI NOME» invece del foglio;
  (e) nessuna ricerca nell'elenco operatori (35 operatori = 3 schermate da scorrere); (f) sul telefono il foglio del mese parte a ~1000px
  (due riquadri di istruzioni) e la tabella è larga 906px; (g) molti pulsanti fuori dalle tabelle sono alti 23-31px; (h) le regole lasciano
  all'operatore scrivere da disattivato, nei mesi bloccati, riaprirsi il mese chiuso e **cancellare** i propri fogli (limiti già
  dichiarati: l'app impone, il database no; la cancellazione non era scritta); (i) la banda rossa fissa può coprire il pulsante in fondo (✅ chiuso dalla rev 31).
  📅 **rev 23 (29/11/2026, Christian: «Il 4 ottobre e' festivo solo dal 2026, memorizza»; su `main` dal 29/11/2026: «Nu\*»)**: il 4 ottobre
  (San Francesco) è festivo **solo dal 2026**: tolto da `FIXED_HOLIDAYS` e messo in `isHoliday` con `y>=2026`. Negli anni prima il 4/10 è un giorno
  normale (compilabile, non rosso). Nessun altro giorno cambia. Sui dati veri nessun foglio del 2025 cade su quel giorno. **Provato**:
  `collaudo/fo-rev23.cjs` **6/0** (confronto con la rev 22 in `/fo22/`).
  🔎 **rev 22 (27/11/2026, Christian: «Come admin … ho necessità di riepilogativi più puntuali persona per persona, mese per mese» → «servizio per
  servizio dettagliato», «a video»; su `main` dal 27/11/2026: «Nu\* main»)**: nella **«🔎 Vista d'insieme»** ogni riga di servizio, mese per mese, mostra ora anche
  **Ordinarie**, **Indirette**, **Giorni lavorati** e **Permessi (h)** (accanto a «Ore lavorate dir. + indir.», Spole, Pause, Non imp., Giorni assenza,
  che restano), e sotto il nome **dove si svolge** (sede · via · comune · alunno). Il «Totale ‹mese›» e il «TOTALE ANNO» hanno le stesse colonne;
  i giorni lavorati del totale contano **una volta sola** un giorno lavorato su due servizi. Dati nuovi solo in memoria (`mm.svc[si].o/i/gg/perm`,
  `mm.gg`). **Nessun dato, calcolo o regola toccati; l'Excel della vista non cambia.** ⚠️ Diciture nuove, scritte da Claude: «Ordinarie» e
  «Indirette» (già nell'Excel), «Giorni lavorati», «Permessi (h)». **Provato**: `collaudo/fo-rev22.cjs` **10/10** (confronto con la rev 21 in `/fo21/`). Batteria sulla rev 22, zero falliti: `fo-a01` 27/27 ·
  `fo-a02` 33/33 · `fo-a03` 38/38 · `fo-a04` 50/50 · `fo-a05` 22/22 · `fo-a06` 10/10 · `fo-a07` 8/8 · `fo-rev18` 41/41 · `fo-rev19` 41/41.
  🔧 **rev 21 (21/11/2026, Christian: «2 … sistema», correzioni dal collaudo integrato del 21/11)**:
  1. **A08** — al login con una mail scritta male compare «L'indirizzo email non è scritto bene: controllalo (per esempio
     nome@dominio.it).» invece del testo inglese di Firebase.
  2. **D18** — le ore light (`saveLightHour`, `saveLightSkip`) con la linea caduta dicono «⚠️ Ore NON salvate. Non c'è
     collegamento: riprova quando torna la linea.» (funzione nuova `erroreRete(e)`); gli altri errori come prima. ⚠️ I messaggi
     dei percorsi **admin** restano in inglese (decisione dell'11/11/2026: «non serve»).
  3. **A14b** — se all'accesso la lettura o la scrittura del documento `users` cade, non resta più una promessa rifiutata
     (errore di pagina) né la schermata «Caricamento»: si torna all'accesso con la frase della rev 14 e si riprova da soli ogni
     5 s finché l'account è lo stesso (`_authCaduta`; il gestore di `onAuthStateChanged` ora è `_suAuth`).
  4. **D21 + D14a** — quando l'accesso si chiude, anche da fuori (non dal pulsante «Esci»), si fermano i salvataggi automatici in
     attesa (`svTimer`, `snTimer`, `fuT`: scattando dopo davano «Cannot read properties of null»), si svuotano `_daSalvare` e
     `_pendingSave` e lo stato `ws` torna alla home, così chi entra dopo nella stessa scheda non trova la vista di chi è uscito.
     ⚠️ Un'ora scritta da meno di 600 ms e l'accesso chiuso **da fuori** si perde (con «Esci» no: lo gestisce la rev 18).
  5. **C18** — l'Excel si chiama «Foglio Ore - ggmmmaa - rev21 - HH.MM.xlsx» (la revisione letta da `FO_REV`, non più «ver1»
     scritto a mano). ⚠️ Il nome del **backup JSON** non è stato toccato (porta il numero di schema, rev 16).
  6. **C21b** — il ripristino riconverte le date: un oggetto fatto **esattamente** di `{seconds, nanoseconds}` torna
     `firebase.firestore.Timestamp` (funzione nuova `foDate`, a qualunque profondità).
  ⚠️ **Diciture nuove, scritte da Claude**: le frasi dei punti 1 e 2. **Nessun dato, regola o calcolo toccato.**
  Storia: rev 20 · 20nov26 — approvata da Christian e portata su `main` il 20/11/2026 («Main per tutto»).
  🖋️ **rev 20 (20/11/2026, Christian: «2, Christian»)**: l'autore nei metadati dell'Excel «Riepilogo ore light» passa da
  «Christian Canonica» a **«Christian»**, come gli altri due Excel di quest'app. **Nient'altro cambia.** Provata con la
  batteria `fo-a01`…`fo-a07`, `fo-rev18`, `fo-rev19` (C17 aggiornato all'autore «Christian»).
  Storia: rev 19 · 19nov26 — approvata da Christian e portata su `main` il 20/11/2026
  («main Fogli ore rev 19 e Dipendenti ver187»; scelta «A»: la chiusura parte da novembre 2026, primo
  blocco l'1/12/2026, ottobre NON viene chiesto, di proposito).
- 🔒 **CHIUSURA OBBLIGATORIA DEL MESE — rev 19, 19/11/2026, SU `main` DAL 20/11/2026** (Nu\* di
  Christian dopo l'anteprima `mock.html`: riquadro, testi e colori approvati).
  - **Che cosa fa**: dal giorno **1 del mese M+1** (data del dispositivo), al primo accesso di un
    **worker** o **editor** che ha **almeno un giorno compilato** (orari, assenza, permesso, spole o
    pausa: `_dayHasContent`) in un foglio del mese M **non chiuso**, compare un riquadro bloccante
    `#chiusura-velo` «🔒 Chiudi il mese di ‹MESE ANNO›»; **M+1 e i mesi dopo non si aprono** (al
    posto del foglio e del foglio unico c'è il riquadro, e **niente si scrive** su quei mesi).
    Si guarda **solo il mese subito prima** di quello reale, e solo da **`CHIUSURA_DAL = {2026, 11}`**:
    il primo blocco compare il **1/12/2026**. **Mai** per admin e viewer; un editor che ha solo
    operatori light (nessun `timesheets`) non lo vede.
  - **Il riquadro** (testi approvati, identici): titolo, «Per compilare ‹M+1› devi prima chiudere
    ‹m›.», monito arancione con **«👀 Rivedi il foglio di ‹m›»** (apre M nel foglio unico, o nel
    foglio del servizio se si era lì, **modificabile**, con la fascia **«🔒 Chiudi ‹m›»** che riapre
    il riquadro coi totali aggiornati), una riga di totali per servizio con dati (gli stessi conti
    del riquadro «📊 Totali e autorizzazione del mese»), **solo per i dipendenti** il riquadro
    azzurro con la domanda di Christian e le due scelte (risposta **obbligatoria**), la spunta
    «Confermo di aver inserito tutto (ferie e permessi compresi)» e il pulsante verde
    «✔ Autorizzo le ore e chiudo ‹m›» (spento finché mancano spunta o risposta). In più un
    pulsante **«Esci»** (la stessa `esci()` della rev 18), perché un riquadro bloccante senza uscita
    lascerebbe la persona chiusa dentro.
  - **Dipendente** = documento **`residui/<uid>` con `dip === true`** (lo scriverà l'app Dipendenti;
    qui si legge soltanto, ed è già leggibile solo dal diretto interessato). Documento assente,
    illeggibile o senza `dip:true` → **non** dipendente: niente domanda, ma la chiusura resta
    obbligatoria. ⚠️ Se la lettura **cade**, la risposta non si ricorda: alla chiusura si riprova, e
    se cade ancora si dice «⚠️ Non c'è collegamento: riprova quando torna la linea.» (la domanda non
    si salta). `buildResiduoAnnuoPanel` con solo `{dip:true}` **non mostra niente** (tetto non > 0:
    lasciato così, misurato).
  - **Chiudere** = prima si scrivono le ore ancora in sospeso (`_daSalvare`, come «Esci» della rev 18),
    poi su **ogni** foglio del mese con mansione o con dati, con `update` a percorsi:
    `workerConfirmed:true`, `workerConfirmedAt`, **`meseChiuso:true`**, **`meseChiusoAt`** (stringhe
    ISO) e, **solo per i dipendenti**, **`completamento:"si"|"no"`**. Se **una** scrittura non arriva
    (o resta in attesa 8 s) il mese **non** risulta chiuso, il riquadro resta col messaggio della
    rev 14 e si riprova. Doppio clic = una sola chiusura (`_chiudendo`). ⚠️ `saveTS` ora **porta con
    sé** `meseChiuso`/`meseChiusoAt`/`completamento` se sono nella cache (altrimenti `cache[k]=p` li
    avrebbe persi), e solo se ci sono (Firestore rifiuta `undefined`).
  - **Mese «chiuso»** = ogni foglio **con dati** ha `meseChiuso`, **oppure** `workerConfirmed` e — se
    dipendente — `completamento`. Così i fogli autorizzati **servizio per servizio** prima della rev 19
    non bloccano gli esterni, mentre a un dipendente si chiede comunque la risposta.
  - 🔐 **SCELTA DICHIARATA (lock)**: un mese **bloccato dall'admin** (`locks`) **conta come chiuso**:
    nessun riquadro, nessuna domanda, nessuna scrittura nei mesi bloccati. ⚠️ Conseguenza: se l'admin
    blocca M **prima** che i dipendenti chiudano, per quel mese **non arriva** la risposta sul
    completamento.
  - 🚪 **«Riapre solo l'admin»**: un mese **chiuso** (da novembre 2026 in poi) per worker/editor è di
    **sola lettura** (banda verde nuova «🔒 Mese chiuso e autorizzato — per modificarlo chiedi
    all'amministratore di riaprirlo.»); i due pulsanti **«↩ Riapri / modifica»** e **«↩ Riapri»** del
    lavoratore sono **tolti** (al loro posto la frase approvata «Dopo l'autorizzazione potrà
    riaprirla solo l'amministratore.») e `reopenMonth` per chi non è admin risponde con la stessa
    frase senza scrivere niente. **`adminReopenMonth`** ora toglie anche `meseChiuso`
    (`false`), `meseChiusoAt` (`null`) e `completamento` (`FieldValue.delete()`): l'operatore
    richiude e risponde di nuovo (misurato: il blocco **ritorna**).
    ⚠️ **Dicitura cambiata per necessità**: nel `confirm` di `confirmMonth` «Potrai riaprire tu stesso
    quando vuoi.» è diventata «Dopo l'autorizzazione potrà riaprirla solo l'amministratore.»
    ⚠️ **Limiti**: lo impone **l'app, non le regole Firestore** (come il blocco del mese: regole non
    toccate); un mese con **solo alcuni** servizi autorizzati resta modificabile sugli altri e
    anche su quelli autorizzati (la sola lettura scatta a mese **intero** chiuso); gli avvisi dei
    gestori di modifica (raggiungibili solo se la casella non fosse disabilitata) dicono ancora
    «chiuso dall'amministratore».
  - 🗂️ **Pannello admin**: accanto a «✔ Autorizzato e chiuso dal lavoratore» compare, se c'è,
    «· Chiede ferie/permessi a completamento» oppure «· Lascia così».
  - ⚠️ **Diciture nuove, scritte da Claude**: la banda verde del mese chiuso, l'avviso «Rispondi prima
    alla domanda sulle ferie/permessi a completamento.» (raggiungibile solo forzando), le due
    risposte nel pannello admin. Tutte le altre sono quelle dell'anteprima approvata o già nell'app.
  - **`FO_SCHEMA` NON cambia** (resta 1): tre campi **facoltativi** in più nei `timesheets`, e il
    backup li porta già (copia i documenti interi).
  - **Provato** con `collaudo/fo-rev19.cjs` (data simulata con `page.clock`), **41 controlli su 41**, zero errori di pagina, col **confronto diretto** sulla rev 18 congelata (servita in `/fo18/`: lì al 1/12 nessun riquadro e dicembre compilabile). Batteria rieseguita sulla rev 19: `fo-a01` **25/27** · `fo-a02` **33/33** · `fo-a03` **35/38** · `fo-a04` **50/50** · `fo-a05` **19/22** · `fo-a06` **10/10** · `fo-a07` **8/8** → **180/188**, più `fo-rev18` **41/41**: **identici alla rev 18**, stessi controlli non superati (A08, A14b, C17, C18, C21b, D14a, D18, D21), nessuna attesa da aggiornare (le batterie girano con la data vera, 19/11/2026: nessun blocco). Anteprime a 390 e 1280px mostrate a Christian.
  - ⚠️ **Non verificato con Firebase vero** né su un telefono vero.
- 🛠️ **CINQUE CORREZIONI DAL COLLAUDO INTEGRALE DEL 19/11/2026** (rev 18, Nu\* di Christian dello
  stesso giorno). Provato con **`collaudo/fo-rev18.cjs`, 41 controlli su 41**, con il **confronto
  diretto** sulla rev 17 congelata (servita dal banco in `/fo17/`), zero errori di pagina.
  1. 🔴 **«Esci» subito dopo aver scritto perdeva l'ultima modifica** (collaudo E09/E10). Il
     salvataggio automatico parte 600 ms dopo l'ultima battitura e «Esci» faceva subito
     `auth.signOut()`; il timer, scattando dopo l'uscita, dava anche un errore di pagina
     («Cannot read properties of null (reading 'name')»). Ora i **16** pulsanti Esci chiamano
     **`esci()`**: ferma i timer (`svTimer`, `snTimer`, `fuT`), scrive **subito** tutto ciò che è
     in sospeso (`_daSalvare`) e aspetta; se la scrittura **non riesce**, oppure le ore erano già
     rimaste non salvate (banda rossa accesa), accende la banda e **chiede** «⚠️ ORE NON SALVATE …
     Vuoi uscire lo stesso?» (ANNULLA = resta dentro). Con Firestore vero e la linea caduta la
     scrittura resta **in attesa** senza rispondere: dopo **8 secondi** «Esci» la considera non
     arrivata e chiede, invece di restare muto. Doppio clic = una sola uscita (`_esciInCorso`).
     Uscendo lo stesso, `_daSalvare` si svuota (non deve finire al prossimo utente) e la banda si
     spegne. **Misurato**: rev 17 giorno nel DB **null** + 1 errore; rev 18 **08:00-11:00**, 0 errori;
     linea caduta → domanda, ANNULLA resta dentro con la banda, tornata la linea Esci scrive ed esce
     senza domande; senza modifiche **0 scritture e 0 domande**; l'admin esce come prima.
     ⚠️ **Dicitura nuova, scritta da Claude** (la domanda).
     ⚠️ Chi chiama `auth.signOut()` **direttamente** (non dal pulsante) salta tutto questo: è il caso
     di due script del collaudo (`fo-a05` D21), non dell'app.
  2. 🟠 **Un nome con l'apostrofo (D'AMICO) rompeva i pulsanti dell'admin** (collaudo C06/C34:
     «Unexpected identifier 'AMICO'»). I nomi finivano in `onclick="…('${esc(nome)}')"` ed `esc`
     non tocca l'apostrofo. Funzione nuova **`escJ(s)`** (accanto a `esc`): prima l'escape della
     stringa JS (barra rovescia, apostrofo, a capo, U+2028/2029), **poi** `esc` per l'attributo.
     Messa in **tutti i 22** punti in cui un testo dei dati finiva in una stringa JS di un gestore
     (`as.name=`, `renameWorker`, `delWorker`, `manageViewer`, `reactivateWorker`,
     `delWorkerPermanent`, `openTransferLight`, `setAsEditor`, `setAsViewer`, `revertToWorker`,
     `disableWorker`, `delLightOp`, `adminDelLightOp`, `openSvcCapForm`, `addLightServizio`).
     ⚠️ In **9** di quei punti l'apostrofo veniva invece **TOLTO** (`.replace(/'/g,'')`): non si
     rompeva niente, ma «Correggi nome» proponeva **DAMICO** (e salvando cambiava il nome) e
     «➕ aggiungi servizio o materia» di un light con l'apostrofo bloccava un nome **diverso**. Ora
     il nome arriva intero. **Misurato**: gestori non compilabili nell'elenco operatori rev 17
     **1 su 36**, rev 18 **0 su 36**; schede di «D'AMICO LUCIA», «VERDI "GIGI" LUCA» e
     «NERI\\ ANNA» che si aprono con `as.name` identico; «Correggi nome» propone **D'AMICO**.
  3. 🟠 **«N° servizio salvato!» anche con la scrittura caduta** (collaudo D07). In
     `saveServiceAnagrafica` il risultato di `saveTS` ora si guarda: se è `false` compare «⚠️ 1°
     servizio **NON salvato**. Non c'è collegamento: riprova quando torna la linea.» (la seconda
     frase è quella della rev 14), la cache torna com'era (il servizio **non** risulta
     configurato), il modulo resta aperto per riprovare e la banda ORE si spegne se prima era
     spenta (lì non c'erano ore da perdere). ⚠️ **«NON salvato» è una dicitura nuova, scritta da
     Claude.**
  4. 🟠 **Orari impossibili accettati e contati** (collaudo E03-E05: 20:00→25:00 contava 5 ore,
     9:75 contava, «abc» restava). Ora `normBlur`, quando la casella viene confermata, rifiuta un
     orario che **non** è valido (funzione nuova **`orarioValido`**: è valido tutto ciò che
     `normTRead` trasforma in HH:MM con ora 0-23 e minuti 0-59) con l'avviso «⚠️ «25:00» non è un
     orario valido: scrivi un orario fra 00:00 e 23:59 (per esempio 09:00 oppure 14:30). La casella
     è tornata com'era.» e rimette **il valore di prima** (vuota se era vuota), anche nel database.
     Il valore di prima lo ricordano `uD`/`uDU` in **`_tOrig`** al primo tasto.
     ⚠️ **Restano accettati i formati storici** 900 · 130 · 9 · 14.30 · 14h30 · 0800 · HH:MM
     (misurato: stessi valori nel DB e stesse ore della rev 17, +21,50; i formati storici già nel
     DB danno ancora **20,00**). ⚠️ **24:00 ora è rifiutato** (ora >23, come chiesto). ✅ **Confermato da Christian il 19/11/2026**: «Non ho mai turni entro le 24» — va bene così, **non riproporlo**.
     ⚠️ **Si controlla SOLO ciò che è stato appena scritto**: un dato strano già nel database
     («abc») non viene segnalato né toccato passando sulla casella (misurato). Vale anche nel
     **foglio unico**. ⚠️ **Dicitura nuova, scritta da Claude.**
  5. 🟠 **Due dispositivi sullo stesso foglio: chi salvava per ultimo cancellava i giorni
     dell'altro** (collaudo B9-05). `saveTS` faceva `set(p)` con **tutta** la mappa `days`. Ora
     scrive **solo i giorni toccati**, ognuno per intero, con **`update({"days.<g>": giorno})`**
     (che sostituisce quel giorno, quindi svuotare una casella o togliere un permesso funziona; un
     giorno sparito diventa `FieldValue.delete()`); gli altri campi come prima. I giorni toccati li
     segna **`segnaDaSalvare(uid,y,m,si,d)`** in `uD`, `uDU`, `onPerm`, `chgSvcU` e nel ramo
     «sovrapposizione» di `normBlur` (dettagli/comune/alunno si segnano senza giorno, per «Esci»),
     in **`_daSalvare`**; se la scrittura fallisce i giorni **tornano** lì per il giro dopo.
     Documento che non c'è: `set(p)` intero come prima (subito se una lettura ha appena detto che
     non c'è, `_nuovo`; altrimenti dopo il `not-found` di `update`).
     🔴 **E l'ASSENZA, che non passa da `saveTS`**: il batch di `applyAbsGiornata` scriveva tutta
     `days` con `{merge:true}`, e il merge **non cancella mai**: **togliere un'assenza NON la
     toglieva dal database** (misurato sulla rev 17: dopo averla tolta il DB diceva ancora FERIE su
     tutti e due i servizi, il collaudo B25 l'aveva lasciato «non verificato») e mettendo
     un'assenza su un giorno con ore **le ore restavano** nel DB sotto l'assenza. Prima la `set`
     intera del salvataggio successivo lo «guariva» per caso; con la scrittura per giorni non più,
     quindi è stato corretto qui per necessità: il batch scrive **solo il giorno d**, e i campi che
     c'erano e non ci sono più diventano `FieldValue.delete()`.
     **Misurato**: rev 17 il giorno 3 di A **sparisce** quando B salva; rev 18 restano **tutti e
     due**, anche dopo il 💾 di B; svuotata, permesso tolto, assenza messa
     (`{"absence":"FERIE"}`) e tolta (`{}`) su tutti e due i servizi; scrittura caduta e ripresa
     → arriva anche il giorno perso; mese nuovo creato intero. **La finta Firebase supportava
     già** `update` a percorsi e `FieldValue.delete()`: `fakefb.js` **non** è stato toccato.
     ⚠️ **Limiti dichiarati**: (a) la stessa giornata scritta su due dispositivi resta «vince
     l'ultimo», ma solo per **quel giorno**; (b) la normalizzazione degli orari storici (900→09:00)
     arriva nel DB solo per i giorni scritti: un giorno solo «normalizzato» non si riscrive, perché
     potrebbe essere stato cambiato dall'altro dispositivo (i calcoli leggono i formati storici
     come prima); (c) la pagina dell'altro dispositivo **non** si aggiorna da sé: vede i giorni
     nuovi ricaricando, come prima.
  - **`FO_SCHEMA` NON cambia** (resta 1): la forma dei dati è identica.
  - **Batteria rieseguita sulla rev 18**: `fo-a01` **25/27** · `fo-a02` **33/33** · `fo-a03`
    **35/38** · `fo-a04` **50/50** (grafica a 390 · 768 · 1280 · 1700px, niente scorrimento
    laterale, zero scritte nuove sotto i 12,5px fuori dalla tabella) · `fo-a05` **19/22** ·
    `fo-a06` **10/10** · `fo-a07` **8/8** → **180 su 188** (rev 17: **171**). Non superati, **tutti
    identici alla rev 17**: A08 (messaggio inglese della mail non valida),
    A14b (errore di pagina nella registrazione caduta), C17/C18 (autore e nome del file Excel),
    C21b (le date del ripristino), D14a (stato del foglio dopo il cambio utente), D18 (messaggio
    inglese delle ore light), D21 (lo script chiama `auth.signOut()` direttamente).
    ⚠️ In **due** script l'attesa della targhetta era scritta a mano («rev 17»): ora `fo-a00`
    esporta **`REV`** letta da `FO_REV` del file (A01, C14). **Aggiornate, non aggirate.** I
    controlli che documentavano i difetti di oggi (C06, C34, D07, E03-E05, E09, E10, B25) erano
    già scritti come «comportamento giusto» e ora passano da soli.
  - ⚠️ **Non verificato con Firebase vero**: le prove girano con la finta Firestore.
- 🚩 **LE ORE E L'ASSENZA HANNO ADESSO DUE BANDE DISTINTE** (rev 17, 12/11/2026, risposta di
  Christian al punto **2** dell'elenco del sospeso: «**banda in più**»).
  - 🔴 **Il difetto, misurato il 12/11 prima di toccare niente** (`grav2.cjs`, 4 controlli su 4):
    col collegamento caduto si scrivono delle ore → compare «⚠️ **ORE NON SALVATE** … premi
    💾 Salva»; si sceglie poi un'**assenza** → la **stessa** banda diventa «⚠️ **ASSENZA NON
    SALVATA** … il 💾 Salva **non la rimette**», e **il messaggio delle ore sparisce**, pur
    restando vero. Verificato che in quel momento le ore **non sono nel database**, e quest'app
    **non tiene nessuna copia nel browser**: chi legge la banda rimasta può concludere che non
    c'è niente da premere, chiudere la pagina e **perdere le ore**.
  - **La correzione**: una **banda sua** per l'assenza, **`#banda-ass`**, con lo stesso identico
    aspetto (nel CSS è lo **stesso blocco**, `#banda-salv,#banda-ass{...}`, così non possono
    divergere). Le bande sono adesso **TRE** e si impilano, dal basso:
    **ORE (rossa) · ASSENZA (rossa) · LETTURA (blu)**.
    - ⚠️ **La firma di `bandaSalvataggio(mostra,tipo)` non cambia**: i punti che la chiamano
      sono rimasti **identici**, cambia solo **su quale banda** scrive (`tipo==="assenza"`).
    - ⚠️ **Una riga cambiata di proposito**: alla fine di `applyAbsGiornata` riuscita ora c'è
      `bandaSalvataggio(false,"assenza")`, perché un'assenza salvata deve chiudere **la sua**
      banda, non quella delle ore — che resta vera finché le ore non sono salvate. È il cuore
      della richiesta.
    - ⚠️ **`bandeImpila()` ora conta tre bande** e misura l'**altezza vera** di ognuna, perché
      sul telefono una banda va a capo e si alza (era già la trappola della rev 15).
    - 🐞 **Chiudendo una banda con la ✕ ora le altre si ricompattano** (`bandeImpila()` nel
      gestore della ✕). Prima no: chiudendo la rossa, la blu restava sospesa dove stava. Era un
      difetto **preesistente** della rev 15, invisibile finché le bande erano due.
    - ⚠️ **I DUE TESTI sono rimasti identici, carattere per carattere**, a quelli della rev 15
      (verificato nella prova con il confronto esatto della frase intera): è solo il **numero**
      delle bande a cambiare, non le parole.
  - **Provato in esecuzione** (`rev17fo.cjs`, **27 controlli su 27**, zero errori di pagina), con
    il **confronto diretto** sulla copia congelata della rev 16: lì il messaggio delle ore
    **spariva** (una sola banda a video), qui restano **tutte e due** e non si sovrappongono
    (assenza 1010-1055 · ore 1055-1100). Poi: tornata la linea, **riscegliendo** l'assenza
    sparisce **solo** la sua banda e quella delle ore resta; e il **💾 riuscito** chiude
    quella delle ore.
  - **Batteria rieseguita sulla rev 17, ZERO falliti**: `mxfo-A` **25/0** · `B` **26/0** ·
    `C` **20/0** · `D` **30/0** · `E` **41/0** · `F` **20/0** · `G-piccole` (zero scritte
    piccole) · `H` **10/0** · `I` **10/0** · `J` **16/0** · `K` **5/0** · `L` **4/0** ·
    `M` **12/0** · `fix-b1` **13/0** · `fix-b36` **9/0** · `g9-fo-salva` **12/0** ·
    `sc-fo-rev14` **38/0** · `sc-fo-rev14b` **6/0** · `rev15fo` **34/0** · `rev15fo-graf`
    **18/0** · `rev16fo` **33/0** · `rev16fo-graf` **22/0** · `rev17fo` **27/0** · `cf1`
    **8/0** · `cf2` **41/0** · `cf4` **29/0** · `cf5` **28/0** · `cf7` **16/0** · `cf8`
    **13/0** · `cf9` **6/0** · `cf10` **12/0** · `cf11` **3/0** · `cf12` **8/0**.
    ⚠️ **UNDICI script avevano attese invecchiate, tutte aggiornate e NON aggirate**, ed è la
    conseguenza diretta della richiesta: fino alla rev 16 la banda era **una sola**, quindi gli
    script guardavano solo `#banda-salv`.
    - **Otto** leggevano la banda dell'assenza da `#banda-salv` (`mxfo-F`, `mxfo-H`, `fix-b1`,
      `sc-fo-rev14`, `sc-fo-rev14b`, `rev15fo`, `cf7`, `cf8`), e **due andavano in errore**
      perché quell'elemento in quello scenario ora non esiste (`rev15fo-graf`, `cf4-funz`):
      ora prendono **la banda rossa VISIBILE**, qualunque delle due sia — il controllo è lo
      stesso di prima, non indebolito.
    - 🔑 **Quattro controlli DOCUMENTAVANO il difetto chiuso oggi** e sono stati **rovesciati**:
      `cf7` S8 («il testo CAMBIA in ASSENZA NON SALVATA» → ora pretende che nasca una **seconda**
      banda e che quella delle ore **resti**) e S10 (ora pretende che `bandaSalvataggio(false)`
      nasconda **solo** quella delle ore), più `cf8` X2 e **X3**, che diceva per esteso
      «**LIMITE**: il messaggio sulle ORE SPARISCE» e ora pretende che **RESTI**.
    - In `rev16fo` la **targhetta** e il `__rev` del backup erano scritti a mano («rev 16»): ora
      si leggono dalla costante **`FO_REV`** del file dell'app, così non invecchiano più.
    - ➕ `cf7` passa da 15 a **16** controlli: ne è stato aggiunto uno (`S10b`), che verifica che
      `bandaSalvataggio(false,"assenza")` nasconda **la sua**.
  - ⚠️ **`lock8`/`lock8b` NON sono stati rieseguiti**: girano su una **copia congelata** della
    rev 8 (cartella `fo8/`), quindi non direbbero niente sulla rev 17. Il blocco del mese è
    coperto da `mxfo-D` **30/0** e `mxfo-J` **16/0** sul file di oggi.
  - 📐 **Grafica misurata a 390 · 1280 · 1700px, con tutte e TRE le bande accese**:
    **nessuna sovrapposizione**, la pagina **non scorre di lato** (390 su 390), **zero** scritte
    sotto i 12,5px fuori dalla tabella e la **tabella del mese resta 906px** sul telefono,
    identica. A 390px le tre bande stanno a 1023-1100 · 946-1023 · 850-946: ognuna è alta
    **77px**, perché lì il testo va a capo — ed è esattamente la ragione per cui l'altezza si
    **misura** invece di scriverla.

- 💾 **IL BACKUP È DIVENTATO UNA COPIA COMPLETA, E ORA SI PUÒ RIMETTERE DENTRO** (rev 16,
  11/11/2026, tre risposte di Christian all'elenco del collaudo generale: punti **1** «aggiungi»,
  **2** «aggiungi» e **5** «SÌ»).
  - 🔴 **1 — il backup non era una copia completa.** La riga 3986 faceva
    `const backup={exportDate, users, timesheets, caps, locks}`: **mancavano `svccaps`** (i
    massimali per servizio, cioè il sistema **in uso dalla rev 6**) **e `lightsheets`** (tutti gli
    operatori light e le loro ore), e dentro c'era invece **`caps`**, il sistema vecchio e fermo
    dalla rev 6. Il PROMEMORIA a video chiama quel file «la tua copia di sicurezza indipendente da
    Firebase»: per **due collection su sei non lo era**. ⚠️ **PREESISTENTE**: riga identica nelle
    copie congelate rev 9 e rev 11.
    - Ora il backup porta **tutte e sei** le collection. ⚠️ **`caps` resta dentro**: è il sistema
      vecchio, ma i massimali già creati sono dati veri e non si buttano.
    - ⚠️ **`residui` NON c'è, di proposito**: lo scrive l'app **Dipendenti** con *📤 Pubblica i
      residui* e si rifà da sola; qui è di sola lettura. È scritto nel commento del codice.
    - ⚠️ Se la lettura di `svccaps` o di `lightsheets` **non riesce**, il backup **non viene
      prodotto** e l'app lo dice: un file incompleto che si chiama «copia di sicurezza» sarebbe
      peggio di nessun file.
  - 🆕 **2 — il RIPRISTINO, che non esisteva.** Il §10.1 chiede «Backup (esporta JSON) **e Import**
    presenti in ogni app fin dalla ver1»: qui c'erano **0** `input[type=file]`, **0** `FileReader`
    e nessuna funzione di ripristino (misurato), quindi il backup si poteva solo produrre e un
    recupero richiedeva la console Firebase. Ora, accanto ai due pulsanti che c'erano, c'è
    **«📂 Ripristina backup JSON»** (`importJSON` apre la casella del file nascosta
    `#fo-imp-file`, `importJSONFile` fa il lavoro).
    - 🔑 **PRIMA validare, POI — solo se valido — sovrascrivere** (§10.1). Funzioni nuove
      **`foDocBuono(x)`** (un documento è un oggetto con un `id` stringa non vuota e senza `/`) e
      **`foBackupControlla(d)`**, che guarda **dentro**: ogni collection presente deve essere un
      **elenco** di documenti buoni, e almeno una delle sei deve esserci. Al primo guasto l'app
      elenca i motivi e dice «**NON ho toccato niente: i dati di adesso sono rimasti come
      erano.**»
    - 🔢 **Lo schema** (punto 5): costante **`FO_SCHEMA = 1`** scritta nel file come `__schema`,
      con `__app` e `__rev`. Al ripristino: se **manca** (backup fatto prima della rev 16) l'app
      **avvisa** e chiede conferma; se **non è un numero** o è **più alto** di quello dell'app
      **rifiuta**. ⚠️ Si incrementa **solo quando cambia la forma dei dati**, non a ogni revisione.
      ⚠️ Il nome del file diceva «- ver1 -» **scritto a mano**: ora porta il numero di schema.
    - ✋ **DUE conferme**, non una: la prima elenca quanti documenti per collection, dice che i
      documenti del file **riscrivono** quelli con lo stesso nome, che quelli che nel file **non
      ci sono restano dove sono** (il ripristino non cancella niente) e che **tornano anche i
      RUOLI** di quel giorno; la seconda ricorda di fare un **📥 Backup JSON di adesso**, perché
      è l'unico modo per tornare indietro.
    - 🔐 **UN LIMITE VERO, MISURATO CON L'EMULATORE UFFICIALE E DICHIARATO NELLA CONFERMA**: le
      regole in vigore danno all'admin `read, update, delete` su `users`, ma **non `create`**
      (il `create` è solo per sé stessi). Quindi **un utente CANCELLATO non si può ricreare dal
      ripristino**: deve registrarsi di nuovo, e poi il ripristino gli rimette ruolo e dati.
      Tutto il resto (`timesheets`, `lightsheets`, `svccaps`, `caps`, `locks`) l'admin lo
      riscrive. **Nove controlli nuovi** nel test delle regole (`R1`…`R9`), che ora fa **60 su
      60**. ⚠️ **Le regole NON sono state toccate**: le pubblica Christian in console.
    - 📣 **L'esito non mente**: scrive quanti documenti sono stati rimessi; se qualche blocco
      fallisce dice «**Ripristino FINITO A META'**», elenca che cosa non è entrato e perché può
      essere (linea caduta o regole di sicurezza), e **non dice «completato»**. Poi ricarica la
      pagina per rileggere tutto dal database.
    - ⚠️ **Scritture a blocchi di 400** con `db.batch()`, perché un batch Firestore ne porta al
      massimo 500.
    - ⚠️ **Diciture nuove, scritte da Claude**, su autorizzazione esplicita di Christian.
  - **Provato in esecuzione** (`rev16fo.cjs`, **33 controlli su 33**, zero errori di pagina): il
    confronto diretto con la **rev 15**, che non portava `svccaps` né `lightsheets` né lo schema e
    non aveva **nessuna** casella file; il backup della rev 16 con tutte e sei le collection, i
    due operatori light e il massimale per servizio dentro; **sette** file malfatti (non JSON, un
    oggetto qualunque, un elenco nudo, `users` che non è un elenco, documenti senza `id`, un
    backup di un'altra app, schema **99**) tutti **rifiutati** con il database **identico**; un
    backup **vero** che rimette davvero i due light e il massimale in un database svuotato;
    **annullando** il database resta vuoto; un backup **senza schema** che avvisa; e con la
    scrittura caduta l'esito che dice «**FINITO A META'**» e **non** «completato».
  - 📐 **Grafica misurata** (`rev16fo-graf.cjs`, **22 controlli su 22**, a 390 · 768 · 1280 ·
    1700px): con il pulsante in più la **larghezza di pagina è identica** alla rev 15, la pagina
    **non scorre di lato** a 390px, le scritte sotto i 12,5px fuori dalla tabella restano **ZERO**
    e il pulsante nuovo è alto **31px** con la scritta a **13px**, come i due che c'erano.
  - **Batteria rieseguita sulla rev 16, ZERO falliti**: `mxfo-A` **25/0** · `B` **26/0** ·
    `C` **20/0** · `D` **30/0** · `E` **41/0** · `F` **20/0** · `G-piccole` (zero scritte piccole)
    · `H` **10/0** · `I` **10/0** · `J` **16/0** · `K` **5/0** · `L` **4/0** · `M` **12/0** ·
    `fix-b1` **13/0** · `fix-b36` **9/0** · `g9-fo-salva` **12/0** · `sc-fo-rev14` **38/0** ·
    `sc-fo-rev14b` **6/0** · `rev15fo` **34/0** · `rev15fo-graf` **18/0** · `rev16fo` **33/0** ·
    `cf1` **8/0** · `cf2` **41/0** · `cf4` **29/0** · `cf5` **28/0** · `cf7` **15/0** ·
    `cf8` **13/0** · `cf9` **6/0** · `cf10` **12/0** · `cf11` **3/0** · `cf12` **8/0** ·
    regole Firestore **60/60**.
    ⚠️ In **tre** script le attese erano invecchiate e sono state **aggiornate, non aggirate**: la
    targhetta scritta a mano in `rev15fo` (ora si legge dal file dell'app), e i due controlli di
    `cf1` e `cf5` che **documentavano i difetti chiusi oggi** (nessun import, nessun numero di
    schema): ora pretendono il contrario.
    ⚠️ **`lock8`/`lock8b` NON sono stati rieseguiti**: girano su una **copia congelata** della
    rev 8 (cartella `fo8/`), quindi non direbbero niente sulla rev 16. Il blocco del mese è
    coperto da `mxfo-D` e `mxfo-J` sul file di oggi.

- 🔴 **COLLAUDO GENERALE DEL 11/11/2026 — DUE DIFETTI GRAVI E PREESISTENTI SULLA SICUREZZA DEI
  DATI, TROVATI E NON CORRETTI** (servono le decisioni di Christian). Il resto della rev 15 ha
  retto: **509 controlli superati, zero errori di pagina**, batteria storica **349/0** senza
  nessuna attesa invecchiata, grafica confermata a **390 · 768 · 1280 · 1700px** (tabella del
  mese **906px**, **zero** scritte sotto i 12,5px fuori dalla griglia), bande non sovrapposte
  anche **ridimensionando a caldo**, assenza su 4 servizi contata **una volta sola**, formati
  orari storici **20,00** e **22,50**.
  1. 🔴 **IL BACKUP JSON NON È UNA COPIA COMPLETA.** Riga **3986**:
     `const backup={exportDate, users, timesheets, caps, locks}`. **Mancano `svccaps`** (i
     massimali per servizio, cioè il sistema **BUONO** in uso dalla rev 6) **e `lightsheets`**
     (tutti gli operatori light e le loro ore). Dentro c'è invece **`caps`**, il sistema
     **vecchio e fermo dalla rev 6**. Il PROMEMORIA a video chiama quel file «la tua copia di
     sicurezza indipendente da Firebase»: per **due collection su sei non lo è**.
     ⚠️ **PREESISTENTE**: riga identica nelle copie congelate rev 9 e rev 11.
     ✅ **CHIUSO dalla rev 16** (Christian: «aggiungi»): vedi la scheda 💾 qui sopra.
  2. 🔴 **NON ESISTE NESSUN IMPORT.** Misurato: **0** `input[type=file]`, **0** `FileReader`,
     nessuna funzione di ripristino. Il §10.1 chiede «Backup (esporta JSON) **e Import** presenti
     in ogni app fin dalla ver1». Il backup si può solo produrre, mai rimettere dentro:
     un ripristino richiede la console Firebase. ⚠️ **PREESISTENTE** e **mai dichiarato qui**.
     ✅ **CHIUSO dalla rev 16** (Christian: «aggiungi»): vedi la scheda 💾 qui sopra.
  3. 🟠 **Il backup non porta il numero di versione dello schema** (c'è solo `exportDate`); il
     `- ver1 -` nel nome del file è scritto a mano e non cambia mai.
     ✅ **CHIUSO dalla rev 16** (Christian: «SÌ»): `FO_SCHEMA = 1` dentro il file, e il nome del
     file porta quel numero.
  4. 🟠 **28 messaggi d'errore mostrano ancora il testo tecnico inglese di Firebase**
     (`alert("Errore…"+e.message)`), quasi tutti nei percorsi **admin**: `delServizio`,
     `delWorker`, `toggleMonthLock`, `saveSvcCap`, `exportJSON`, `addLightOp` e altri. La rev 14
     ne aveva corretto **uno solo** (riga 625), e il `CLAUDE.md` lo dice: la classe di difetto
     resta aperta negli altri 28.
     🚫 **DECISIONE DI CHRISTIAN DELL'11/11/2026: «non serve».** Non tradurli e **non
     riproporlo.**
  5. 🟢 **Aprire un mese mai compilato SCRIVE nel database** (`timesheets/<uid>__<anno>_<mese>_<n>`
     con `days:{}`).
     🔑 **MISURATO E RICLASSIFICATO il 12/11/2026** (Christian: «non conosco la gravità»):
     quella scrittura **non è «per la sola navigazione»**, come diceva questa riga. È la
     **copia automatica della configurazione del servizio** nel mese nuovo: `findAnyMonthAnag`
     cerca mansione, sede, dettagli, comune e alunno in un altro mese, controlla che non sia un
     doppione e li scrive nel mese appena aperto (riga ~1546), così l'operatore trova il suo
     servizio **già configurato** ogni mese invece di riscriverlo.
     **Misurato** (`grav12d.cjs`, 2 controlli su 2): aprendo quattro mesi vuoti nascono **3**
     documenti, con la **mansione copiata** e `days` **vuoto**; aprire un mese **già compilato**
     non scrive **niente**. ⚠️ **Nessun numero cambia e niente viene sovrascritto**: il
     documento nasce solo se non c'era, e `days` vuoto vale 0 ore come un mese che non esiste.
     ⚠️ Al massimo 12 mesi × 20 slot = **240** documenti per operatore, in pratica solo i mesi e
     gli slot che apre; da quando il backup è completo (rev 16) finiscono **anche nel file**.
     📌 **Consiglio dichiarato: lasciarlo come è.** Rinviare la scrittura al primo dato vero
     lascerebbe la configurazione **solo nella memoria del browser**, e un mese aperto e lasciato
     vuoto risulterebbe «DA CONFIGURARE» da un altro dispositivo o per l'admin. Se un giorno i
     documenti vuoti dessero fastidio, la via pulita è un **ripulitore lato admin**, non il
     rinvio della scrittura.
     ✅ **CHIUSO il 12/11/2026: Christian ha risposto «1 lascia».** Quella scrittura è un
     **comportamento voluto** e resta com'è. 🚫 **Non riproporlo.**
  6. 🟠 **La banda rossa è una sola**: se si perdono prima le ore e poi un'assenza, il messaggio
     che dice di premere 💾 per le ore **sparisce**, pur restando vero. È la conseguenza del
     progetto a banda unica della rev 15.
     🔴 **MISURATO E AGGRAVATO il 12/11/2026** (`grav2.cjs`, 4 controlli su 4): col
     collegamento caduto si scrivono delle ore → compare «⚠️ **ORE NON SALVATE** … premi
     💾 Salva»; si scegle poi un'assenza → la **stessa** banda diventa «⚠️ **ASSENZA NON
     SALVATA** … il 💾 Salva non la rimette: riscegli l'assenza dalla tendina», e **il
     messaggio delle ore sparisce**. Verificato che in quel momento le ore **non sono nel
     database**, e quest'app **non tiene nessuna copia nel browser**: chi legge la banda rimasta
     — che dice che il 💾 «non la rimette» — può concludere che non c'è niente da premere,
     chiudere la pagina e **perdere le ore**. ⚠️ Serve però che la linea cada **e** che in quella
     finestra si facciano **tutte e due** le cose, in quell'ordine; l'avviso a comparsa
     dell'assenza, intanto, compare correttamente.
     🔧 **La correzione è pronta nell'impianto**: dalla rev 15 le bande si **impilano** già
     (`banda-salv` + `banda-lett`, con `bandeImpila()` che misura l'altezza vera). Servirebbe una
     **terza banda** (o una banda a due righe) e quindi una **dicitura nuova**: §10.6, serve il
     suo via libera.
     ✅ **CHIUSO dalla rev 17** (Christian: «2 banda in più»): vedi la scheda 🚩 in cima.
     ⚠️ **Nessuna parola nuova è stata inventata**: le due frasi sono quelle della rev 15,
     identiche carattere per carattere; è cambiato solo il **numero** delle bande.
  7. 🟡 Questo file diceva «~412 KB»: il file è **433 KB** (443.879 byte). Corretto qui sotto.
  ⚠️ Allora **niente di tutto questo era stato corretto**: erano difetti preesistenti che
  toccano il percorso dei dati, e il §10.3 chiede il suo via libera. **Christian ha risposto
  lo stesso giorno**: i punti **1**, **2** e **3** sono chiusi dalla **rev 16**, il punto **4**
  è una sua decisione di **non toccare**, e i punti **5**, **6** e **7** restano aperti.
  ➕ **Il 12/11/2026 Christian ha chiesto la gravità di 5 e 6**: misurata e scritta dentro i due
  punti qui sopra. Il **7** è già corretto in questo file.
  ✅ **E lo stesso giorno ha deciso**: il **5** resta com'è («1 lascia») e il **6** è chiuso
  dalla **rev 17** («2 banda in più»). **Di questo collaudo non resta niente di aperto.**

- 🗣️ **TRE RISPOSTE DI CHRISTIAN, TUTTE SULLE SCRITTE CHE MANCAVANO** (rev 15, 10/11/2026,
  punti **13** «Cambiala», **14** «Richiedi al primo accesso» e **15** «Aggiungi» dell'elenco
  consegnato dopo il collaudo delle interconnessioni). **Nessun calcolo e nessun dato toccato.**
  - 🚩 **13 — la banda dice QUALE cosa non è stata salvata.** Diceva «**ORE NON SALVATE**»
    anche quando si perdeva un'**ASSENZA**, e indicava il 💾, che però l'assenza **non la rimette**:
    va riscelta dalla tendina. La rev 12 l'aveva riusata di proposito, ma per quel caso la frase
    era sbagliata. Ora **`bandaSalvataggio(mostra, tipo)`** ha un secondo parametro **facoltativo**
    e con `tipo==="assenza"` scrive: «⚠️ **ASSENZA NON SALVATA** — il collegamento è caduto. Il
    💾 Salva non la rimette: quando torna la linea **riscegli l'assenza dalla tendina**.»
    Lo passano i **tre** punti dell'assenza (`applyAbsGiornata`, `window.onAbs`, `window.onAbsU`).
    ⚠️ **Il testo delle ORE è rimasto IDENTICO, carattere per carattere** (misurato), e anche
    l'avviso a comparsa della rev 12 non è stato toccato.
    ⚠️ **Dicitura nuova, scritta da Claude**, su autorizzazione esplicita di Christian.
  - ℹ️ **15 — «NON HAI PERSO NIENTE» quando cade la LETTURA.** Era l'effetto collaterale della
    rev 12 misurato e allora **non** corretto: se cade anche la lettura, dopo un'assenza fallita
    la rev 12 butta dalla cache le chiavi toccate, `loadTS` torna a leggere, la lettura fallisce e
    **tutto il mese si svuota a video** (misurato: «Totale ore 20,00» → **0,00**, 186 caselle su
    186 vuote). Nessun dato era perso, ma **nessuna scritta lo spiegava**.
    Ora c'è una **seconda banda, `#banda-lett`**, **blu** (`#1D5F8A`) e non rossa, perché non è un
    guasto dei dati: sta **sopra** quella rossa, così se cadono scrittura e lettura insieme
    **si vedono tutte e due**. La mostra il `catch` di **`loadTS`**, e sparisce da sé al primo
    documento riletto con successo. ⚠️ **Dicitura nuova, scritta da Claude.**
    🐞 **UNA TRAPPOLA TROVATA DALLA MISURA, NON DAL CODICE**: la prima stesura metteva la banda
    blu a **`bottom:54px` fisso**, e a **390px le due bande si SOVRAPPONEVANO** (misurato: sul
    telefono la rossa va a capo e diventa alta **77px**, non 54). Ora **`bandeImpila()`** misura
    l'altezza vera della rossa e sposta la blu di conseguenza, e si richiama anche al
    **ridimensionamento** della finestra. **Misurato dopo**: a 390px rossa 923-1000 e blu
    827-923, a 1500px rossa 955-1000 e blu 910-955 — **nessuna sovrapposizione**.
  - 👤 **14 — il nome chiesto al primo accesso.** Gli account **«battezzati con la mail»**
    (registrazione caduta a metà: account in Auth **senza** documento `users`, poi battezzato dal
    ramo di riserva con la **propria mail**) erano un difetto **preesistente** rimasto aperto
    dalla rev 11. Ora, al primo accesso, l'app **glielo chiede**: funzioni nuove
    **`nomeDaSistemare(dd,u)`** (vero se `name` manca, è uguale alla mail o contiene una
    «@») e **`chiediNomeCognome(u)`** (riquadro `#chiedi-nome` con **Cognome** e **Nome**), e la
    scrittura è un `set(…,{merge:true})` di `cognome`, `nome` e `name` in **STAMPATELLO**.
    - ⚠️ **L'ADMIN è escluso di proposito**: il suo documento può legittimamente avere la mail
      come nome e non va disturbato a ogni accesso. **Non togliere questa esclusione.**
    - ⚠️ **Se la scrittura non riesce**, il riquadro lo dice con la frase della rev 14
      («Non c'è collegamento: riprova quando torna la linea.») e compare «**Lo faccio dopo**»:
      nessuno resta fuori dall'app per colpa della linea, e la domanda torna al prossimo accesso.
    - ⚠️ **Diciture nuove, scritte da Claude**, su autorizzazione esplicita di Christian.
  - **Provato in esecuzione** (`rev15fo.cjs`, **34 controlli su 34**, zero errori di pagina):
    la banda dell'assenza col testo nuovo e **senza** «ORE NON SALVATE»; la banda delle ore
    **identica** a prima; la banda blu che compare con la lettura caduta, che **non** fa comparire
    quella rossa e che **sparisce da sé** quando la linea torna; il riquadro del nome che compare
    col nome uguale alla mail e **non** compare con un nome vero; «ROSSI MARIO» scritto nel
    database con `role` e `email` **intatti**; la testata che passa da «Ciao operatore@prova.it» a
    «**Ciao MARIO**»; l'admin non disturbato; e il percorso con la scrittura caduta.
  - 📐 **GRAFICA MISURATA** (`rev15fo-graf.cjs`, **18 controlli su 18**, a 390 e 1500px): con
    **tutte e due le bande accese** la pagina **non scorre di lato** e la **tabella del mese resta
    906px** a 390px, identica; **zero** scritte sotto i 12,5px fuori dalla tabella; le bande sono
    a **14px**; il riquadro del nome sta dentro lo schermo (362px su 390) e la sua casella e il
    suo pulsante sono **41px**, comodi da dito come vuole il §10.6.
  - **Batteria rieseguita, tutta superata**: `mxfo-A` 25 · `B` 26 · `C` 20 · `D` 30 · `E` 41 ·
    `F` 20 · `G-piccole` (zero scritte piccole) · `H` 10 · `I` 10 · `J` 16 · `K` 5 · `L` 4 ·
    `M` 12 · `fix-b1` 13 · `fix-b36` 9 · `g9-fo-salva` 12 · `sc-fo-rev14` 38 · `sc-fo-rev14b` 6,
    **zero falliti**.
    ⚠️ In cinque script le **attese erano invecchiate** e sono state **aggiornate, non aggirate**:
    la targhetta scritta a mano; la banda dell'assenza, che ora dice «ASSENZA NON SALVATA»; il
    controllo che pretendeva che il 💾 **rimettesse** l'assenza (dalla rev 12 **non** la rimette,
    ed è proprio ciò che la rev 15 ora dice — verificato che **riscegliendola** si salva su tutti
    i servizi); due controlli di `mxfo-H` che **documentavano il difetto chiuso dalla rev 12**; e
    un controllo che cercava «MALATTIA» in **tutto** il database, mentre il seme ne ha già una sul
    giorno 8 (ora guarda solo il giorno 15, libero).
    ⚠️ **`lock8`/`lock8b` NON sono stati rieseguiti**: girano su una **copia congelata** della rev 8
    (cartella `fo8/`), quindi non direbbero niente sulla rev 15. Il blocco del mese è coperto da
    `mxfo-D` e `mxfo-J` sul file di oggi.

- ⏱️ **L'ATTESA DELLA rev 13 SCADEVA, E IL DIFETTO TORNAVA PEGGIORATO** (rev 14, 09/11/2026,
  tre difetti **trovati dal SECONDO collaudo**, di cui **uno nella correzione stessa della rev 13**).
  - 🔴 **Il difetto grave era mio.** La rev 13 faceva aspettare `onAuthStateChanged`
    **50 giri da 100 ms, cioe' 5 secondi**. Con una linea piu' lenta l'attesa **scadeva mentre la
    bandierina era ancora alzata**, il codice proseguiva nel ramo di riserva e il difetto **B6
    tornava per intero, peggiorato**. **Misurato**: sicuro a 4,5 s, **guasto a 5,5 s e a 6 s** —
    **due** scritture su `users`, la seconda con `name` uguale alla **mail** che **vinceva nel
    database**, e la testata diceva di nuovo «Ciao lenti@prova.it! 👋».
    E poiche' quel ramo usava `set()` **senza `{merge:true}`**, i campi **`cognome` e `nome`
    venivano CANCELLATI** dal documento.
  - **Le due correzioni**: il tetto dell'attesa passa da **50 a 600 giri** (60 s) — la bandierina
    viene abbassata **sempre**, sia dopo la scrittura vera sia nel `catch`, quindi il ciclo
    finisce da se' e il tetto e' solo un salvagente; e il `set` del ramo di riserva ha ora
    **`{merge:true}`**, cosi' non puo' piu' cancellare niente.
    **Misurato dopo**: con la scrittura rallentata a **3 · 4,5 · 5,5 · 7 · 12 secondi**, in tutti e
    cinque i casi **una sola scrittura**, `name:"LENTI LUCA"`, `cognome`/`nome` intatti, testata
    «Ciao LUCA!» e zero errori di pagina.
  - 🟠 **Un messaggio tecnico in inglese arrivava all'operatore esterno**: se la scrittura
    cadeva, il riquadro dell'errore mostrava «Failed to get document because the client is
    offline.». Ora per quel caso dice «**Non c'è collegamento: riprova quando torna la linea.**»
    ⚠️ **Dicitura nuova, scritta da Claude** (prima c'era il testo di Firebase, non una
    dicitura scelta da Christian). ⚠️ Difetto **preesistente**, verificato identico nella rev 11.
  - 👁️ **Il blocco della rev 13 aveva dimenticato la schermata di ACCESSO.** Il perimetro
    dichiarato erano le tre schermate interne; misurate **3** scritte a 12px in accesso
    («Foglio ore elettronico», «Email», «Password») e **5** in registrazione (anche «Cognome» e
    «Nome»), a 390 **e** a 1500px, identiche nella rev 11. Aggiunta una regola per
    `#app-login .logo p`, `.sub`, `label`, `.lbl`, con la stessa esclusione `:not(.tbl-wrap *)`.
    **Misurato: da 3 e 5 a ZERO**, a entrambe le larghezze, senza scorrimento laterale.
  - ✅ **NON REGRESSIONE, misurata**: i formati orari storici danno ancora **20,00**; l'assenza si
    salva su **tutti** i servizi del giorno; col collegamento caduto la banda della rev 12 compare,
    l'avviso nomina l'assenza, **nel database non viene scritto niente** (verificato sul giorno 15,
    che nel seme e' libero) e tornata la linea l'assenza si salva e **la banda sparisce**.
    **Zero errori di pagina.**
  - 🟠 **DUE COSE SEGNALATE A CHRISTIAN E NON TOCCATE** (servono una sua decisione):
    1. **La banda rossa dice «ORE NON SALVATE» anche quando si perde un'ASSENZA**, e indica il
       💾, che però non rimette l'assenza: va riscelta dalla tendina. L'avviso a comparsa lo
       dice giusto; e' la **banda** che resta generica, perche' la rev 12 l'ha riusata di proposito
       da quella della rev 10. ⚠️ E' una **dicitura scritta da Claude**, non di Christian: si può
       differenziare, ma serve il suo via.
    2. **Gli account «battezzati con la mail»**: chi si registra e la scrittura cade a meta'
       resta con l'account in Auth **senza** documento `users`, e al primo accesso buono il ramo di
       riserva lo chiama con la **propria mail**, per sempre. ⚠️ Difetto **PREESISTENTE**
       (identico nella rev 11): la rev 13 aveva chiuso la **corsa** fra le due scritture, non il
       percorso «scrittura fallita». Il `{merge:true}` della rev 14 impedisce almeno di
       cancellargli cognome e nome. Per sistemare quegli account serve decidere **cosa farne**.
  - 🟠 **Un effetto collaterale di F1 misurato e NON corretto**: se cade anche la **lettura**,
    dopo un'assenza fallita la rev 12 butta dalla cache le chiavi toccate, `loadTS` torna a
    leggere, la lettura fallisce e **tutto il mese si svuota a video** (misurato: «Totale ore
    20,00» → **0,00**, 186 caselle su 186 vuote). **Nessun dato e' perso** — ricaricando a linea
    buona torna tutto, e il database resta intatto — ma nessuna scritta lo spiega.
    ⚠️ Misurato **in simulazione**: con Firestore vero e la persistenza locale attiva la lettura
    sarebbe servita dalla cache e il mese non si svuoterebbe. **Non verificabile da qui.**

- 🧾 **IL NOME AL POSTO DELLA MAIL, E LE ULTIME SCRITTE PICCOLE** (rev 13, 09/11/2026, difetti
  **B3** e **B6** del collaudo generale, corretti su richiesta di Christian).
  - **B6 — dopo la registrazione la testata mostrava la mail.** `createUserWithEmailAndPassword`
    fa scattare **`onAuthStateChanged` PRIMA** che il documento utente vero sia stato scritto: la
    parte `else` non lo trovava e ne creava uno con **`name: u.email`**, che un attimo dopo
    veniva sovrascritto. **Due scritture in corsa**, e per tutta la prima sessione si leggeva
    «Ciao mario@prova.it! 👋». ⚠️ **Con Firebase vero l'ordine non è garantito**: poteva restare
    la mail **anche nel database**.
    **Correzione**: la bandierina **`registrazioneInCorso`** (alzata prima di creare l'utente,
    abbassata dopo la scrittura vera **e nel `catch`**); se è alzata, `onAuthStateChanged`
    **aspetta** il documento vero invece di inventarne uno.
    **Misurato**: **una sola scrittura** `set users/…`, la testata dice «Ciao VIOLA! 👋» e nel
    database `name:"VERDI VIOLA"`.
  - **B3 — le ultime tre scritte sotto i 12,5px fuori dalla tabella del mese**: `.svc-tab .sn`
    (**9px**, il nome del servizio sotto la linguetta, 20 occorrenze), `.svc-tab` (**12px**) e la
    riga a **11,5px** in fondo al riquadro «🎯 Le ore che ti restano quest'anno». Il blocco della
    rev 4/rev 10 non le vedeva perché sono **regole di classe** e una misura **non intera**.
    ⚠️ Le regole originali non sono state toccate: si aggiunge solo la misura minima, con la
    stessa esclusione `:not(.tbl-wrap *)`.
    **Misurato**: da 3 a **0** scritte piccole a 390 e a 1500px, e la **tabella del mese resta
    906px** sul telefono, identica.
  - **Provato in esecuzione** (`fix-b36.cjs`, **9 controlli su 9**, zero errori di pagina).

- 🔴 **ANCHE L'ASSENZA, ORA, NON SI PERDE PIÙ IN SILENZIO** (rev 12, 09/11/2026, difetto trovato
  dal collaudo generale e corretto su richiesta di Christian: «correggi anzitutto 1 e 2»).
  - **È lo stesso difetto chiuso nella rev 10 per le ORE, rimasto aperto per le ASSENZE**, perché
    queste **non passano da `saveTS`**: `applyAbsGiornata` scrive con un `db.batch()` e il
    `batch.commit()` era **nudo**.
  - **Che cosa succedeva, misurato**: con il collegamento caduto l'eccezione usciva da
    `applyAbsGiornata`, quindi **`renderWorker()` non veniva mai eseguito**; la **banda rossa non
    compariva** (non esisteva nemmeno nel DOM), la tendina **continuava a mostrare «FERIE»** come
    se fosse salvata, e **ricaricando l'assenza era sparita**. ⚠️ Fogli ore **non tiene copia
    locale**: quell'assenza era persa, e l'operatore non aveva modo di accorgersene.
  - **La correzione**: il `commit` sta dentro un `try/catch`. Il batch è **atomico**, quindi se
    fallisce nel database **non è cambiato niente**: si buttano dalla cache le chiavi toccate
    (`toccate[]`), così `loadTS` torna a leggere dal database e la pagina **dice la verità**;
    compare la **banda rossa** della rev 10 e un **avviso** dice «⚠️ L'assenza NON è stata
    salvata: il collegamento è caduto. Riprova quando torna la linea.»
    ⚠️ **Dicitura nuova, scritta da Claude.**
  - **`window.onAbs` e `window.onAbsU`** chiamano ora `applyAbsGiornata` dentro un `try/catch`:
    **qualunque cosa succeda la pagina si ridisegna**, perché era proprio il ridisegno saltato a
    rendere invisibile il guasto.
  - ⚠️ **Niente altro è stato toccato**: la banda, il suo testo, `saveTS` e il salvataggio
    automatico ogni 600 ms restano identici.
  - **Provato in esecuzione** (`fix-b1.cjs`, **13 controlli su 13**, zero errori di pagina): col
    database sano l'assenza si salva **su tutti i servizi** del giorno e nessuna banda compare;
    col collegamento caduto compaiono **banda e avviso**, nel database **non viene scritto
    niente**, e la tendina **non mostra più l'assenza**; tornata la linea l'assenza si salva e
    **la banda sparisce**; togliere un'assenza continua a toglierla da tutti i servizi.

- 📐 **COMPATTAZIONE: PIU' ROBA A SCHERMO, STESSI COLORI E STESSE ALTEZZE** (rev 11, 08/11/2026,
  richiesta di Christian: «REVISIONE GRAFICA COMPLESSIVA DEL GESTIONALE — l'interfaccia attuale
  presenta spaziature eccessive»). Intervento **di solo CSS**: un blocco nuovo in fondo al
  `<style>`, **nessuna riga di JavaScript, nessun attributo HTML, nessuna classe nuova**.
  - 🔑 **TRE SCELTE DI CHRISTIAN, prese con una domanda PRIMA di costruire**, perché la sua
    richiesta conteneva due contraddizioni interne:
    1. **niente verde**: la codifica a colori per provenienza del dato (giallo manuale / verde
       parametro / azzurro formula / bianco incerto) **non è ottenibile dal solo CSS**, perché
       «parametro preassegnato» e «compilazione manuale» nel DOM sono **la stessa casella**:
       servirebbe un contrassegno nel JavaScript, che il suo stesso vincolo vietava. **Rimandata**
       (sua risposta: «Parte 2 hai fatto bene a non fare»);
    2. **i colori già scelti da lui vincono sempre**: qui **nessun colore è stato toccato**;
    3. **le altezze NON si riducono**: la sua richiesta chiedeva di abbassare anche caselle,
       tendine e pulsanti, ma il §10.6 dice il contrario; **vale il §10.6**, si stringono solo
       gli SPAZI.
  - ⚠️ **Il verde non si può fare senza toccare il codice**: non riproporlo come se bastasse il
    CSS. Se un giorno lo si vorrà davvero, serve il suo permesso per **un solo contrassegno** sulle
    caselle precompilate da un parametro.
  - **Che cosa si stringe**: `.screen`, `.logo`, `.card`, `.field`, `.topbar`, `.controls`,
    `.svc-tabs`, `.svc-input`, `.tabs-admin`, `.admin-list`, `.wk-card`, `.sum-tbl`, i quadri
    admin, più le spaziature scritte in riga (qui **senza** spazio dopo i due punti, perché sono
    template string scritte a mano, non React).
  - 🔴 **DUE TRAPPOLE TROVATE E CHIUSE, tutte e due misurate:**
    1. **`:not(.tbl-wrap *)` NON bastava.** Il **FOGLIO UNICO** ha `<table class="tbl">` dentro un
       `div` **senza** `.tbl-wrap`: l'esclusione storica non lo proteggeva. Il blocco nuovo usa
       **`:not(.tbl *)`**, che protegge **entrambe** le tabelle del mese.
    2. **La prima stesura ALZAVA i cartelloni sul telefono**, da 131 a **144px**: la regola
       `.homecard:not(.tbl *)` ha specificità più alta di quella della rev 3 e la batteva dentro
       la sua media query. Corretta ripetendola sotto i 900px: ora **131 → 126px**.
  - ⚠️ **Una regola TOLTA di proposito**: stringere `[style*="padding:0 14px 14px"]`, il
    contenitore della tabella del foglio unico, faceva **crescere la tabella da 1252 a 1256px**
    (è `width:100%` e si prendeva lo spazio liberato). Guadagno nullo, regola violata: tolta.
  - **Misurato in esecuzione** a 390 · 768 · 1280 · 1680px: Pannello admin **da −5,2% a −8,1%**,
    elenco servizi −2%, foglio del mese −0,4%/−1,2% (è quasi tutto tabella, e la tabella non si
    tocca).
  - ✅ **NON cambiati**: larghezza di pagina identica; **tabella del mese 1009 / 1252 / 1652px →
    identiche**; scritte sotto i 12,5px identiche (73 nel foglio, dentro la griglia); bersagli
    identici. **Zero errori di pagina.**
  - ⚠️ **I pulsanti NON sono stati stretti**: in quest'app non esiste nessun `min-height` e
    `.btn-s` è già a ~27px; toccarne il padding lo porterebbe ancora più sotto il bersaglio da
    dito. ⚠️ Dove serviva, le regole sono ripetute con **`.admin-mode`** davanti: quel tema ha
    specificità più alta e vale per i ruoli **admin e viewer**.
- 🔴 **«✓ SALVATO!» NON È PIÙ UNA BUGIA** (rev 10, 07/11/2026, trovato con l'audit generale
  chiesto da Christian e corretto con il suo Nu\*). **È il difetto più grave trovato nel
  gestionale**, ed era **preesistente**.
  - **Che cosa succedeva, provato in esecuzione**: con il collegamento caduto, il salvataggio
    automatico (ogni 600 ms dopo una cella) **falliva in silenzio** e il pulsante 💾 diceva
    **«✓ Salvato!»**. Nel database il dato non arrivava (verificato: restava il valore vecchio),
    a video la casella mostrava quello nuovo. ⚠️ **Fogli ore non tiene nessuna copia nel
    browser**: chiudendo la pagina quelle ore erano **perse**.
  - **La causa era una riga**: `saveTS` finiva con `try{await db…set(p)}catch(e){console.error(e)}`.
    L'errore veniva **ingoiato**, quindi il `catch` di `manualSave`/`manualSaveU` — che mostra
    già «Errore!» — **non poteva mai scattare**.
  - **Come è stato corretto, nel modo meno invasivo**: `saveTS` **non lancia** (i 19 punti che la
    chiamano senza `await` restano identici), ma ora **torna `true`/`false`**. `manualSave` e
    `manualSaveU` controllano quel valore e, se è `false`, entrano nel **ramo «Errore!» che
    c'era già**: due righe aggiunte in tutto.
  - **Nuova banda rossa `#banda-salv`**, creata da `bandaSalvataggio(mostra)` e attaccata al
    `body` la prima volta che serve: «⚠️ **ORE NON SALVATE** — il collegamento è caduto. Non
    chiudere la pagina: quando torna la linea premi 💾 Salva.» con la ✕ per chiuderla. **Sparisce
    da sé** al primo salvataggio riuscito. ⚠️ **Dicitura nuova, scritta da Claude**: prima non
    c'era nessun avviso. Serve perché il salvataggio automatico non ha un pulsante da colorare.
  - **Provato in esecuzione** (`g9-fo-salva.cjs`, **12 controlli su 12**, zero errori di pagina,
    con una finta Firebase che rifiuta le scritture): col guasto il database non riceve niente,
    la banda compare col testo giusto, il pulsante dice **«Errore!»** (prima diceva «Salvato!»);
    col database sano il pulsante dice «✓ Salvato!», il dato arriva davvero e **la banda
    sparisce**.
  - ⚠️ **Resta vero che Fogli ore salva da sé** ogni 600 ms: è la scelta storica di quest'app,
    che non ha copia locale. È uno **scostamento dichiarato** dal §10.1 («mai salvataggio
    automatico»), **non toccato**: senza, l'esterno perderebbe tutto chiudendo la pagina.
- 👁️ **NIENTE PIÙ SOTTO I 12,5px FUORI DALLA TABELLA DEL MESE** (rev 10, 07/11/2026, stesso Nu\*).
  Il blocco della rev 4 copriva le misure da **6 a 11px** e **si era dimenticato il 12px**:
  misurate **9 scritte** a 12px (Esci, 📥 Backup JSON, il PROMEMORIA del backup, 🔒 Chiudi
  \<mese\>, ✏️ CORREGGI NOME / DATI, il 🗑, ← Torna alla lista). Aggiunte **due regole**:
  il modello `[style*="font-size:12px"]` e la classe **`.btn-s`** (35 usi, tutti fuori dalla
  tabella), entrambe con la stessa esclusione `:not(.tbl-wrap *)`.
  ⚠️ **La regola originale `.btn-s{font-size:12px}` NON è stata toccata**: la misura minima si
  aggiunge dopo. ⚠️ **Dentro `.tbl-wrap` non è stato cambiato niente**, per il motivo del
  31/10/2026. **Misurato**: la tabella del mese resta **906px** identica alla rev 9 a 390 e a
  1500px, la pagina non scorre di lato, e le scritte sotto i 12,5px passano da **9 a 0**.
  Resta a 9-11px **solo la targhetta della revisione**, eccezione già dichiarata.
- 📝 **LA FRASE DEL TETTO ANNUO ORA NOMINA ANCHE I PERMESSI** (rev 9, 06/11/2026, Christian:
  «4, completa»). Nel riquadro **🎯 Le ore che ti restano quest'anno** (`buildResiduoAnnuoPanel`)
  la riga in fondo diceva «Comprende le ore fatte e le assenze retribuite dei giorni in cui il
  servizio era aperto»: era rimasta indietro rispetto all'app Dipendenti, che dalla **ver98**
  fa consumare il tetto **anche ai permessi retribuiti** e dalla **ver99** applica anche a loro
  il contrassegno erosiva/non erosiva. Ora si legge: «Comprende **le ore fatte, le assenze
  retribuite e i permessi retribuiti** dei giorni in cui il servizio era aperto».
  ⚠️ **Nient'altro è stato toccato**: nessun calcolo, nessuna regola, nessun dato. È una frase
  **nata con la rev 7 e scritta da Claude**, non una dicitura storica di Christian.
  ⚠️ Il numero continua ad arrivare **già fatto** dall'app Dipendenti (collection `residui`,
  sola lettura): qui si mostra e basta.
- 🔒 **LA CHIUSURA DEL MESE STA NELLA SCHERMATA «OPERATORI»** (rev 8, 06/11/2026, richiesta di
  Christian: «sposta in home»). Il blocco del mese stava **dentro la scheda di un singolo
  operatore** (linguetta *Per mese*), ma chiude il mese **per TUTTI**: un solo documento
  `locks/<anno>_<mese>`. Chi lo trovava lì dentro poteva credere che valesse solo per quella
  persona.
  - **Ora**: in `renderAdminList` (la schermata **Operatori**), fra il PROMEMORIA del backup e
    l'elenco delle persone, c'è il blocco **«🔒 Chiusura del mese»** con le due tendine anno +
    mese e il pulsante rosso. ⚠️ Le tendine scrivono in **`as.year`/`as.month`**, gli stessi
    della scheda *Per mese*: cambiando mese qui, la scheda di un operatore si aprirà su quel
    mese. Voluto, così i due posti dicono la stessa cosa.
  - **Nella scheda dell'operatore** resta **solo l'avviso**, in sola lettura: «🔒 \<mese\>
    \<anno\> è CHIUSO per tutti gli operatori — Si riapre dalla schermata Operatori». Chi guarda
    il mese di una persona deve sapere se è chiuso; i due pulsanti non ci sono più.
  - ⚠️ **Le diciture dei pulsanti NON sono state toccate**: «🔒 Chiudi \<mese\> \<anno\>»,
    «🔓 Riapri mese», «Blocca le modifiche per tutti gli operatori» e la fascia rossa sono le
    stesse di prima, spostate. **Nuove** (scritte da Claude): il titolo «🔒 Chiusura del mese» e
    la riga «Si riapre dalla schermata Operatori».
  - **`toggleMonthLock` NON è stata toccata**: stessa conferma («CHIUDERE \<mese\> \<anno\> per
    TUTTI gli operatori?»), stessa scrittura, stesso `renderAdmin()` alla fine.
  - ⚠️ **Il blocco resta imposto solo dall'app, non dal database** — scelta già presa e
    **confermata da Christian il 06/11/2026** («va bene così») dopo che gli era stato scritto che
    chi avesse la pagina aperta da prima potrebbe ancora salvare. Le regole Firestore **non sono
    state toccate**.
  - **Provato in esecuzione** con una **finta Firebase** (`fo8/` + `lock8.cjs`, `lock8b.cjs`),
    **13 controlli su 13** più 5 di contorno: il blocco c'è nella home; il pulsante segue le
    tendine (Marzo · Agosto · Novembre · anno 2027); premendolo scrive davvero
    `locks/2026_11 {locked:true}`; compare la fascia rossa e «🔓 Riapri mese»; nella scheda
    dell'operatore l'avviso c'è e i **due pulsanti non ci sono più**; la riapertura dalla home
    riscrive `{locked:false}`. A **390px** la pagina non scorre di lato. **Zero errori di pagina.**
    ⚠️ **Non verificato con Firebase vero**: le prove girano con un finto database.
- 🎯 **DUE sistemi di massimali, e dalla rev 6 se ne usa UNO SOLO** (03/11/2026, dopo un caso
  reale: un tetto di 408 h sull'a.s. 2026/27 risultava «0 ore consumate» pur essendoci le ore).
  - **`svccaps` — quello buono**, menù *🎯 Attribuzioni (massimali e altro)*, pulsante
    **METTI UN TETTO**. Doc-id `<uid>__<serviceIdx>`: il tetto è agganciato **allo slot del
    servizio**, `calcConsumedForSvcCap` somma le ore di quello slot nei mesi del periodo
    (`scolMonths(y)` = set..ago, `civileMonths(y)` = gen..dic). Nessun confronto di testo.
  - **`caps` — quello vecchio**, era nella scheda dell'operatore, linguetta *Massimali*.
    `calcConsumedForCap` conta una riga solo se coincidono **tutti e cinque** i campi
    `mansione`, `sede`, `dettagli`, `comune`, `alunno`. ⚠️ Mansione e sede sono confrontate
    **lettera per lettera** (niente trim, niente minuscole), gli altri tre con trim+minuscole.
    Nel modulo Via/Comune/Alunno partivano **vuoti**: se nel foglio ore erano scritti, **vuoto ≠
    scritto** e il tetto non trovava nessuna riga → 0 ore, **senza dirlo**. È esattamente il caso
    del 03/11/2026.
  - **Rev 6**: il modulo «Aggiungi massimale» è stato **tolto** dalla scheda dell'operatore
    (scelta di Christian). Al suo posto un riquadro giallo che rimanda alle *Attribuzioni*.
    ⚠️ **Nessun dato cancellato**: i massimali `caps` già creati restano **visibili con il loro
    conteggio e con il pulsante Elimina**, così si possono smaltire. `calcConsumedForCap`,
    `loadCaps` e `delCap` sono **invariati**; `window.addCap` resta nel file ma **non è più
    richiamata da nessuna parte** (lasciata per non toccare i dati esistenti).
  - Se lo stesso lavoro finisce su **due slot diversi**, il tetto nuovo ne vede uno solo (il
    vecchio li sommava perché confrontava le scritte): in quel caso si vedono due righe uguali
    nelle Attribuzioni. 🚫 **CHIUSA il 09/11/2026: Christian ha risposto «non capita».**
    Non c'è niente da fare e **non va riproposta**.
- 🎯 **IL DIPENDENTE VEDE LE ORE CHE GLI RESTANO** (rev 7, 03/11/2026). Nuova collection
  **`residui`**, scritta **dall'app Dipendenti** e letta qui. Doc-id = `uid` dell'operatore,
  dentro **solo numeri** (`tetto`, `usate`, `restano`, `periodo`, `anno`, `aggiornato`): nessun
  nome, nessun dato personale — il documento è già il proprio.
  - Funzioni `loadResiduoAnnuo(uid)` e **`buildResiduoAnnuoPanel(uid)`**, chiamate in
    `renderMieiServizi` e `renderFoglioUnico`, **sopra** il pannello dei massimali per servizio.
    Se il documento non c'è, o le regole non sono ancora pubblicate, la funzione torna `""` e il
    riquadro **semplicemente non compare**: nessun errore a video.
  - ⚠️ **Sola lettura**: le regole non lasciano all'operatore nemmeno scrivere il proprio.
  - ✅ **REGOLE PUBBLICATE, VERIFICATO IL 07/11/2026**: Christian ha incollato in chat il testo in
    vigore nella console e risulta **identico carattere per carattere** a
    `regole-firestore/regole-residui-03nov26.rules` (96 righe, 5.028 byte). Rieseguito
    l'emulatore ufficiale **su quel testo**: **51 controlli su 51**, compresi «l'operatore legge
    il PROPRIO residuo» e «NON legge quello di un collega». ⚠️ Prima di quella pubblicazione la
    funzione non scriveva e il riquadro non compariva (misurato: 4 controlli negati).
  - ⚠️ Questo numero **non coincide** con il residuo dei massimali per servizio mostrato poco
    sotto: quello conta **solo le ore erogate**, questo conta anche **le assenze delle giornate
    erosive**. Misurano cose diverse, per scelta.
- **Leggibilità (rev 4, 31/10/2026)**: terzo blocco in fondo al `<style>`. Fuori dalla tabella
  del mese nessuna scritta resta sotto i 12,5px, i grigi chiari (#999/#ccc/#bbb) diventano
  `#4b5563` e la casella in cui scrivi ha un bordo blu ben visibile. ⚠️ **Dentro la tabella del
  mese non si tocca nulla**: provato il 31/10, alzando le misure lì dentro la tabella passa da
  **906px a 979px** e su telefono si scorre ancora di più; per questo ogni regola esclude i
  discendenti di `.tbl-wrap` con `:not(.tbl-wrap *)`. Non usare `font-size:revert` per rimettere
  le misure originali: azzera anche quelle scritte nell'attributo `style` e la tabella arriva a
  1170px (provato).
- **Telefono e tablet (rev 3)**: seconda sezione in fondo al `<style>`, dentro una
  `@media (max-width:900px)`. **D)** le caselle degli orari (`.ti`) e le tendine (`.sl`) del
  foglio crescono solo in **altezza** (40px e 36px): mai in larghezza, perché la tabella è già
  larga 906px. I bersagli sotto i 32px nella tabella passano da **405 a 33**. **F)** il riquadro
  giallo delle istruzioni (`.instr`) e i due cartelloni della schermata iniziale (`.homecard`)
  diventano più compatti: la home su telefono passa da 958px a 844px, cioè entra in uno schermo.
  Le misure di quei riquadri stanno negli attributi `style` scritti dal JavaScript, perciò qui
  — **e solo dentro quella media query** — servono gli `!important`.
  ⚠️ **NON togliere il `min-width` dei `.homecard`**: provato il 30/10/2026, senza quello i due
  cartelloni si affiancano su un telefono da 390px e il testo del primo viene **tagliato**.
  Per agganciare il foglio di stile sono stati aggiunti **tre soli attributi `class`** nel
  JavaScript (`instr` in `instrBox`, `homecard` sui due pulsanti della home): nessuna logica
  toccata, verificato confrontando il blocco `<script>` riga per riga.
- **Telefono e tablet (rev 2)**: in fondo al blocco `<style>` c'è una sezione marcata
  "TELEFONO E TABLET" con tre interventi di solo aspetto: la **colonna del giorno** (`.dc`/`.dn`
  e le prime due `th` del capo-tabella) è `position:sticky;left:0`/`left:22px`, così resta ferma
  mentre si scorre di lato; le celle bloccate hanno **sfondo proprio** per ogni tipo di riga
  (`we`, `fest`, `fe`, hover) — senza, il resto della riga scorrerebbe sotto e i testi si
  sovrapporrebbero; la `.revtag` si rimpicciolisce sotto i 900px. Inoltre il `<meta viewport>`
  non blocca più lo **zoom con due dita**.
  ⚠️ **Provato e NON funzionante**: bloccare in alto l'intero capo-tabella
  (`thead th{position:sticky;top:0}`). La tabella sta dentro `.tbl-wrap`, che ha
  `overflow-x:auto` e nessuna altezza: lo `sticky` verticale si àncora a quel contenitore, che
  non scorre in verticale, quindi non succede niente. Per ottenerlo servirebbe dare un'altezza
  fissa alla tabella, cioè cambiare il modo in cui scorre la pagina: non farlo senza richiesta.
- **Copia di prova con database finto**: Fogli ore si può far girare in locale sostituendo gli
  indirizzi delle librerie e aggiungendo `auth.useEmulator`/`db.useEmulator` subito dopo
  `const auth=firebase.auth(),db=firebase.firestore();`, con gli emulatori Firebase (auth 9099,
  firestore 8085). Si entra con un utente inventato e si semina un `timesheets` con
  `mansione`/`sede`/`comune` (senza quei campi il servizio risulta "non configurato"). È così
  che si provano le modifiche senza toccare i dati veri.
- **Regole di sicurezza Firestore**: copia versionata + prova automatica in
  **`regole-firestore/`** (vedi il suo `LEGGIMI.md`). Il 30/10/2026 l'emulatore ufficiale ha
  dimostrato **due falle nelle regole allora pubblicate**: in `timesheets` un operatore poteva
  scrivere e poi leggere il foglio ore di un collega; in `users` chiunque si registrasse poteva
  crearsi il documento con `role:"admin"`. **Entrambe CHIUSE lo stesso giorno**: il file
  `regole-corrette-30ott26.rules` passa 39 controlli su 39 **ed è il testo oggi pubblicato in
  console** (verificato rileggendo la linguetta Regole). **Le regole le pubblica Christian in
  console Firebase**, Claude non ha accesso: quando si toccano, aggiungere i nuovi controlli al
  test senza togliere i vecchi.
  Restano aperte per scelta: blocco mese (`locks`) e ruolo `disabled` non imposti dal database,
  creazione libera dei documenti `lightsheets`.
- 🔢 **ARROTONDAMENTO: usare SEMPRE `R2`, mai `Math.round(x*100)/100`** (da rev 5, 03/11/2026).
  Stesso difetto trovato da Christian in USOINT: `67,5 × 22,99` dentro la macchina vale
  `1551,8249999999998` e il vecchio modo lo buttava **giù** a 1551,82 invece di 1551,83 (succede
  quando il terzo decimale è esattamente 5). **`R2(v,dec)`** (sopra `normNome`) ripulisce con
  `toPrecision(12)`; messa in **14 punti**. `fmtDec` ora formatta il numero già ripulito (il
  vecchio `+Number.EPSILON` è rimasto, innocuo). ⚠️ Sui **negativi** l'arrotondamento è ora
  **simmetrico** (commerciale). Provate le funzioni in isolamento: 1.551,83 e 2,68, corrette.
- **Verifica prima del commit**: estrarre il blocco `<script>` inline e passarlo a
  `node --check`. Attenzione a non rompere apici/backtick nelle template string.
- 🔗 **IL CODICE OPERATORE: QUEST'APP NON CAMBIA** (11/11/2026, TR-03). Dalla **ver157/ver158**
  l'app **Dipendenti** assegna a ogni persona un codice di 4 caratteri e **aggancia una volta per
  tutte l'account di Fogli ore** (`dp.foUid` nei SUOI dati), così il collegamento fra le due app
  non dipende più dal **nome** scritto a mano in due anagrafiche diverse.
  - ⚠️ **Qui non è stato cambiato NIENTE**, e il divieto storico resta in piedi: Dipendenti
    continua a leggere `users` e `timesheets` in **SOLA LETTURA** e **non scrive niente** nei
    dati degli esterni. È la scelta di Christian dell'11/11/2026 («resta solo in Dipendenti»),
    presa fra le due possibili proprio per non toccare questo database.
    **Verificato in esecuzione: zero scritture** (`ver158.cjs`).
  - ⚠️ Di conseguenza **l'operatore esterno non vede e non scrive nessun codice**: per lui non
    cambia assolutamente nulla.
- **Non toccare senza richiesta esplicita**: ruoli e permessi, autenticazione, il blocco mensile
  (`locks`), i massimali (`svccaps`/`caps`), gli operatori light, nulla che riguardi i dati
  degli esterni.

## Regole di lavoro (valgono sempre)

1. **Le modifiche a questa app le fa Claude**, lavorando direttamente su questo repository.
   Decisione di Christian del 29/10/2026. NON usare altre chat per generare un `index.html`
   da caricare a mano.
2. **MAI caricare con "Add files via upload" un file preso dal computer**: sostituisce il file
   e cancella le aggiunte fatte qui. Se proprio serve, scaricare PRIMA la versione aggiornata
   da GitHub ("Download raw file"), modificare quella, poi ricaricarla.
3. **Lavorare sempre sul ramo `claude/integrated-app-feasibility-8d1wg0`**, mai direttamente su
   `main`. Si porta su `main` SOLO quando Christian lo chiede esplicitamente ("porta su main").
4. **Prima di committare: verificare che il codice compili** (vedi sotto, cambia per app).
   Non fidarsi dei test: il 28/10 un errore sul percorso dei dati era passato ai test ed è stato
   trovato solo rileggendo il codice.
5. **A ogni revisione: incrementare il numero di revisione mostrato nell'app** (vedi sotto).
   Serve a Christian per capire se sta guardando la versione aggiornata e non una copia in cache.
6. **Claude non viene avvisato dei caricamenti di Christian**: all'inizio di ogni sessione,
   verificare se il ramo è rimasto indietro rispetto a `main` e, se sì, riallinearlo PRIMA di
   lavorare. Non unire mai un ramo che non contiene tutto `main`: cancellerebbe lavoro di Christian.
7. **La pagina integrata** (`integrata/index.html` nel repo `rendicontazione-usoint`) apre i LINK
   LIVE delle app: quando si modifica questa app NON va aggiornata, si aggiorna da sé.
8. Rispondere in italiano, senza narrare i passaggi; chiedere il nulla osta (Nu*) prima di costruire.


## 9. REGOLA ANTI-DOCUMENTI-VECCHI (importante)

Un documento invecchia nell'istante in cui si cambia il codice. Quindi **ogni modifica a questa
app deve includere, NELLO STESSO commit**:

1. **l'incremento del numero di revisione** mostrato nell'app (e della data);
2. **l'aggiornamento di questo file `CLAUDE.md`**, se la modifica cambia qualcosa di ciò che
   descrive (modello dati, funzioni presenti, cose da non toccare, numero di revisione attuale);
3. **l'aggiornamento di `master.md`** (sta nel repo `rendicontazione-usoint`), che è il riepilogo
   generale del sistema.

Non rimandare: una modifica committata senza aggiornare questi tre punti lascia la
documentazione che mente, ed è peggio di non averla. Se Christian chiede una modifica e questi
aggiornamenti non sono stati fatti, farli prima di dire che il lavoro è finito.

## 10. COMANDO PERMANENTE DI CHRISTIAN (dato il 30/10/2026)

Vale per **ogni** creazione o modifica di questa web app, in questa e in tutte le chat future.
Vale insieme alle regole 1-9 sopra; dove ci fosse attrito, prevale ciò che Christian dice in
chat per ultimo.

### 10.0 Ruolo da assumere

Comportarsi come un **ingegnere software senior responsabile anche del controllo qualità e della
stabilità dell'intero progetto**, non come chi scrive una toppa.

Prima di intervenire: analizzare il codice esistente, la struttura dell'applicazione, le
funzionalità disponibili e le dipendenze tra i componenti; individuare quali parti potrebbero
essere influenzate dalla modifica; **conservare una copia ripristinabile della versione
funzionante**.

Applicare **esclusivamente** le modifiche richieste, nel modo più circoscritto possibile. Tutto
ciò che non è direttamente interessato dalla richiesta resta **esattamente com'è**: funzionalità,
interfaccia grafica, testi, pulsanti, menù, procedure, permessi, dati, database, collegamenti,
integrazioni, calcoli, esportazioni e qualsiasi altro comportamento già esistente. Non
eliminare, semplificare, riscrivere o modificare parti funzionanti per comodità, per preferenze
personali o per rendere il codice apparentemente più pulito. **Non introdurre miglioramenti non
richiesti.**

Dopo ogni modifica non basta verificare che la novità funzioni: va controllato meticolosamente
che **tutto il resto continui a funzionare come prima**. Confrontare la nuova versione con la
precedente, esaminare le differenze nel codice, verificare le conseguenze indirette e cercare
attivamente regressioni: funzioni scomparse, pulsanti che non rispondono, procedure interrotte,
dati persi o alterati, problemi di compatibilità, modifiche accidentali.

Eseguire tutti i test tecnici e funzionali disponibili e pertinenti: compilazione, console,
interfaccia, navigazione, persistenza dei dati, database, integrazioni. Ripetere anche i test
delle funzionalità preesistenti che la modifica potrebbe avere toccato, anche solo
indirettamente. Se si trova un errore: correggerlo e **ripetere** i controlli prima di
considerare concluso il lavoro. Quando possibile, provare la nuova versione in un ambiente di
prova prima di pubblicarla.

Mantenere una cronologia delle versioni e un punto di ripristino funzionante prima di ogni
intervento. **Non sovrascrivere l'unica versione funzionante** e non eseguire operazioni
distruttive sui dati senza averne verificato le conseguenze e predisposto le protezioni.

Al termine, comunicare con precisione: cosa è stato modificato, quali controlli sono stati
eseguiti, quali test superati, quali funzionalità preesistenti verificate, quali errori,
limitazioni o controlli restano aperti. **Non dichiarare mai eseguito un test che non è stato
realmente effettuato** e non affermare che tutto funziona senza verifiche sufficienti a
sostenerlo. Se mancano gli strumenti, i dati o l'ambiente per controllare qualcosa, **dirlo
esplicitamente**: una valutazione teorica del codice non sostituisce una verifica reale.

> **Regola fondamentale**: la nuova versione deve essere identica alla precedente in ogni
> aspetto, salvo le modifiche espressamente richieste e le conseguenze strettamente necessarie
> per realizzarle. La priorità assoluta è evitare regressioni, perdite di funzionalità e perdita
> di dati. Il lavoro non è concluso perché la modifica "sembra funzionare": è concluso dopo tutti
> i controlli concretamente possibili, risolti gli errori trovati e dichiarati i limiti delle
> verifiche.

### 10.1 Sicurezza dei dati e recuperabilità — priorità n. 1

- **Mai salvataggio automatico**: salvataggio sempre e solo manuale (💾), con avviso alla
  chiusura se ci sono modifiche non salvate.
- Il salvataggio deve **confermare visibilmente la riuscita** e segnalare con un errore evidente
  quando **fallisce** (localStorage può essere pieno o disattivato in navigazione privata):
  "salvato" non deve mai essere una bugia silenziosa.
- Funzione **Backup (esporta JSON)** e **Import** presenti in ogni app fin dalla ver1.
- Ogni backup JSON porta un **numero di versione dello schema dati**. All'import: prima
  validare, poi — solo se valido — sovrascrivere; se l'import fallisce a metà, i dati correnti
  non si toccano. Se lo schema del backup è più vecchio dell'app: adattarlo o avvisare, **mai
  reimportare alla cieca**. È il punto più fragile, perché il modello dati cambia tra versioni.
- **Conferma esplicita su ogni eliminazione** di dati (progetto, voce, persona, fattura, riga,
  cella non vuota): nessuna cancellazione a secco.
- **Nessun dato personale** (nomi di minori, codici fiscali, dati del personale) in app
  pubblicate su GitHub Pages senza protezione: Pages è pubblico e leggibile da chiunque. Se
  serve il cloud: Firebase **sempre con regole di accesso ristrette**, mai database aperto (la
  config nel file pubblico è visibile a tutti).
- Il sync cloud (Firebase) è lo **stato corrente, non uno storico**: i backup JSON periodici
  restano indispensabili come punti di ripristino.
- **Export Excel stilizzato** (xlsx-js-style) sempre disponibile, con autore nei metadata.

### 10.2 Regole di codice che evitano rotture (imparate sul campo)

- **Sintassi vietata**: `catch{}` senza parametro (usare sempre `catch(e)`); doppio attributo
  `style` sullo stesso elemento JSX; `toLocaleString` (usare sempre `grp()` manuale per i
  separatori italiani).
- Formattazione numerica ed euro **sempre con le funzioni interne**, mai affidarsi al locale del
  browser — sia in uscita sia in entrata: l'utente scrive "1.234,56" e il parsing deve capirlo.
- **React, contro i bug "non si aggiorna"**: mai mutare lo stato direttamente (sempre una nuova
  copia); nelle liste `key` stabili e uniche, **mai l'indice dell'array**.
- **Verifiche obbligatorie prima di ogni consegna**: compilazione Babel; parentesi bilanciate
  (graffe, tonde, quadre); `node --check` sul JS estratto; test runtime
  (Puppeteer/Playwright) sui dati reali — non solo "sembra giusto".
- **Casi limite da provare sempre**: campo vuoto; doppio tocco/click; numeri negativi o zero;
  testo lunghissimo; lista vuota; import di un file corrotto.

### 10.3 Workflow con Christian (blindato)

- **Nulla osta esplicito** prima di generare o consegnare qualsiasi `index.html`, con
  **anteprima (PNG) mostrata prima**.
- Si modifica solo ciò che è stato chiesto: nessun effetto collaterale, nessun "miglioramento"
  non richiesto. Se una modifica richiesta rischia di rompere qualcosa di esistente: **avvisare
  prima** di procedere.
- Domande di chiarimento brevi sui punti ambigui o complessi; risposte dirette sulle cose ovvie.
- Le **decisioni storiche restano valide** finché non le cambia Christian. Tenere un breve
  registro "decisioni prese e idee scartate" e non riproporre ciò che è già stato scartato.
- **Non narrare i passaggi operativi in chat**: solo una riga di sintesi con ciò che serve a
  Christian (domande, cose che quadrano, cose che non quadrano, cosa NON è stato gestito).

### 10.4 Architettura e persistenza

- **Single-file HTML** (tutto in un `index.html`), pubblicato su GitHub Pages (`spazioireos`),
  fatto salvo il vincolo sui dati personali del punto 10.1.
- **React 18 + Babel standalone** per le app complesse; **vanilla HTML/JS** per quelle semplici,
  rispettandone i vincoli (es. no-ES6 su OPOC / Collaboratori).
- Persistenza: `localStorage` + sync Firebase dove serve l'accesso multi-dispositivo;
  `localStorage` + export/import dove basta.

### 10.5 Convenzioni su file e versioni

- Nome file: `[descrizione] - ggMMMaa - verN - HH.MM.ext` (mesi italiani minuscoli, ora di Roma,
  senza underscore).
- Autore nei metadata sempre **"Christian"** (decisione di Christian del 20/11/2026: «2, Christian»; prima qui c'era «Christian Canonica»); veri file Office, mai testo camuffato;
  elenchi nominativi in **STAMPATELLO**.
- **Versioni sequenziali, mai saltate**, ognuna verificata. Prima di un cambiamento grosso
  Christian fornisce la versione attuale stabile come punto di salvataggio, per poter tornare
  indietro; se chiede di ripartire da una versione precedente, va recuperata **per numero**,
  senza rifare da capo.
- Anteprima prima di ogni modifica visiva; dopo la creazione, verificare che il file sia
  leggibile, non corrotto, > 0 byte e scaricabile.

### 10.6 UX e leggibilità (app gestionali)

- **Celle editabili sempre giallino con bordo ambra**: segnale visivo immediato di cosa si può
  modificare.
- **Spaziature compatte, sempre** (regola permanente di Christian, 03/11/2026): imbottiture e
  distanze strette — riquadri ~9px, blocchi ~8px, griglie ~6px — così sullo schermo ci sta più
  roba e si scorre meno. ⚠️ Si stringono **gli spazi**, non i comandi: l'altezza di caselle e
  pulsanti NON si riduce (restano comodi da centrare col dito) e nessuna scritta scende sotto i
  12,5px fuori dalle griglie dense.
- Struttura chiara e intuitiva, palette coerente, distinzioni a colpo d'occhio (colori per anno,
  badge di stato, semafori); **intuitiva come se la usasse un ragazzo preadolescente da
  telefono**.
- Terminologia di dominio corretta e, dove serve generalità, neutra (es. "Committente" invece di
  "Comune").
- 🔴 **LE DICITURE NON SI TOCCANO** (regola permanente di Christian, 03/11/2026: «non devi toccare
  le diciture, furono da me scelte»). Titoli, etichette, nomi dei pulsanti, voci dei menù, testi
  delle schermate: **le parole restano quelle**, maiuscole comprese. Una passata grafica cambia
  **colori, misure, spazi e disposizione**, non il testo. Se una dicitura sembra sbagliata o
  rimanda a qualcosa che non esiste più: **segnalarla a Christian e aspettare**, non correggerla
  di propria iniziativa.
- Alla consegna: spiegare **in parole semplici (12\*)** cosa fa ogni pulsante, così Christian
  verifica che corrisponda a ciò che voleva.

### 10.7 Continuità tra sessioni

- `master.md` di progetto per il passaggio a nuove chat, con prompt di ripartenza (obiettivo,
  punto raggiunto, decisioni, prossimi passi).
- Backup strutturato quando ci si avvicina al limite della conversazione.

### 10.8 Controllo cumulativo delle versioni e divieto di consegna non verificata

- A ogni nuova versione: **mantenere e aggiornare un registro cumulativo** delle funzionalità
  esistenti, delle decisioni progettuali, dei bug corretti e dei test di regressione già
  definiti. Non perdere né sostituire i controlli delle versioni precedenti: ogni modifica
  **aggiunge** i nuovi test necessari e **ripete** quelli pertinenti già esistenti.
- Prima di consegnare: confrontare il risultato con l'ultima versione stabile, verificare tutte
  le differenze e accertarsi che **nessuna** funzionalità, formula, regola di calcolo, dato,
  campo, pulsante, procedura o comportamento preesistente sia stato eliminato o alterato senza
  autorizzazione esplicita di Christian.
- Per ogni controllo distinguere chiaramente: **test eseguito e superato**, **test eseguito e
  fallito**, **test non eseguito**, **verifica soltanto teorica**. Una compilazione riuscita
  **non** è prova che l'applicazione funzioni.
- Se un test obbligatorio fallisce, se esistono regressioni note o se manca una verifica
  essenziale: **non dichiarare la versione pronta per la pubblicazione**. Correggere e ripetere i
  controlli; se non è possibile, consegnare solo una versione **esplicitamente indicata come non
  verificata**, senza presentarla come stabile.
- Prima di ogni modifica conservare un riferimento certo alla versione stabile precedente e
  garantire una procedura di ripristino. **Non sovrascrivere tale riferimento.** Dopo ogni
  correzione ripetere anche i test pertinenti, perché la soluzione di un problema non ne
  introduca un altro.
- La conformità a queste regole si dimostra con **controlli effettivi e risultati documentabili**,
  non con dichiarazioni.

### 10.9 STANDARD GRAFICO E DI STAMPA DEI REPORT EXCEL (Christian, 12/12/2026: «3, tutto salvo diverse disposizioni mie precedenti»)

Vale per **ogni** report Excel prodotto dalle app (anche quando deriva da altri documenti o gestionali), salvo diverse
disposizioni di Christian, **da verificare ogni volta**. Ogni file deve essere già pronto da stampare in A4, senza ritocchi:

1. **Formato**: A4, verticale o orizzontale secondo la forma dei dati.
2. **Adattamento**: una pagina in larghezza (`fitToWidth 1`, altezza libera), senza colonne tagliate né fuori margine;
   **non** comprimere troppo il testo (se servirebbe, si rivedono larghezze e colonne).
3. **Grafica**: impaginazione professionale e ordinata, colori sobri ma distintivi, intestazioni evidenziate, righe
   alternate dove aiutano, gerarchia chiara (gruppi, subtotali, totale).
4. **Leggibilità**: caratteri leggibili e coerenti, larghezze adeguate, testi allineati, a capo nelle celle quando serve.
5. **Struttura**: titolo, sottotitolo, data di riferimento, sezioni riepilogative quando utili.
6. **Stampa**: margini adatti, area di stampa, centratura orizzontale, **intestazioni ripetute** su ogni pagina, piè di
   pagina con «Pagina N di M».
7. **Numeri e date**: formati coerenti per date, importi (€ con due decimali), percentuali e totali; numeri veri, non testo.
   **Date dentro i file in gg/mm/aa** e **importi sempre in € con due decimali**, per poterli ordinare (kng di Christian, punto 8,
   12/12/2026: «salvo mia diversa disposizione»).
8. **Controllo finale obbligatorio**: generare il file e verificarne **l'anteprima di stampa / il PDF** (al banco:
   LibreOffice → PDF, `pdfinfo` e immagine delle pagine): niente pagine vuote, righe spezzate male, colonne troncate o
   testo illeggibile.

**Come si fa (dal 12/12/2026)**: la libreria Excel usata finora dalle app (SheetJS / xlsx-js-style) **non sa scrivere le
impostazioni di stampa** (A4, adatta a una pagina, intestazioni ripetute). I report nuovi o rifatti usano **ExcelJS 4.4.0**,
caricata da jsDelivr **solo quando si preme il pulsante** (`xa4Carica`), con il modulo comune **`xa4Report` / `xa4Foglio`**
(stesso codice in ogni app, ES5). Al banco comune la libreria è servita in `lib/exceljs.js` (`prepara-comune.sh`, `localizza.py`).
Autore nei metadati sempre «Christian»; nomi dei file come al §10.5. Primo report fatto così: Fogli ore rev 37
(«Report ore light», «Filtri ore light»). Gli altri Excel delle app vanno adeguati uno per uno (decisione di Christian: «tutto»).

### 10.10 VERIFICA D'IMPATTO SULL'ECOSISTEMA E TRACCIABILITÀ DEI FLUSSI (Christian, 27/12/2026: «Sì, anche nei CLAUDE.md»)

Vale per **ogni** modifica, anche piccola, e anche quando non si richiama la Skill `collauda-gestionale-integrato` (sezione 16 della
versione 2, 27/12/2026). Principio: **non correggere un problema locale rischiando di crearne tre altrove.**

**A. Prima di modificare** una funzione, una collection, un documento, un campo, una chiave del `localStorage`, un'API, una regola
Firestore, la libreria comune o una procedura, Claude ricostruisce e scrive (nel messaggio del commit o nella documentazione della prova)
una **scheda d'impatto**:
1. **chi usa l'elemento**: ricerca testuale in **tutti e sette** i repository (Fogli ore, Collaboratori, Dipendenti, Rendicontazione
   progetti e pagina integrata, Anagrafiche, Titolari P.IVA) del nome del campo, della chiave, della collection, della funzione, anche
   dentro nomi composti (`'timesheets/'+uid+…`, prefissi `spazioireos_opoc…`, `usoint…`);
2. **chi ne dipende anche indirettamente**: catene come Fogli ore → Dipendenti → Rendicontazione (ore → `cedOre` → ore lavorate),
   Anagrafiche → Dipendenti/Collaboratori/USOINT (dati, legami, codici), Dipendenti → `residui` → Fogli ore, tutte le app → `registro`
   e `spazioireos_errori` → pagina integrata;
3. **quali processi possono cambiare**: chiusura del mese, residui, ore a cedolino, report paghe, backup e ripristino, registro;
4. **quali verifiche ripetere**: le prove dell'app modificata **e** quelle delle app che leggono o scrivono l'elemento (anche se il loro
   codice non cambia), le prove dei collegamenti (`rendicontazione-usoint/collaudo/interconnessioni/ic-*`) e, se cambiano le regole, le prove
   sull'emulatore (`regole-firestore/`);
5. **compatibilità**: con i dati già salvati, con i backup vecchi, con le versioni delle altre app oggi su `main`, con chi ha ancora aperta la
   versione precedente, con la sessione Firebase condivisa e il `localStorage` comune a tutte le app (stessa origine `spazioireos.github.io`).
   Esito: **compatibile**, **compatibile con condizioni** (es. «va su `main` insieme a …», «prima le regole, poi il codice») oppure
   **non compatibile** → fermarsi e chiedere a Christian.

Impatto **trasversale** (elemento letto o scritto da più app, archivio comune, regola, libreria, identificativo come nome, codice operatore,
`foUid`, `anaId`, legami): serve sempre il nulla osta, anche se la modifica di codice è piccola. Regole fisse: campi nuovi facoltativi; non
rinominare, togliere o cambiare significato a un campo letto da altre app senza fase di transizione; una versione pubblicata della libreria
comune non si modifica (si fa `comune/vN+1`); prima chi legge il formato nuovo, poi chi lo scrive; dichiarare quando più versioni devono
andare online insieme.

**B. Tracciabilità dei flussi.** Per i flussi fra app Claude deve saper ricostruire un'operazione dall'origine alla destinazione e dire
**dove si è interrotta**: scritto (archivio di origine, registro delle modifiche) → trasmesso (salvataggio nel cloud, coda
`spazioireos_registro_attesa`, registro degli errori `spazioireos_errori` / `fo_errlog`) → ricevuto (lettura riuscita, copia non scaduta) →
abbinato (nome, codice, `foUid`, `anaId`, elenchi dei non abbinati) → elaborato (una volta sola?) → salvato → mostrato (filtri, periodo,
versione in cache). Alla domanda «perché un dato inserito in un'app non compare nell'altra?» si risponde con: primo punto in cui
l'atteso diverge, evidenza, causa, rimedio, prova che lo dimostra; ciò che non si può osservare si dichiara NON VERIFICATO.
Le doppie elaborazioni (doppio clic, riprova automatica, coda rimandata, import ripetuto) si controllano sempre.
Se in un flusso critico manca un punto osservabile, Claude lo segnala e lo propone come miglioramento, senza realizzarlo senza nulla osta.

## 11. SALVARE SPESSO E TENERE LE PROVE NEL REPOSITORY (Christian, 19/11/2026: «Nu\* 1 e 2», «3: ok repository privato» → poi Google Drive)

Il contenitore in cui lavora Claude è temporaneo e può essere ricreato in qualunque momento (è successo fra il
15 e il 19/11/2026: si sono persi una versione non salvata, il banco di prova, gli script di collaudo e i
backup di prova). **Resta solo quello che è su GitHub.** Quindi:

1. **Dopo ogni pezzo finito: commit e push sul ramo di lavoro**, anche se il lavoro non è concluso (lo si
   dichiara nel messaggio del commit). `main` resta intoccato finché Christian non dice «porta su main».
2. **Script di collaudo, generatore del banco e dati di prova INVENTATI stanno in `collaudo/`** di questo
   repository (vedi `collaudo/LEGGIMI.md`). Il repository è pubblico: lì **niente dati veri**.
   `collaudo/.strumenti/`, `collaudo/.banco/` e `collaudo/out/` non si salvano (si ricostruiscono).
3. **I dati veri** (backup JSON, cedolini, LUL) stanno **solo nella cartella PRIVATA di Google Drive
   «Dati collaudo Spazio Ireos»** dell'account spazioireos (Christian, 19/11/2026: «Alternativa al repository?» →
   Drive → «Nu\*»; il repository privato non si poteva creare: permesso negato). Claude la legge e ci scrive con
   lo strumento Google Drive; scaricati, i file si tengono solo nello scratchpad della sessione. Primo file: il
   backup di Dipendenti del 19/11/2026 (ver181, 07.10), riletto identico byte per byte dopo il caricamento.
   Non copiarli mai nei repository pubblici, né nei file di `collaudo/`, né in CLAUDE.md o master.md.
4. **Copia delle app nel Drive** (Christian, 19/11/2026: «Tutte le app create possono essere inserite sul drive?» →
   «Nu\*»). Nella sottocartella **«Copie delle app»** di «Dati collaudo Spazio Ireos» c'è una copia di ogni
   `index.html` (le quattro app e la pagina integrata), con il nome «App ‹nome› - ggmmmaa - ‹versione› - HH.MM.html».
   ⚠️ **È solo una seconda rete di sicurezza**: da Drive le app **non funzionano** (Drive non fa girare pagine web,
   e Firebase accetta solo spazioireos.github.io). La fonte resta GitHub.
   🔁 **A ogni nuova versione salvata su GitHub, Claude carica nel Drive la copia nuova** (e la rilegge per
   controllare che sia identica); le copie vecchie restano. Prima copia: 19/11/2026 alle 07.41 — Fogli ore rev 17,
   Collaboratori rev 20, Dipendenti ver182 (ramo di lavoro) e ver181 (quella pubblicata, «PUBBLICATA» nel nome),
   USOINT ver138, pagina integrata rev 6.
5. 🔀 **Dal 25/12/2026 il Drive è quello di christianmnop@gmail.com** (Christian, 24-25/12/2026: «Possiamo agire sul drive di
   christianmnop@gmail.com anziché su spazioireos@gmail.com?» → ricollegato lo strumento Google Drive → «Per ora metti su
   christianmnop@gmail.com»). Lo strumento Google Drive di Claude è collegato a **un solo account** e ora è christianmnop.
   Nel suo Drive c'è una cartella nuova **«Dati collaudo Spazio Ireos»** con la sottocartella **«Copie delle app»**: lì
   vanno da adesso le copie delle app (prima copia 25/12/2026 alle 08.04: Fogli ore rev 48, Collaboratori rev 44, Dipendenti
   ver253, USOINT ver191, pagina integrata rev 21, Anagrafiche rev 16, Titolari P.IVA rev 13). ⚠️ La cartella vecchia con lo
   stesso nome resta nel Drive di **spazioireos** con i backup veri (Dipendenti, cedolini, prospetti, modelli Word) e le copie
   di prima: **Claude non la vede più** finché Christian non la condivide con christianmnop o non carica lì i file che
   servono (per esempio per «V bp\*»). Le copie vecchie di spazioireos Claude non le può più cestinare. I pulsanti di backup
   nelle app (Collaboratori, pagina integrata) usano l'account con cui si entra nel browser: non cambiano.
