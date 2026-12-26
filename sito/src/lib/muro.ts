// Il disegno dei mattoncini, uguale nella pagina e nell'immagine da scaricare.
import { MENSILITA } from './calcoli.ts';

const LARGO = 10;
const ALTO = 6;
const FUGA = 2;

/** I mattoncini dal basso in alto. L'ultimo è più stretto se lo stipendio non serve tutto. */
export function mattoncini(quanti: number): { x: number; y: number; largo: number; alto: number }[] {
  const elenco = [];
  for (let i = 0; i < Math.ceil(quanti); i++) {
    const parte = Math.min(1, quanti - i);
    // Un avanzo minuscolo non si vedrebbe.
    if (i > 0 && parte < 0.05) break;
    elenco.push({ x: (i % MENSILITA) * (LARGO + FUGA), y: Math.floor(i / MENSILITA) * (ALTO + FUGA), largo: LARGO * parte, alto: ALTO });
  }
  return elenco;
}
export const LARGHEZZA_MURO = MENSILITA * (LARGO + FUGA) - FUGA;
export const altezzaMuro = (quanti: number): number => Math.ceil(mattoncini(quanti).length / MENSILITA) * (ALTO + FUGA) - FUGA;
