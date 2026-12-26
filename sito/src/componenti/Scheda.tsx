// La pagina di un anno e quella del confronto tra due anni: stesse righe, ma la prima mostra solo il suo anno.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ANNI, PRIMO_ANNO, ULTIMO_ANNO } from '../lib/archivio.ts';
import { inStipendi, mestiere as mestiereDa, mestiereDiPartenza, misuraComune, paga, type Mestiere, type TipoPaga } from '../lib/calcoli.ts';
import { SP, diOggi, importo, quantita, stipendi } from '../lib/formato.ts';
import { altriDati, righeGrandi, righePaese, righePaga } from '../lib/schede.ts';
import { ALTEZZA_MASSIMA, LARGHEZZA, disegnaScheda } from '../lib/disegna.ts';
import { firma } from '../lib/scarica.ts';
import { NOME_SITO, colore, decennio, percorso, senzaBase } from '../lib/sito.ts';
import { leggiAnno, scriviScelte, usaCollegamenti, usaPrimaDelDisegno, usaScelte } from '../lib/stato.ts';
import { titoloAnno, titoloConfronto } from '../lib/titoli.ts';
import Comandi from './Comandi.tsx';
import Condividi from './Condividi.tsx';
import { Destra, Sinistra } from './Icone.tsx';
import RigaDato from './RigaDato.tsx';
import ScegliAnno from './ScegliAnno.tsx';
import Striscia from './Striscia.tsx';

interface Props {
  modo: 'anno' | 'confronto';
  primo: number;
  /** Serve solo nel confronto. */
  secondo?: number;
}

/** «Nel 1981 un operaio metalmeccanico prendeva 518.842 lire netti al mese, cioè 1.296 € di oggi.» */
function FrasePaga({ anno, mestiere: m, tipo, breve = false }: { anno: number; mestiere: Mestiere; tipo: TipoPaga; breve?: boolean }) {
  const n = paga(m, tipo, anno).valore;
  if (n === null) return <>{`Nel ${anno} la paga ${mestiereDa(m).dell} non è disponibile.`}</>;
  const oggi = diOggi(n, anno, ULTIMO_ANNO);
  return (
    <>
      Nel {anno} {breve ? '' : `${mestiereDa(m).un} prendeva `}
      <strong>{importo(n, anno)}</strong>
      {breve ? '' : ` ${tipo === 'netta' ? 'netti' : 'lordi'} al mese`}
      {oggi && `, cioè ${oggi}`}.
    </>
  );
}

const annoDalPercorso = (): number | null => {
  const m = senzaBase(location.pathname).match(/^\/(\d{4})\/?$/);
  return m ? leggiAnno(`?anno=${m[1]}`, 'anno') : null;
};

export default function Scheda({ modo, primo, secondo = primo }: Props) {
  const [scelte, cambiaScelte] = usaScelte();
  const [a, setA] = useState(primo);
  const [b, setB] = useState(secondo);
  /** Letto ad alta voce quando l'anno cambia con le frecce: gli altri comandi si leggono da soli. */
  const [annuncio, setAnnuncio] = useState('');

  const anni = useMemo(() => (modo === 'anno' || a === b ? [a] : [a, b]), [modo, a, b]);
  const m = scelte.mestiere ?? mestiereDiPartenza(...anni);
  const misura = misuraComune(m, scelte.tipo, anni);
  const cerca = scriviScelte(scelte);

  // Gli anni del confronto stanno nell'indirizzo: si leggono all'apertura e quando si torna indietro.
  usaPrimaDelDisegno(() => {
    const leggi = () => {
      if (modo === 'confronto') {
        setA(leggiAnno(location.search, 'da') ?? primo);
        setB(leggiAnno(location.search, 'a') ?? secondo);
      } else setA(annoDalPercorso() ?? primo);
    };
    leggi();
    addEventListener('popstate', leggi);
    return () => removeEventListener('popstate', leggi);
  }, [modo, primo, secondo]);

  const indirizzo = useCallback(
    (x: number, y: number, s = scelte) =>
      modo === 'confronto' ? percorso('/confronto/') + scriviScelte(s, { da: x, a: y }) : percorso(`/${x}/`) + scriviScelte(s),
    [modo, scelte],
  );

  const vai = (posto: number, anno: number, finito = true) => {
    const [x, y] = posto === 0 ? [anno, b] : [a, anno];
    setA(x);
    setB(y);
    const nuovo = indirizzo(x, y);
    if (finito && nuovo !== location.pathname + location.search) history.pushState(null, '', nuovo);
  };
  const scegli = (s: Partial<typeof scelte>) => {
    cambiaScelte(s);
    const nuove = { ...scelte, ...s };
    history.replaceState(null, '', senzaBase(location.pathname) === '/' ? percorso('/') + scriviScelte(nuove) : indirizzo(a, b, nuove));
  };
  const scegliMestiere = (x: Mestiere) =>
    // Tornare all'operaio vuol dire tornare al mestiere di partenza, che nel 1946 è un altro.
    scegli({ mestiere: x === 'operaio-metalmeccanico' && mestiereDiPartenza(...anni) === x ? null : x });

  usaCollegamenti(scelte);
  useEffect(() => {
    const radice = document.documentElement;
    radice.dataset.decennio = String(decennio(a));
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', colore(a));
    document.title = modo === 'confronto' ? titoloConfronto(a, b) : titoloAnno(a);
  }, [a, b, modo]);

  const { grandi, paese, paghe, gruppi, barre } = useMemo(
    () => ({
      grandi: righeGrandi(anni, m, misura.tipo),
      paese: righePaese(anni),
      paghe: righePaga(anni, m),
      gruppi: altriDati(anni, m, misura.tipo),
      barre: ANNI.map((x) => inStipendi('casa', x, m, misura.tipo).valore),
    }),
    [anni, m, misura.tipo],
  );

  const solo = anni.length === 1;
  const descrivi = (anno: number) => {
    const n = barre[anno - PRIMO_ANNO];
    return n === null ? 'paga non disponibile' : `${stipendi(n)} per una casa`;
  };
  /** La risposta alla domanda del titolo, per la casa: è anche quello che dicono le barre. */
  const risposta = () => {
    const [x, y] = [barre[a - PRIMO_ANNO], barre[b - PRIMO_ANNO]];
    const per = `per una casa di 90${SP}m²`;
    if (solo) return x === null ? `Conto non disponibile ${per}` : <><strong>{stipendi(x)}</strong> {per}</>;
    return (
      <>
        <strong>{x === null ? 'non disponibile' : stipendi(x)}</strong> nel {a}, <strong>{y === null ? 'non disponibile' : quantita(y)}</strong> nel {b} {per}
      </>
    );
  };
  const riga = (aspetto: 'grande' | 'paese' | 'piccola') => (r: (typeof grandi)[number]) => (
    <RigaDato key={r.id} riga={r} aspetto={aspetto} anni={anni} cerca={cerca} />
  );
  const freccia = (anno: number, verso: 'prima' | 'dopo') =>
    anno >= PRIMO_ANNO && anno <= ULTIMO_ANNO ? (
      <a
        className={`passo passo-${verso}`}
        href={indirizzo(anno, b)}
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
          e.preventDefault();
          vai(0, anno);
          setAnnuncio(`${anno}: ${descrivi(anno)}`);
        }}
      >
        {verso === 'prima' && <Sinistra />}
        {anno}
        {verso === 'dopo' && <Destra />}
      </a>
    ) : (
      <span />
    );

  return (
    <div className={solo ? 'scheda scheda-sola' : 'scheda'}>
      <section className="campo apertura">
        <div className="contenuto apertura-griglia">
          {modo === 'anno' ? (
            <div className="titolo-anno">
              <h1>
                Quanti stipendi servivano nel <span className="solo-lettori">{a}</span>
              </h1>
              <ScegliAnno anno={a} etichetta="Scegli un anno" alCambio={(x) => vai(0, x)} classe="gigante" />
            </div>
          ) : (
            <div className="titolo-anno titolo-confronto">
              <h1>
                Due anni a confronto<span className="solo-lettori">{`: ${a} e ${b}`}</span>
              </h1>
              <div className="due-anni">
                <ScegliAnno anno={a} etichetta="Primo anno" alCambio={(x) => vai(0, x)} classe="gigante" />
                <ScegliAnno anno={b} etichetta="Secondo anno" alCambio={(x) => vai(1, x)} classe="gigante secondo" />
              </div>
            </div>
          )}
          <div className="linea">
            <p className={modo === 'anno' ? 'risposta' : 'risposta risposta-doppia'}>{risposta()}</p>
            <p className="solo-lettori" role="status">
              {annuncio}
            </p>
            <Striscia
              valori={barre}
              scelti={modo === 'anno' ? [a] : [a, b]}
              alCambio={vai}
              descrivi={descrivi}
              nomi={modo === 'anno' ? ['Anno, sulla linea del tempo'] : ['Primo anno, sulla linea del tempo', 'Secondo anno, sulla linea del tempo']}
            />
            <div className="passi">
              {modo === 'anno' && freccia(a - 1, 'prima')}
              <p>{modo === 'anno' ? 'Ogni barra è un anno: trascina per cambiarlo' : 'Ogni barra è un anno: trascina i due segni'}</p>
              {modo === 'anno' && freccia(a + 1, 'dopo')}
            </div>
          </div>
        </div>
        <div className="contenuto apertura-paga">
          <Comandi mestiere={m} tipo={misura.tipo} alMestiere={scegliMestiere} alTipo={(tipo) => scegli({ tipo })} />
          <p className="frase-paga">
            <FrasePaga anno={a} mestiere={m} tipo={misura.tipo} />
            {!solo && (
              <>
                {' '}
                <FrasePaga anno={b} mestiere={m} tipo={misura.tipo} breve />
              </>
            )}{' '}
            {scelte.mestiere === 'operaio-metalmeccanico' && anni.includes(PRIMO_ANNO) && (
              <button type="button" className="come-collegamento" onClick={() => scegli({ mestiere: null })}>
                Usa quella dell’impiegato dei ministeri.
              </button>
            )}
          </p>
          {scelte.mestiere === null && anni.includes(PRIMO_ANNO) && (
            <p className="avviso">Nel {PRIMO_ANNO} la paga dell’operaio non è disponibile: qui c’è l’impiegato dei ministeri.</p>
          )}
          {misura.ripiego && (
            <p className="avviso">
              {solo ? `Nel ${a} il netto non è disponibile: i conti usano il lordo.` : 'Il netto manca in uno dei due anni: entrambe le colonne usano il lordo.'}
            </p>
          )}
        </div>
      </section>

      <div className="tavola">
        <div className="campo in-alto">
          <div className="contenuto in-alto-griglia">
            <p className="in-alto-paga">
              {mestiereDa(m).nome}, paga {misura.tipo}
            </p>
            <p className="in-alto-anno">
              <span className="segno" aria-hidden="true" />
              {a}
            </p>
            {!solo && (
              <p className="in-alto-anno">
                <span className="segno segno-secondo" aria-hidden="true" />
                {b}
              </p>
            )}
          </div>
        </div>

        <section className="campo sei" aria-labelledby="sei-numeri">
          <div className="contenuto">
            <h2 id="sei-numeri" className="solo-lettori">
              I sei numeri principali
            </h2>
            <p className="legenda">
              <span className="segno" aria-hidden="true" />
              Ogni mattoncino è uno stipendio, ogni fila è un anno di paga: 13 mensilità.
            </p>
            {grandi.map(riga('grande'))}
            {paese.map(riga('paese'))}
            <p className="invito">Premi sul nome di un dato per leggere che cosa misura e da dove viene.</p>
            <Condividi
              indirizzo={indirizzo(a, b)}
              nomeFile={`quanti-stipendi-${anni.join('-')}.png`}
              misure={[LARGHEZZA, ALTEZZA_MASSIMA]}
              disegna={(t) => disegnaScheda(t, { anni, mestiere: m, tipo: misura.tipo }, firma(NOME_SITO))}
            />
          </div>
        </section>

        <div className="contenuto altri">
          <section aria-labelledby="paga">
            <h2 id="paga">La paga {mestiereDa(m).dell}</h2>
            {paghe.map(riga('piccola'))}
          </section>
          {gruppi.map((g) => (
            <section key={g.id} aria-labelledby={g.id}>
              <h2 id={g.id}>{g.titolo}</h2>
              {g.premessa && <p className="premessa">{g.premessa}</p>}
              {g.righe.map(riga('piccola'))}
            </section>
          ))}
          <p className="nota-fondo">«Oggi» vuol dire {ULTIMO_ANNO}, l’ultimo anno completo.</p>
          <nav className="prosegui" aria-label="Continua">
            {modo === 'anno' ? (
              <a href={percorso('/confronto/') + scriviScelte(scelte, { da: a, a: a === ULTIMO_ANNO ? a - 50 : ULTIMO_ANNO })}>Confronta il {a} con un altro anno</a>
            ) : (
              <a href={percorso(`/${a}/`) + cerca}>Apri la scheda del {a}</a>
            )}
            <a href={percorso('/il-tuo-stipendio/') + cerca}>Confronta il tuo stipendio</a>
            <a href={percorso('/nel-tempo/casa/') + cerca}>Segui un prezzo anno per anno</a>
          </nav>
        </div>
      </div>
    </div>
  );
}
