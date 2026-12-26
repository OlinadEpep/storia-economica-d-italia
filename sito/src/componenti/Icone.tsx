const Icona = ({ d, classe = 'icona' }: { d: string; classe?: string }) => (
  <svg className={classe} viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false">
    <path d={d} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
export const Giu = () => <Icona d="M5 7.5l5 5 5-5" classe="icona freccia" />;
export const Sinistra = () => <Icona d="M12.5 5l-5 5 5 5" />;
export const Destra = () => <Icona d="M7.5 5l5 5-5 5" />;
export const Collega = () => <Icona d="M8.5 11.5a3 3 0 0 0 4.3 0l2.8-2.8a3 3 0 0 0-4.3-4.3l-1 1M11.5 8.5a3 3 0 0 0-4.3 0l-2.8 2.8a3 3 0 0 0 4.3 4.3l1-1" />;
export const Scarica = () => <Icona d="M10 3.5v9M6 9l4 4 4-4M4 16.5h12" />;
export const Lente = () => <Icona d="M13 13l4 4M8.5 14a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11z" classe="icona lente" />;
export const Chiudi = () => <Icona d="M5 5l10 10M15 5L5 15" />;
