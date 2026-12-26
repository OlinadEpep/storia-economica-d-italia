# Casi d'uso

Confermati il 25 dicembre 2026. Dal 26 dicembre la scheda di un anno mostra solo quell'anno, senza confronti automatici. Questo documento dice che cosa fa il sito e con quali regole. Le scelte tecniche sono in fondo. Il nome del sito è ancora da decidere.

## Scopo

Un sito open source che mostra agli italiani i dati economici del Paese, anno per anno, dal 1946 all'ultimo anno completo. È pensato per chi non sa di economia.

- Si vede bene da computer e da telefono.
- È solo in italiano e non chiede registrazione.
- Mostra i numeri, la fonte e una frase che spiega che cosa misurano, senza giudizi. Il governo in carica è indicato, ma non viene collegato ai dati.

## I quattro casi d'uso

### 1. Scegliere un anno (uso principale)

Il sito si apre sull'ultimo anno completo. Da lì si sceglie un altro anno e si vedono solo i suoi dati, in quest'ordine:

1. **Sei numeri:**
   - casa di 90 m², in stipendi
   - monolocale di 30 m², in stipendi
   - auto più venduta dell'anno, in stipendi
   - inflazione
   - disoccupati
   - debito pubblico in rapporto al PIL
2. **La paga del mestiere scelto**, lorda e netta.
3. **Gli altri dati dell'anno:** prezzi, conti dello Stato, lavoro, popolazione, immigrazione, pensioni, governo in carica e al massimo tre fatti dell'anno.

Nessun confronto parte da solo: per mettere due anni uno accanto all'altro si va nella sezione apposita.

### 2. Confrontare due anni

Gli stessi dati per due anni a scelta, uno accanto all'altro.

- Le due colonne usano sempre la stessa misura. Se il netto manca in uno dei due anni, entrambe usano il lordo, e c'è scritto.
- Se una definizione è cambiata tra i due anni, la pagina lo segnala.

### 3. Confrontare il proprio stipendio

Si scrivono un importo e un anno, e si vede il confronto con gli altri anni. L'importo resta nel browser: non entra nei link, nelle immagini o nelle statistiche.

### 4. Seguire un solo bene per tutti gli anni

Si sceglie un bene e si vede come cambia nel tempo: casa, monolocale, auto, pane, pasta, latte, carne, olio, zucchero, caffè.

### Condivisione

Ogni scheda e ogni confronto ha un link proprio e un'immagine scaricabile. Nell'immagine ci sono la fonte, l'anno e, quando serve, l'etichetta "stima".

## Come si conta il potere d'acquisto

- **Netto e lordo:** il conto parte dal netto e si cambia con un tocco. Il netto è per un lavoratore senza familiari a carico: dove Istat lo pubblica è un dato, negli altri anni è una stima.
- **Paga:** quella del contratto nazionale, senza straordinari e premi.
- **Mestiere di partenza:** operaio metalmeccanico. Solo per il 1946 è l'impiegato dei ministeri, perché la paga dell'operaio parte dal 1947.
- **Casa:** acquisto di un appartamento di 90 m² o di un monolocale di 30 m², prezzo medio nazionale.
- **Auto:** il modello più venduto dell'anno, al prezzo di listino della versione base. Dal 1946 al 1955 compare "non disponibile", perché il prezzo della Fiat Topolino non è stato trovato.
- **Cibo:** il prezzo e i minuti di lavoro che servono a comprarlo.
- **Moneta:** prima del 2002 si mostrano le lire dell'epoca e accanto il valore in euro di oggi, corretto per l'inflazione.

## Al lancio e dopo

| Al lancio | Dopo |
|---|---|
| Sei mestieri con una sola paga: operaio metalmeccanico, impiegato dell'industria, commesso, conducente di tram, impiegato dei ministeri, funzionario dei ministeri | Paghe a inizio carriera, 10 e 20 anni, dove il contratto le prevede |
| | Bracciante agricolo, insegnante, infermiere, panettiere, parlamentare (valore unico), sindaco (per dimensione del comune) |
| Prezzo delle case, media nazionale | Prezzi delle case per città, altri dati sulla casa |
| Il proprio stipendio con un importo e un anno | Storia completa dei propri stipendi |
| Nessuna statistica d'uso e nessun cookie | Cookie che contano i clic senza riconoscere la persona |
| Potere d'acquisto, prezzi, conti dello Stato, lavoro, popolazione, immigrazione, pensioni, governo e fatti dell'anno | Istruzione, vita quotidiana, commercio estero, povertà |

Salute e criminalità sono escluse. L'affitto entra solo se si trova una fonte solida.

## Regole sui dati

- Ogni numero ha la fonte e l'etichetta "dato" o "stima". Se manca, compare "non disponibile". Un dato mancante non ritarda il lancio.
- I dati si aggiornano una volta all'anno, a cura del responsabile del progetto.
- Le tabelle si scaricano in CSV e si riusano citando la fonte. Prima di pubblicare una serie si controllano le condizioni d'uso della sua fonte.
- Altri mestieri si propongono su GitHub, con fonte obbligatoria. Li approva il responsabile del progetto.
- I fatti dell'anno sono economici o politici, hanno una fonte e non contengono aggettivi. Li approva il responsabile del progetto.

## Dati che mancano

Le tabelle sono nella cartella `dati`, con la guida in `dati/LEGGIMI.md`. Dove un dato manca, il sito scrive "non disponibile".

- Prezzo della Fiat Topolino, cioè l'auto dal 1946 al 1955.
- Paga del 1946 per tutti i mestieri tranne i due dei ministeri.
- Ore di lavoro del 1946 per tutti i mestieri, e fino al 2004 per commesso, conducente di tram e ministeri: servono per i minuti di lavoro.
- Prezzo del caffè nel 1946 e nel 1947.
- Occupati e disoccupati prima del 1959.
- Tasse e contributi in rapporto al PIL prima del 1980.
- Scioperi dal 1946 al 1948 e dopo il 2009.
- Italiani partiti e tornati nel 2006, 2007, 2009, 2010 e 2025.
- Pensioni del 2024 e del 2025, e di molti anni prima del 1974.
- Stranieri residenti prima del 1981 e tra un censimento e l'altro fino al 1997.
- Fatti dell'anno: vanno scelti e approvati dal responsabile del progetto. Fino ad allora il sito non ne mostra.

## Scelte tecniche

- **Tecnologia:** pagine già pronte, fatte con Astro, React e TypeScript. Il sito è nella cartella `sito`, e `sito/LEGGIMI.md` spiega come accenderlo e come aggiornare i dati.
- **Per ora il sito gira solo in locale**, sul computer del responsabile del progetto, senza spese.
- **Pubblicazione:** su GitHub Pages, quando è tutto pronto e solo dopo l'ok del responsabile del progetto. Nel piano gratuito il progetto su GitHub deve essere pubblico, quindi prima vanno chiarite le condizioni d'uso di tutte le fonti.
- **Nome e indirizzo:** da decidere prima della pubblicazione. Per ora il sito si chiama «Quanti stipendi». L'indirizzo a pagamento è rimandato.
- **Licenza del codice:** MIT.
- **Licenza delle tabelle:** CC BY 4.0, con tre eccezioni dovute alle fonti:
  - prezzo delle case: l'Agenzia delle Entrate non permette di vendere o cedere i dati
  - deficit e interessi dal 1946 al 1979: il Fondo monetario non permette usi commerciali senza un permesso
  - governi: seguono la licenza di Wikipedia (CC BY-SA 4.0)
