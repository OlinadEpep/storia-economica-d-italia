// Le scelte di chi visita: mestiere, netto o lordo, anni. Stanno solo nell'indirizzo della pagina,
// così un link apre esattamente quello che si vede. Niente cookie e niente memoria nel browser.
import { useEffect, useLayoutEffect, useState } from 'react';
import { annoValido } from './archivio.ts';
import { eTipoPaga, type TipoPaga } from './calcoli.ts';
import { eMestiere, type Mestiere } from './mestieri.ts';

export interface Scelte {
  /** Nullo finché non si sceglie: allora vale il mestiere di partenza. */
  mestiere: Mestiere | null;
  tipo: TipoPaga;
}
export const SCELTE_INIZIALI: Scelte = { mestiere: null, tipo: 'netta' };

export function leggiScelte(cerca: string): Scelte {
  const q = new URLSearchParams(cerca);
  const m = q.get('mestiere');
  const p = q.get('paga');
  return { mestiere: eMestiere(m) ? m : null, tipo: eTipoPaga(p) ? p : 'netta' };
}

export function leggiAnno(cerca: string, nome: string): number | null {
  const testo = new URLSearchParams(cerca).get(nome);
  const n = testo && /^\d{4}$/.test(testo) ? Number(testo) : NaN;
  return annoValido(n) ? n : null;
}

/** «?mestiere=commesso&paga=lorda», oppure niente se si è alle scelte iniziali. */
export function scriviScelte(s: Scelte, altro: Record<string, string | number> = {}): string {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(altro)) q.set(k, String(v));
  if (s.mestiere) q.set('mestiere', s.mestiere);
  if (s.tipo !== 'netta') q.set('paga', s.tipo);
  const testo = q.toString();
  return testo ? `?${testo}` : '';
}

// Sul server useLayoutEffect non esiste: serve solo nel browser, prima che la pagina si ridisegni.
const usaPrimaDelDisegno = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** Le scelte dell'indirizzo, lette dopo l'avvio perché la pagina già pronta non le conosce. */
export function usaScelte(): [Scelte, (s: Partial<Scelte>) => void] {
  const [scelte, setScelte] = useState(SCELTE_INIZIALI);
  usaPrimaDelDisegno(() => {
    const leggi = () => setScelte(leggiScelte(location.search));
    leggi();
    document.documentElement.classList.remove('attesa');
    addEventListener('popstate', leggi);
    return () => removeEventListener('popstate', leggi);
  }, []);
  return [scelte, (s) => setScelte((prima) => ({ ...prima, ...s }))];
}

/** Porta le scelte nei collegamenti del menu e nell'elenco degli anni, così non si perdono cambiando pagina. */
export function usaCollegamenti(scelte: Scelte): void {
  useEffect(() => {
    for (const a of document.querySelectorAll<HTMLAnchorElement>('a[data-porta]')) {
      const u = new URL(a.href);
      const altri = [...u.searchParams].filter(([k]) => k !== 'mestiere' && k !== 'paga');
      u.search = scriviScelte(scelte, Object.fromEntries(altri));
      a.href = u.href;
    }
  }, [scelte]);
}

export { usaPrimaDelDisegno };
