// Tutti i conti del sito stanno qui. Li usano le pagine, il browser e le immagini.
import {
  ULTIMO_ANNO_LIRE,
  PRIMO_ANNO,
  cambiTra,
  modelloAuto,
  voce,
  type Cambio,
  type Etichetta,
  type Fonte,
  type NomeSerie,
  type Voce,
} from './archivio.ts';

/** Una mensilità è la paga di un anno divisa per 13. */
export const MENSILITA = 13;
const LIRE_PER_EURO = 1936.27;

export const MESTIERI = [
  { id: 'operaio-metalmeccanico', nome: 'Operaio metalmeccanico', un: 'un operaio metalmeccanico', dell: 'dell’operaio metalmeccanico' },
  { id: 'impiegato-industria', nome: 'Impiegato dell’industria', un: 'un impiegato dell’industria', dell: 'dell’impiegato dell’industria' },
  { id: 'commesso', nome: 'Commesso', un: 'un commesso', dell: 'del commesso' },
  { id: 'conducente-tram', nome: 'Conducente di tram', un: 'un conducente di tram', dell: 'del conducente di tram' },
  { id: 'impiegato-ministeri', nome: 'Impiegato dei ministeri', un: 'un impiegato dei ministeri', dell: 'dell’impiegato dei ministeri' },
  { id: 'funzionario-ministeri', nome: 'Funzionario dei ministeri', un: 'un funzionario dei ministeri', dell: 'del funzionario dei ministeri' },
] as const;
export type Mestiere = (typeof MESTIERI)[number]['id'];
export const mestiere = (id: Mestiere) => MESTIERI.find((m) => m.id === id)!;
export const eMestiere = (x: unknown): x is Mestiere => MESTIERI.some((m) => m.id === x);

export type TipoPaga = 'netta' | 'lorda';
export const eTipoPaga = (x: unknown): x is TipoPaga => x === 'netta' || x === 'lorda';

export const CIBI = [
  { id: 'pane', nome: 'Pane', quanto: 'un chilo', serie: 'prezzo-pane' },
  { id: 'pasta', nome: 'Pasta', quanto: 'un chilo', serie: 'prezzo-pasta' },
  { id: 'latte', nome: 'Latte', quanto: 'un litro', serie: 'prezzo-latte' },
  { id: 'carne', nome: 'Carne bovina', quanto: 'un chilo', serie: 'prezzo-carne' },
  { id: 'olio', nome: 'Olio d’oliva', quanto: 'un litro', serie: 'prezzo-olio' },
  { id: 'zucchero', nome: 'Zucchero', quanto: 'un chilo', serie: 'prezzo-zucchero' },
  { id: 'caffe', nome: 'Caffè', quanto: 'un chilo', serie: 'prezzo-caffe' },
] as const satisfies readonly { id: string; nome: string; quanto: string; serie: NomeSerie }[];
export type Cibo = (typeof CIBI)[number]['id'];

export const GRANDI = ['casa', 'monolocale', 'auto'] as const;
export type Grande = (typeof GRANDI)[number];
export type Bene = Grande | Cibo;
export const METRI: Record<'casa' | 'monolocale', number> = { casa: 90, monolocale: 30 };
export const eGrande = (b: Bene): b is Grande => (GRANDI as readonly string[]).includes(b);

/** Un numero calcolato, con le voci delle tabelle da cui viene. */
export interface Numero {
  valore: number | null;
  etichetta: Etichetta;
  voci: Voce[];
}

/** Se manca una voce manca il risultato; se una voce è una stima, è una stima anche il risultato. */
export function calcola(voci: Voce[], conto: (...valori: number[]) => number): Numero {
  if (voci.some((v) => v.valore === null)) return { valore: null, etichetta: 'non disponibile', voci };
  return {
    valore: conto(...voci.map((v) => v.valore as number)),
    etichetta: voci.some((v) => v.etichetta === 'stima') ? 'stima' : 'dato',
    voci,
  };
}

export const inLire = (anno: number): boolean => anno <= ULTIMO_ANNO_LIRE;

const seriePaga = (m: Mestiere, tipo: TipoPaga) => `paga-${m}-${tipo}` as NomeSerie;
const serieOre = (m: Mestiere) => `ore-${m}` as NomeSerie;
export const seriePrezzo = (b: Bene): NomeSerie =>
  b === 'auto' ? 'auto-piu-venduta' : b === 'casa' || b === 'monolocale' ? 'casa-prezzo-al-metro' : CIBI.find((c) => c.id === b)!.serie;

/** Quanto vale oggi, in euro, un importo di quell'anno. */
export const inEuroDiOggi = (importo: number, anno: number): number =>
  (importo * voce('valore-della-moneta', anno).valore!) / (inLire(anno) ? LIRE_PER_EURO : 1);

/** Un importo di un anno portato in un altro anno con lo stesso valore, nella moneta di quell'anno. */
export const riporta = (importo: number, da: number, a: number): number =>
  da === a ? importo : (inEuroDiOggi(importo, da) * (inLire(a) ? LIRE_PER_EURO : 1)) / voce('valore-della-moneta', a).valore!;

export const paga = (m: Mestiere, tipo: TipoPaga, anno: number): Numero => calcola([voce(seriePaga(m, tipo), anno)], (p) => p);

export const oreDiLavoro = (m: Mestiere, anno: number): Numero => calcola([voce(serieOre(m), anno)], (o) => o);

/** Il prezzo di un bene nella moneta dell'epoca: la casa intera, l'auto, un chilo o un litro. */
export function prezzo(b: Bene, anno: number): Numero {
  const metri = b === 'casa' || b === 'monolocale' ? METRI[b] : 1;
  return calcola([voce(seriePrezzo(b), anno)], (p) => p * metri);
}

export function inStipendi(b: Grande, anno: number, m: Mestiere, tipo: TipoPaga): Numero {
  const metri = b === 'auto' ? 1 : METRI[b];
  return calcola([voce(seriePrezzo(b), anno), voce(seriePaga(m, tipo), anno)], (p, s) => (p * metri) / s);
}

export function inMinuti(b: Cibo, anno: number, m: Mestiere, tipo: TipoPaga): Numero {
  return calcola(
    [voce(seriePrezzo(b), anno), voce(seriePaga(m, tipo), anno), voce(serieOre(m), anno)],
    (p, s, ore) => (p / ((s * MENSILITA) / ore)) * 60,
  );
}

/** Quanti stipendi di un importo qualsiasi servono per un bene. */
export const inStipendiDi = (b: Grande, anno: number, importo: number): Numero => {
  const p = prezzo(b, anno);
  return { ...p, valore: p.valore === null ? null : p.valore / importo };
};

/** Quota degli stranieri sui residenti, in percentuale. */
export const quotaStranieri = (anno: number): Numero =>
  calcola([voce('stranieri-residenti', anno), voce('residenti', anno)], (s, r) => (s / (r * 1000)) * 100);

/** Il mestiere da cui si parte: nel primo anno la paga dell'operaio non c'è ancora. */
export const mestiereDiPartenza = (...anni: number[]): Mestiere =>
  anni.includes(PRIMO_ANNO) ? 'impiegato-ministeri' : 'operaio-metalmeccanico';

export interface Misura {
  tipo: TipoPaga;
  /** Vero se è stato chiesto il netto ma in uno degli anni c'è solo il lordo. */
  ripiego: boolean;
}

/** Due anni si confrontano sempre con la stessa misura: se il netto manca in uno, vale il lordo per entrambi. */
export function misuraComune(m: Mestiere, tipo: TipoPaga, anni: number[]): Misura {
  const ci = (t: TipoPaga) => anni.every((a) => paga(m, t, a).valore !== null);
  return tipo === 'netta' && !ci('netta') && ci('lorda') ? { tipo: 'lorda', ripiego: true } : { tipo, ripiego: false };
}

/** Le fonti di più numeri, senza ripetizioni. */
export function fontiDi(numeri: Numero[]): Fonte[] {
  const m = new Map<string, Fonte>();
  for (const n of numeri) for (const v of n.voci) for (const f of v.fonti) m.set(f.codice, f);
  return [...m.values()];
}

export const cambiDi = (numeri: Numero[], a: number, b: number): Cambio[] =>
  cambiTra([...new Set(numeri.flatMap((n) => n.voci.map((v) => v.serie)))], a, b);

export { modelloAuto };
