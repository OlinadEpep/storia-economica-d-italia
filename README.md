<p align="center">
  <picture>
    <source media="(max-width: 600px)" srcset="./.github/immagini/testata-telefono.png">
    <img src="./.github/immagini/testata.png" width="100%" alt="Quanti stipendi servivano per comprare casa, anno per anno: 75 nel 1971, 148 nel 2007, 86 nel 2025. Sono stime per 90 m² e la paga netta di un operaio metalmeccanico.">
  </picture>
</p>

<h1 align="center">L'economia italiana dal 1946, contata in stipendi</h1>

<p align="center">
  Quanto lavoro serviva per una casa, un'auto o un chilo di pane, anno per anno.<br>
  E poi inflazione, debito pubblico, lavoro, popolazione e pensioni, sempre con la fonte.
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
      <img src="./.github/immagini/un-anno.png" width="100%" alt="Una casa di 90 m² nel 1965 e nel 2025: 92 e 86 stipendi, disegnati come due muri di mattoncini. Sono stime.">
      <h3>Scegliere un anno</h3>
      <p>Sei numeri accanto a quelli dell'ultimo anno: casa, monolocale, auto, inflazione, disoccupati e debito pubblico. Sotto trovi la paga e tutti gli altri dati.</p>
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
</table>

Il conto parte dalla paga netta di un operaio metalmeccanico. Si può passare alla paga lorda e ad altri cinque mestieri: impiegato dell'industria, commesso, conducente di tram, impiegato e funzionario dei ministeri. Ogni anno, confronto e grafico ha il suo link e un'immagine da scaricare.

## Come si fa il conto

Si divide il prezzo per lo stipendio. Ecco il conto di un operaio metalmeccanico per una casa di 90 m²:

|  | 1981 | 2025 |
|---|---:|---:|
| Paga netta al mese | 518.842&nbsp;lire | 1.582&nbsp;€ |
| Prezzo della casa | 53.067.510&nbsp;lire | 136.350&nbsp;€ |
| **Stipendi che servono** | **102** | **86** |

La paga è quella del contratto nazionale, divisa in 13 mensilità. In questo esempio la paga del 1981 è un dato, mentre quella del 2025 e i due prezzi della casa sono stime.

## I dati

Le serie sono 47 e vanno dal 1946 al 2025. Ognuna è una tabella CSV nella cartella [`dati`](dati/LEGGIMI.md).

| Campo | Serie | Che cosa c'è |
|:---|---:|:---|
| Potere d'acquisto | 20 | Prezzo delle case, auto più venduta, paga netta, paga lorda e ore di lavoro di sei mestieri |
| Prezzi | 9 | Inflazione, valore della moneta, pane, pasta, latte, carne, olio, zucchero, caffè |
| Conti dello Stato | 7 | PIL e crescita, debito, deficit, interessi, tasse e contributi |
| Popolazione | 5 | Residenti, nati, morti, italiani partiti e tornati |
| Lavoro | 3 | Occupati, disoccupati, scioperi |
| Pensioni | 2 | Pensioni pagate, pensione media |
| Immigrazione | 1 | Stranieri residenti |

Ogni numero dice quanto è sicuro:

- **Dato** (2.348 numeri): lo pubblica la fonte, o si ricava dai suoi numeri con un conto esatto.
- **Stima** (965): è calcolato con un'ipotesi, e l'ipotesi è spiegata.
- **Non disponibile** (447): non è stato trovato, e il sito lo scrive.

Le fonti principali sono Istat, Eurostat, Agenzia delle Entrate, Banca dei regolamenti internazionali, Banca d'Italia e Fondo monetario internazionale. L'elenco completo è in [`fonti.csv`](dati/fonti.csv). Nessuno di questi enti ha controllato o approvato il progetto.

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
- [ ] le condizioni di riuso dei prezzi delle auto, da chiarire con le fonti
- [ ] il controllo a mano di due prezzi: l'auto del 1968 e la casa del 2017

## Licenze

| Che cosa | Condizioni |
|:---|:---|
| Codice | [MIT](sito/LICENSE) |
| Tabelle | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.it), con le eccezioni qui sotto |
| Prezzo delle case | Si può usare citando l'Agenzia delle Entrate, ma non vendere o cedere |
| Prezzo delle auto | Da chiarire: le fonti non scrivono se si può riusare |
| Deficit e interessi dal 1946 al 1979 | Si possono usare citando il Fondo monetario internazionale. Per usi commerciali serve un permesso |
| Governi | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.it), come Wikipedia |
| Carattere Archivo | [SIL Open Font License 1.1](sito/public/licenze/archivo.txt) |

Le condizioni di ogni fonte sono in [`dati/LEGGIMI.md`](dati/LEGGIMI.md#prima-di-pubblicare).
