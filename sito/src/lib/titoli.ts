// I titoli delle pagine: gli stessi nella pagina già pronta e dopo un cambio di anno nel browser.
import { inStipendi, mestiere, mestiereDiPartenza, type Grande } from './calcoli.ts';
import { quantita } from './formato.ts';
import { NOME_SITO } from './sito.ts';

export const titoloAnno = (anno: number): string => `${anno}: prezzi, paghe e conti dell’Italia | ${NOME_SITO}`;
export const titoloConfronto = (a: number, b: number): string => `${a} e ${b} a confronto | ${NOME_SITO}`;

/** La frase che descrive un anno nei motori di ricerca e nelle chat. */
export function descrizioneAnno(anno: number): string {
  const m = mestiereDiPartenza(anno);
  const n = (b: Grande) => inStipendi(b, anno, m, 'netta').valore;
  const [casa, monolocale, auto] = [n('casa'), n('monolocale'), n('auto')];
  const parti = [
    casa !== null && `${quantita(casa)} stipendi per una casa di 90 m²`,
    monolocale !== null && `${quantita(monolocale)} per un monolocale`,
    auto !== null && `${quantita(auto)} per l’auto più venduta`,
  ].filter(Boolean);
  return `Nel ${anno} a ${mestiere(m).un} servivano ${parti.join(', ')}. Con inflazione, lavoro, conti dello Stato e popolazione dello stesso anno.`;
}
