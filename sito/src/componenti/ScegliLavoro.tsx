// Il campo per scegliere un lavoro. Si tocca, si scrive qualche lettera e si sceglie dall'elenco.
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { paga } from '../lib/calcoli.ts';
import { ESEMPI, MESTIERI, PER_SETTORE, altroNome, cerca, mestiere, type Lavoro, type Mestiere } from '../lib/mestieri.ts';
import { Chiudi, Giu, Lente } from './Icone.tsx';

interface Props {
  valore: Mestiere;
  alCambio: (m: Mestiere) => void;
  /** Gli anni della pagina: i lavori che in quegli anni non hanno una paga sono più chiari. */
  anni?: number[];
}

interface Gruppo {
  nome: string;
  lavori: readonly Lavoro[];
}

const TUTTI: Gruppo[] = [{ nome: 'Qualche esempio', lavori: ESEMPI }, ...PER_SETTORE];
const periodo = (l: Lavoro) => (l.primo === l.ultimo ? `solo il ${l.primo}` : `dal ${l.primo} al ${l.ultimo}`);

function Finestra({ valore, alCambio, anni = [], chiudi, id }: Props & { chiudi: () => void; id: string }) {
  const [testo, setTesto] = useState('');
  const [attivo, setAttivo] = useState(-1);
  const lista = useRef<HTMLDivElement>(null);
  const { trovati, vicini } = useMemo(() => cerca(testo), [testo]);
  const cercando = testo.trim() !== '';
  const gruppi: Gruppo[] = cercando ? [{ nome: '', lavori: trovati }] : TUTTI;
  const voci = gruppi.flatMap((g) => g.lavori);

  const fuori = (l: Lavoro) => anni.some((a) => paga(l.id, 'lorda', a).valore === null);

  const scegli = (l: Lavoro | undefined) => {
    if (!l) return;
    alCambio(l.id);
    chiudi();
  };
  const tasto = (e: KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      scegli(voci[attivo] ?? (cercando ? voci[0] : undefined));
      return;
    }
    const passo: Record<string, number> = { ArrowDown: 1, ArrowUp: -1, PageDown: 8, PageUp: -8 };
    if (!(e.key in passo) || !voci.length) return;
    e.preventDefault();
    const nuovo = Math.min(voci.length - 1, Math.max(0, attivo + passo[e.key]));
    setAttivo(nuovo);
    lista.current?.querySelector(`[data-posto="${nuovo}"]`)?.scrollIntoView({ block: 'nearest' });
  };

  let posto = -1;
  return (
    <>
      <div className="finestra-testa">
        <h2 id={`${id}-titolo`}>Scegli un lavoro</h2>
        <button type="button" className="finestra-chiudi" onClick={chiudi} aria-label="Chiudi">
          <Chiudi />
        </button>
        <label className="barra-ricerca">
          <span className="solo-lettori">Cerca un lavoro</span>
          <Lente />
          <input
            type="text"
            role="combobox"
            inputMode="search"
            enterKeyHint="go"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            aria-expanded="true"
            aria-controls={`${id}-lista`}
            aria-autocomplete="list"
            aria-activedescendant={attivo >= 0 ? `${id}-${attivo}` : undefined}
            placeholder={`Cerca tra ${MESTIERI.length} lavori`}
            value={testo}
            onChange={(e) => {
              setTesto(e.target.value);
              setAttivo(-1);
              if (lista.current) lista.current.scrollTop = 0;
            }}
            onKeyDown={tasto}
          />
        </label>
        <p className="finestra-esito" role="status">
          {cercando && <Esito testo={testo} quanti={trovati.length} vicini={vicini} />} {voci.some(fuori) && `In grigio quelli senza una paga nel ${anni.join(' o nel ')}.`}
        </p>
      </div>
      <div className="finestra-lista" role="listbox" aria-label="Lavori" id={`${id}-lista`} ref={lista}>
        {gruppi.map((g) => (
          <div key={g.nome} role="group" aria-label={g.nome || 'Lavori trovati'}>
            {g.nome && (
              <p className="finestra-gruppo" aria-hidden="true">
                {g.nome}
              </p>
            )}
            {g.lavori.map((l) => {
              posto++;
              const mio = posto;
              const altro = cercando && !vicini && altroNome(l, testo);
              return (
                <div
                  key={l.id}
                  id={`${id}-${mio}`}
                  data-posto={mio}
                  role="option"
                  aria-selected={mio === attivo}
                  className={['finestra-voce', mio === attivo && 'attiva', l.id === valore && 'scelta', fuori(l) && 'fuori'].filter(Boolean).join(' ')}
                  onClick={() => scegli(l)}
                >
                  <span>
                    {l.nome}
                    {altro && <span className="finestra-altro"> ({altro})</span>}
                    {l.id === valore && <span className="solo-lettori">, scelto adesso</span>}
                  </span>
                  <span>{periodo(l)}</span>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </>
  );
}

/** «12 lavori», oppure che cosa fare quando non si trova niente. */
export function Esito({ testo, quanti, vicini }: { testo: string; quanti: number; vicini: boolean }) {
  if (quanti === 0) return <>Nessun lavoro con «{testo.trim()}». Qui ci sono solo i lavori di cui abbiamo trovato una paga con una fonte.</>;
  if (vicini) return <>Nessun lavoro con «{testo.trim()}». Questi hanno un nome simile.</>;
  return <>{quanti === 1 ? '1 lavoro.' : `${quanti} lavori.`}</>;
}

export default function ScegliLavoro({ valore, alCambio, anni }: Props) {
  const [aperta, setAperta] = useState(false);
  const finestra = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const d = finestra.current;
    if (!aperta || !d) return;
    d.showModal();
    // Il browser metterebbe il cursore sul primo pulsante: qui serve nel campo, per scrivere subito.
    d.querySelector('input')?.focus();
    // Quando si apre la tastiera del telefono, la finestra si accorcia: se no metà elenco le resterebbe sotto.
    const v = window.visualViewport;
    const misura = () => v && d.style.setProperty('--alto', `${v.height}px`);
    misura();
    v?.addEventListener('resize', misura);
    return () => v?.removeEventListener('resize', misura);
  }, [aperta]);

  return (
    <div className="menu">
      <span className="menu-nome" id={`${id}-nome`}>
        Lavoro
      </span>
      <button type="button" className="menu-scelta scegli-lavoro" aria-haspopup="dialog" aria-labelledby={`${id}-nome ${id}-valore`} onClick={() => setAperta(true)}>
        <Lente />
        <span id={`${id}-valore`}>{mestiere(valore).nome}</span>
        <Giu />
      </button>
      {aperta && (
        <dialog
          ref={finestra}
          className="finestra"
          aria-labelledby={`${id}-titolo`}
          onClose={() => setAperta(false)}
          // Un tocco fuori dalla finestra la chiude.
          onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        >
          <Finestra valore={valore} alCambio={alCambio} anni={anni} id={id} chiudi={() => finestra.current?.close()} />
        </dialog>
      )}
    </div>
  );
}
