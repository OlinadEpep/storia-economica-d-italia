// Una riga della scheda: il nome del dato, un numero per ogni anno e, toccando il nome, spiegazione e fonti.
import { useId, useState } from 'react';
import type { Cella, Riga } from '../lib/schede.ts';
import { percorso } from '../lib/sito.ts';
import Fonti from './Fonti.tsx';
import { Giu } from './Icone.tsx';
import Muro from './Muro.tsx';

export type Aspetto = 'grande' | 'paese' | 'piccola';

const Stima = () => <span className="stima">stima</span>;

function CellaDato({ cella, aspetto, seconda }: { cella: Cella; aspetto: Aspetto; seconda: boolean }) {
  const { anno, testo, etichetta, sopra, muro, prezzo, perche } = cella;
  return (
    <div className={seconda ? 'cella cella-seconda' : 'cella'}>
      <div className="cella-numero">
        <span className="solo-lettori">{anno}: </span>
        {sopra && <span className="sopra">{sopra} </span>}
        {!testo && <p className="manca">non disponibile</p>}
        {testo && aspetto === 'grande' && (
          <p className="numerone">
            <strong className="valore">{testo.valore}</strong>{' '}
            <span className="accanto">
              {etichetta === 'stima' && <Stima />} <span>{testo.valore === '1' ? 'stipendio' : 'stipendi'}</span>
            </span>
          </p>
        )}
        {testo && aspetto !== 'grande' && (
          <p>
            <strong className="valore">{testo.valore}</strong> {etichetta === 'stima' && <Stima />}
          </p>
        )}
      </div>
      {aspetto === 'grande' && <div className="cella-muro">{muro !== undefined && <Muro quanti={muro} contorno={seconda} />}</div>}
      <div className="cella-sotto">
        {testo?.sotto && <p>{testo.sotto}</p>}
        {!testo && perche && <p>{perche}</p>}
        {prezzo && <p>Prezzo: {prezzo}</p>}
      </div>
    </div>
  );
}

function Dettagli({ riga, anni, cerca }: { riga: Riga; anni: number[]; cerca: string }) {
  return (
    <>
      {riga.spiegazioni.map((t) => (
        <p key={t}>{t}</p>
      ))}
      {riga.cambi.length > 0 && (
        <div className="dettagli-blocco">
          <h4>
            Tra il {Math.min(...anni)} e il {Math.max(...anni)} è cambiato il modo di contare
          </h4>
          <ul>
            {riga.cambi.map((c) => (
              <li key={`${c.anno}${c.testo}`}>{c.testo}.</li>
            ))}
          </ul>
        </div>
      )}
      {riga.note.length > 0 && (
        <div className="dettagli-blocco">
          <h4>Note</h4>
          <dl>
            {riga.note.map((n) => (
              <div key={n.titolo + n.testo}>
                <dt>{n.titolo}</dt>
                <dd>{n.testo}.</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
      {riga.fonti.length > 0 && (
        <div className="dettagli-blocco">
          <h4>{riga.fonti.length === 1 ? 'Fonte' : 'Fonti'}</h4>
          <Fonti fonti={riga.fonti} />
        </div>
      )}
      {riga.bene && (
        <p>
          <a href={percorso(`/nel-tempo/${riga.bene}/`) + cerca}>Guarda tutti gli anni</a>
        </p>
      )}
    </>
  );
}

export default function RigaDato({ riga, aspetto, anni, cerca }: { riga: Riga; aspetto: Aspetto; anni: number[]; cerca: string }) {
  const [aperta, setAperta] = useState(false);
  const id = useId();
  return (
    <div className={`riga riga-${aspetto}`}>
      <div className="riga-nome">
        <h3>
          <button type="button" aria-expanded={aperta} aria-controls={id} onClick={() => setAperta(!aperta)}>
            <span>{riga.nome}</span>
            <Giu />
          </button>
        </h3>
        {riga.precisazione && <p>{riga.precisazione}</p>}
        {riga.cambi.length > 0 && <p className="cambiato">modo di contare cambiato</p>}
      </div>
      {riga.celle.map((c, i) => (
        <CellaDato key={i} cella={c} aspetto={aspetto} seconda={i > 0} />
      ))}
      <div className="riga-dettagli" id={id} hidden={!aperta}>
        <Dettagli riga={riga} anni={anni} cerca={cerca} />
      </div>
    </div>
  );
}
