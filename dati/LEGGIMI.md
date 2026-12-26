# I dati

Una tabella per ogni serie, dal 1946 al 2025, e le paghe di 488 lavori. Raccolti il 25 e il 26 dicembre 2026.

## Che cosa c'è nella cartella

| File | Contenuto |
|---|---|
| `serie.csv` | L'elenco delle 47 serie: nome, campo, che cosa misurano, quanti anni hanno un dato, una stima o niente |
| `fonti.csv` | Le fonti, con l'indirizzo e le condizioni d'uso |
| `cambi-di-definizione.csv` | Gli anni in cui una serie cambia fonte o modo di contare. Serve per l'avviso quando si confrontano due anni |
| `governi.csv` | I governi dal 1945, con inizio e fine |
| `mestieri-paghe.csv` | Le paghe di 482 lavori: una riga per ogni lavoro e anno in cui c'è una cifra |
| `mestieri.csv` | L'elenco dei 488 lavori: nome, settore, che cosa misura la paga, primo e ultimo anno |
| `mestieri-misure.csv` | Che cosa misura la paga di ogni gruppo di lavori, e perché a volte manca il netto |
| `mestieri-cambi.csv` | Gli anni in cui la paga di un lavoro cambia fonte o modo di contare |
| `mestieri-settori.csv` | I nomi dei 19 settori |
| tutti gli altri | Una serie ciascuno, 80 righe, una per anno |

I sei lavori mostrati per primi nel sito (operaio metalmeccanico, impiegato dell'industria, commesso, conducente di tram, impiegato e funzionario dei ministeri) hanno le loro tabelle, `paga-*.csv` e `ore-*.csv`. Per questo in `mestieri-paghe.csv` non ci sono.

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

`mestieri-paghe.csv` ha una forma diversa:

| Colonna | Significato |
|---|---|
| `mestiere`, `anno` | Il codice del lavoro, da cercare in `mestieri.csv`, e l'anno |
| `lorda`, `netta` | La paga di un mese, cioè quella di un anno divisa per 13. `netta` è vuota dove non si può calcolare |
| `unita` | Lire fino al 2001, euro dal 2002 |
| `etichetta_lorda` | `dato` o `stima`. La paga netta di questi lavori è sempre una stima |
| `fonte`, `nota` | Da dove viene la paga lorda e come è stata ottenuta |
| `fonte_netta`, `nota_netta` | Come sono state calcolate le trattenute |

Un anno che manca non ha la riga.

## Che cosa misura la paga di un lavoro

Non c'è una fonte che conti tutti i lavori allo stesso modo. Ogni lavoro ha una sola misura, scritta in `mestieri.csv`.

| Misura | Lavori | Anni | Che cosa è |
|---|---:|---|---|
| Contratto nazionale | 197 | 1946-2025 | La paga scritta nel contratto, senza straordinari e premi. Per 30 lavori è la media di tutti i livelli |
| Lavoro in proprio | 135 | 1988-2024 | Il reddito medio di un anno, tolte le spese. Nei dati del ministero manca chi è in regime forfettario, riservato a chi ha ricavi bassi. Solo lordo |
| Settore pubblico | 91 | 1985-2025 | Quanto lo Stato ha pagato in media per ogni persona, senza straordinari e arretrati. Prima del 2001 è ricavata dal contratto |
| Media dell'Inps | 33 | 2008-2025 | Quanto ha ricevuto in un anno chi ha fatto quel lavoro. Conta anche chi ha lavorato pochi mesi o pochi giorni. Quasi sempre solo lordo |
| Sondaggio | 20 | 2018-2025 | La paga dichiarata da chi lavora in Italia nel sondaggio di Stack Overflow, valore centrale di almeno dieci risposte |
| Importo fissato | 12 | 1946-2025 | La somma scritta in una legge o in un accordo: sindaci, parlamentari, sacerdoti, soldati di leva. Solo lordo |

Due lavori si confrontano bene solo quando la paga misura la stessa cosa.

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
| Paga lorda dei primi sei lavori | 1986-1989 e dal 2011, più altri anni secondo il lavoro | Dal 2011 la paga del 2010 è aggiornata con l'indice Istat del contratto. Dal 1986 al 1989 la paga sta tra due valori pubblicati e segue l'indice Istat del settore. Per gli altri anni il conto è nella nota |
| Paga netta dei primi sei lavori | dal 1986, più altri anni secondo il lavoro. Per i ministeri tutti | Dal 2000 si usa la quota di trattenute calcolata da Eurostat per una persona sola senza figli. Dal 1986 al 1999 la quota è intermedia tra quella Istat e quella Eurostat |
| Paga lorda degli altri lavori | 6.613 paghe su 12.534 | Dal 1953 al 1983 è la paga dell'operaio metalmeccanico (o del muratore, per l'edilizia) moltiplicata per il rapporto tra i due lavori nell'inchiesta internazionale di ottobre. Dal 1985 è la paga del contratto raccolta nella stessa inchiesta. Dopo l'ultima cifra pubblicata segue l'indice Istat del contratto. Gli anni fuori linea, quasi sempre per arretrati, sono sostituiti da un valore tra i due vicini |
| Paga netta degli altri lavori | tutti | Fino al 1973 ha la quota di trattenute dell'operaio metalmeccanico, o del muratore per l'edilizia. Se la paga è più alta, la quota sta tra quella dell'operaio e quella dell'impiegato dell'industria. Se supera di oltre il 15% la paga dell'impiegato, il netto non si calcola: succede a nove lavori, come linotipista e stampatore. Dal 1974 la quota è corretta con gli scaglioni dell'Irpef. Dal 2000 è quella calcolata da Eurostat per una persona sola senza figli |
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

- **Paghe di lavori diversi.** Contratto, reddito in proprio e media dell'Inps misurano cose diverse.
- **Lavoro in proprio, 2017 e 2019.** Nel 2017 cambia il modo di calcolare il reddito delle piccole imprese: quell'anno è una stima tra il 2016 e il 2018. Dal 2019 molti piccoli autonomi passano al regime forfettario ed escono dai conti: il reddito medio di chi resta è più alto.
- **Paghe, 1985 e 2007.** Per molti lavori con un contratto, fino al 1984 la paga è ricavata da quella di un operaio metalmeccanico, dal 1985 è quella scritta nel contratto e dal 2007 segue l'indice Istat.
- **Casa, 1974.** Il prezzo cresce del 51% in un anno, dopo il 20% del 1973. Il salto è nell'indice BIS, non è un errore di copiatura.
- **Auto.** Quando cambia il modello più venduto cambia anche la dimensione dell'auto. Nel 1972 il prezzo è più del doppio del 1971 perché la Fiat 128 supera la 500.
- **Deficit e interessi, 1968.** Fino al 1967 riguardano solo lo Stato centrale; dal 1968 tutte le amministrazioni pubbliche, compresi gli enti locali. Una parte dell'aumento del 1968 viene da qui.
- **Pensioni.** L'importo medio è per pensione, non per pensionato: molte persone ne ricevono più di una.
- **Stranieri.** Fino al 1997 ci sono solo i censimenti del 1981 e del 1991. Sono contati i residenti, non chi è in Italia senza residenza.

Gli altri cambi sono in `cambi-di-definizione.csv`. I programmi che hanno prodotto le tabelle sono nella cartella `calcoli`.

## Che cosa manca

- Prezzo della Fiat Topolino, cioè l'auto dal 1946 al 1955.
- Paga di molti lavori in molti anni. Ogni lavoro comincia dal primo anno in cui è stata trovata una cifra, che quasi mai è l'anno in cui il lavoro è nato.
- Lavori senza una fonte sicura, che quindi non sono nell'elenco: per esempio rider, youtuber, pescatore, mezzadro, presidente del Consiglio.
- Ore di lavoro: ci sono solo per i primi sei lavori, dal 1947 per operaio metalmeccanico e impiegato dell'industria, dal 2005 per gli altri quattro. Senza, i minuti di lavoro non si calcolano.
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
| Wikipedia | Sì, citando la fonte e con la stessa licenza (CC BY-SA 4.0). Riguarda le date dei governi in `governi.csv` e la paga dei soldati di leva |
| Siti di auto e giornali | Da verificare: non ci sono condizioni scritte. Riguarda il prezzo dell'auto più venduta |
| Inps, Ragioneria dello Stato, ministero dell'Economia | Sì, citando la fonte: valgono come dati aperti per legge. Riguarda le paghe del settore pubblico, del lavoro in proprio e le medie dell'Inps |
| [Stack Overflow](https://survey.stackoverflow.co/) | Sì, citando la fonte e con la stessa licenza, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Riguarda le righe di `mestieri-paghe.csv` con la fonte `stackoverflow-sondaggio`: chi le mette in un'altra tabella pubblica deve tenere la licenza ODbL |
| [National Bureau of Economic Research](https://www.nber.org/research/data/occupational-wages-around-world-oww-database) | Da verificare: la pagina non scrive le condizioni. Riguarda le paghe di 136 lavori, dal 1953 al 2000, che hanno la fonte `oww-nber` |
| Casse dei professionisti, giornali e altri siti | Da verificare: non ci sono condizioni scritte. Riguarda avvocati, architetti, ingegneri, psicologi e altri professionisti, più colf, sindaci, sacerdoti e mondine. Le fonti sono in `fonti.csv` con «Da verificare» |

"Per legge" indica l'[articolo 52, comma 2, del Codice dell'amministrazione digitale](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legislativo:2005-03-07;82~art52): i dati e i documenti che un ente pubblico pubblica senza una licenza espressa si intendono aperti. Nelle prime pagine degli annuari non ci sono divieti, e il Sommario 1926-1985 e gli annuari del 1984 e del 1986 autorizzano la riproduzione citando la fonte. Questa è una lettura del testo di legge, non un parere legale.

Il sito del Fondo monetario rifiuta l'accesso ai programmi. Le sue cifre vengono dalla [copia di Our World in Data](https://ourworldindata.org/grapher/historical-gov-spending-gdp) e le sue condizioni dalla [copia archiviata da DataHub](https://github.com/datasets/debt-interest-vs-defence/tree/main/archive).

Tre pagine non si sono aperte e il loro contenuto è stato letto solo nel riassunto di una ricerca: `motor1-fiat-500` (auto, 1968), `omi-cs2018` (casa, 2017) e `euronews-europarlamentari` (indennità del 2019). Vanno ricontrollate a mano.

## Aggiornamento annuale

1. **Valore della moneta:** cambia l'anno di riferimento, quindi si sostituisce tutta la tabella.
2. **Conti dello Stato, lavoro e popolazione:** si riscaricano le tavole Eurostat. Possono cambiare anche gli anni passati.
3. **Casa:** Rapporto immobiliare residenziale dell'Agenzia delle Entrate, a maggio.
4. **Paghe e cibo:** indici Istat dei contratti e dei prezzi per prodotto. Per gli altri lavori anche Conto annuale, Isa, osservatori Inps e sondaggio di Stack Overflow: i programmi sono in `calcoli/estrai`.
5. **Auto:** modello più venduto dell'anno e listino della versione base.
6. **Pensioni:** Annuario statistico italiano, a dicembre.
