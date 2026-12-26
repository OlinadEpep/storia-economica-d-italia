// Le cose che valgono per tutto il sito.
import type { Bene } from './calcoli.ts';

/** Nome provvisorio: quello definitivo si decide prima della pubblicazione. */
export const NOME_SITO = 'Quanti stipendi';

/** L'indirizzo del progetto su GitHub. Finché è vuoto, i rimandi a GitHub non compaiono. */
export const INDIRIZZO_PROGETTO = '';

const BASE = import.meta.env.BASE_URL.replace(/\/+$/, '');

/** Un indirizzo interno: funziona anche se il sito non è nella cartella principale. */
export const percorso = (p: string): string => `${BASE}${p}`;

/** Toglie la cartella del sito da un indirizzo del browser. */
export const senzaBase = (p: string): string => (BASE && p.startsWith(BASE) ? p.slice(BASE.length) : p);

export { COLORI, colore, decennio } from './colori.ts';

/** Come si chiama ogni bene nelle pagine «Nel tempo». */
export const BENI: { id: Bene; nome: string; titolo: string }[] = [
  { id: 'casa', nome: 'Casa', titolo: 'Una casa di 90 m²' },
  { id: 'monolocale', nome: 'Monolocale', titolo: 'Un monolocale di 30 m²' },
  { id: 'auto', nome: 'Auto', titolo: 'L’auto più venduta' },
  { id: 'pane', nome: 'Pane', titolo: 'Un chilo di pane' },
  { id: 'pasta', nome: 'Pasta', titolo: 'Un chilo di pasta' },
  { id: 'latte', nome: 'Latte', titolo: 'Un litro di latte' },
  { id: 'carne', nome: 'Carne', titolo: 'Un chilo di carne bovina' },
  { id: 'olio', nome: 'Olio', titolo: 'Un litro d’olio d’oliva' },
  { id: 'zucchero', nome: 'Zucchero', titolo: 'Un chilo di zucchero' },
  { id: 'caffe', nome: 'Caffè', titolo: 'Un chilo di caffè' },
];
