// Un mattoncino è uno stipendio, una fila di 13 è un anno di paga.
// Il muro cresce dal basso: così due anni affiancati si confrontano a colpo d'occhio.
import { LARGHEZZA_MURO, altezzaMuro, mattoncini } from '../lib/muro.ts';

export default function Muro({ quanti, contorno = false }: { quanti: number; contorno?: boolean }) {
  const alto = altezzaMuro(quanti);
  const r = contorno ? 0.5 : 0;
  const d = mattoncini(quanti)
    .map((m) => `M${(m.x + r).toFixed(2)} ${(alto - m.y - m.alto + r).toFixed(2)}h${Math.max(0.2, m.largo - 2 * r).toFixed(2)}v${m.alto - 2 * r}h-${Math.max(0.2, m.largo - 2 * r).toFixed(2)}z`)
    .join('');
  return (
    <svg className={contorno ? 'muro muro-contorno' : 'muro'} viewBox={`0 0 ${LARGHEZZA_MURO} ${alto}`} aria-hidden="true" focusable="false">
      <path d={d} vectorEffect={contorno ? 'non-scaling-stroke' : undefined} />
    </svg>
  );
}
