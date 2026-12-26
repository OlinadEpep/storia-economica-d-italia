import { useId } from 'react';
import type { TipoPaga } from '../lib/calcoli.ts';
import { mestiere as mestiereDa, type Mestiere } from '../lib/mestieri.ts';
import ScegliLavoro from './ScegliLavoro.tsx';

interface Voci<T extends string> {
  nome: string;
  valore: T;
  voci: readonly { id: T; testo: string; spenta?: boolean }[];
  alCambio: (v: T) => void;
}

// `autoComplete="off"`: aggiornando la pagina, certi browser rimetterebbero nei comandi le scelte di prima,
// diverse da quelle con cui sono fatti i conti.

/** Due o tre scelte affiancate, di cui una sola attiva. */
export function Interruttore<T extends string>({ nome, valore, voci, alCambio }: Voci<T>) {
  const id = useId();
  return (
    <div className="menu" role="radiogroup" aria-labelledby={id}>
      <span className="menu-nome" id={id}>
        {nome}
      </span>
      <span className="interruttore">
        {voci.map((v) => (
          <label key={v.id}>
            <input type="radio" autoComplete="off" name={id} value={v.id} checked={valore === v.id} disabled={v.spenta} onChange={() => alCambio(v.id)} />
            <span>{v.testo}</span>
          </label>
        ))}
      </span>
    </div>
  );
}

/** Netta o lorda. Per i lavori che hanno solo il lordo, il netto non si può scegliere. */
export const ScegliPaga = ({ mestiere: m, valore, alCambio }: { mestiere: Mestiere; valore: TipoPaga; alCambio: (t: TipoPaga) => void }) => (
  <Interruttore
    nome="Paga"
    valore={valore}
    voci={[
      { id: 'netta', testo: 'netta', spenta: !mestiereDa(m).netto },
      { id: 'lorda', testo: 'lorda' },
    ]}
    alCambio={alCambio}
  />
);

interface Props {
  mestiere: Mestiere;
  tipo: TipoPaga;
  anni?: number[];
  alMestiere: (m: Mestiere) => void;
  alTipo: (t: TipoPaga) => void;
}

/** Il lavoro e il tipo di paga: cambiano tutti i conti della pagina. */
export default function Comandi({ mestiere, tipo, anni, alMestiere, alTipo }: Props) {
  return (
    <div className="comandi">
      <ScegliLavoro valore={mestiere} anni={anni} alCambio={alMestiere} />
      <ScegliPaga mestiere={mestiere} valore={tipo} alCambio={alTipo} />
    </div>
  );
}
