// L'archivio: tutte le serie, dal primo all'ultimo anno, come le ha scritte scripts/prepara-dati.ts.
import grezzo from '../generati/archivio.json' with { type: 'json' };
import type { NomeSerie } from '../generati/nomi.ts';

export type { NomeSerie };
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

/** Un numero di una tabella, con tutto quello che serve per spiegarlo. */
export interface Voce {
  serie: NomeSerie;
  anno: number;
  valore: number | null;
  unita: string;
  etichetta: Etichetta;
  fonti: Fonte[];
  nota: string;
}

const LETTERE: Record<string, Etichetta> = { d: 'dato', s: 'stima', n: 'non disponibile' };

export const annoValido = (anno: number): boolean => Number.isInteger(anno) && anno >= PRIMO_ANNO && anno <= ULTIMO_ANNO;

export function voce(serie: NomeSerie, anno: number): Voce {
  if (!annoValido(anno)) throw new RangeError(`Anno fuori dall’archivio: ${anno}`);
  const s = archivio.serie[serie];
  const i = anno - PRIMO_ANNO;
  return {
    serie,
    anno,
    valore: s.v[i],
    unita: archivio.unita[s.u[i]],
    etichetta: LETTERE[s.e[i]],
    fonti: archivio.gruppiFonti[s.f[i]].map((n) => archivio.fonti[n]),
    nota: archivio.note[s.n[i]],
  };
}

/** Perché un dato manca: la nota della tabella, oppure gli anni in cui la serie comincia o finisce. */
export function motivoMancanza(v: Voce): string {
  if (v.nota) return v.nota;
  const valori = archivio.serie[v.serie].v;
  const primo = PRIMO_ANNO + valori.findIndex((x) => x !== null);
  const ultimo = PRIMO_ANNO + valori.findLastIndex((x) => x !== null);
  if (v.anno < primo) return `I dati partono dal ${primo}`;
  if (v.anno > ultimo) return `L’ultimo dato è del ${ultimo}`;
  return 'Manca per quest’anno';
}

export const fonteDi = (codice: string): Fonte => {
  const f = archivio.fonti.find((x) => x.codice === codice);
  if (!f) throw new Error(`Fonte sconosciuta: ${codice}`);
  return f;
};

export const descrizione = (serie: NomeSerie) => {
  const { nome, campo, misura } = archivio.serie[serie];
  return { nome, campo, misura };
};

export const modelloAuto = (anno: number) => ({
  modello: archivio.auto.modello[anno - PRIMO_ANNO],
  versione: archivio.auto.versione[anno - PRIMO_ANNO],
});

export interface Cambio {
  serie: NomeSerie;
  anno: number;
  testo: string;
}

/** Le definizioni cambiate tra due anni. `anno` è il primo anno con la definizione nuova. */
export function cambiTra(serie: NomeSerie[], a: number, b: number): Cambio[] {
  const [prima, dopo] = a < b ? [a, b] : [b, a];
  const visti = new Set<string>();
  return serie
    .flatMap((s) => (archivio.cambi[s] ?? []).map(([anno, testo]) => ({ serie: s, anno, testo })))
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
