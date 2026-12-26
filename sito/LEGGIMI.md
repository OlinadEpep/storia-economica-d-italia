# Il sito

Mostra i dati della cartella `../dati`: quante paghe servivano per una casa, un monolocale, un'auto o un chilo di pane, anno per anno dal 1946, per 488 lavori. «Quanti stipendi» è un nome provvisorio. Che cosa deve fare il sito, e con quali regole, è scritto in `../casi-d-uso.md`.

Le pagine vengono preparate tutte prima, e chi le apre le riceve già pronte. È fatto con Astro, React e TypeScript.

## Accenderlo

Serve [Node.js](https://nodejs.org) 22.23.4 o più recente. La prima volta, da questa cartella:

```bash
npm install
```

Poi, ogni volta:

```bash
npm start
```

Il sito si apre su <http://127.0.0.1:4321> e si spegne con Ctrl+C.

### Tenerlo acceso su un server Linux

Con un servizio il sito resta acceso anche chiudendo il terminale, e riparte da solo quando il computer si riavvia. Si crea il file `~/.config/systemd/user/quanti-stipendi.service`:

```ini
[Unit]
Description=Quanti stipendi

[Service]
WorkingDirectory=/percorso/della/cartella/sito
ExecStart=/usr/bin/node node_modules/astro/bin/astro.mjs preview --host 127.0.0.1 --port 4321
Restart=on-failure
RestartSec=5
# 143 è lo spegnimento normale di Node
SuccessExitStatus=143

[Install]
WantedBy=default.target
```

Il percorso della cartella va scritto senza virgolette, anche se contiene spazi. Se Node non è in `/usr/bin/node`, il suo percorso lo dice `which node`.

Poi, da questa cartella:

```bash
npm run build && systemctl --user enable --now quanti-stipendi
```

Perché parta anche se nessuno è entrato nel computer:

```bash
loginctl enable-linger
```

Per spegnerlo si usa `systemctl --user stop quanti-stipendi`, per riaccenderlo `systemctl --user start quanti-stipendi`.

Mentre il servizio è acceso, dopo una modifica basta `npm run build`: le pagine nuove si vedono subito. `npm start` invece si ferma e scrive «Another astro preview server is already running»: vuol dire che il sito è già acceso.

### Aprirlo da un altro computer

Il sito risponde solo al computer su cui gira. Per vederlo da un altro si apre un passaggio, scrivendo questo nel terminale dell'altro computer:

```bash
ssh -L 4321:127.0.0.1:4321 utente@server
```

Finché il passaggio resta aperto, il sito si vede su <http://127.0.0.1:4321> anche lì.

Se invece davanti al sito c'è un altro programma con un nome proprio, come Tailscale o un proxy, quel nome va scritto in `OSPITI`. Senza, il sito risponde con l'errore 403.

```bash
OSPITI=nome.del.server npm start
```

Nel servizio si aggiunge la riga `Environment=OSPITI=nome.del.server` sotto `[Service]`, poi si dà `systemctl --user daemon-reload` e `systemctl --user restart quanti-stipendi`.

## I comandi

| Comando | Che cosa fa |
|---|---|
| `npm start` | Prepara le pagine e accende il sito |
| `npm run dev` | Accende il sito mentre lo si modifica: ogni cambiamento si vede subito |
| `npm run build` | Prepara le pagine nella cartella `dist` |
| `npm run preview` | Accende il sito con le pagine già preparate |
| `npm test` | Controlla i conti, le schede, i confronti, i grafici di ogni lavoro e la ricerca |
| `npm run check` | Cerca errori nel codice |
| `npm run dati` | Rilegge le tabelle. Gli altri comandi lo fanno da soli, tranne `preview` e `check` |

## Cambiare i dati

I numeri stanno solo nelle tabelle CSV di `../dati`. Dopo una modifica bastano `npm test` e `npm start`. Se in una tabella c'è un errore, per esempio un anno saltato o una fonte che non esiste, il comando si ferma e scrive quale riga correggere.

Per aggiungere un anno:

1. Aggiungere la riga del nuovo anno a **tutte** le tabelle dell'elenco `../dati/serie.csv`. Dove il numero non c'è si lascia vuoto il valore e si scrive `non disponibile`.
2. Ricalcolare tutta la tabella `valore-della-moneta.csv`: l'ultimo anno vale 1 e gli altri cambiano di conseguenza.
3. Aggiungere le nuove fonti a `../dati/fonti.csv` e gli eventuali cambi di definizione a `../dati/cambi-di-definizione.csv`.
4. Aggiungere le paghe del nuovo anno a `../dati/mestieri-paghe.csv` e aggiornare `../dati/mestieri.csv`: conviene rilanciare i programmi, come spiegato in `../calcoli/LEGGIMI.md`. Un lavoro senza la paga del nuovo anno si ferma all'ultimo che ha.
5. Aggiornare i testi scritti a mano in `src/pages/dati/index.astro` («Dati e stime», «Che cosa manca», la data della raccolta) e in `../dati/LEGGIMI.md`.
6. Rifare le immagini del README, come spiegato qui sotto, e aggiornare i numeri nel suo testo.

Il sito si apre da solo sul nuovo anno.

Per aggiungere un lavoro si scrive una riga in `../calcoli/lavori.txt` e si rilancia `parte10.py`: la sua pagina e la ricerca si aggiornano da sole.

### Rifare le immagini del README

Le immagini sono fotografie del sito vero, quindi vanno rifatte quando cambiano i dati o l'aspetto. Serve un browser per scattarle, che si scarica una volta sola:

```bash
npm install --no-save playwright-core && npx playwright-core install chromium
```

Poi, a sito acceso:

```bash
node scripts/immagini-readme.ts
```

Le immagini vanno in `../.github/immagini`. Per rifarne solo una parte si aggiunge `testate`, `animazione` o `ritagli`. Chi ha già Chromium può saltare la seconda parte del primo comando e scriverne il percorso in `CHROME`.

## Dove stanno le cose

| Cartella o file | Contenuto |
|---|---|
| `scripts/prepara-dati.ts` | Legge le tabelle, le controlla e ne fa un file solo per il sito |
| `scripts/immagini-readme.ts` | Fotografa il sito per le immagini del README |
| `src/lib/calcoli.ts` | I conti: stipendi, minuti di lavoro, euro di oggi |
| `src/lib/mestieri.ts` | I lavori: nomi, articoli, gruppi e ricerca |
| `src/lib/schede.ts` | Che cosa compare in ogni riga delle schede |
| `src/lib/tempo.ts` | I grafici di «Nel tempo» e delle pagine dei lavori |
| `src/lib/formato.ts` | Come si scrivono numeri, importi e date |
| `src/lib/disegna.ts` | Le immagini da scaricare e le anteprime dei link |
| `src/lib/sito.ts` | Nome del sito e indirizzo del progetto |
| `src/lib/colori.ts` | Il colore di ogni decennio |
| `src/componenti` | Le parti con cui si interagisce: schede, striscia degli anni, grafico, stipendio, ricerca dei lavori |
| `src/pages` | Le pagine e le tabelle da scaricare |
| `src/stili` | L'aspetto |

`src/generati` e `dist` si rifanno da soli: non vanno modificati a mano.

## Pubblicarlo

Il sito non è pubblicato. Prima vanno chiarite le condizioni d'uso di alcune fonti e va scelto il nome: i punti aperti sono in `../casi-d-uso.md`, sotto «Scelte tecniche», e in `../dati/LEGGIMI.md`, sotto «Prima di pubblicare».

Quando sarà il momento, `SITO` è l'indirizzo completo e `BASE` la cartella in cui si trova. Con questi due valori nascono anche gli indirizzi per i motori di ricerca e le immagini che compaiono quando si manda un link in una chat.

```bash
SITO=https://esempio.github.io BASE=/nome-progetto npm run build
```

## Avvisi noti

`npm audit` segnala sei problemi in `svgo` e nei pacchetti da cui dipende (dicembre 2026). Astro li usa solo mentre prepara le pagine, e qui legge solo file del progetto: chi apre il sito non è coinvolto. La correzione proposta, `npm audit fix --force`, riporta Astro a una versione vecchia: meglio aspettare un aggiornamento di Astro.

## Licenze

- Codice: MIT, nel file `LICENSE`.
- Tabelle: CC BY 4.0, con le eccezioni scritte nella pagina «Dati e fonti».
- Carattere Archivo: SIL Open Font License 1.1, in `public/licenze/archivo.txt`.
