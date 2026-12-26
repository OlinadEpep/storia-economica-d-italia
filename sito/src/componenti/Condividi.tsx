import { useEffect, useRef, useState } from 'react';
import type { Tela } from '../lib/disegna.ts';
import { copia, scaricaImmagine } from '../lib/scarica.ts';
import { Collega, Scarica } from './Icone.tsx';

interface Props {
  /** L'indirizzo che riapre quello che si vede, senza il nome del sito davanti. */
  indirizzo: string;
  nomeFile: string;
  misure: [larghezza: number, altezzaMassima: number];
  disegna: (t: Tela) => number;
}

type Stato = 'fermo' | 'copiato' | 'non copiato' | 'disegno' | 'scaricata' | 'errore';
const MESSAGGI: Record<Stato, string> = {
  fermo: '',
  copiato: 'Link copiato',
  'non copiato': 'Il browser non permette di copiare: usa questo link',
  disegno: 'Immagine in preparazione…',
  scaricata: 'Immagine scaricata',
  errore: 'L’immagine non è stata creata: riprova',
};

/** Il link a quello che si vede e l'immagine da scaricare. */
export default function Condividi({ indirizzo, nomeFile, misure, disegna }: Props) {
  const [stato, setStato] = useState<Stato>('fermo');
  const attesa = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(attesa.current), []);
  // Cambiando pagina o scelte, il messaggio di prima non vale più.
  useEffect(() => setStato('fermo'), [indirizzo]);

  const mostra = (s: Stato) => {
    setStato(s);
    clearTimeout(attesa.current);
    if (s === 'copiato' || s === 'scaricata') attesa.current = setTimeout(() => setStato('fermo'), 4000);
  };
  const completo = () => location.origin + indirizzo;

  return (
    <div className="condividi">
      <div className="pulsanti">
        <button type="button" className="pulsante" onClick={async () => mostra((await copia(completo())) ? 'copiato' : 'non copiato')}>
          <Collega />
          Copia il link
        </button>
        <button
          type="button"
          className="pulsante"
          disabled={stato === 'disegno'}
          onClick={async () => {
            mostra('disegno');
            try {
              await scaricaImmagine(nomeFile, ...misure, disegna);
              mostra('scaricata');
            } catch {
              mostra('errore');
            }
          }}
        >
          <Scarica />
          Scarica l’immagine
        </button>
      </div>
      <p role="status">{MESSAGGI[stato]}</p>
      {stato === 'non copiato' && <input className="campo-link" readOnly value={completo()} aria-label="Link da copiare" onFocus={(e) => e.target.select()} />}
    </div>
  );
}
