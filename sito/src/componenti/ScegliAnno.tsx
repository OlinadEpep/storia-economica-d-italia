import { ANNI } from '../lib/archivio.ts';
import { decennio } from '../lib/sito.ts';
import { Giu } from './Icone.tsx';

const DECENNI = [...new Set(ANNI.map(decennio))].reverse().map((d) => ({ d, anni: ANNI.filter((a) => decennio(a) === d).reverse() }));

export const OpzioniAnni = () => (
  <>
    {DECENNI.map(({ d, anni }) => (
      <optgroup key={d} label={`Dal ${anni[anni.length - 1]} al ${anni[0]}`}>
        {anni.map((a) => (
          <option key={a} value={a}>
            {a}
          </option>
        ))}
      </optgroup>
    ))}
  </>
);

/** Un anno scritto grande, che toccandolo apre l'elenco di tutti gli anni. */
export default function ScegliAnno({ anno, etichetta, alCambio, classe = '' }: { anno: number; etichetta: string; alCambio: (anno: number) => void; classe?: string }) {
  return (
    <label className={`scegli-anno ${classe}`}>
      <span className="solo-lettori">{etichetta}</span>
      <span className="cifre" aria-hidden="true">
        {anno}
      </span>
      <Giu />
      <select autoComplete="off" value={anno} onChange={(e) => alCambio(Number(e.target.value))}>
        <OpzioniAnni />
      </select>
    </label>
  );
}
