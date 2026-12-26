# Da dove vengono le paghe dei lavori

Le tabelle in `sorgenti/mestieri` sono già pronte: per rifare i calcoli questa cartella non serve. Serve per rifarle da capo o per aggiornarle con un anno nuovo.

Ogni programma legge i file scaricati dalla fonte e scrive una tabella. L'uso è scritto nelle prime righe di ciascuno. Il 26 dicembre 2026 sono stati rilanciati tutti e hanno ridato le stesse tabelle.

| Tabella | Programma | Che cosa si scarica |
|---|---|---|
| `istat-professioni.csv` | `istat_professioni.py` | Istat, [Lavoro e retribuzioni](https://ebiblio.istat.it/digibib/Lavoro/Lavoro_Retribuzioni/), volumi e tavole 1999, 2000, 2001-2004 e 2005-2006: la tavola delle paghe per professione |
| `contratti-indici.csv` | `contratti_indici.py` | Istat, [servizio dati](https://esploradati.istat.it/), flusso 155_318: indici delle paghe di ogni contratto |
| `contratti-annui.csv` | `contratti_annui.py` | Istat, [paghe annue di cassa e di competenza 2005-2010](https://www.istat.it/tavole-di-dati/retribuzioni-contrattuali-annue-valori-di-cassa-e-di-competenza-anni-2005-2010/) e tavola D.4.11 del volume 2001-2004 |
| `sommario-1953-1985.csv` | `sommario_1953_1985.py` | Istat, [Sommario di statistiche storiche 1926-1985](https://ebiblio.istat.it/digibib/), tavola 17.2 |
| `oww-italia.csv` | `oww_italia.py` | NBER, [Occupational Wages around the World](https://www.nber.org/research/data/occupational-wages-around-world-oww-database), terza versione, 1953-2008 |
| `mef-autonomi.csv` | `mef_autonomi.py` | Ministero dell'Economia, [studi di settore e Isa](https://www1.finanze.gov.it/finanze/pagina_dichiarazioni/public/studisettore.php), elenco dettagliato di ogni anno dal 2005 al 2024 |
| `conto-annuale.csv` | `conto_annuale.py` | Ragioneria dello Stato, [Conto annuale](https://contoannuale.rgs.mef.gov.it/), dati e anagrafiche dal 2001 al 2024 (400 MB) |
| `inps.csv` | `inps.py` | Niente: chiede i numeri agli [osservatori statistici dell'Inps](https://servizi2.inps.it/servizi/osservatoristatistici/) |
| `inps-spettacolo.csv` | `inps_spettacolo.py` | Inps, allegati 2010-2014 dell'osservatorio sullo spettacolo; il 2024 e il 2025 li chiede al sito |
| `stackoverflow.csv` | `stack_overflow.py` | [Stack Overflow Developer Survey](https://survey.stackoverflow.co/) dal 2018, solo le risposte dall'Italia |

Quattro tabelle sono ricopiate a mano, con la fonte su ogni riga:

| Tabella | Che cosa contiene |
|---|---|
| `istat-operai-1947-1953.csv` | Paghe lorde minime degli operai a Torino, Milano e Genova: Annuari statistici 1944-48 (tavola 391), 1949-50 (tavola 397) e 1954 |
| `istat-salariati-agricoli.csv` | Paga annua minima dei salariati fissi dell'agricoltura, per provincia: Annuari dal 1954 al 1965. Nell'Annuario del 1957 due righe di Bari sono scambiate, «Salariato non qualificato» e «Massaro di pecore»: al massaro è assegnata la cifra giusta, 282.040 lire |
| `casse.csv` | Redditi medi dei professionisti, dalle casse di previdenza |
| `a-mano.csv` | Paghe fissate da una legge o da un contratto, o lette in una pagina: sindaci, parlamentari, clero, soldati di leva, colf, mondine |

## Regole usate

- La paga è il lordo di un anno diviso 13. È in lire fino al 2001 e in euro dal 2002.
- Ogni lavoro ha un solo tipo di misura: paga del contratto, reddito di chi lavora in proprio, media dell'Inps e così via. Le misure sono spiegate in `dati/mestieri-misure.csv`.
- Il netto si calcola solo per i dipendenti. Per gli altri le trattenute cambiano troppo da persona a persona.
- Se una fonte manca, l'anno resta vuoto.
- Le cifre fuori linea di un solo anno, quasi sempre per arretrati, sono sostituite da una stima e la nota lo dice.
- I dati OWW del 2007 e del 2008 non si usano: ripetono il 2006.
- Negli studi di settore manca chi è in regime forfettario, riservato a chi ha ricavi bassi.
