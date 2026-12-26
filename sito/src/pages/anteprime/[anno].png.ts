// Le immagini che compaiono quando si manda un link in una chat. Servono solo al sito pubblicato:
// senza l'indirizzo completo (SITO) non si creano.
import { resolve } from 'node:path';
import type { APIRoute } from 'astro';
import { ANNI } from '../../lib/archivio.ts';
import { mestiereDiPartenza } from '../../lib/calcoli.ts';
import { ALTEZZA_ANTEPRIMA, LARGHEZZA_ANTEPRIMA, disegnaAnteprima } from '../../lib/disegna.ts';
import { NOME_SITO } from '../../lib/sito.ts';

export const getStaticPaths = () => (import.meta.env.SITE ? ANNI.map((anno) => ({ params: { anno: String(anno) } })) : []);

export const GET: APIRoute = async ({ params }) => {
  const { GlobalFonts, createCanvas } = await import('@napi-rs/canvas');
  if (!GlobalFonts.has('Archivo')) {
    GlobalFonts.registerFromPath(resolve(process.cwd(), 'node_modules/@fontsource-variable/archivo/files/archivo-latin-standard-normal.woff2'), 'Archivo');
  }
  const canvas = createCanvas(LARGHEZZA_ANTEPRIMA, ALTEZZA_ANTEPRIMA);
  const ctx = canvas.getContext('2d');
  const anno = Number(params.anno);
  disegnaAnteprima(
    {
      ctx: ctx as unknown as CanvasRenderingContext2D,
      carattere: (peso, corpo, largo) => {
        ctx.font = `${corpo}px Archivo`;
        ctx.fontVariationSettings = `'wdth' ${largo ? 125 : 100}, 'wght' ${peso}`;
      },
    },
    { anni: [anno], mestiere: mestiereDiPartenza(anno), tipo: 'netta' },
    NOME_SITO,
  );
  return new Response(new Uint8Array(await canvas.encode('png')), { headers: { 'Content-Type': 'image/png' } });
};
