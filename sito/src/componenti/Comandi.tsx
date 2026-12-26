import { useId } from 'react';
import { MESTIERI, type Mestiere, type TipoPaga } from '../lib/calcoli.ts';
import { Giu } from './Icone.tsx';

interface Voci<T extends string> {
  nome: string;
  valore: T;
  voci: readonly { id: T; testo: string }[];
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
            <input type="radio" autoComplete="off" name={id} value={v.id} checked={valore === v.id} onChange={() => alCambio(v.id)} />
            <span>{v.testo}</span>
          </label>
        ))}
      </span>
    </div>
  );
}

export const VOCI_PAGA = [
  { id: 'netta', testo: 'netta' },
  { id: 'lorda', testo: 'lorda' },
] as const;

/** Un elenco a discesa con l'etichetta. */
export function Elenco<T extends string>({ nome, valore, voci, alCambio }: Voci<T>) {
  return (
    <label className="menu">
      <span className="menu-nome">{nome}</span>
      <span className="menu-scelta">
        <select autoComplete="off" value={valore} onChange={(e) => alCambio(e.target.value as T)}>
          {voci.map((v) => (
            <option key={v.id} value={v.id}>
              {v.testo}
            </option>
          ))}
        </select>
        <Giu />
      </span>
    </label>
  );
}

export const VOCI_MESTIERI = MESTIERI.map((m) => ({ id: m.id, testo: m.nome }));

interface Props {
  mestiere: Mestiere;
  tipo: TipoPaga;
  alMestiere: (m: Mestiere) => void;
  alTipo: (t: TipoPaga) => void;
}

/** Il mestiere e il tipo di paga: cambiano tutti i conti della pagina. */
export default function Comandi({ mestiere, tipo, alMestiere, alTipo }: Props) {
  return (
    <div className="comandi">
      <Elenco nome="Mestiere" valore={mestiere} voci={VOCI_MESTIERI} alCambio={alMestiere} />
      <Interruttore nome="Paga" valore={tipo} voci={VOCI_PAGA} alCambio={alTipo} />
    </div>
  );
}
