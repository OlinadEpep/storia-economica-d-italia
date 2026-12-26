<p align="center">
  <picture>
    <source media="(max-width: 600px)" srcset="./.github/immagini/testata-telefono.png">
    <img src="./.github/immagini/testata.png" width="100%" alt="Quanti stipendi servivano per comprare casa, anno per anno: 75 nel 1971, 148 nel 2007, 86 nel 2025. Sono stime per 90 m² e la paga netta di un operaio metalmeccanico.">
  </picture>
</p>

<h1 align="center">L'economia italiana dal 1946, contata in stipendi</h1>

<p align="center">
  Quanto lavoro serviva per una casa, un'auto o un chilo di pane, anno per anno.<br>
  Con la paga di 488 lavori, dalla mondina allo sviluppatore di app.<br>
  E poi inflazione, debito pubblico, popolazione e pensioni, sempre con la fonte.
</p>

<p align="center">
  <a href="#che-cosa-puoi-fare"><b>Che&nbsp;cosa&nbsp;puoi&nbsp;fare</b></a> &nbsp;&nbsp;&nbsp;
  <a href="#i-dati"><b>I&nbsp;dati</b></a> &nbsp;&nbsp;&nbsp;
  <a href="#provarlo"><b>Provarlo</b></a> &nbsp;&nbsp;&nbsp;
  <a href="#a-che-punto-è"><b>A&nbsp;che&nbsp;punto&nbsp;è</b></a> &nbsp;&nbsp;&nbsp;
  <a href="#licenze"><b>Licenze</b></a>
</p>

<p align="center">
  <img src="./.github/immagini/anni.gif" width="100%" alt="Il sito mentre si scorrono gli anni dal 1950 al 2025: cambiano l'anno, gli stipendi che servono per una casa, il muro di mattoncini e il colore della pagina.">
</p>

<p align="center">Ogni barra è un anno, ogni mattoncino è uno stipendio, ogni decennio ha il suo colore.</p>

## Che cosa puoi fare

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="./.github/immagini/un-anno.png" width="100%" alt="Una casa di 90 m² nel 1965: 92 stipendi, disegnati come un muro di mattoncini. È una stima.">
      <h3>Scegliere un anno</h3>
      <p>Vedi solo i dati di quell'anno. In cima sei numeri: casa, monolocale, auto, inflazione, disoccupati e debito pubblico. Sotto, la paga e tutto il resto.</p>
    </td>
    <td width="50%" valign="top">
      <img src="./.github/immagini/due-anni.png" width="100%" alt="Il 1985 e il 2015 a confronto: 80 e 115 stipendi per una casa di 90 m², sulla striscia di tutti gli anni. Sono stime, con la paga netta di un operaio metalmeccanico.">
      <h3>Confrontarne due</h3>
      <p>Gli stessi dati, uno accanto all'altro. Se tra i due anni è cambiato il modo di contare, c'è scritto.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="./.github/immagini/il-tuo-stipendio.png" width="100%" alt="La pagina «Quanto vale il tuo stipendio» con 1.500 euro netti al mese nel 2025.">
      <h3>Partire dal tuo stipendio</h3>
      <p>Scrivi quanto prendi e vedi quanto valeva la stessa cifra in ogni altro anno. L'importo resta sulla pagina: non viene salvato né spedito.</p>
    </td>
    <td width="50%" valign="top">
      <img src="./.github/immagini/nel-tempo.png" width="100%" alt="I minuti di lavoro per un chilo di pane: 48 nel 1949, 14 nel 1976, 19 nel 2025. Sono stime.">
      <h3>Seguire un prezzo</h3>
      <p>Casa, monolocale, auto e sette cibi, dal 1946 al 2025. Qui sopra, quanti minuti di lavoro servono per un chilo di pane.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="./.github/immagini/cerca-lavoro.png" width="100%" alt="La pagina «Cerca un lavoro» con «infermiere» nel campo di ricerca: cinque lavori trovati, il primo è infermiere, 1.863 euro netti al mese.">
      <h3>Cercare un lavoro</h3>
      <p>Sono 488, divisi in 19 settori. La ricerca capisce sinonimi, femminili ed errori di battitura. Ci sono anche lavori spariti, come il linotipista, e lavori nati da poco, come l'ingegnere cloud.</p>
    </td>
    <td width="50%" valign="top">
      <img src="./.github/immagini/un-lavoro.png" width="100%" alt="La paga netta di un muratore in euro di oggi: 423 euro al mese nel 1947, 1.753 nel 2025. Sono stime.">
      <h3>Seguire una paga</h3>
      <p>Ogni lavoro ha la sua pagina: la paga di ogni anno, che cosa misura, quanti stipendi servivano per casa e auto, le fonti.</p>
    </td>
  </tr>
</table>

Il conto parte dalla paga netta di un operaio metalmeccanico, ma in ogni pagina si può scegliere un altro lavoro o passare alla paga lorda. Ogni anno, confronto e grafico ha il suo link e un'immagine da scaricare.

## Come si fa il conto

Si divide il prezzo per lo stipendio. Ecco il conto di un operaio metalmeccanico per una casa di 90 m²:

|  | 1981 | 2025 |
|---|---:|---:|
| Paga netta al mese | 518.842&nbsp;lire | 1.582&nbsp;€ |
| Prezzo della casa | 53.067.510&nbsp;lire | 136.350&nbsp;€ |
| **Stipendi che servono** | **102** | **86** |

La paga di un operaio metalmeccanico è quella del contratto nazionale, divisa in 13 mensilità. In questo esempio la paga del 1981 è un dato, mentre quella del 2025 e i due prezzi della casa sono stime.

## I dati

Sono tabelle CSV nella cartella [`dati`](dati/LEGGIMI.md): 47 serie dal 1946 al 2025 e le paghe di 488 lavori.

### Le serie

| Campo | Serie | Che cosa c'è |
|:---|---:|:---|
| Potere d'acquisto | 20 | Prezzo delle case, auto più venduta, paga netta, paga lorda e ore di lavoro di sei lavori |
| Prezzi | 9 | Inflazione, valore della moneta, pane, pasta, latte, carne, olio, zucchero, caffè |
| Conti dello Stato | 7 | PIL e crescita, debito, deficit, interessi, tasse e contributi |
| Popolazione | 5 | Residenti, nati, morti, italiani partiti e tornati |
| Lavoro | 3 | Occupati, disoccupati, scioperi |
| Pensioni | 2 | Pensioni pagate, pensione media |
| Immigrazione | 1 | Stranieri residenti |

### Le paghe

Nessuna fonte conta tutti i lavori allo stesso modo. Ogni lavoro ha una sola misura, scritta nella sua pagina.

| Che cosa misura la paga | Lavori | Anni |
|:---|---:|:---|
| La paga del contratto nazionale, senza straordinari e premi | 197 | 1946-2025 |
| Il reddito medio di chi lavora in proprio, tolte le spese | 135 | 1988-2024 |
| La paga media nel settore pubblico | 91 | 1985-2025 |
| La media dell'Inps, che conta anche chi ha lavorato pochi mesi | 33 | 2008-2025 |
| Le risposte di chi lavora nell'informatica a un sondaggio | 20 | 2018-2025 |
| L'importo fissato da una legge o da un accordo, come per i sindaci | 12 | 1946-2025 |

Quasi nessun lavoro ha una paga per tutti gli anni: si comincia dal primo in cui è stata trovata una cifra. Il netto c'è per 291 lavori, dove si può calcolare.

### Quanto è sicuro un numero

| Etichetta | Che cosa vuol dire | Nelle serie | Nelle paghe lorde |
|:---|:---|---:|---:|
| **Dato** | Lo pubblica la fonte, o si ricava dai suoi numeri con un conto esatto | 2.348 | 5.921 |
| **Stima** | È calcolato con un'ipotesi, e l'ipotesi è spiegata | 965 | 6.613 |
| **Non disponibile** | Non è stato trovato, e il sito lo scrive | 447 | gli altri anni |

Le fonti principali sono Istat, Eurostat, Inps, Ragioneria dello Stato, ministero dell'Economia, Agenzia delle Entrate, National Bureau of Economic Research, Banca dei regolamenti internazionali, Banca d'Italia e Fondo monetario internazionale. L'elenco completo è in [`fonti.csv`](dati/fonti.csv). Nessuno di questi enti ha controllato o approvato il progetto.

## Provarlo

Serve [Node.js](https://nodejs.org) 22.23.4 o più recente. Dalla cartella del progetto:

```bash
cd sito
npm install
npm start
```

Il sito si apre su <http://127.0.0.1:4321> e si spegne con <kbd>Ctrl</kbd>+<kbd>C</kbd>. Come aggiungere un anno, tenerlo sempre acceso o aprirlo da un altro computer è scritto in [`sito/LEGGIMI.md`](sito/LEGGIMI.md).

## Che cosa c'è nelle cartelle

| Cartella | Contenuto |
|:---|:---|
| [`dati`](dati/LEGGIMI.md) | Le tabelle, con le fonti, le stime spiegate e l'elenco di quello che manca |
| [`calcoli`](calcoli/LEGGIMI.md) | I programmi in Python che ricavano le tabelle dalle fonti |
| [`sito`](sito/LEGGIMI.md) | Il sito, fatto con Astro, React e TypeScript |
| [`casi-d-uso.md`](casi-d-uso.md) | Che cosa deve fare il sito e con quali regole |

## A che punto è

Il sito funziona, da computer e da telefono, ma non è ancora pubblicato. Per pubblicarlo mancano:

- [ ] il nome definitivo: «Quanti stipendi» è provvisorio
- [ ] i fatti di ogni anno, da scegliere uno per uno con la loro fonte
- [ ] le condizioni di riuso di alcuni prezzi e paghe, da chiarire con le fonti: auto, National Bureau of Economic Research, casse dei professionisti
- [ ] il controllo a mano di tre numeri: l'auto del 1968, la casa del 2017 e la paga degli europarlamentari del 2019

## Licenze

| Che cosa | Condizioni |
|:---|:---|
| Codice | [MIT](sito/LICENSE) |
| Tabelle | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.it), con le eccezioni qui sotto |
| Prezzo delle case | Si può usare citando l'Agenzia delle Entrate, ma non vendere o cedere |
| Prezzo delle auto | Da chiarire: le fonti non scrivono se si può riusare |
| Deficit e interessi dal 1946 al 1979 | Si possono usare citando il Fondo monetario internazionale. Per usi commerciali serve un permesso |
| Paghe prese dal sondaggio di Stack Overflow | [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/), come il sondaggio. Sono le righe con la fonte `stackoverflow-sondaggio` |
| Paghe del National Bureau of Economic Research, delle casse dei professionisti e di alcuni siti | Da chiarire: le fonti non scrivono se si possono riusare |
| Governi e paga dei soldati di leva | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.it), come Wikipedia |
| Carattere Archivo | [SIL Open Font License 1.1](sito/public/licenze/archivo.txt) |

Le condizioni di ogni fonte sono in [`dati/LEGGIMI.md`](dati/LEGGIMI.md#prima-di-pubblicare).
