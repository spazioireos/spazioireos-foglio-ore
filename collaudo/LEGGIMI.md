# Collaudo

Qui vanno gli script di prova di quest'app e quello che serve a ricostruire il banco (stesso schema di
`ore-mensili-dipendenti/collaudo/`): il contenitore in cui lavora Claude può essere ricreato in qualunque
momento e resta solo quello che è su GitHub.

**Solo dati INVENTATI**: il repository è pubblico. I dati veri stanno nella cartella privata di Google Drive «Dati collaudo Spazio Ireos».

Gli script delle revisioni precedenti sono andati persi con il contenitore il 15-19/11/2026: vanno
ricostruiti qui la prossima volta che si tocca quest'app.

## Script del collaudo di Livello A del 19/11/2026 (rev 17)

Girano sul banco comune con finta Firebase (`rendicontazione-usoint/collaudo/comune`, porta 8340).
`fo-a00-comune.cjs` è il modulo comune; esiti in `collaudo/out/` (non si salva).

| script | esito sulla rev 17 |
|---|---|
| `fo-a01-accesso.cjs` | 25/27 |
| `fo-a02-ore-bande.cjs` | 32/33 |
| `fo-a03-admin.cjs` | 33/38 |
| `fo-a04-grafica.cjs` | 50/50 |
| `fo-a05-servizi-unico-light.cjs` | 18/22 |
| `fo-a06-limiti.cjs` | 5/10 |
| `fo-a07-quadri.cjs` | 8/8 |

I falliti sono difetti preesistenti segnalati a Christian, o limiti dichiarati della finta Firebase.

## Rev 18 (19/11/2026): `fo-rev18.cjs` e la batteria rieseguita

`fo-rev18.cjs` prova le cinque correzioni della rev 18 con il **confronto diretto** sulla rev 17
congelata, che va servita dal banco in `/fo17/index.html` (copia della rev 17 passata da
`rendicontazione-usoint/collaudo/comune/localizza.py`):

```bash
git show 902ea1b:index.html > /tmp/fo17.html     # la rev 17
python3 ../rendicontazione-usoint/collaudo/comune/localizza.py /tmp/fo17.html \
        ../rendicontazione-usoint/collaudo/comune/.banco/fo17/index.html
PORTA=8341 node collaudo/fo-rev18.cjs              # 41/41 sulla rev 18
```

`fo-a00-comune.cjs` esporta ora `REV`, letta dalla costante `FO_REV` del file dell'app: A01 e C14
non invecchiano più a ogni revisione.

| script | rev 17 | rev 18 |
|---|---|---|
| `fo-a01-accesso.cjs` | 25/27 | 25/27 |
| `fo-a02-ore-bande.cjs` | 32/33 | 33/33 |
| `fo-a03-admin.cjs` | 33/38 | 35/38 |
| `fo-a04-grafica.cjs` | 50/50 | 50/50 |
| `fo-a05-servizi-unico-light.cjs` | 18/22 | 19/22 |
| `fo-a06-limiti.cjs` | 5/10 | 10/10 |
| `fo-a07-quadri.cjs` | 8/8 | 8/8 |
| `fo-rev18.cjs` | — | 41/41 |

## Rev 19 (19/11/2026, IN ANTEPRIMA): `fo-rev19.cjs` — chiusura obbligatoria del mese

`fo-rev19.cjs` simula la data del dispositivo con `page.clock.setFixedTime` (1/12/2026, 19/11/2026,
2/11/2026, 4/1/2027) e prova il riquadro di chiusura per esterni, dipendenti (`residui/<uid>` con
`dip:true`), editor, viewer, admin, la linea caduta, il doppio clic, la riapertura dell'admin e la
grafica a 390 e 1280px, con il **confronto diretto** sulla rev 18 congelata servita in `/fo18/`:

```bash
git show 352dc95:index.html > /tmp/fo18.html     # la rev 18
python3 ../rendicontazione-usoint/collaudo/comune/localizza.py /tmp/fo18.html \
        ../rendicontazione-usoint/collaudo/comune/.banco/fo18/index.html
PORTA=8341 node collaudo/fo-rev19.cjs              # SCATTI=<cartella> salva le anteprime PNG
```

| script | rev 18 | rev 19 |
|---|---|---|
| `fo-a01-accesso.cjs` | 25/27 | 25/27 |
| `fo-a02-ore-bande.cjs` | 33/33 | 33/33 |
| `fo-a03-admin.cjs` | 35/38 | 35/38 |
| `fo-a04-grafica.cjs` | 50/50 | 50/50 |
| `fo-a05-servizi-unico-light.cjs` | 19/22 | 19/22 |
| `fo-a06-limiti.cjs` | 10/10 | 10/10 |
| `fo-a07-quadri.cjs` | 8/8 | 8/8 |
| `fo-rev18.cjs` | 41/41 | 41/41 |
| `fo-rev19.cjs` | — | 41/41 |

## Rev 22 (27/11/2026, su `main` dal 27/11/2026)

`fo-rev22.cjs` prova le colonne nuove della «Vista d'insieme» (ordinarie, indirette, giorni lavorati, permessi, dove si svolge il
servizio) con il confronto diretto sulla rev 21 congelata in `/fo21/`; `FO_PNG` salva l'anteprima. Esito: **10/10**. Batteria sulla rev 22: a01 27/27 · a02 33/33 · a03 38/38 · a04 50/50 · a05 22/22 ·
a06 10/10 · a07 8/8 · rev18 41/41 · rev19 41/41.

- `fo-rev23.cjs` (rev 23, 29/11/2026): il 4 ottobre festivo solo dal 2026 (4/10/2025 normale, 2026 e 2027 festivi, altre festività invariate). Confronto con la rev 22 in `/fo22/`. **6/0** (dalla rev 24 la targhetta attesa si legge da `FO_REV`).

## Audit integrale del 29/11/2026 (rev 23 → rev 24)

| script | che cosa prova | esito sulla rev 24 |
|---|---|---|
| `fo-audit-tour.cjs` | tutte le schermate (login, lavoratore, lavoratore nuovo, editor, visualizzatore, 12 dell'admin) a 360 · 390 · 768 · 1280px: scorrimento laterale, scritte < 12,5px, elementi fuori schermo, comandi < 32px (solo elencati), foto in `out/tour/` | **104/104** (rev 23: 100 + 4 parziali, Anno civile/scolastico a 405px) |
| `fo-audit-b-telefono.cjs` | Collaudo B: lavoratore a 390×844 con tocco, dall'accesso all'autorizzazione, con conteggio dei passi, orari impossibili, fascia incompleta/rovesciata, sovrapposizione, linea caduta, doppio tocco, uscita e rientro | rev 24: 18/0 + 3 parziali (i difetti poi chiusi dalla rev 25) · **rev 25: 22/0** (B08/B12 ora pretendono il rosso; B17a: autorizzazione rifiutata finché i giorni non sono sistemati, poi si sistemano col tocco e si autorizza) |
| `fo-audit-a-admin.cjs` | Collaudo A: admin a 1280 e 390px con 35 operatori: trovarne uno, totale contro un ricalcolo a mano, anomalie, riapertura, blocco/sblocco del mese, Excel e backup JSON scaricati e letti, visualizzatore | rev 24: 21/0 + 5 parziali · **rev 25: 26/0** (A04 legge il riquadro «Orari da sistemare») |
| `fo-rev24.cjs` | le tre correzioni della rev 24, confronto con la rev 23 in `/fo23/` | **16/0** |
| `fo-rev25.cjs` | le risposte di Christian all'audit (fasce a metà/rovesciate e motivo obbligatorio con blocco di autorizzazione e chiusura, centesimi per admin e visualizzatore, istruzioni chiuse sul telefono, ricerca e scheda su due righe, comandi da 40px, nome con permesso negato, «Elimina servizio» con un mese chiuso), confronto con la rev 24 in `/fo24/` | **27/0** |
| `fo-rev26.cjs` | «✔ Chi ha autorizzato» nella Vista d'insieme (mese: contatori e righe; anno: griglia persona × mese col lucchetto; tocco che apre il foglio; solo lettura), confronto con la rev 25 in `/fo25/` | **21/0** |
| `fo-rev27.cjs` | al dipendente si ricorda la risposta data chiudendo il mese (sì col «+» blu elettrico, no, esterno senza riga; foglio e foglio unico), confronto con la rev 26 in `/fo26/` | **17/0** |
| `fo-rev28.cjs` | quadratura dei centesimi: Quadro civile e scolastico (mesi = ANNO) e anno civile dell'operatore (mesi = Totale, servizi = mese), ore tonde invariate, confronto con la rev 27 in `/fo27/`, 390px | **11/0** |
| `vfa-unit.cjs` | V Formule App: le formule estratte dal file vero (`vfa-estrai.cjs`) contro un ricalcolo indipendente in minuti; e le stesse ore lette da Dipendenti e Collaboratori; elenco informativo degli orari non validi letti in modo diverso | **13/0** |
| `vfa-festivita.cjs` | F1 dell'audit del 10/12/2026: festività di Fogli ore (`isHoliday`) e di Dipendenti (`festivitaSet`, `festivitaDip`) estratte dai file veri e confrontate giorno per giorno 2020-2040 fra loro e con un riferimento indipendente (date di Pasquetta note); 4 ottobre solo dal 2026, niente domenica di Pasqua, eccezione dichiarata del 7/12 «fuori Milano» solo in Dipendenti. Serve la cartella `ore-mensili-dipendenti` accanto. Prova di mutazione: cambiando il 4/10 o il 7/12 in una delle due app cade | **8/0** (7.671 giorni) |
| `vfa-e2e.cjs` | V Formule App: i totali mostrati (Quadri, Per mese, Anno civile, Vista d'insieme, Attribuzioni, Excel, foglio unico, totale del giorno) contro il ricalcolo, dati inventati a caso con seme fisso; dalla rev 28 i mesi dei Quadri si confrontano con la quadratura ricalcolata e devono sommare all'ANNO | **13/0** |
| `vfa-reale.cjs <backup>` | V Formule App sui DATI VERI (nessun dato nello script): ore del giorno di Fogli ore, Dipendenti e Collaboratori contro un ricalcolo in minuti, totale del mese per persona (servizi sommati, assenze una volta), orari non validi. Sul backup del 01/12/2026 (998 giorni, 60 persona-mese) | **6/0** |

Regole Firestore: vedi `../regole-firestore/audit-regole.mjs` (casi in più dell'audit).

## Rev 29 (03/12/2026, O1 del collaudo integrato: «Ok O1»)

`fo-rev29.cjs` (confronto con la rev 28 in `/fo28/`: si costruisce con `localizza.py` dalla rev 28): dipendente che ha autorizzato tutti i
servizi senza rispondere sul completamento → 🟡 «manca la risposta sul completamento»; esterno, mesi prima di novembre 2026, risposta data,
mese chiuso e mese bloccato restano 🟢. **23/0**.

## Rev 30 (03/12/2026, vista ridotta dell'admin: solo i giorni compilati)

`fo-rev30.cjs` (confronto con la rev 29 in `/fo29/`: si costruisce con `localizza.py` dalla rev 29): pulsante «🔍 Solo i giorni compilati» nella linguetta «Per mese» della
scheda dell'operatore; righe mostrate solo per i giorni con dati, totali invariati, nota sotto la tabella, scelta ricordata (`fo_soloComp`), cambio mese,
ricaricamento, lavoratore col foglio intero, 1280 e 390px, 0 scritture, 0 errori. **23/0**.

## Fogli ore rev 36 (12/12/2026)

`fo-rev36.cjs` (banco comune 8340; confronto con la rev 35 in `/fo35/`, che si costruisce con `localizza.py` dalla rev 35): importi e note per anno
scolastico negli operatori light, riga dell'editor e scheda «Modifica ore» dell'admin. Esito **27 / 0**. Sulla rev 36: `fo-a01`…`a07`, `fo-rev32`,
`fo-rev33`, `fo-rev35` (S01 legge la targhetta dal file: attesa aggiornata, non aggirata), `vfa-unit`, `vfa-e2e` a zero falliti.

## Rev 37 (12/12/2026): `fo-rev37.cjs`

Operatori light dell'editor: «💾 Salva le ore» e stato del salvataggio, avviso uscendo («Esci», chiusura della pagina), «📥 Report excel» e «🔎 Filtri»,
Report excel nello standard A4 (ExcelJS) con importi e note, importi e note nella Stampa A4. Confronto con la rev 36 servita in `/fo36/`
(`localizza.py` della rev 36 in `comune/.banco/fo36/index.html`). Serve **ExcelJS** al banco comune (`prepara-comune.sh` la installa e la copia in
`lib/exceljs.js`; `localizza.py` sostituisce l'indirizzo jsDelivr) e **LibreOffice** + `pdfinfo`/`pdftotext` per controllare i file come pagine stampate.
Esito: **25/0**. File e PDF in `collaudo/out/rev37/`.

## Rev 38 (12/12/2026): `fo-rev38.cjs`

Excel della Vista d'insieme e Backup Excel nello standard A4 (ExcelJS). Confronto con la rev 37 servita in `/fo37/` (`localizza.py` della rev 37 in
`comune/.banco/fo37/index.html`): stessi numeri, formato nuovo; PDF con LibreOffice. Serve anche `unzip` (salti pagina nell'XML). Esito: **13/0**.

## Rev 39 (13/12/2026): `fo-rev39.cjs`

Riga grigia di sola lettura «📄 Da Collaboratori …» nei riquadri degli importi light dell'admin (dati di Collaboratori di questo browser, chiave
`spazioireos_opoc`, seminati nello script con nomi INVENTATI). Confronto con la rev 38 servita in `/fo38/`. Esito: **9/0**.

## Rev 40 (15/12/2026): `fo-rev40.cjs`

Operatori light: nomi a 28px su ceruleo chiaro, ogni persona incorniciata in ceruleo (editor: `tbody.lp-box`; admin e visualizzatore: `.al-box`), tendina «👤 Operatore da
vedere», riga dei totali della persona con i mesi. Confronto con la rev 39 servita in `/fo39/`. Secondo argomento facoltativo: cartella delle immagini. Esito: **24/0**.

## Rev 41 (15/12/2026)

`fo-rev41.cjs` **10/0**: operatori light con righe più basse (confronto con la rev 40 servita in `/fo40/`): tabella dell'editor da 792 a 552px, caselle ancora alte 34px, totali identici, ora scritta e salvata, 390px senza scorrimento laterale, 0 errori.

## Rev 43 (15/12/2026)

`fo-rev43.cjs` (9 controlli): vista dell'admin sul mese di un lavoratore con righe più basse, confronto con la rev 42 servita in `/fo42/` (copia in `comune/.banco/fo42/`): riga tipica 42→30px a 1280 e 52→44px a 390, tabella più bassa, totali del servizio e del mese identici, larghezza invariata, caselle ancora ≥26px (40px al telefono), motivazione visibile, caselle tutte in sola lettura come prima, 0 errori.

## Rev 42 (15/12/2026)

`fo-rev42.cjs` **11/0**: foglio ore del lavoratore con righe più basse (pulsante «🔒 apri indirette» al posto della casella; nel foglio unico il pulsante «➕ AGGIUNGI RIGA…» più largo) e cornice `#00BFFF` del «Σ Totale per mese» dei light. Confronto con la rev 41 servita in `/fo41/`.

## Rev 44 (16/12/2026)

`fo-rev44.cjs` **15/0**: pulsante principale del salvataggio rosso vivo `#e10600` con la scritta gialla `#ffe600` (classe `btn-salva-main`), grigiolino quando disabilitato:
`#btn-save` (foglio), `#btn-save-u` (foglio unico), «💾 Salva le ore» (light, ora ultimo a destra della testata). Confronto con la rev 43 servita in `/fo43/` (`localizza.py`
del commit `7e3713e`): colori calcolati, posizione, ora scritta e salvata col 💾, «✓ Salvato!» e ritorno al rosso, mese bloccato (nascosto come prima), 390px, 0 errori.
Secondo argomento facoltativo: cartella delle immagini. Batteria rieseguita sulla rev 44 a zero falliti (vedi CLAUDE.md); `fo-rev37` J04 aggiornato al rosso (attesa, non aggirata).
⚠️ Le copie congelate `/fo17/`…`/fo43/` si ricostruiscono dalla storia completa del repository (`git fetch --unshallow` se il clone è parziale).

`fo-rev44b.cjs` **18/0** (rev 44, seconda parte, «Tutti i Salva»): «💾 Salva servizio», «Salva e continua» (nome al primo accesso, anche grigiolino da disabilitato), «💾 Salva» e
«💾 Salva modifiche» del modulo light dell'editor, «💾 Salva» della finestra light dell'admin, «💾 Salva massimale», «💾 Salva correzione», «💾 Salva assegnazioni»: rossi con la scritta
gialla e ognuno salva ancora (scrittura nella finta Firestore); 390px; 0 errori. Confronto con la rev 43 in `/fo43/`. Batteria rieseguita a zero falliti, con anche `fo-audit-b-telefono` 22/0.

## Rev 45 (17/12/2026)

`fo-rev45.cjs` **38/0** (Christian: «fai subito i Salva spostati in alto a destra del loro riquadro … e «Annulla» lascialo in fondo con pulsante morello e scritta gialla»).
Confronto con la rev 44 servita in `/fo44/` (`git show d76b7e1:index.html`, poi `localizza.py` in `comune/.banco/fo44/index.html`). Per ogni pulsante che salva
(«💾 Salva servizio», «Salva e continua», «💾 Salva» / «💾 Salva modifiche» del modulo light, «💾 Salva» della finestra light dell'admin, «💾 Salva massimale»,
«💾 Salva correzione», «💾 Salva assegnazioni»): distanza dall'alto e da destra del suo riquadro, sopra tutte le caselle, non coperto (`elementFromPoint`) e senza coprire
caselle, rosso, grigiolino da disabilitato, e salva ancora (scrittura nella finta Firestore). Per i tre «Annulla» delle finestre dell'admin: sotto tutte le caselle,
morello `#5b2a6b` con la scritta `#ffe600`, grigiolino da disabilitato, chiude senza scrivere. `#btn-save`, `#btn-save-u` e «💾 Salva le ore» ancora a destra in alto;
390px senza scorrimento laterale; 0 errori. Secondo argomento facoltativo: cartella delle immagini (`fo-a00` accetta ora `dsf`, la densità dei pixel, di serie 1).
Batteria sulla rev 45 a zero falliti: `fo-a01` 27 · `a02` 33 · `a03` 38 · `a04` 50 · `a05` 22 · `a06` 10 · `a07` 8 · `fo-rev18` 41 · `rev19` 41 · `rev25` 27 · `rev32` 21 · `rev33` 26 · `rev34` 17 · `rev35` 25 · `rev36` 27 · `rev37` 25 · `rev40` 24 · `rev41` 10 · `rev44` 15 · `rev44b` 18 · `vfa-unit` 13 · `vfa-e2e` 13 · `fo-audit-a-admin` 26 · `fo-audit-b-telefono` 22 · `fo-audit-tour` 104. Nessuna attesa da aggiornare.

## Rev 46 (18/12/2026)

`fo-rev46.cjs` **19/0** (Christian: «alla domanda finale che si fa al lavoratore chiedi, se vuole ferie e permessi, di rientrare e compilare» → «Va bene A, ma
facciamo capire che diamo se maturati»). Confronto con la rev 45 servita in `/fo45/` (`git show 056e519:index.html`, poi `localizza.py` in
`comune/.banco/fo45/index.html`). Data finta 01/12/2026. Dipendente (`residui/<uid>.dip`): la riga ambra `chiu-matur` c'è col testo esatto, dentro il riquadro
della domanda e sotto le due risposte (invariate), 14px, pulsante «👀 Rivedi il foglio di novembre» alto 40px che riapre novembre modificabile; chiudendo con
«Sì» `completamento:"si"` e `meseChiuso` su tutti e due i servizi come prima; 390px senza scorrimento laterale; esterno senza domanda né riga; 0 errori.
Con una cartella come argomento salva le anteprime PNG (rev 45 prima, rev 46 a 1280 e 390px). Batteria sulla rev 46 a zero falliti: `fo-rev19` 41 · `rev27` 17 ·
`rev34` 17 · `rev35` 25 · `rev45` 38.
Stessa rev 46, Vista d'insieme dell'admin (N10-N18): riquadro «⚠️ Orari da sistemare — ‹periodo› (N)» sotto «Chi ha autorizzato», una riga per persona,
servizio e mese coi giorni da sistemare (uscita mancante, rovesciata, motivo delle indirette, entrata mancante); chi è in regola non compare; anno civile; la riga
apre il foglio di quel mese; 0 scritture; 390px senza scorrimento laterale; anteprime `fo-rev46-orari-1280.png` e `-390.png`.

`fo-rev48.cjs` **23/0** (Christian, 19/12/2026: icone colorate sui pulsanti tortora fuori dalle tabelle): confronto con la rev 47 in `/fo47/` (copia
con `localizza.py` su `origin/main` della rev 47): stessi pulsanti salvo le icone, solo i tortora cambiano, stessi colori, larghezza identica, nessuna icona doppia, 1280 e 390px.

`fo-rev47.cjs` **21/0** (Christian, 18/12/2026: colori dei pulsanti come USOINT ver187 e Dipendenti ver243: Excel verde RAL 6037, Word blu RAL 5005,
cancellare rosso #960018, gli altri tortora con scritta morello; restano Salva, Annulla e i pulsanti già decisi). Confronto con la rev 46 servita in `/fo46/`
(`git show db9f2e1:index.html`, poi `localizza.py` in `comune/.banco/fo46/index.html`). 12 schermate (accesso, lavoratore home/configura/foglio/unico, editor
light e modulo light, admin operatori/scheda mese/Vista d'insieme/light/massimali) a 1280 e 390px: stessi pulsanti con le stesse scritte, larghezza della
pagina identica, i pulsanti lasciati com'erano con gli stessi colori, Excel / cancellare / tortora coi colori giusti; Salva del foglio, blu RAL 5005 dei light,
comandi della tabella del mese, finestra «Correggi anagrafica servizio» (Salva rosso, Annulla morello) e riquadro della chiusura del mese (data finta 01/12/2026)
uguali alla rev 46; «🗑 Elimina servizio» chiede ancora conferma e annullando non scrive niente; «📥 Backup Excel» scarica ancora; contrasto; 0 errori.
Batteria sulla rev 47 a zero falliti: `fo-a01` 27 · `a02` 33 · `a03` 38 · `a04` 50 · `a05` 22 · `a06` 10 · `a07` 8 · `fo-rev18` 41 · `rev19` 41 · `rev25` 27 ·
`rev27` 17 · `rev29` 23 · `rev33` 26 · `rev34` 17 · `rev35` 25 · `rev36` 27 · `rev37` 25 · `rev38` 13 · `rev40` 24 · `rev42` 11 · `rev44` 15 · `rev44b` 18 ·
`rev45` 38 · `rev46` 19 · `vfa-unit` 13 · `vfa-e2e` 13 · `fo-audit-a-admin` 26 · `fo-audit-b-telefono` 22.

## Collaudo integrato del 23/12/2026 (dopo Fase 0 e prime versioni della Fase 1)
`fo-audit-b-telefono` B09 e B10: al posto di 900 ms fissi aspetta (al più 5 s) che assenza e orario arrivino nel database; sotto carico fallivano. 3/3 giri 22/0.

## Rev 49 (26/12/2026, su `main`): registro delle modifiche (Fase 2, passo 2c)
- `fo-rev49.cjs` **28/0** (banco comune 8340, confronto con la rev 48 in `/fo48/`; copia della rev 48: `python3 localizza.py <rev48> .banco/fo48/index.html`).
- Emulatore: `regole-firestore/test-registro.mjs` **22/0** (R10b/R10c nuovi).
- Batteria sulla rev 49 a zero falliti: `fo-a01` 27 · `a02` 33 · `a03` 38 · `a04` 50 · `a05` 22 · `a06` 10 · `a07` 8 · `fo-rev19` 41 · `rev25` 27 · `rev34` 17 · `rev35` 25 · `rev37` 25 · `rev45` 38 · `rev46` 19 · `rev47` 21 · `rev48` 23 · `vfa-e2e` 13 · `fo-audit-a-admin` 26 · `fo-audit-b-telefono` 22.
  ⚠️ Attesa aggiornata, non aggirata: `fo-rev48` P13 (revisione nel nome del file: 48 o successiva).

## Rev 50 (27/12/2026, sul ramo di lavoro): libreria comune v3
- `fo-rev50.cjs` **13/0** (banco comune 8340, confronto con la rev 49 in `/fo49/`; copia della rev 49: `python3 localizza.py <rev49> .banco/fo49/index.html`): con la v2 due riprova insieme
  scrivono 4 righe invece di 2; con la v3 tre cicli da 2 righe, chiusura del mese con rev 50, registro rifiutato → in attesa → al rientro una riga sola, riga lasciata dalla v2 mandata una volta,
  senza libreria come prima, testo e larghezza identici alla rev 49 a 1280 e 390px, 0 errori.
- Batteria sulla rev 50 a zero falliti: `fo-rev49` 28 · `fo-a01` 27 · `a02` 33 · `a03` 38 · `a04` 50 · `a05` 22 · `a06` 10 · `a07` 8 · `fo-rev19` 41 · `rev25` 27 · `rev34` 17 · `rev35` 25 ·
  `rev37` 25 · `rev45` 38 · `rev46` 19 · `rev47` 21 · `rev48` 23 · `vfa-e2e` 13 · `fo-audit-a-admin` 26 · `fo-audit-b-telefono` 22.
  ⚠️ Attese aggiornate, non aggirate: `fo-rev49` R04 (revisione letta dal file) e R07 (blocca `gestionale-v*.js`); `fo-rev47` P13 (revisione nel nome del file: 47 o successiva, prima solo 40-49).
