// I titoli delle pagine: gli stessi nella pagina già pronta e dopo un cambio di anno nel browser.
import { ULTIMO_ANNO } from './archivio.ts';
import { inStipendi, mestiereDiPartenza, nettiOLordi, paga, type Grande } from './calcoli.ts';
import { diOggi, importo, quantita } from './formato.ts';
import { mestiere, type Mestiere } from './mestieri.ts';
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
  return `Nel ${anno} ${mestiere(m).a} servivano ${parti.join(', ')}. Con inflazione, lavoro, conti dello Stato e popolazione dello stesso anno.`;
}

export const titoloLavoro = (m: Mestiere): string => `${mestiere(m).nome}: la paga anno per anno | ${NOME_SITO}`;

/** «Nel 2025 un muratore prendeva 1.582 € netti al mese. Tutte le paghe dal 1947 al 2025, in lire e in euro di oggi.» */
export function descrizioneLavoro(m: Mestiere): string {
  const { un, primo, ultimo, netto } = mestiere(m);
  const tipo = netto && paga(m, 'netta', ultimo).valore !== null ? 'netta' : 'lorda';
  const p = paga(m, tipo, ultimo).valore!;
  const oggi = diOggi(p, ultimo, ULTIMO_ANNO);
  return `Nel ${ultimo} ${un} prendeva ${importo(p, ultimo)} ${nettiOLordi(tipo, ultimo)} al mese${oggi ? `, cioè ${oggi}` : ''}.${
    primo < ultimo ? ` Tutte le paghe dal ${primo} al ${ultimo}, con le fonti.` : ''
  }`;
}
