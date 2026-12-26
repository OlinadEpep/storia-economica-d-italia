// Come si scrivono i numeri. Un solo posto, così pagine e immagini dicono la stessa cosa.
import { inEuroDiOggi, inLire } from './calcoli.ts';
import type { Voce } from './archivio.ts';

/** Lo spazio che non va a capo. */
export const SP = '\u00a0';
const formati = new Map<string, Intl.NumberFormat>();

/** Un numero all'italiana: 1.053 e 17,8. I decimali finali a zero si tolgono, se non sono fissi. */
export function numero(n: number, decimali = 0, fissi = false): string {
  const chiave = `${decimali}${fissi}`;
  let f = formati.get(chiave);
  if (!f) {
    f = new Intl.NumberFormat('it-IT', {
      // Senza «always» il punto delle migliaia manca nei numeri di quattro cifre.
      useGrouping: 'always' as unknown as boolean,
      minimumFractionDigits: fissi ? decimali : 0,
      maximumFractionDigits: decimali,
    });
    formati.set(chiave, f);
  }
  const testo = f.format(n);
  return /[1-9]/.test(testo) ? testo.replace('-', '−') : testo.replace('-', '');
}

/** 102, 34, 9,8: i decimali servono solo sotto il dieci. */
export const quantita = (n: number): string => numero(n, n < 9.95 ? 1 : 0);

export const stipendi = (n: number): string => `${quantita(n)}${SP}${quantita(n) === '1' ? 'stipendio' : 'stipendi'}`;

const plurale = (n: number, uno: string, tanti: string) => `${numero(n)}${SP}${n === 1 ? uno : tanti}`;

/** Quanto tempo di paga intera sono n stipendi, con 13 mensilità all'anno. */
export function tempoDiPaga(n: number): string {
  const mesi = Math.round((n / 13) * 12);
  if (mesi < 1) return 'meno di un mese di paga';
  const anni = Math.floor(mesi / 12);
  const resto = mesi % 12;
  const parti = [anni > 0 && plurale(anni, 'anno', 'anni'), resto > 0 && plurale(resto, 'mese', 'mesi')].filter(Boolean);
  return `${parti.join(' e ')} di paga`;
}

export function minuti(n: number): string {
  if (n < 0.5) return 'meno di un minuto';
  const tot = Math.round(n);
  if (tot < 60) return plurale(tot, 'minuto', 'minuti');
  const ore = Math.floor(tot / 60);
  const resto = tot % 60;
  return plurale(ore, 'ora', 'ore') + (resto ? ` e ${plurale(resto, 'minuto', 'minuti')}` : '');
}

/** «365 chili», «1 litro»: quanto cibo si compra con la paga di un mese. */
export const quantitaDiCibo = (n: number, unita: 'un chilo' | 'un litro'): string =>
  `${quantita(n)}${SP}${unita === 'un chilo' ? (quantita(n) === '1' ? 'chilo' : 'chili') : quantita(n) === '1' ? 'litro' : 'litri'}`;

export const euro = (n: number): string => `${Math.abs(n) < 100 ? numero(n, 2, true) : numero(n)}${SP}€`;
export const lire = (n: number): string => `${numero(n, n < 10 ? 1 : 0)}${SP}lire`;

/** Un importo nella moneta del suo anno. Con `breve`, 53.067.510 lire diventa 53,1 milioni di lire. */
export function importo(n: number, anno: number, breve = false): string {
  if (!inLire(anno)) return euro(n);
  return breve && n >= 1e6 ? `${numero(n / 1e6, n < 1e8 ? 1 : 0)}${SP}${numero(n / 1e6, n < 1e8 ? 1 : 0) === '1' ? 'milione' : 'milioni'} di${SP}lire` : lire(n);
}

/** Lo stesso importo in euro di oggi. Per l'ultimo anno è lo stesso numero, quindi non serve. */
export const diOggi = (n: number, anno: number, ultimo: number): string | undefined =>
  anno === ultimo ? undefined : `${euro(inEuroDiOggi(n, anno))} di${SP}oggi`;

export const percento = (n: number, segno = false): string => `${segno && n > 0 ? '+' : ''}${numero(n, 1)}%`;

const milioniOMila = (migliaia: number): string => {
  if (migliaia < 999.5) return `${numero(migliaia)}${SP}mila`;
  const n = numero(migliaia / 1000, migliaia < 10000 ? 2 : 1);
  return `${n}${SP}${n === '1' ? 'milione' : 'milioni'}`;
};

/** Tra il numero e «miliardi» si può andare a capo: sui telefoni stretti «2.423.789 miliardi» non sta su una riga. */
const miliardi = (n: number, moneta: string): string => `${numero(n)} miliardi di${SP}${moneta}`;

export interface Testo {
  /** Il numero come si legge nella riga. */
  valore: string;
  /** La stessa cosa detta in un altro modo, sotto al numero. */
  sotto?: string;
}

/** Come si scrive il valore di una tabella, secondo la sua unità. */
export function testoVoce(v: Voce, ultimo: number): Testo | null {
  if (v.valore === null) return null;
  const n = v.valore;
  switch (v.unita) {
    case '% del PIL':
      return { valore: `${percento(n)} del${SP}PIL` };
    case '% sull’anno precedente':
    case '% rispetto all’anno prima':
      return { valore: percento(n, true) };
    case '% delle forze di lavoro':
      return { valore: percento(n) };
    case 'miliardi di lire':
    case 'miliardi di euro': {
      const oggi = v.anno === ultimo ? undefined : `${miliardi(inEuroDiOggi(n, v.anno), 'euro')} di${SP}oggi`;
      return { valore: miliardi(n, inLire(v.anno) ? 'lire' : 'euro'), sotto: oggi };
    }
    case 'migliaia':
    case 'migliaia al 1° gennaio':
      return { valore: milioniOMila(n) };
    case 'milioni di ore non lavorate':
      return { valore: `${numero(n, 1)}${SP}milioni di${SP}ore` };
    case 'persone':
      return { valore: numero(n) };
    case 'ore':
      return { valore: `${numero(n)}${SP}ore` };
    case 'lire all’anno':
    case 'euro all’anno':
    case 'lire al mese':
    case 'euro al mese':
      return { valore: importo(n, v.anno), sotto: diOggi(n, v.anno, ultimo) };
    default:
      throw new Error(`Unità senza formato: «${v.unita}» (${v.serie})`);
  }
}

const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
export function data(iso: string, conAnno = true): string {
  const [a, m, g] = iso.split('-').map(Number);
  return `${g === 1 ? '1°' : g}${SP}${MESI[m - 1]}${conAnno ? ` ${a}` : ''}`;
}

/** Davanti a 8 e 11 l'articolo si elide: «dall'8 maggio», «l'11 marzo», ma «dal 10 maggio». */
const elide = (iso: string) => ['08', '11'].includes(iso.slice(8, 10));
export const dal = (iso: string, conAnno = true): string => (elide(iso) ? 'dall’' : 'dal ') + data(iso, conAnno);
export const al = (iso: string, conAnno = true): string => (elide(iso) ? 'all’' : 'al ') + data(iso, conAnno);
export const il = (iso: string, conAnno = true): string => (elide(iso) ? 'l’' : 'il ') + data(iso, conAnno);

/** «nel 1946», «dal 1946 al 1955», «dal 1946 al 2004 e nel 2025». */
export function periodi(anni: number[]): string {
  const gruppi: [number, number][] = [];
  for (const a of anni) {
    const ultimo = gruppi[gruppi.length - 1];
    if (ultimo && ultimo[1] === a - 1) ultimo[1] = a;
    else gruppi.push([a, a]);
  }
  return unisci(gruppi.map(([a, b]) => (a === b ? `nel ${a}` : `dal ${a} al ${b}`)));
}

/** «a», «a e b», «a, b e c». */
export const unisci = (voci: string[]): string =>
  voci.length < 2 ? voci.join('') : `${voci.slice(0, -1).join(', ')} e ${voci[voci.length - 1]}`;

/** Legge un importo scritto a mano: «1.250», «1250,50», «1 250 €». Restituisce null se non è un numero. */
export function leggiImporto(testo: string): number | null {
  const s = testo.replace(/[\s\u00a0€'’]|lire|euro/gi, '');
  if (!/^\d[\d.,]*$/.test(s)) return null;
  const pulito = s.includes(',')
    ? s.replace(/\./g, '').replace(',', '.')
    : /^\d{1,3}(\.\d{3})+$/.test(s)
      ? s.replace(/\./g, '')
      : s;
  const n = Number(pulito);
  return Number.isFinite(n) && n > 0 ? n : null;
}
