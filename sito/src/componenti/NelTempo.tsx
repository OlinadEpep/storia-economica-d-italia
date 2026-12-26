// Un solo bene in tutti gli anni: grafico, lettura di un anno, tabella e spiegazioni.
import { useMemo, useState } from 'react';
import { PRIMO_ANNO, ULTIMO_ANNO } from '../lib/archivio.ts';
import { seriePrezzo, type Bene } from '../lib/calcoli.ts';
import { ALTEZZA_MASSIMA, LARGHEZZA, disegnaAndamento } from '../lib/disegna.ts';
import { mestiere as mestiereDa } from '../lib/mestieri.ts';
import { firma } from '../lib/scarica.ts';
import { avvisoPaga } from '../lib/schede.ts';
import { BENI, NOME_SITO, percorso } from '../lib/sito.ts';
import { scriviScelte, usaCollegamenti, usaPrimaDelDisegno, usaScelte, type Scelte } from '../lib/stato.ts';
import { andamento, contoDi, nomeMisura, type Misura } from '../lib/tempo.ts';
import { Interruttore, ScegliPaga } from './Comandi.tsx';
import Condividi from './Condividi.tsx';
import Fonti from './Fonti.tsx';
import Grafico from './Grafico.tsx';
import ScegliLavoro from './ScegliLavoro.tsx';

export default function NelTempo({ bene }: { bene: Bene }) {
  const [scelte, cambiaScelte] = usaScelte();
  usaCollegamenti(scelte);
  const [misura, setMisura] = useState<Misura>('lavoro');
  const [anno, setAnno] = useState(ULTIMO_ANNO);
  usaPrimaDelDisegno(() => {
    const leggi = () => setMisura(new URLSearchParams(location.search).get('misura') === 'euro' ? 'euro' : 'lavoro');
    leggi();
    addEventListener('popstate', leggi);
    return () => removeEventListener('popstate', leggi);
  }, []);

  const { titolo } = BENI.find((b) => b.id === bene)!;
  const m = scelte.mestiere ?? 'operaio-metalmeccanico';
  const { a, dell, netto } = mestiereDa(m);
  const tipo = netto ? scelte.tipo : 'lorda';
  const dati = useMemo(() => andamento(bene, m, tipo, misura), [bene, m, tipo, misura]);
  const cerca = (s: Scelte = scelte, mis: Misura = misura) => scriviScelte(s, mis === 'euro' ? { misura: 'euro' } : {});
  const indirizzo = (s?: Scelte, mis?: Misura) => percorso(`/nel-tempo/${bene}/`) + cerca(s, mis);
  const scegli = (s: Partial<Scelte>) => {
    cambiaScelte(s);
    history.replaceState(null, '', indirizzo({ ...scelte, ...s }));
  };
  const p = dati.punti[anno - PRIMO_ANNO];
  const conto = contoDi(bene, m, misura);
  const colonna = { stipendi: 'Stipendi', minuti: 'Lavoro', quantita: 'Con uno stipendio', euro: 'In euro di oggi' }[conto];
  /** Che cosa mostra il grafico, sotto al grafico e nell'immagine da scaricare. */
  const [didascalia, sotto] = {
    stipendi: [`Quanti stipendi servivano, con la paga ${tipo} ${dell}.`, `Quanti stipendi ${tipo === 'netta' ? 'netti' : 'lordi'} servivano ${a}`],
    minuti: [`Quanto lavoro serviva, con la paga ${tipo} ${dell}.`, `Quanto lavoro costava ${a}, con la paga ${tipo}`],
    quantita: [`Quanto se ne comprava con la paga ${tipo} di un mese ${dell}.`, `Quanto se ne comprava con la paga ${tipo} di un mese ${dell}`],
    euro: ['Il prezzo di ogni anno, riportato a oggi con l’aumento medio dei prezzi.', 'Il prezzo di ogni anno, riportato a oggi'],
  }[conto];

  return (
    <>
      <section className="campo">
        <div className="contenuto nel-tempo">
          <h1 className="titolo-pagina">
            {titolo}, dal {PRIMO_ANNO} al {ULTIMO_ANNO}
          </h1>
          <nav aria-label="Che cosa seguire">
            <ul className="beni">
              {BENI.map((b) => (
                <li key={b.id}>
                  <a href={percorso(`/nel-tempo/${b.id}/`) + cerca()} aria-current={b.id === bene ? 'page' : undefined}>
                    {b.nome}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="comandi">
            <Interruttore
              nome="Misura"
              valore={misura}
              voci={[
                { id: 'lavoro', testo: nomeMisura(bene, m) },
                { id: 'euro', testo: 'in euro di oggi' },
              ]}
              alCambio={(x) => {
                setMisura(x);
                history.replaceState(null, '', indirizzo(scelte, x));
              }}
            />
            {misura === 'lavoro' && (
              <>
                <ScegliLavoro valore={m} alCambio={(x) => scegli({ mestiere: x === 'operaio-metalmeccanico' ? null : x })} />
                <ScegliPaga mestiere={m} valore={tipo} alCambio={(t) => scegli({ tipo: t })} />
              </>
            )}
          </div>

          <div className="lettura">
            <p className="lettura-anno">{anno}</p>
            <div>
              <p className="lettura-valore">
                <strong>{p.testo}</strong> {p.valore !== null && p.etichetta === 'stima' && <span className="stima">stima</span>}
                {p.modello && <span> {p.modello}</span>}
              </p>
              <p className="lettura-prezzo">
                {p.prezzo === null
                  ? 'Prezzo non disponibile'
                  : misura === 'lavoro'
                    ? `Prezzo: ${p.prezzo}${p.oggi ? `, ${p.oggi} di oggi` : ''}`
                    : p.oggi && `Prezzo di allora: ${p.prezzo}`}
              </p>
            </div>
          </div>
          <Grafico dati={dati} anno={anno} alCambio={setAnno} nome={`${titolo}, ${{ stipendi: 'stipendi che servono', minuti: 'lavoro che serve', quantita: 'quanto se ne compra con uno stipendio', euro: 'prezzo in euro di oggi' }[conto]}`} />
          <p className="didascalia">
            {didascalia} {misura === 'lavoro' && avvisoPaga(m, [])}{' '}
            {dati.stime === 'tutte' ? 'Tutti i numeri sono stime.' : dati.stime === 'alcune' ? 'Dove la linea è tratteggiata il numero è una stima.' : ''} {dati.mancanze.join(' ')}
          </p>
          <Condividi
            indirizzo={indirizzo()}
            nomeFile={`quanti-stipendi-${bene}${misura === 'euro' ? '-in-euro' : ''}.png`}
            misure={[LARGHEZZA, ALTEZZA_MASSIMA]}
            disegna={(t) => disegnaAndamento(t, { titolo, sotto, dati, mensilita: conto === 'stipendi' || conto === 'quantita' }, firma(NOME_SITO))}
          />
        </div>
      </section>

      <div className="contenuto altri">
        <section aria-labelledby="tabella">
          <h2 id="tabella">Tutti i numeri</h2>
          <details className="apri">
            <summary>
              <span className="da-chiusa">Apri la tabella</span>
              <span className="da-aperta">Chiudi la tabella</span>
            </summary>
            <div className="tabella-lunga" role="region" aria-label={`${titolo}, tutti gli anni`} tabIndex={0}>
              <table className="tabella tabella-numeri">
                <thead>
                  <tr>
                    <th scope="col">Anno</th>
                    <th scope="col">Prezzo di allora</th>
                    <th scope="col">{colonna}</th>
                  </tr>
                </thead>
                <tbody>
                  {[...dati.punti].reverse().map((x) => (
                    <tr key={x.anno}>
                      <th scope="row">
                        <a href={percorso(`/${x.anno}/`) + scriviScelte(scelte)}>{x.anno}</a>
                        {x.modello && <span className="modello">{x.modello}</span>}
                      </th>
                      <td>{x.prezzo ?? 'n.d.'}</td>
                      <td>
                        {x.corto}
                        {x.valore !== null && x.etichetta === 'stima' && <span className="stima">stima</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
          <p className="premessa">
            n.d. vuol dire non disponibile. Scarica i prezzi in una tabella CSV: <a href={percorso(`/dati/${seriePrezzo(bene)}.csv`)} download>{seriePrezzo(bene)}.csv</a>.
          </p>
        </section>

        <section aria-labelledby="come">
          <h2 id="come">Che cosa misura</h2>
          <div className="testo">
            {dati.spiegazioni.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
          {dati.cambi.length > 0 && (
            <div className="testo">
              <h3>Quando è cambiato il modo di contare</h3>
              <ul>
                {dati.cambi.map((c) => (
                  <li key={c.anno + c.testo}>
                    <strong>{c.anno}</strong>: {c.testo}.
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="testo">
            <h3>Fonti</h3>
            <Fonti fonti={dati.fonti} />
          </div>
        </section>
        <nav className="prosegui" aria-label="Continua">
          <a href={percorso(`/${anno}/`) + scriviScelte(scelte)}>Apri la scheda del {anno}</a>
          <a href={percorso('/il-tuo-stipendio/') + scriviScelte(scelte)}>Prova con il tuo stipendio</a>
        </nav>
      </div>
    </>
  );
}
