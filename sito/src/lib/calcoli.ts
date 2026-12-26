// Tutti i conti del sito stanno qui. Li usano le pagine, il browser e le immagini.
import {
  ANNI,
  NOMI_SERIE,
  ULTIMO_ANNO_LIRE,
  PRIMO_ANNO,
  cambiTra,
  modelloAuto,
  voce,
  type Cambio,
  type Etichetta,
  type Fonte,
  type NomeSerie,
  type Serie,
  type Voce,
} from './archivio.ts';
import { mestiere, type Mestiere } from './mestieri.ts';

/** Una mensilità è la paga di un anno divisa per 13. */
export const MENSILITA = 13;
const LIRE_PER_EURO = 1936.27;

/** I lavori di cui ci sono anche le ore previste dal contratto: solo per questi si calcolano i minuti di lavoro. */
export const CON_LE_ORE: readonly Mestiere[] = NOMI_SERIE.filter((s) => s.startsWith('ore-')).map((s) => s.slice('ore-'.length));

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
] as const satisfies readonly { id: string; nome: string; quanto: 'un chilo' | 'un litro'; serie: NomeSerie }[];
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
/** «518.842 lire nette», «1.582 € netti». */
export const nettiOLordi = (tipo: TipoPaga, anno: number): string => (tipo === 'netta' ? 'nett' : 'lord') + (inLire(anno) ? 'e' : 'i');

export const seriePaga = (m: Mestiere, tipo: TipoPaga): Serie => `paga-${m}-${tipo}`;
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
/** Vero se di un anno si conosce la paga lorda ma non la netta. */
export const soloLorda = (m: Mestiere, anno: number): boolean => paga(m, 'lorda', anno).valore !== null && paga(m, 'netta', anno).valore === null;

export const oreDiLavoro = (m: Mestiere, anno: number): Numero => calcola([voce(serieOre(m), anno)], (o) => o);
/** Vero se in tutti questi anni si sa quante ore si lavorava. */
export const ciSonoLeOre = (m: Mestiere, anni: number[]): boolean => CON_LE_ORE.includes(m) && anni.every((a) => oreDiLavoro(m, a).valore !== null);

/** L'anno più vicino in cui c'è la paga di un lavoro. */
export const annoConPaga = (m: Mestiere, anno: number): number =>
  ANNI.filter((a) => paga(m, 'lorda', a).valore !== null).reduce((meglio, a) => (Math.abs(a - anno) < Math.abs(meglio - anno) ? a : meglio));

/** L'ultima paga che c'è: netta se si può, se no lorda. */
export function ultimaPaga(m: Mestiere, tipo: TipoPaga): { anno: number; tipo: TipoPaga; valore: number } {
  const anno = mestiere(m).ultimo;
  const netta = tipo === 'netta' && mestiere(m).netto ? paga(m, 'netta', anno).valore : null;
  return netta === null ? { anno, tipo: 'lorda', valore: paga(m, 'lorda', anno).valore! } : { anno, tipo: 'netta', valore: netta };
}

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

/** Quanti chili, o litri, si comprano con la paga di un mese. */
export function inQuantita(b: Cibo, anno: number, m: Mestiere, tipo: TipoPaga): Numero {
  return calcola([voce(seriePrezzo(b), anno), voce(seriePaga(m, tipo), anno)], (p, s) => s / p);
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
  /** Vero se è stato chiesto il netto ma si usa il lordo. */
  ripiego: boolean;
}

/** Più anni si confrontano sempre con la stessa misura: se il netto manca dove c'è il lordo, vale il lordo per tutti. */
export function misuraComune(m: Mestiere, tipo: TipoPaga, anni: number[]): Misura {
  if (tipo === 'lorda') return { tipo, ripiego: false };
  const quanti = (t: TipoPaga) => anni.filter((a) => paga(m, t, a).valore !== null).length;
  return mestiere(m).netto && quanti('netta') >= quanti('lorda') ? { tipo, ripiego: false } : { tipo: 'lorda', ripiego: true };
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
