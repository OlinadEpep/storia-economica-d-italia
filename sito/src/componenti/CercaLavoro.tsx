// La pagina «Lavori»: la barra di ricerca, i due gruppi e tutti i lavori divisi per settore.
import { useEffect, useMemo, useRef, useState } from 'react';
import { ULTIMO_ANNO } from '../lib/archivio.ts';
import { inEuroDiOggi, ultimaPaga, type TipoPaga } from '../lib/calcoli.ts';
import { euro } from '../lib/formato.ts';
import { GRUPPI, MESTIERI, PER_SETTORE, altroNome, cerca, nellaFrase, type Lavoro } from '../lib/mestieri.ts';
import { percorso } from '../lib/sito.ts';
import { scriviScelte, usaCollegamenti, usaPrimaDelDisegno, usaScelte } from '../lib/stato.ts';
import { Chiudi, Giu, Lente } from './Icone.tsx';
import { Esito } from './ScegliLavoro.tsx';

const maiuscola = (t: string) => t[0].toUpperCase() + t.slice(1);
const DEL_GRUPPO = new Map(GRUPPI.map((g) => [g, MESTIERI.filter((m) => m.gruppo === g).sort((x, y) => x.nome.localeCompare(y.nome, 'it'))]));

/** Un lavoro con la sua ultima paga, in euro di oggi. */
function Voce({ lavoro: l, tipo, cercato }: { lavoro: Lavoro; tipo: TipoPaga; cercato: string }) {
  const p = ultimaPaga(l.id, tipo);
  const altro = cercato && altroNome(l, cercato);
  return (
    <li>
      <a href={percorso(`/lavori/${l.id}/`) + scriviScelte({ mestiere: null, tipo })}>
        <span className="lavoro-nome">
          {l.nome} {altro && <span>({altro})</span>}
        </span>
        <span className="lavoro-paga">{euro(inEuroDiOggi(p.valore, p.anno))}</span>
        <span className="lavoro-anni">{l.primo === l.ultimo ? `solo il ${l.primo}` : `dal ${l.primo} al ${l.ultimo}`}</span>
        <span className="lavoro-come">
          {p.tipo === 'netta' ? 'netti' : 'lordi'} al mese{p.anno !== ULTIMO_ANNO && ` nel ${p.anno}`}
        </span>
      </a>
    </li>
  );
}

const Elenco = ({ lavori, tipo, cercato = '' }: { lavori: readonly Lavoro[]; tipo: TipoPaga; cercato?: string }) => (
  <ul className="lavori">
    {lavori.map((l) => (
      <Voce key={l.id} lavoro={l} tipo={tipo} cercato={cercato} />
    ))}
  </ul>
);

export default function CercaLavoro() {
  const [scelte] = usaScelte();
  usaCollegamenti(scelte);
  const [testo, setTesto] = useState('');
  const [gruppo, setGruppo] = useState<string | null>(null);

  // Quello che si cerca sta nell'indirizzo: tornando indietro da un lavoro si ritrova l'elenco com'era.
  usaPrimaDelDisegno(() => {
    const leggi = () => {
      const q = new URLSearchParams(location.search);
      setTesto(q.get('cerca') ?? '');
      setGruppo(GRUPPI.find((g) => g.startsWith(q.get('gruppo') || '-')) ?? null);
    };
    leggi();
    addEventListener('popstate', leggi);
    return () => removeEventListener('popstate', leggi);
  }, []);
  const scrivi = (t: string, g: string | null) => {
    setTesto(t);
    setGruppo(g);
    const altro = { ...(t.trim() && { cerca: t.trim() }), ...(g && { gruppo: g.split(' ')[0] }) };
    history.replaceState(null, '', percorso('/lavori/') + scriviScelte(scelte, altro));
  };

  // Con mouse e tastiera si può scrivere subito. Sul telefono no: la tastiera coprirebbe la pagina.
  const campo = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) campo.current?.focus({ preventScroll: true });
  }, []);

  const cercando = testo.trim() !== '';
  const { trovati, vicini } = useMemo(() => cerca(testo, gruppo ? DEL_GRUPPO.get(gruppo) : MESTIERI), [testo, gruppo]);
  const [primo] = trovati;

  return (
    <>
      <section className="campo">
        <div className="contenuto pagina-lavori">
          <h1 className="titolo-pagina">Cerca un lavoro</h1>
          <p className="lavori-che">
            {MESTIERI.length} lavori, ognuno con la sua paga anno per anno. Ci sono anche quelli che non esistono più e quelli nati da poco.
          </p>
          <form
            className="ricerca"
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              if (cercando && primo) location.href = percorso(`/lavori/${primo.id}/`) + scriviScelte({ mestiere: null, tipo: scelte.tipo });
            }}
          >
            <label className="barra-ricerca">
              <span className="solo-lettori">Cerca un lavoro</span>
              <Lente />
              <input
                ref={campo}
                type="text"
                inputMode="search"
                enterKeyHint="search"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                placeholder="infermiere, muratore…"
                value={testo}
                onChange={(e) => scrivi(e.target.value, gruppo)}
              />
              {testo && (
                <button type="button" aria-label="Cancella" onClick={() => scrivi('', gruppo)}>
                  <Chiudi />
                </button>
              )}
            </label>
          </form>
          <div className="beni" role="group" aria-label="Quali lavori">
            {[null, ...GRUPPI].map((g) => (
              <button key={g} type="button" aria-pressed={gruppo === g} onClick={() => scrivi(testo, g)}>
                {g ? maiuscola(g) : 'Tutti'} <span>{g ? DEL_GRUPPO.get(g)!.length : MESTIERI.length}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="contenuto altri elenco-lavori">
        <p className="premessa" role="status">
          {cercando ? (
            <Esito testo={testo} quanti={trovati.length} vicini={vicini} />
          ) : gruppo ? (
            `${maiuscola(gruppo)}: ${trovati.length} lavori. Li abbiamo scelti noi, non una fonte.`
          ) : (
            'Tocca un settore per vedere i suoi lavori.'
          )}{' '}
          {trovati.length > 0 && 'La paga è l’ultima che c’è, in euro di oggi.'}
        </p>
        {cercando || gruppo ? (
          <Elenco lavori={trovati} tipo={scelte.tipo} cercato={vicini ? '' : testo} />
        ) : (
          PER_SETTORE.map((s) => (
            <details key={s.nome} className="settore">
              <summary>
                <h2>{s.nome}</h2>
                <span className="settore-quanti">{s.lavori.length}</span>
                <Giu />
                <span className="settore-esempi">
                  {s.lavori.map((l) => nellaFrase(l.nome)).join(', ')}
                </span>
              </summary>
              <Elenco lavori={s.lavori} tipo={scelte.tipo} />
            </details>
          ))
        )}
      </div>
    </>
  );
}
