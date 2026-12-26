// La striscia degli anni: un grafico a barre che serve anche per scegliere l'anno.
import { useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { ANNI, PRIMO_ANNO, ULTIMO_ANNO } from '../lib/archivio.ts';

interface Props {
  /** Un valore per anno: decide l'altezza della barra. */
  valori: (number | null)[];
  /** Gli anni scelti: uno nella pagina dell'anno, due nel confronto. */
  scelti: number[];
  /** Un anno di riferimento, segnato ma non trascinabile. */
  riferimento?: number;
  /** `finito` è falso mentre si trascina. */
  alCambio: (posto: number, anno: number, finito: boolean) => void;
  /** Come si legge un anno ad alta voce, e che cosa si scrive sopra la barra. */
  descrivi: (anno: number) => string;
  nomi: string[];
}

const N = ANNI.length;
const limita = (anno: number) => Math.min(ULTIMO_ANNO, Math.max(PRIMO_ANNO, anno));
const posizione = (anno: number) => ((anno - PRIMO_ANNO + 0.5) / N) * 100;

export default function Striscia({ valori, scelti, riferimento, alCambio, descrivi, nomi }: Props) {
  const zona = useRef<HTMLDivElement>(null);
  /** Il trascinamento in corso: quale anno si muove e da dove è partito. */
  const gesto = useRef<{ posto: number; x: number; mosso: boolean } | null>(null);
  const daTasti = useRef(false);
  const massimo = Math.max(...valori.map((v) => v ?? 0), 1);
  const altezza = (anno: number) => {
    const v = valori[anno - PRIMO_ANNO];
    return v === null ? 3 : Math.max(4, (v / massimo) * 100);
  };

  const annoSotto = (x: number) => {
    const r = zona.current!.getBoundingClientRect();
    return limita(PRIMO_ANNO + Math.floor(((x - r.left) / r.width) * N));
  };
  const piuVicino = (anno: number) =>
    scelti.reduce((meglio, s, i) => (Math.abs(s - anno) < Math.abs(scelti[meglio] - anno) ? i : meglio), 0);

  const premi = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const anno = annoSotto(e.clientX);
    gesto.current = { posto: piuVicino(anno), x: e.clientX, mosso: false };
    e.currentTarget.setPointerCapture(e.pointerId);
    // Con il dito si aspetta: potrebbe voler scorrere la pagina.
    if (e.pointerType === 'mouse') alCambio(gesto.current.posto, anno, false);
  };
  const muovi = (e: PointerEvent<HTMLDivElement>) => {
    const g = gesto.current;
    if (!g) return;
    if (!g.mosso && Math.abs(e.clientX - g.x) < 4) return;
    g.mosso = true;
    alCambio(g.posto, annoSotto(e.clientX), false);
  };
  const lascia = (e: PointerEvent<HTMLDivElement>) => {
    const g = gesto.current;
    gesto.current = null;
    if (g) alCambio(g.posto, annoSotto(e.clientX), true);
  };

  const tasto = (e: KeyboardEvent, posto: number) => {
    const passo: Record<string, number> = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -10, PageUp: 10 };
    const anno = e.key === 'Home' ? PRIMO_ANNO : e.key === 'End' ? ULTIMO_ANNO : e.key in passo ? limita(scelti[posto] + passo[e.key]) : null;
    if (anno === null) return;
    e.preventDefault();
    // Tenendo premuto passano molti anni: nella cronologia del browser deve finirci solo l'ultimo.
    daTasti.current = true;
    alCambio(posto, anno, false);
  };
  const fineTasti = (posto: number) => {
    if (daTasti.current) alCambio(posto, scelti[posto], true);
    daTasti.current = false;
  };
  const annulla = () => {
    // Il browser ha preso il gesto per sé: vale l'ultimo anno mostrato.
    const g = gesto.current;
    gesto.current = null;
    if (g?.mosso) alCambio(g.posto, scelti[g.posto], true);
  };

  const barra = (anno: number, largo = 0.68) => {
    const h = altezza(anno);
    return `M${(anno - PRIMO_ANNO + (1 - largo) / 2).toFixed(3)} ${(100 - h).toFixed(2)}h${largo}V100h-${largo}z`;
  };
  const speciali = new Set([...scelti, riferimento]);

  return (
    <div className="striscia">
      <div
        ref={zona}
        className="striscia-zona"
        onPointerDown={premi}
        onPointerMove={muovi}
        onPointerUp={lascia}
        onPointerCancel={annulla}
      >
        <svg className="striscia-barre" viewBox={`0 0 ${N} 100`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <path className="barra" d={ANNI.filter((a) => !speciali.has(a)).map((a) => barra(a)).join('')} />
          {riferimento !== undefined && !scelti.includes(riferimento) && (
            <path className="barra-riferimento" d={barra(riferimento, 0.6)} vectorEffect="non-scaling-stroke" />
          )}
          {scelti.map((a, i) => (
            <path key={i} className={i === 0 ? 'barra-scelta' : 'barra-scelta barra-seconda'} d={barra(a, 0.86)} />
          ))}
        </svg>
        {scelti.map((anno, i) => (
          <div
            key={i}
            className="striscia-maniglia"
            style={{ left: `${posizione(anno)}%` }}
            role="slider"
            tabIndex={0}
            aria-label={nomi[i]}
            aria-valuemin={PRIMO_ANNO}
            aria-valuemax={ULTIMO_ANNO}
            aria-valuenow={anno}
            aria-valuetext={`${anno}: ${descrivi(anno)}`}
            onKeyDown={(e) => tasto(e, i)}
            onKeyUp={() => fineTasti(i)}
            onBlur={() => fineTasti(i)}
          />
        ))}
      </div>
      <div className="striscia-anni" aria-hidden="true">
        {ANNI.filter((a) => a % 10 === 0).map((a) => (
          <span key={a} style={{ left: `${posizione(a)}%` }}>
            {a}
          </span>
        ))}
      </div>
    </div>
  );
}
