# Emoji per Thymer: design

## Scopo
Inserire emoji nelle note senza lasciare la tastiera né aprire il selettore di
sistema. Se non si ricorda il nome, sfogliarle tutte dallo stesso punto.

## Comportamento

### Lista: `:nome`
- Si apre dopo `:` e almeno 2 lettere, solo se `:` è a inizio riga o dopo uno
  spazio o una parentesi aperta. `10:30`, `https://` e `nota: testo` non la aprono.
- Massimo 8 risultati: emoji, nome italiano, nome inglese.
- Ricerca in italiano e inglese insieme, senza distinguere accenti e maiuscole.
  Ordine: nomi che iniziano con il testo, poi parole chiave; a parità, prima le
  più usate.
- Su/Giù muovono, Invio o Tab inseriscono, Esc chiude e lascia il testo, clic inserisce.
- `:rocket:` completo (nome esatto) si converte da solo.

### Griglia: `:*`
- Stesse regole di posizione. Apre vicino al cursore un riquadro scorrevole con
  tutte le emoji, divise per categoria; in cima "Usate di recente".
- Continuando a scrivere (`:*cuo`) la griglia si filtra, senza il limite di 8.
- Le quattro frecce muovono, PagSu/PagGiù cambiano categoria; Invio, Tab, clic
  ed Esc come nella lista. In basso, il nome dell'emoji selezionata.
- Il focus resta nella nota: il testo digitato è sempre la ricerca.

### In entrambi i casi
- L'emoji sostituisce tutto il testo digitato, `:` o `:*` compresi.
- Niente popup nei blocchi di codice.
- Si chiude se il cursore esce dal testo cercato o cambia nota.

## Fuori dalla prima versione
Toni della pelle, emoji personalizzate, titoli e proprietà, mobile.

## Vincoli
- L'SDK non espone cursore, menu nativo o inserimento al cursore: posizione letta
  dal DOM (come nel plugin Tables), popup disegnato dal plugin con le variabili
  di colore del tema.
- Funziona offline: elenco incluso in `plugin.js`, generato da emojibase-data (MIT,
  con attribuzione) da uno script nel repo.
- Uso recente e frequenza in localStorage, quindi per dispositivo.
- Un errore del plugin non deve mai bloccare la digitazione.

## Approcci
1. **Popup proprio e digitazione simulata (scelto).** Cancellazioni e inserimento
   passano dall'input di Thymer, come fa la sua demo interna. Dipende da dettagli
   interni dell'app.
2. **Riscrivere la riga con `setSegments`.** API ufficiale, ma il testo salvato è in
   ritardo di circa 1 s, Ctrl+Z non annulla e la formattazione è a rischio.
3. **Pannello laterale di Thymer per la griglia.** Più spazio, ma toglie il focus
   alla nota e fa perdere il punto di inserimento.

## Rischio da verificare per primo
Una prova usa e getta nell'app: sostituire `:razzo` con 🚀 via digitazione
simulata, con cursore corretto e Ctrl+Z funzionante. Se fallisce, si rivede l'approccio.

## Consegna
Repo `han-rucan/thymer-plugin-emoji`, stessa struttura degli altri plugin, test con
`node --test` su attivazione, ricerca, ordinamento e navigazione, prova finale
nell'app. Pubblicazione solo dopo conferma dell'utente.

## Esito della prova (2026-12-23)
Metodo scelto: `setRangeText` sul `<textarea id="virtualinput">` di Thymer (nello
shadowRoot di `#virtualinput-wrapper`) seguito da un evento `input` `insertText`.
Il textarea contiene solo il testo digitato da quando il cursore è lì. Verificato:
testo e cursore corretti, testo salvato, un solo Ctrl+Z riporta il testo cercato.
Se il textarea non contiene tutto il testo cercato (per esempio dopo aver spostato
il cursore), ripiego: `beforeinput` `deleteContentBackward` per ogni carattere e
poi inserimento, anch'esso verificato, ma con più passi di Ctrl+Z.
