// Il proprio stipendio negli altri anni. L'importo resta solo in questa pagina: non finisce nei link,
// nelle immagini o nella memoria del browser.
import { useEffect, useId, useMemo, useState } from 'react';
import { ANNI, ULTIMO_ANNO, motivoMancanza, voce } from '../lib/archivio.ts';
import { CON_LE_ORE, inEuroDiOggi, inLire, inStipendiDi, paga, riporta, seriePaga } from '../lib/calcoli.ts';
import { colore, decennio } from '../lib/colori.ts';
import { SP, euro, importo, leggiImporto, numero, quantita, stipendi } from '../lib/formato.ts';
import { mestiere as mestiereDa } from '../lib/mestieri.ts';
import { righeStipendio } from '../lib/schede.ts';
import { percorso } from '../lib/sito.ts';
import { scriviScelte, usaCollegamenti, usaScelte } from '../lib/stato.ts';
import { Interruttore } from './Comandi.tsx';
import { Giu } from './Icone.tsx';
import RigaDato from './RigaDato.tsx';
import ScegliAnno, { OpzioniAnni } from './ScegliAnno.tsx';
import ScegliLavoro from './ScegliLavoro.tsx';
import Striscia from './Striscia.tsx';

const VOCI = [
  { id: 'netta', testo: 'netto' },
  { id: 'lorda', testo: 'lordo' },
] as const;

/** «+12%», «−5%» oppure «uguale». */
const differenza = (mio: number, altro: number): string => {
  const d = Math.round((mio / altro - 1) * 100);
  return d === 0 ? 'uguale' : `${d > 0 ? '+' : ''}${numero(d)}%`;
};

export default function MioStipendio() {
  const [scelte, cambiaScelte] = usaScelte();
  usaCollegamenti(scelte);
  const [scritto, setScritto] = useState('');
  const [anno, setAnno] = useState(ULTIMO_ANNO);
  const [altro, setAltro] = useState(1975);
  const [id, idErrore, idAiuto] = [useId(), useId(), useId()];

  useEffect(() => {
    document.documentElement.dataset.decennio = String(decennio(anno));
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', colore(anno));
  }, [anno]);

  const mio = leggiImporto(scritto);
  const moneta = inLire(anno) ? 'lire' : '€';
  const aggettivo = scelte.tipo === 'netta' ? 'netti' : 'lordi';
  const oggi = mio === null ? null : inEuroDiOggi(mio, anno);

  const problema =
    scritto.trim() !== '' && mio === null
      ? `Scrivi solo il numero, per esempio ${inLire(anno) ? '500.000' : '1.500'}.`
      : mio !== null && oggi !== null && (oggi < 50 || oggi > 100_000)
        ? anno === ULTIMO_ANNO
          ? `Controlla l’importo: hai scritto ${importo(mio, anno)} al mese.`
          : `Controlla l’importo: ${importo(mio, anno)} del ${anno} valgono ${euro(oggi)} di oggi.`
        : null;

  const conti = useMemo(() => {
    if (mio === null) return null;
    const anni = anno === altro ? [anno] : [anno, altro];
    const importi = anni.map((a) => riporta(mio, anno, a));
    return {
      anni,
      importi,
      righe: righeStipendio(anni, importi),
      barre: ANNI.map((a) => inStipendiDi('casa', a, riporta(mio, anno, a)).valore),
      tutti: ANNI.map((a) => {
        const i = riporta(mio, anno, a);
        const quanti = (b: 'casa' | 'monolocale' | 'auto') => {
          const n = inStipendiDi(b, a, i).valore;
          return n === null ? 'n.d.' : quantita(n);
        };
        return { a, i: importo(i, a), casa: quanti('casa'), monolocale: quanti('monolocale'), auto: quanti('auto') };
      }).reverse(),
    };
  }, [mio, anno, altro]);

  const esempio = inLire(anno) ? 500_000 : 1500;
  const cerca = scriviScelte(scelte);
  const scegli = (s: Partial<typeof scelte>) => {
    cambiaScelte(s);
    history.replaceState(null, '', percorso('/il-tuo-stipendio/') + scriviScelte({ ...scelte, ...s }));
  };
  /** Il lavoro scelto, se non è già tra i sei, sta in cima alla tabella. */
  const lavori = [...new Set([...(scelte.mestiere ? [scelte.mestiere] : []), ...CON_LE_ORE])].map(mestiereDa);

  return (
    <div className={conti && conti.anni.length === 1 ? 'scheda scheda-sola' : 'scheda'}>
      <section className="campo apertura">
        <div className="contenuto stipendio-griglia">
          <div>
            <h1 className="titolo-pagina">Quanto vale il tuo stipendio</h1>
            <form className="modulo" onSubmit={(e) => e.preventDefault()}>
              <div className="modulo-importo">
                <label htmlFor={id}>Quanto prendi al mese</label>
                <span className="campo-importo">
                  <input
                    id={id}
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    spellCheck={false}
                    maxLength={14}
                    placeholder={numero(esempio)}
                    value={scritto}
                    aria-invalid={mio === null && scritto.trim() !== ''}
                    aria-describedby={problema ? `${idErrore} ${idAiuto}` : idAiuto}
                    onChange={(e) => setScritto(e.target.value)}
                  />
                  <span>{moneta}</span>
                </span>
              </div>
              <p className="problema" id={idErrore} role="status">
                {problema}
              </p>
              <div className="comandi">
                <label className="menu">
                  <span className="menu-nome">Anno</span>
                  <span className="menu-scelta menu-anno">
                    <select autoComplete="off" value={anno} onChange={(e) => setAnno(Number(e.target.value))}>
                      <OpzioniAnni />
                    </select>
                    <Giu />
                  </span>
                </label>
                <Interruttore
                  nome="Importo"
                  valore={scelte.tipo}
                  voci={VOCI}
                  alCambio={(tipo) => scegli({ tipo })}
                />
              </div>
              <p className="aiuto" id={idAiuto}>
                Quello che scrivi resta su questa pagina: non viene salvato, non viene spedito e non compare nei link.
              </p>
            </form>
          </div>

          <div className="linea">
            {conti ? (
              <>
                <p className="risposta risposta-doppia">
                  Con <strong>{importo(conti.importi[0], anno)}</strong> del {anno}
                  {altro === anno ? (
                    <>
                      {' '}
                      servono <strong>{stipendiO(conti.barre[anno - ANNI[0]])}</strong> per una casa di 90{SP}m²
                    </>
                  ) : (
                    <>
                      {' '}
                      si compra in media quello che nel {altro} si comprava con <strong>{importo(conti.importi[1], altro)}</strong>
                    </>
                  )}
                </p>
                <Striscia
                  valori={conti.barre}
                  scelti={[altro]}
                  riferimento={anno}
                  alCambio={(_, a) => setAltro(a)}
                  descrivi={(a) => `${stipendiO(conti.barre[a - ANNI[0]])} per una casa`}
                  nomi={['L’altro anno, sulla linea del tempo']}
                />
                <div className="passi">
                  <p>Ogni barra dice quanti di questi stipendi servivano per una casa di 90{SP}m². Trascina per cambiare l’altro anno.</p>
                </div>
              </>
            ) : (
              <div className="vuoto">
                <p>Scrivi un importo: vedrai quante paghe servono per una casa, un monolocale e un’auto, e quanto valevano gli stessi soldi in tutti gli altri anni.</p>
                <button type="button" className="pulsante" onClick={() => setScritto(numero(esempio))}>
                  Prova con {importo(esempio, anno)}
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {conti && mio !== null && (
        <>
          <div className="tavola">
            <div className="campo in-alto">
              <div className="contenuto in-alto-griglia in-alto-alta">
                <p className="in-alto-paga">Il tuo stipendio, {scelte.tipo === 'netta' ? 'netto' : 'lordo'}</p>
                <div className="in-alto-doppia">
                  <p className="in-alto-anno">
                    <span className="segno" aria-hidden="true" />
                    {anno}
                  </p>
                  <p>{importo(conti.importi[0], anno)}</p>
                </div>
                {conti.anni.length > 1 && (
                  <div className="in-alto-doppia">
                    <div className="in-alto-anno">
                      <span className="segno segno-secondo" aria-hidden="true" />
                      <ScegliAnno anno={altro} etichetta="L’altro anno" alCambio={setAltro} />
                    </div>
                    <p>{importo(conti.importi[1], altro)}</p>
                  </div>
                )}
              </div>
            </div>
            <section className="campo sei" aria-labelledby="quanti">
              <div className="contenuto">
                <h2 id="quanti" className="solo-lettori">
                  Quanti dei tuoi stipendi servono
                </h2>
                <p className="legenda">
                  <span className="segno" aria-hidden="true" />
                  Ogni mattoncino è uno stipendio, ogni fila è un anno di paga: 13 mensilità.
                </p>
                {conti.righe.map((r) => (
                  <RigaDato key={r.id} riga={r} aspetto="grande" anni={conti.anni} cerca={cerca} />
                ))}
                <p className="invito">
                  L’importo passa da un anno all’altro con l’aumento medio dei prezzi al consumo. Case e auto possono essere cambiate di prezzo più o meno della media: per
                  questo il numero di stipendi è diverso.
                </p>
              </div>
            </section>
          </div>

          <div className="contenuto altri">
            <section aria-labelledby="altre-paghe">
              <h2 id="altre-paghe">Altre paghe del {anno}</h2>
              <p className="premessa">Scegli un lavoro per metterlo in cima alla tabella.</p>
              <div className="comandi comandi-soli">
                <ScegliLavoro valore={lavori[0].id} anni={[anno]} alCambio={(m) => scegli({ mestiere: m })} />
              </div>
              <table className="tabella">
                <thead>
                  <tr>
                    <th scope="col">Lavoro</th>
                    <th scope="col">{scelte.tipo === 'netta' ? 'Netti' : 'Lordi'} al mese</th>
                    <th scope="col">Il tuo rispetto a questa</th>
                  </tr>
                </thead>
                <tbody>
                  {lavori.map((m) => {
                    const p = paga(m.id, scelte.tipo, anno);
                    const lorda = paga(m.id, 'lorda', anno).valore;
                    return (
                      <tr key={m.id}>
                        <th scope="row">
                          <a href={percorso(`/lavori/${m.id}/`) + scriviScelte({ mestiere: null, tipo: scelte.tipo })}>{m.nome}</a>
                        </th>
                        <td>
                          {p.valore !== null ? importo(p.valore, anno) : lorda !== null ? `solo il lordo: ${importo(lorda, anno)}` : motivoMancanza(voce(seriePaga(m.id, 'lorda'), anno))}{' '}
                          {p.etichetta === 'stima' && <span className="stima">stima</span>}
                        </td>
                        <td>{p.valore === null ? '' : differenza(mio, p.valore)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </section>

            <section aria-labelledby="tutti-gli-anni">
              <h2 id="tutti-gli-anni">Il tuo stipendio in tutti gli anni</h2>
              <p className="premessa">
                Per ogni anno: l’importo che valeva quanto i tuoi {importo(mio, anno)} {aggettivo} del {anno}, e quanti ne servivano.
              </p>
              <details className="apri">
                <summary>
                  <span className="da-chiusa">Apri la tabella</span>
                  <span className="da-aperta">Chiudi la tabella</span>
                </summary>
                <div className="tabella-lunga" role="region" aria-label="Il tuo stipendio in tutti gli anni" tabIndex={0}>
                  <table className="tabella tabella-numeri">
                    <thead>
                      <tr>
                        <th scope="col">Anno</th>
                        <th scope="col">Importo</th>
                        <th scope="col">Casa</th>
                        <th scope="col">Mono&shy;locale</th>
                        <th scope="col">Auto</th>
                      </tr>
                    </thead>
                    <tbody>
                      {conti.tutti.map((r) => (
                        <tr key={r.a}>
                          <th scope="row">{r.a}</th>
                          <td>{r.i}</td>
                          <td>{r.casa}</td>
                          <td>{r.monolocale}</td>
                          <td>{r.auto}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            </section>
            <p className="nota-fondo">
              n.d. vuol dire non disponibile. I prezzi di case e auto sono quasi tutti stime: <a href={percorso('/dati/')} data-porta>come sono fatte</a>.
            </p>
          </div>
        </>
      )}
    </div>
  );
}

const stipendiO = (n: number | null): string => (n === null ? 'conto non disponibile' : stipendi(n));
