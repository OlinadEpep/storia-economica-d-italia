# I programmi di calcolo

Rigenerano le tabelle della cartella `dati`. Partono da tre cose:

- i file scaricati dalle fonti, in `sorgenti`;
- le cifre lette a mano dalle pagine degli annuari Istat, in `annuari.py`, `paghe_dati.py` e `sommario85.json`;
- i listini delle auto, in `parte6.py`.

Si lanciano da questa cartella, in ordine. L'ultimo comando controlla il risultato.

```bash
for n in 1 2 3 4 5 6 7 8 9; do uv run --with openpyxl python parte$n.py; done && python3 controlli.py
```

| Programma | Tabelle |
|---|---|
| `parte1.py` | Valore della moneta |
| `parte2.py` | Conti dello Stato, lavoro, popolazione, immigrazione, pensioni |
| `parte3.py` | Prezzo delle case |
| `parte4.py` | Cibo e inflazione |
| `parte5.py` | Paghe dei sei mestieri |
| `parte6.py` | Auto più venduta |
| `parte7.py` | Governi |
| `parte8.py` | Ore di lavoro |
| `parte9.py` | Catalogo delle serie, fonti e cambi di definizione |

`conti.py` legge le fonti dei conti dello Stato fino al 1994 e serve a `parte2.py`. `confronti.py` mostra le differenze tra una fonte e l'altra negli anni in comune.

Il file `sorgenti/conti/fmi_1946_1994.csv` contiene le righe dell'Italia della banca dati "Public Finances in Modern History" del Fondo monetario internazionale. Vengono dalla [copia di Our World in Data](https://catalog.ourworldindata.org/garden/imf/2026-06-12/public_finances_modern_history/public_finances_modern_history.parquet), perché il sito del Fondo rifiuta l'accesso ai programmi. Gli interessi dal 1946 al 1979 sono stati confrontati anche con la copia di DataHub: coincidono.

**Prima di rendere pubblica questa cartella** vanno risolte due cose. I valori dell'Agenzia delle Entrate scritti in `parte3.py` si possono usare ma non cedere. Le cifre del Fondo monetario si possono ridistribuire citandolo, ma non per usi commerciali.
