// Il grafico di un bene, o di una paga, in tutti gli anni. Passando il dito, il mouse o con le frecce si legge un anno alla volta.
import { useRef, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { altoIntorno, anniScritti, isolati, posizioneX, posizioneY, tratti, type Andamento, type Punto } from '../lib/tempo.ts';

/** Un'etichetta sul grafico, centrata sul suo punto. Vicino ai bordi si sposta quanto basta per non uscire. */
function Segnato({ punto, dati, sotto = false }: { punto: Punto; dati: Andamento; sotto?: boolean }) {
  const mezza = mezzaRiga(punto.corto.length + 9);
  return (
    <span
      className={sotto ? 'segnato segnato-sotto' : 'segnato'}
      style={{ left: `clamp(${mezza}, ${posizioneX(punto.anno, dati.anni).toFixed(2)}%, 100% - ${mezza})`, top: `${posizioneY(punto.valore!, dati.cima)}%` }}
    >
      <strong>{punto.corto}</strong> nel {punto.anno}
    </span>
  );
}

/** Metà della larghezza di una scritta: un carattere occupa in media meno di mezza «em». */
const mezzaRiga = (caratteri: number) => `${(caratteri * 0.25).toFixed(2)}em`;

/**
 * L'etichetta del minimo quando sta vicino al fondo: sotto coprirebbe gli anni, quindi va sopra la linea,
 * all'altezza giusta per non coprirla. Sul telefono è su due righe, così è più stretta.
 */
function SegnatoFondo({ punto, dati }: { punto: Punto; dati: Andamento }) {
  const alta = (px: number, grafico: number) => `${posizioneY(altoIntorno(dati, punto.anno, (px / grafico) * 100), dati.cima).toFixed(2)}%`;
  const riga = punto.corto.length + 9;
  const righe = Math.max(punto.corto.length, 8);
  const stile = {
    '--x': `${posizioneX(punto.anno, dati.anni).toFixed(2)}%`,
    '--mezza': mezzaRiga(righe),
    '--y': alta(righe * 7.5, 250),
    '--mezza-pc': mezzaRiga(riga),
    '--y-pc': alta(riga * 7.5, 740),
  } as CSSProperties;
  return (
    <span className="segnato segnato-fondo" style={stile}>
      <strong>{punto.corto}</strong> <span>nel {punto.anno}</span>
    </span>
  );
}

interface Props {
  dati: Andamento;
  anno: number;
  alCambio: (anno: number) => void;
  nome: string;
}

export default function Grafico({ dati, anno, alCambio, nome }: Props) {
  const area = useRef<HTMLDivElement>(null);
  const gesto = useRef<{ x: number; mosso: boolean } | null>(null);
  const { anni, cima, massimo, minimo, tacche, unita } = dati;
  const [primo, ultimo] = [anni[0], anni[anni.length - 1]];
  const limita = (x: number) => Math.min(ultimo, Math.max(primo, x));
  const posto = (x: number) => posizioneX(x, anni);
  const piuLunga = tacche.reduce((l, t) => (t.testo.length > l.length ? t.testo : l), '');
  const scelto = dati.punti[anno - primo];

  const annoSotto = (x: number) => {
    const r = area.current!.getBoundingClientRect();
    return limita(primo + Math.floor(((x - r.left) / r.width) * anni.length));
  };
  const premi = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    gesto.current = { x: e.clientX, mosso: false };
    if (e.pointerType !== 'mouse') e.currentTarget.setPointerCapture(e.pointerId);
  };
  const muovi = (e: PointerEvent<HTMLDivElement>) => {
    // Il mouse legge i valori solo passandoci sopra; il dito deve trascinare, perché potrebbe voler scorrere la pagina.
    if (e.pointerType === 'mouse') return alCambio(annoSotto(e.clientX));
    const g = gesto.current;
    if (!g || (!g.mosso && Math.abs(e.clientX - g.x) < 4)) return;
    g.mosso = true;
    alCambio(annoSotto(e.clientX));
  };
  const lascia = (e: PointerEvent<HTMLDivElement>) => {
    if (gesto.current) alCambio(annoSotto(e.clientX));
    gesto.current = null;
  };
  const tasto = (e: KeyboardEvent) => {
    const passo: Record<string, number> = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -10, PageUp: 10 };
    const nuovo = e.key === 'Home' ? primo : e.key === 'End' ? ultimo : e.key in passo ? limita(anno + passo[e.key]) : null;
    if (nuovo === null) return;
    e.preventDefault();
    alCambio(nuovo);
  };

  /** Il minimo ha la scritta sotto al punto, se lì c'è posto. */
  const sotto = !!minimo && minimo.valore! > cima * 0.12;
  /** La riga verticale si ferma al punto quando dall'altra parte c'è la sua scritta, per non attraversarla. */
  const mirino =
    scelto.valore === null || (scelto !== massimo && scelto !== minimo)
      ? {}
      : scelto === minimo && minimo !== massimo && sotto
        ? { bottom: `${100 - posizioneY(scelto.valore, cima)}%` }
        : { top: `${posizioneY(scelto.valore, cima)}%` };

  const linea = (punti: Punto[]) => punti.map((p, i) => `${i ? 'L' : 'M'}${posto(p.anno).toFixed(3)} ${posizioneY(p.valore!, cima).toFixed(3)}`).join('');

  return (
    <div className="grafico">
      <p className="grafico-unita" aria-hidden="true">
        {unita}
      </p>
      <div className="grafico-scala" aria-hidden="true">
        {/* La scritta più lunga, invisibile, decide la larghezza della scala. */}
        <span className="grafico-misura">{piuLunga}</span>
        {tacche.map((t) => (
          <span key={t.valore} style={{ top: `${posizioneY(t.valore, cima)}%` }}>
            {t.testo}
          </span>
        ))}
      </div>
      <div
        ref={area}
        className="grafico-area"
        onPointerDown={premi}
        onPointerMove={muovi}
        onPointerUp={lascia}
        onPointerCancel={() => (gesto.current = null)}
      >
        {tacche.map((t) => (
          <div key={t.valore} className={t.valore === 0 ? 'tacca tacca-zero' : 'tacca'} style={{ top: `${posizioneY(t.valore, cima)}%` }} aria-hidden="true" />
        ))}
        <div className="mirino" style={{ left: `${posto(anno)}%`, ...mirino }} aria-hidden="true" />
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          {tratti(dati).map((t, i) => (
            <path key={i} d={linea(t.punti)} className={t.stima ? 'linea-dati linea-stima' : 'linea-dati'} vectorEffect="non-scaling-stroke" />
          ))}
        </svg>
        {isolati(dati).map((p) => (
          <span key={p.anno} className="punto punto-piccolo" style={{ left: `${posto(p.anno)}%`, top: `${posizioneY(p.valore!, cima)}%` }} aria-hidden="true" />
        ))}
        <div aria-hidden="true">
          {massimo && <Segnato punto={massimo} dati={dati} />}
          {minimo && minimo !== massimo && (sotto ? <Segnato punto={minimo} dati={dati} sotto /> : <SegnatoFondo punto={minimo} dati={dati} />)}
        </div>
        {scelto.valore !== null && (
          <span className="punto" style={{ left: `${posto(anno)}%`, top: `${posizioneY(scelto.valore, cima)}%` }} aria-hidden="true" />
        )}
        <div
          className="grafico-maniglia"
          style={{ left: `${posto(anno)}%` }}
          role="slider"
          tabIndex={0}
          aria-label={`${nome}: anno`}
          aria-valuemin={primo}
          aria-valuemax={ultimo}
          aria-valuenow={anno}
          aria-valuetext={`${anno}: ${scelto.testo}`}
          onKeyDown={tasto}
        />
      </div>
      <div className="striscia-anni" aria-hidden="true">
        {anniScritti(anni).map((a) => (
          <span key={a} style={{ left: `${posto(a)}%` }}>
            {a}
          </span>
        ))}
      </div>
    </div>
  );
}
