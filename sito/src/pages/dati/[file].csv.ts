// Le tabelle da scaricare: le stesse della cartella dei dati, copiate senza modifiche.
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import type { APIRoute } from 'astro';

const CARTELLA = resolve(process.cwd(), process.env.DATI ?? '../dati');

export const getStaticPaths = () =>
  readdirSync(CARTELLA)
    .filter((f) => f.endsWith('.csv'))
    .map((f) => ({ params: { file: f.slice(0, -'.csv'.length) } }));

export const GET: APIRoute = ({ params }) =>
  new Response(readFileSync(resolve(CARTELLA, `${params.file}.csv`)), { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
