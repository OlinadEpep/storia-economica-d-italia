# I dati

Una tabella per ogni serie, dal 1946 al 2025. Raccolti il 25 dicembre 2026.

## Che cosa c'è nella cartella

| File | Contenuto |
|---|---|
| `serie.csv` | L'elenco delle 47 serie: nome, campo, che cosa misurano, quanti anni hanno un dato, una stima o niente |
| `fonti.csv` | Le fonti, con l'indirizzo e le condizioni d'uso |
| `cambi-di-definizione.csv` | Gli anni in cui una serie cambia fonte o modo di contare. Serve per l'avviso quando si confrontano due anni |
| `governi.csv` | I governi dal 1945, con inizio e fine |
| tutti gli altri | Una serie ciascuno, 80 righe, una per anno |

## Come si legge una tabella

| Colonna | Significato |
|---|---|
| `anno` | Da 1946 a 2025 |
| `valore` | Il numero, con il punto per i decimali. Vuoto se manca |
| `unita` | Gli importi sono in lire fino al 2001 e in euro dal 2002 |
| `etichetta` | `dato`, `stima` o `non disponibile` |
| `fonte` | Il codice da cercare in `fonti.csv`. Se sono più di uno, sono separati da `;` |
| `nota` | Come è stato ottenuto il numero, quando serve spiegarlo |

- **Dato:** il numero è pubblicato dalla fonte, oppure si ricava dai suoi numeri con un conto esatto.
- **Stima:** il numero è calcolato con un'ipotesi. La nota dice quale.

La tabella delle auto ha due colonne in più, `modello` e `versione`.

## Come si fanno i conti

La paga nelle tabelle è quella di un anno divisa per 13. Gli esempi sono del 1981, per l'operaio metalmeccanico.

| Che cosa | Conto | Esempio |
|---|---|---|
| Casa in stipendi | prezzo al m² × 90 ÷ paga | 589.639 × 90 ÷ 518.842 = 102 stipendi netti |
| Monolocale in stipendi | prezzo al m² × 30 ÷ paga | 589.639 × 30 ÷ 518.842 = 34 stipendi netti |
| Auto in stipendi | prezzo ÷ paga | 5.107.000 ÷ 518.842 = 9,8 stipendi netti |
| Paga all'ora | paga × 13 ÷ ore dell'anno | 518.842 × 13 ÷ 1.820 = 3.706 lire |
| Cibo in minuti di lavoro | prezzo ÷ paga all'ora × 60 | un chilo di pane: 1.053 ÷ 3.706 × 60 = 17 minuti |
| Lire in euro di oggi | lire × valore della moneta ÷ 1936,27 | 518.842 × 4,8368 ÷ 1936,27 = 1.296 euro |
| Euro del passato in euro di oggi | euro × valore della moneta | |

## Come sono fatte le stime

| Serie | Anni stimati | Come |
|---|---|---|
| Casa | tutti | Dal 2012 è il valore medio delle case vendute diviso per la loro superficie media. Prima è il prezzo del 2012 riportato indietro con l'indice della Banca dei regolamenti internazionali (BIS), che fino al 1965 è stimato dai costi di costruzione. Il 2013 è la media tra 2012 e 2014 |
| Auto | 44 su 70 | Tra due listini dello stesso modello il prezzo segue l'inflazione e si chiude sul secondo listino. Dal 1980 al 1982 segue gli aumenti medi dichiarati da Fiat |
| Paga lorda | 1986-1989 e dal 2011, più altri anni secondo il mestiere | Dal 2011 la paga del 2010 è aggiornata con l'indice Istat del contratto. Dal 1986 al 1989 la paga sta tra due valori pubblicati e segue l'indice Istat del settore. Per gli altri anni il conto è nella nota |
| Paga netta | dal 1986, più altri anni secondo il mestiere. Per i ministeri tutti | Dal 2000 si usa la quota di trattenute calcolata da Eurostat per una persona sola senza figli. Dal 1986 al 1999 la quota è intermedia tra quella Istat e quella Eurostat |
| Ore di lavoro | tutti, tranne 2005-2011 | Fino al 1976 sono calcolate da orario, ferie e festività. Dal 1977 al 2004 sono valori intermedi tra il 1976 e il 2005. Dal 2012 sono quelle del 2011 |
| Pane, pasta, latte, carne, olio, zucchero, caffè | dal 2011 | Il prezzo medio del 2010 è aggiornato con l'indice Istat del prodotto |

## Che cosa sapere prima di confrontare due anni

- **Paghe, fino agli anni 70.** I contratti davano paghe diverse da città a città. Le tabelle usano Torino per l'operaio e Milano, poi Torino, per l'impiegato, fino al 1972; Roma per il commesso fino al 1975 e per il conducente di tram fino al 1985. La città è scritta nella nota.
- **Paghe, 1990.** Tra il 1985 (1984 per i ministeri) e il 1990 le tavole Istat passano a categorie diverse. La paga nelle tabelle quindi non cresce come l'indice Istat del settore, e la differenza cade sugli anni 1985-1989, che sono stime:

  | Mestiere | Paga nella tabella | Indice del settore |
  |---|---|---|
  | Funzionario dei ministeri | +114% | +67% |
  | Impiegato dei ministeri | +90% | +67% |
  | Conducente di tram | +56% | +37% |
  | Commesso | +13% | +33% |
  | Operaio metalmeccanico | +25% | +32% |
  | Impiegato dell'industria | +26% | +32% |

- **Casa, 1974.** Il prezzo cresce del 51% in un anno, dopo il 20% del 1973. Il salto è nell'indice BIS, non è un errore di copiatura.
- **Auto.** Quando cambia il modello più venduto cambia anche la dimensione dell'auto. Nel 1972 il prezzo è più del doppio del 1971 perché la Fiat 128 supera la 500.
- **Deficit e interessi, 1968.** Fino al 1967 riguardano solo lo Stato centrale; dal 1968 tutte le amministrazioni pubbliche, compresi gli enti locali. Una parte dell'aumento del 1968 viene da qui.
- **Pensioni.** L'importo medio è per pensione, non per pensionato: molte persone ne ricevono più di una.
- **Stranieri.** Fino al 1997 ci sono solo i censimenti del 1981 e del 1991. Sono contati i residenti, non chi è in Italia senza residenza.

Gli altri cambi sono in `cambi-di-definizione.csv`. I programmi che hanno prodotto le tabelle sono nella cartella `calcoli`.

## Che cosa manca

- Prezzo della Fiat Topolino, cioè l'auto dal 1946 al 1955.
- Paga del 1946 per tutti i mestieri tranne i due dei ministeri.
- Ore di lavoro del 1946 per tutti i mestieri, e fino al 2004 per commesso, conducente di tram e ministeri: senza, i minuti di lavoro non si calcolano.
- Prezzo del caffè nel 1946 e nel 1947.
- Occupati e disoccupati prima del 1959.
- Tasse e contributi in rapporto al PIL prima del 1980.
- Scioperi dal 1946 al 1948 e dopo il 2009.
- Italiani partiti e tornati nel 2006, 2007, 2009, 2010 e 2025.
- Pensioni del 2024 e del 2025, e di molti anni prima del 1974.
- Stranieri residenti prima del 1981 e tra un censimento e l'altro fino al 1997.
- Fatti dell'anno: vanno scelti e approvati dal responsabile del progetto.

## Prima di pubblicare

| Fonte | Si può riusare? |
|---|---|
| [Istat](https://www.istat.it/note-legali/) | Sì, citando la fonte (CC BY 4.0). Il PIL fino al 1994 ha licenza CC BY 3.0. I vecchi annuari della biblioteca digitale valgono come dati aperti per legge |
| [Eurostat](https://ec.europa.eu/eurostat/help/copyright-notice) | Sì, citando la fonte (CC BY 4.0) |
| [BIS](https://data.bis.org/help/legal) | Sì, citando la fonte. Riguarda l'indice usato per il prezzo delle case dal 1946 al 2011. Nel sito va scritto che la traduzione in italiano non è ufficiale e non si deve far pensare a un'approvazione della BIS |
| Agenzia delle Entrate | Sì nel sito, citando la fonte. I rapporti immobiliari (nota a pagina 2) permettono di usare ed elaborare i dati, ma non di venderli, affittarli, trasferirli o cederli. Riguarda il prezzo delle case in tutti gli anni: quella tabella non può avere una licenza che ne permetta la vendita |
| [Banca d'Italia](https://www.bancaditalia.it/footer/copyright/index.html) | Sì, citando la fonte e segnalando le elaborazioni. Non si deve far pensare a un'approvazione della Banca d'Italia e, se i dati si vendono, va detto che sul suo sito sono gratuiti. Riguarda il debito pubblico fino al 1994 |
| Fondo monetario internazionale | Sì nel sito, citando la fonte e senza alterare i dati. Per usi commerciali serve un permesso, e chi scarica le tabelle va avvisato. Riguarda deficit e interessi dal 1946 al 1979 |
| Wikipedia | Sì, citando la fonte e con la stessa licenza (CC BY-SA 4.0). Riguarda le date dei governi in `governi.csv` |
| Siti di auto e giornali | Da verificare: non ci sono condizioni scritte. Riguarda il prezzo dell'auto più venduta |

"Per legge" indica l'[articolo 52, comma 2, del Codice dell'amministrazione digitale](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legislativo:2005-03-07;82~art52): i dati e i documenti che un ente pubblico pubblica senza una licenza espressa si intendono aperti. Nelle prime pagine degli annuari non ci sono divieti, e il Sommario 1926-1985 e gli annuari del 1984 e del 1986 autorizzano la riproduzione citando la fonte. Questa è una lettura del testo di legge, non un parere legale.

Il sito del Fondo monetario rifiuta l'accesso ai programmi. Le sue cifre vengono dalla [copia di Our World in Data](https://ourworldindata.org/grapher/historical-gov-spending-gdp) e le sue condizioni dalla [copia archiviata da DataHub](https://github.com/datasets/debt-interest-vs-defence/tree/main/archive).

Due pagine non si sono aperte e il loro contenuto è stato letto solo nel riassunto di una ricerca: `motor1-fiat-500` (auto, 1968) e `omi-cs2018` (casa, 2017). Vanno ricontrollate a mano.

## Aggiornamento annuale

1. **Valore della moneta:** cambia l'anno di riferimento, quindi si sostituisce tutta la tabella.
2. **Conti dello Stato, lavoro e popolazione:** si riscaricano le tavole Eurostat. Possono cambiare anche gli anni passati.
3. **Casa:** Rapporto immobiliare residenziale dell'Agenzia delle Entrate, a maggio.
4. **Paghe e cibo:** indici Istat dei contratti e dei prezzi per prodotto.
5. **Auto:** modello più venduto dell'anno e listino della versione base.
6. **Pensioni:** Annuario statistico italiano, a dicembre.
