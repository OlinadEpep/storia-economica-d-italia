// Un bene, o la paga di un lavoro, in tutti gli anni: i punti del grafico, la scala e le etichette.
import { ANNI, PRIMO_ANNO, ULTIMO_ANNO, descrizione, type Cambio, type Etichetta, type Fonte } from './archivio.ts';
import {
  CIBI,
  CON_LE_ORE,
  METRI,
  cambiDi,
  eGrande,
  fontiDi,
  inEuroDiOggi,
  inMinuti,
  inQuantita,
  inStipendi,
  modelloAuto,
  oreDiLavoro,
  paga,
  prezzo,
  seriePrezzo,
  type Bene,
  type Numero,
  type TipoPaga,
} from './calcoli.ts';
import { euro, importo, minuti, numero, periodi, quantita, quantitaDiCibo, stipendi } from './formato.ts';
import { mestiere as mestiereDa, type Mestiere } from './mestieri.ts';
import { misuraPaga } from './schede.ts';

/** In lavoro (stipendi, minuti o quanto se ne compra con uno stipendio) oppure in euro di oggi. */
export type Misura = 'lavoro' | 'euro';

/** Che cosa contano i numeri di un grafico. */
export type Conto = 'stipendi' | 'minuti' | 'quantita' | 'euro';
export const contoDi = (b: Bene, m: Mestiere, misura: Misura): Conto =>
  misura === 'euro' ? 'euro' : eGrande(b) ? 'stipendi' : CON_LE_ORE.includes(m) ? 'minuti' : 'quantita';

const chiliOLitri = (b: Bene): string => (CIBI.find((c) => c.id === b)?.quanto === 'un litro' ? 'litri' : 'chili');
/** Il nome della misura in lavoro, che cambia con il bene e con il lavoro scelto. */
export function nomeMisura(b: Bene, m: Mestiere): string {
  const conto = contoDi(b, m, 'lavoro');
  return conto === 'quantita' ? `in ${chiliOLitri(b)}` : conto === 'stipendi' ? 'in stipendi' : 'in lavoro';
}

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
  /** Gli anni del grafico, da sinistra a destra: tutti, oppure solo quelli in cui un lavoro ha una paga. */
  anni: number[];
  /** Un punto per ogni anno del grafico. */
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

/** La scala, il massimo e il minimo: quello che ogni grafico ricava dai suoi punti. */
function misura(punti: Punto[], conto: Conto) {
  const presenti = punti.filter((p): p is Punto & { valore: number } => p.valore !== null);
  const estremo = (meglio: (x: number, y: number) => boolean) => presenti.reduce<(typeof presenti)[number] | null>((r, p) => (r === null || meglio(p.valore, r.valore) ? p : r), null);
  const massimo = estremo((x, y) => x > y);
  const alto = massimo?.valore ?? 1;
  // Sopra le due ore le tacche sono in ore intere.
  const inOre = conto === 'minuti' && alto > 120;
  const valori = passi(alto, inOre ? ORE : conto === 'minuti' ? MINUTI : TONDI);
  const stimati = presenti.filter((p) => p.etichetta === 'stima').length;
  return {
    inOre,
    dati: {
      anni: punti.map((p) => p.anno),
      punti,
      // Sopra il valore più alto resta lo spazio per la sua etichetta.
      cima: Math.max(alto * 1.14, valori[valori.length - 1]),
      tacche: valori.map((v) => ({ valore: v, testo: conto === 'euro' ? numero(v, 2, !Number.isInteger(v)) : numero(inOre ? v / 60 : v, 1) })),
      massimo,
      minimo: estremo((x, y) => x < y),
      primo: presenti[0] ?? null,
      ultimo: presenti[presenti.length - 1] ?? null,
      stime: stimati === 0 ? 'nessuna' : stimati === presenti.length ? 'tutte' : 'alcune',
    } satisfies Partial<Andamento>,
  };
}

/** Gli anni con la paga di un lavoro: «La paga dell’attore c’è dal 2010 al 2025, tranne dal 2020 al 2023.» */
function quandoCeLaPaga(m: Mestiere, tipo: TipoPaga): string | undefined {
  const con = ANNI.filter((a) => paga(m, tipo, a).valore !== null);
  if (con.length === ANNI.length) return undefined;
  const [primo, ultimo] = [con[0], con[con.length - 1]];
  const { dell } = mestiereDa(m);
  if (primo === ultimo) return `La paga ${dell} c’è solo nel ${primo}.`;
  const buchi = ANNI.filter((a) => a > primo && a < ultimo && !con.includes(a));
  return `La paga ${dell} c’è dal ${primo} al ${ultimo}${buchi.length ? `, tranne ${periodi(buchi)}` : ''}.`;
}

export function andamento(b: Bene, m: Mestiere, tipo: TipoPaga, scelta: Misura): Andamento {
  const conto = contoDi(b, m, scelta);
  const cibo = CIBI.find((c) => c.id === b);
  const calcolo = (anno: number): Numero => {
    if (conto === 'stipendi') return inStipendi(b as Parameters<typeof inStipendi>[0], anno, m, tipo);
    if (conto === 'minuti') return inMinuti(cibo!.id, anno, m, tipo);
    if (conto === 'quantita') return inQuantita(cibo!.id, anno, m, tipo);
    const p = prezzo(b, anno);
    return { ...p, valore: p.valore === null ? null : inEuroDiOggi(p.valore, anno) };
  };
  const testi: Record<Conto, (v: number) => string> = { stipendi, minuti, quantita: (v) => quantitaDiCibo(v, cibo!.quanto), euro };
  const numeri = ANNI.map(calcolo);
  const punti = numeri.map((n, i): Punto => {
    const anno = ANNI[i];
    const p = prezzo(b, anno).valore;
    const v = n.valore;
    return {
      anno,
      valore: v,
      etichetta: n.etichetta,
      testo: v === null ? 'non disponibile' : testi[conto](v),
      corto: v === null ? 'n.d.' : conto === 'stipendi' ? quantita(v) : testi[conto](v),
      prezzo: p === null ? null : importo(p, anno, true),
      oggi: p === null || anno === ULTIMO_ANNO ? null : euro(inEuroDiOggi(p, anno)),
      modello: b === 'auto' ? modelloAuto(anno).modello : undefined,
    };
  });
  const { dati, inOre } = misura(punti, conto);
  const senzaPrezzo = ANNI.filter((a) => prezzo(b, a).valore === null);
  const senzaOre = conto === 'minuti' ? ANNI.filter((a) => oreDiLavoro(m, a).valore === null) : [];
  const mancanze = [
    senzaPrezzo.length > 0 && `Il prezzo ${periodi(senzaPrezzo)} non è disponibile.`,
    senzaOre.length > 1 ? `Per ${mestiereDa(m).un} mancano le ore di lavoro previste dal contratto ${periodi(senzaOre)}.` : conto !== 'euro' && quandoCeLaPaga(m, tipo),
  ].filter((x): x is string => !!x);
  const casa = b === 'casa' || b === 'monolocale';
  const unita = cibo?.quanto === 'un litro' ? 'di un litro' : 'di un chilo';
  const { dell } = mestiereDa(m);
  return {
    ...dati,
    unita: { stipendi: 'stipendi', minuti: inOre ? 'ore di lavoro' : 'minuti di lavoro', quantita: chiliOLitri(b), euro: 'euro di oggi' }[conto],
    mancanze,
    spiegazioni: [
      casa ? 'Il prezzo medio in Italia delle abitazioni vendute, nuove e usate.' : descrizione(seriePrezzo(b)).misura,
      {
        euro: 'Il conto: prezzo di allora riportato a oggi con l’aumento medio dei prezzi al consumo.',
        stipendi: casa ? `Il conto: prezzo al metro quadrato per ${METRI[b]}, diviso la paga di un mese ${dell}.` : `Il conto: prezzo diviso la paga di un mese ${dell}.`,
        minuti: `Il conto: prezzo ${unita} diviso la paga di un’ora ${dell}.`,
        quantita: `Il conto: la paga di un mese ${dell} divisa per il prezzo ${unita}.`,
      }[conto],
    ],
    cambi: cambiDi(numeri, PRIMO_ANNO, ULTIMO_ANNO),
    fonti: fontiDi(numeri),
  };
}

/** Sotto questa durata il grafico comprende anche degli anni vuoti, se no pochi punti sembrerebbero una lunga storia. */
const MINIMO_ANNI = 10;

/** La paga di un lavoro, in euro di oggi, negli anni in cui c'è. */
export function andamentoPaga(m: Mestiere, tipo: TipoPaga): Andamento {
  const { primo, ultimo } = mestiereDa(m);
  const da = Math.max(PRIMO_ANNO, Math.min(primo, ultimo - MINIMO_ANNI + 1));
  const anni = ANNI.filter((a) => a >= da && a <= ultimo);
  const numeri = anni.map((a) => paga(m, tipo, a));
  const punti = numeri.map(({ valore, etichetta }, i): Punto => {
    const anno = anni[i];
    const oggi = valore === null ? null : inEuroDiOggi(valore, anno);
    return {
      anno,
      valore: oggi,
      etichetta,
      testo: oggi === null ? 'non disponibile' : `${euro(oggi)} al mese`,
      corto: oggi === null ? 'n.d.' : euro(oggi),
      prezzo: valore === null ? null : importo(valore, anno),
      oggi: null,
    };
  });
  return {
    ...misura(punti, 'euro').dati,
    unita: 'euro di oggi al mese',
    mancanze: [quandoCeLaPaga(m, tipo)].filter((x): x is string => !!x),
    spiegazioni: [misuraPaga(m, tipo)],
    cambi: cambiDi(numeri, PRIMO_ANNO, ULTIMO_ANNO),
    fonti: fontiDi(numeri),
  };
}

/** Le posizioni nel grafico, in percentuale della larghezza e dell'altezza. */
export const posizioneX = (anno: number, anni: number[]): number => ((anno - anni[0] + 0.5) / anni.length) * 100;
export const posizioneY = (valore: number, cima: number): number => 100 - (valore / cima) * 100;

/** Gli anni scritti sotto al grafico: uno ogni dieci, o più fitti se il periodo è corto. */
export function anniScritti(anni: number[]): number[] {
  const passo = anni.length > 30 ? 10 : anni.length > 12 ? 5 : 2;
  return anni.filter((a) => a % passo === 0);
}

/**
 * Il valore più alto negli anni coperti da una scritta centrata su un anno e larga `larga` (in percentuale del grafico):
 * messa sopra questo valore, la scritta non copre la linea.
 */
export function altoIntorno({ anni, punti }: Andamento, anno: number, larga: number): number {
  const meta = larga / 2;
  const centro = Math.min(100 - meta, Math.max(meta, posizioneX(anno, anni)));
  return Math.max(...punti.filter((p) => p.valore !== null && Math.abs(posizioneX(p.anno, anni) - centro) <= meta + 1.5).map((p) => p.valore!));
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
