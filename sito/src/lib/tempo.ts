// Un bene in tutti gli anni: i punti del grafico, la scala e le etichette.
import { ANNI, PRIMO_ANNO, ULTIMO_ANNO, descrizione, type Cambio, type Etichetta, type Fonte } from './archivio.ts';
import {
  CIBI,
  METRI,
  cambiDi,
  eGrande,
  fontiDi,
  inEuroDiOggi,
  inMinuti,
  inStipendi,
  mestiere as mestiereDa,
  modelloAuto,
  oreDiLavoro,
  paga,
  prezzo,
  seriePrezzo,
  type Bene,
  type Mestiere,
  type Numero,
  type TipoPaga,
} from './calcoli.ts';
import { euro, importo, minuti, numero, quantita, stipendi } from './formato.ts';

/** In lavoro (stipendi o minuti) oppure in euro di oggi. */
export type Misura = 'lavoro' | 'euro';

export interface Punto {
  anno: number;
  valore: number | null;
  etichetta: Etichetta;
  /** Il valore per esteso: «102 stipendi», «17 minuti», «2,63 €». */
  testo: string;
  /** Lo stesso valore senza unità, per le etichette sul grafico e la tabella. */
  corto: string;
  prezzo: string | null;
  oggi: string | null;
  modello?: string;
}

export interface Andamento {
  punti: Punto[];
  /** Il valore in cima al grafico. */
  cima: number;
  tacche: { valore: number; testo: string }[];
  /** Che cosa contano le tacche. */
  unita: string;
  massimo: Punto | null;
  minimo: Punto | null;
  /** Il primo e l'ultimo anno con un valore. */
  primo: Punto | null;
  ultimo: Punto | null;
  stime: 'nessuna' | 'alcune' | 'tutte';
  /** Perché mancano degli anni. */
  mancanze: string[];
  spiegazioni: string[];
  cambi: Cambio[];
  fonti: Fonte[];
}

/** Una scala che parte da zero e sale a passi tondi, al massimo cinque. */
function passi(massimo: number, scelte: number[]): number[] {
  const passo = scelte.find((p) => massimo / p <= 5) ?? scelte[scelte.length - 1];
  // L'ultima tacca può superare di poco il massimo.
  return Array.from({ length: Math.floor((massimo * 1.06) / passo) + 1 }, (_, i) => i * passo);
}
const TONDI = [-2, -1, 0, 1, 2, 3, 4, 5].flatMap((e) => [1, 2, 5].map((n) => n * 10 ** e));
const MINUTI = [1, 2, 5, 10, 15, 20, 30];
const ORE = [1, 2, 3, 5, 10, 20].map((o) => o * 60);

/** «dal 1946 al 1955», «nel 1946». */
const periodo = (anni: number[]): string => (anni.length === 1 ? `nel ${anni[0]}` : `dal ${anni[0]} al ${anni[anni.length - 1]}`);

export function andamento(b: Bene, m: Mestiere, tipo: TipoPaga, misura: Misura): Andamento {
  const grande = eGrande(b);
  const conto = (anno: number): Numero => {
    if (misura === 'lavoro') return grande ? inStipendi(b, anno, m, tipo) : inMinuti(b, anno, m, tipo);
    const p = prezzo(b, anno);
    return { ...p, valore: p.valore === null ? null : inEuroDiOggi(p.valore, anno) };
  };
  const numeri = ANNI.map(conto);
  const punti = numeri.map((n, i): Punto => {
    const anno = ANNI[i];
    const p = prezzo(b, anno).valore;
    const v = n.valore;
    return {
      anno,
      valore: v,
      etichetta: n.etichetta,
      testo: v === null ? 'non disponibile' : misura === 'euro' ? euro(v) : grande ? stipendi(v) : minuti(v),
      corto: v === null ? 'n.d.' : misura === 'euro' ? euro(v) : grande ? quantita(v) : minuti(v),
      prezzo: p === null ? null : importo(p, anno, true),
      oggi: p === null || anno === ULTIMO_ANNO ? null : euro(inEuroDiOggi(p, anno)),
      modello: b === 'auto' ? modelloAuto(anno).modello : undefined,
    };
  });

  const presenti = punti.filter((p): p is Punto & { valore: number } => p.valore !== null);
  const estremo = (meglio: (x: number, y: number) => boolean) => presenti.reduce<(typeof presenti)[number] | null>((r, p) => (r === null || meglio(p.valore, r.valore) ? p : r), null);
  const massimo = estremo((x, y) => x > y);
  const minimo = estremo((x, y) => x < y);
  const alto = massimo?.valore ?? 1;
  // Sopra le due ore le tacche sono in ore intere.
  const inOre = misura === 'lavoro' && !grande && alto > 120;
  const valori = passi(alto, inOre ? ORE : misura === 'lavoro' && !grande ? MINUTI : TONDI);
  const tacche = valori.map((v) => ({
    valore: v,
    testo: misura === 'euro' ? numero(v, 2, !Number.isInteger(v)) : numero(inOre ? v / 60 : v, 1),
  }));

  const stimati = presenti.filter((p) => p.etichetta === 'stima').length;
  const senzaPrezzo = ANNI.filter((a) => prezzo(b, a).valore === null);
  const senzaPaga = misura === 'lavoro' ? ANNI.filter((a) => paga(m, tipo, a).valore === null) : [];
  const senzaOre = misura === 'lavoro' && !grande ? ANNI.filter((a) => oreDiLavoro(m, a).valore === null) : [];
  const mancanze = [
    senzaPrezzo.length > 0 && `Il prezzo ${periodo(senzaPrezzo)} non è disponibile.`,
    senzaOre.length > 1
      ? `Per ${mestiereDa(m).un} mancano le ore di lavoro previste dal contratto ${periodo(senzaOre)}.`
      : senzaPaga.length > 0 && `La paga ${mestiereDa(m).dell} ${periodo(senzaPaga)} non è disponibile.`,
  ].filter((x): x is string => !!x);
  const nome = grande ? '' : CIBI.find((c) => c.id === b)!.nome;
  const divisore = `la paga ${grande ? 'di un mese' : 'di un’ora'} ${mestiereDa(m).dell}`;
  return {
    punti,
    // Sopra il valore più alto resta lo spazio per la sua etichetta.
    cima: Math.max(alto * 1.14, valori[valori.length - 1]),
    tacche,
    unita: misura === 'euro' ? 'euro di oggi' : grande ? 'stipendi' : inOre ? 'ore di lavoro' : 'minuti di lavoro',
    massimo,
    minimo,
    primo: presenti[0] ?? null,
    ultimo: presenti[presenti.length - 1] ?? null,
    stime: stimati === 0 ? 'nessuna' : stimati === presenti.length ? 'tutte' : 'alcune',
    mancanze,
    spiegazioni: [
      b === 'casa' || b === 'monolocale' ? 'Il prezzo medio in Italia delle abitazioni vendute, nuove e usate.' : descrizione(seriePrezzo(b)).misura,
      misura === 'euro'
        ? 'Il conto: prezzo di allora riportato a oggi con l’aumento medio dei prezzi al consumo.'
        : b === 'casa' || b === 'monolocale'
          ? `Il conto: prezzo al metro quadrato per ${METRI[b]}, diviso ${divisore}.`
          : `Il conto: prezzo${nome ? ` ${b === 'olio' || b === 'latte' ? 'di un litro' : 'di un chilo'}` : ''} diviso ${divisore}.`,
    ],
    cambi: cambiDi(numeri, PRIMO_ANNO, ULTIMO_ANNO),
    fonti: fontiDi(numeri),
  };
}

const N = ANNI.length;
/** Le posizioni nel grafico, in percentuale della larghezza e dell'altezza. */
export const posizioneX = (anno: number): number => ((anno - PRIMO_ANNO + 0.5) / N) * 100;
export const posizioneY = (valore: number, cima: number): number => 100 - (valore / cima) * 100;

/**
 * Il valore più alto negli anni coperti da una scritta centrata su un anno e larga `larga` (in percentuale del grafico):
 * messa sopra questo valore, la scritta non copre la linea.
 */
export function altoIntorno({ punti }: Andamento, anno: number, larga: number): number {
  const meta = larga / 2;
  const centro = Math.min(100 - meta, Math.max(meta, posizioneX(anno)));
  return Math.max(...punti.filter((p) => p.valore !== null && Math.abs(posizioneX(p.anno) - centro) <= meta + 1.5).map((p) => p.valore!));
}

export interface Tratto {
  punti: Punto[];
  stima: boolean;
}

/** I pezzi della linea: si interrompe dove manca un anno e cambia aspetto dove i valori sono stime. */
export function tratti({ punti, stime }: Andamento): Tratto[] {
  const uscita: Tratto[] = [];
  for (let i = 1; i < punti.length; i++) {
    const [p, q] = [punti[i - 1], punti[i]];
    if (p.valore === null || q.valore === null) continue;
    const stima = stime === 'alcune' && (p.etichetta === 'stima' || q.etichetta === 'stima');
    const ultimo = uscita[uscita.length - 1];
    if (ultimo && ultimo.stima === stima && ultimo.punti[ultimo.punti.length - 1] === p) ultimo.punti.push(q);
    else uscita.push({ punti: [p, q], stima });
  }
  return uscita;
}

/** I valori senza vicini, che una linea non può mostrare. */
export const isolati = ({ punti }: Andamento): Punto[] =>
  punti.filter((p, i) => p.valore !== null && (punti[i - 1]?.valore ?? null) === null && (punti[i + 1]?.valore ?? null) === null);
