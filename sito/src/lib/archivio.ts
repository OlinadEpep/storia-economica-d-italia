// L'archivio: tutte le serie, dal primo all'ultimo anno, come le ha scritte scripts/prepara-dati.ts.
import grezzo from '../generati/archivio.json' with { type: 'json' };
import type { NomeSerie } from '../generati/nomi.ts';

export type { NomeSerie };
/** La paga di un lavoro qualsiasi. I sei lavori con una tabella propria hanno il nome anche in `NomeSerie`. */
export type SeriePaga = `paga-${string}-lorda` | `paga-${string}-netta`;
export type Serie = NomeSerie | SeriePaga;
export type Etichetta = 'dato' | 'stima' | 'non disponibile';

export interface Fonte {
  codice: string;
  ente: string;
  titolo: string;
  url: string;
  condizioni: string;
}

export interface Governo {
  governo: string;
  presidente: string;
  inizio: string;
  fine: string | null;
}

interface SerieGrezza {
  nome: string;
  campo: string;
  misura: string;
  v: (number | null)[];
  e: string;
  u: number[];
  f: number[];
  n: number[];
  /** Per la paga netta di un lavoro: la serie lorda da cui è calcolata. */
  lorda?: Serie;
}

/** [che cosa, quante volte, che cosa, quante volte…]: gli anni di seguito con la stessa fonte o la stessa nota. */
type InFila = number[];

/** La paga di un lavoro dal primo all'ultimo anno in cui c'è. */
interface PagaGrezza {
  v: (number | null)[];
  /** Le etichette della paga lorda. La netta è sempre una stima. */
  e?: string;
  f: InFila;
  n: InFila;
}

interface LavoroGrezzo {
  nome: string;
  genere: 'm' | 'f';
  settore: number;
  misura: number;
  /** Gli altri nomi con cui si cerca, separati da virgole. */
  altri: string;
  gruppo?: number;
  nota?: string;
  /** Il primo anno con una paga. Manca nei sei lavori che hanno una tabella propria. */
  da?: number;
  lorda?: PagaGrezza;
  /** Manca se c'è solo il lordo. */
  netta?: PagaGrezza;
  cambi?: [anno: number, nota: number, soloNetta: number][];
}

export interface MisuraPaga {
  id: string;
  /** «Paga del contratto, senza straordinari e premi». */
  breve: string;
  misura: string;
  /** Perché per certi lavori c'è solo il lordo. */
  senzaNetto: string;
}

interface Archivio {
  primoAnno: number;
  ultimoAnno: number;
  fonti: Fonte[];
  note: string[];
  unita: string[];
  gruppiFonti: number[][];
  serie: Record<NomeSerie, SerieGrezza>;
  auto: { modello: string[]; versione: string[] };
  cambi: Partial<Record<NomeSerie, [number, string][]>>;
  governi: Governo[];
  lavori: { settori: string[]; misure: MisuraPaga[]; gruppi: string[]; elenco: Record<string, LavoroGrezzo> };
}

const archivio = grezzo as unknown as Archivio;

export const PRIMO_ANNO = archivio.primoAnno;
export const ULTIMO_ANNO = archivio.ultimoAnno;
/** L'ultimo anno in cui i prezzi sono in lire. */
export const ULTIMO_ANNO_LIRE = 2001;
export const ANNI: number[] = Array.from({ length: ULTIMO_ANNO - PRIMO_ANNO + 1 }, (_, i) => PRIMO_ANNO + i);
export const FONTI = archivio.fonti;
export const GOVERNI = archivio.governi;
export const NOMI_SERIE = Object.keys(archivio.serie) as NomeSerie[];
/** I lavori come li scrive scripts/prepara-dati.ts. Per usarli c'è lib/mestieri.ts. */
export const LAVORI = archivio.lavori;

const distendi = (fila: InFila): number[] => {
  const uscita: number[] = [];
  for (let i = 0; i < fila.length; i += 2) for (let j = 0; j < fila[i + 1]; j++) uscita.push(fila[i]);
  return uscita;
};

const distese = new Map<Serie, SerieGrezza>();

/** Una serie dell'archivio. La paga di un lavoro è scritta in breve: qui diventa una serie come le altre, con un posto per ogni anno. */
function serieDi(nome: Serie): SerieGrezza {
  const pronta = archivio.serie[nome as NomeSerie] ?? distese.get(nome);
  if (pronta) return pronta;
  const [, id, tipo] = nome.match(/^paga-(.+)-(lorda|netta)$/) ?? [];
  const l = archivio.lavori.elenco[id];
  if (!l) throw new Error(`Serie sconosciuta: ${nome}`);
  const p = tipo === 'netta' ? l.netta : l.lorda;
  const vuota = <T>(x: T): T[] => ANNI.map(() => x);
  const s: SerieGrezza = {
    nome: `Paga ${tipo}: ${l.nome}`,
    campo: 'Potere d’acquisto',
    misura: archivio.lavori.misure[l.misura].misura,
    v: vuota<number | null>(null),
    e: '',
    u: ANNI.map((a) => archivio.unita.indexOf(a <= ULTIMO_ANNO_LIRE ? 'lire al mese' : 'euro al mese')),
    f: vuota(0),
    n: vuota(0),
    lorda: tipo === 'netta' ? `paga-${id}-lorda` : undefined,
  };
  const e = vuota('n');
  if (p) {
    const [f, n] = [distendi(p.f), distendi(p.n)];
    p.v.forEach((v, i) => {
      if (v === null) return;
      const posto = l.da! + i - PRIMO_ANNO;
      s.v[posto] = v;
      e[posto] = p.e?.[i] ?? 's';
      s.f[posto] = f[i];
      s.n[posto] = n[i];
    });
  }
  s.e = e.join('');
  distese.set(nome, s);
  return s;
}

/** Un numero di una tabella, con tutto quello che serve per spiegarlo. */
export interface Voce {
  serie: Serie;
  anno: number;
  valore: number | null;
  unita: string;
  etichetta: Etichetta;
  fonti: Fonte[];
  nota: string;
}

const LETTERE: Record<string, Etichetta> = { d: 'dato', s: 'stima', n: 'non disponibile' };

export const annoValido = (anno: number): boolean => Number.isInteger(anno) && anno >= PRIMO_ANNO && anno <= ULTIMO_ANNO;

export function voce(serie: Serie, anno: number): Voce {
  if (!annoValido(anno)) throw new RangeError(`Anno fuori dall’archivio: ${anno}`);
  const s = serieDi(serie);
  const i = anno - PRIMO_ANNO;
  const v: Voce = {
    serie,
    anno,
    valore: s.v[i],
    unita: archivio.unita[s.u[i]],
    etichetta: LETTERE[s.e[i]],
    fonti: archivio.gruppiFonti[s.f[i]].map((n) => archivio.fonti[n]),
    nota: archivio.note[s.n[i]],
  };
  if (!s.lorda || v.valore === null) return v;
  // La tabella dice solo da dove vengono le trattenute: la paga da cui si tolgono ha le sue fonti e la sua spiegazione.
  const lorda = voce(s.lorda, anno);
  return { ...v, fonti: [...new Set([...lorda.fonti, ...v.fonti])], nota: [lorda.nota, v.nota].filter(Boolean).join('. ') };
}

/** Il primo e l'ultimo anno con un valore. */
export function estremi(serie: Serie): { primo: number; ultimo: number } {
  const { v } = serieDi(serie);
  return { primo: PRIMO_ANNO + v.findIndex((x) => x !== null), ultimo: PRIMO_ANNO + v.findLastIndex((x) => x !== null) };
}

/** Perché un dato manca: la nota della tabella, oppure gli anni in cui la serie comincia o finisce. */
export function motivoMancanza(v: Voce): string {
  if (v.nota) return v.nota;
  const { lorda } = serieDi(v.serie);
  if (lorda && voce(lorda, v.anno).valore !== null) return 'Di quest’anno c’è solo la paga lorda';
  const { primo, ultimo } = estremi(v.serie);
  // Accanto a un prezzo che c'è, deve essere chiaro che a mancare è la paga.
  const diPaga = v.serie.startsWith('paga-');
  if (v.anno < primo) return diPaga ? `Le paghe partono dal ${primo}` : `I dati partono dal ${primo}`;
  if (v.anno > ultimo) return diPaga ? `L’ultima paga è del ${ultimo}` : `L’ultimo dato è del ${ultimo}`;
  return diPaga ? 'Manca la paga di quest’anno' : 'Manca per quest’anno';
}

export const fonteDi = (codice: string): Fonte => {
  const f = archivio.fonti.find((x) => x.codice === codice);
  if (!f) throw new Error(`Fonte sconosciuta: ${codice}`);
  return f;
};

export const descrizione = (serie: Serie) => {
  const { nome, campo, misura } = serieDi(serie);
  return { nome, campo, misura };
};

export const modelloAuto = (anno: number) => ({
  modello: archivio.auto.modello[anno - PRIMO_ANNO],
  versione: archivio.auto.versione[anno - PRIMO_ANNO],
});

export interface Cambio {
  serie: Serie;
  anno: number;
  testo: string;
}

function cambiDella(serie: Serie): [anno: number, testo: string][] {
  const suoi = archivio.cambi[serie as NomeSerie];
  if (suoi) return suoi;
  const [, id, tipo] = serie.match(/^paga-(.+)-(lorda|netta)$/) ?? [];
  return (archivio.lavori.elenco[id]?.cambi ?? []).filter(([, , soloNetta]) => tipo === 'netta' || !soloNetta).map(([anno, n]) => [anno, archivio.note[n]]);
}

/** Le definizioni cambiate tra due anni. `anno` è il primo anno con la definizione nuova. */
export function cambiTra(serie: Serie[], a: number, b: number): Cambio[] {
  const [prima, dopo] = a < b ? [a, b] : [b, a];
  const visti = new Set<string>();
  return serie
    .flatMap((s) => cambiDella(s).map(([anno, testo]) => ({ serie: s, anno, testo })))
    .filter((c) => prima < c.anno && c.anno <= dopo)
    .filter((c) => {
      const chiave = `${c.anno} ${c.testo}`;
      return visti.has(chiave) ? false : (visti.add(chiave), true);
    })
    .sort((x, y) => x.anno - y.anno);
}

/** Raggruppa un elenco. `Map.groupBy` farebbe lo stesso, ma manca nei browser di prima del 2024. */
export function raggruppa<T, K>(elenco: readonly T[], chiave: (x: T) => K): Map<K, T[]> {
  const gruppi = new Map<K, T[]>();
  for (const x of elenco) {
    const k = chiave(x);
    const gia = gruppi.get(k);
    if (gia) gia.push(x);
    else gruppi.set(k, [x]);
  }
  return gruppi;
}

/** I governi in carica in un anno, anche solo per qualche giorno. */
export function governiDi(anno: number): Governo[] {
  return GOVERNI.filter((g) => g.inizio <= `${anno}-12-31` && (g.fine === null || g.fine >= `${anno}-01-01`));
}
