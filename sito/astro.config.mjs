import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

// Per la pubblicazione: SITO è l'indirizzo completo, BASE la cartella in cui si trova (per esempio /nome-progetto).
// In locale non servono.
export default defineConfig({
  site: process.env.SITO || undefined,
  base: process.env.BASE || '/',
  trailingSlash: 'ignore',
  // I nomi con cui si può aprire il sito, oltre a localhost: OSPITI=nome.della.macchina npm start
  server: { allowedHosts: (process.env.OSPITI ?? '').split(',').filter(Boolean) },
  // Porta fissa: se è già occupata il sito si ferma con un errore, invece di spostarsi su un'altra senza dirlo.
  vite: { preview: { strictPort: true } },
  integrations: [react()],
  devToolbar: { enabled: false },
});
