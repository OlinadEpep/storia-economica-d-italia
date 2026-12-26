// Rifà le immagini del README, in ../.github/immagini, fotografando il sito acceso.
// Serve un browser, che non è tra i pacchetti del sito: come lanciarlo è scritto in LEGGIMI.md.
import { mkdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';
import { ANNI, ULTIMO_ANNO } from '../src/lib/archivio.ts';
import { inStipendi } from '../src/lib/calcoli.ts';
import { COLORI, decennio } from '../src/lib/colori.ts';

const SITO = process.env.SITO_ACCESO ?? 'http://127.0.0.1:4321';
const USCITA = resolve(process.cwd(), '../.github/immagini');
const FONT = readFileSync('node_modules/@fontsource-variable/archivo/files/archivo-latin-standard-normal.woff2').toString('base64');
const COME_CHI_VISITA = { locale: 'it-IT', colorScheme: 'light', reducedMotion: 'reduce' };

// Il nome sta in una variabile perché il controllo dei tipi non cerchi un pacchetto che di solito manca.
const pacchetto = 'playwright-core';
const { chromium } = await import(pacchetto);
const browser = await chromium.launch({ executablePath: process.env.CHROME });
mkdirSync(USCITA, { recursive: true });

/** Angoli tondi e trasparenti: l'immagine sta bene sulla pagina chiara e su quella scura. */
async function tonda(foto: Buffer, raggio: number) {
  const { width, height } = await sharp(foto).metadata();
  const forma = `<svg width="${width}" height="${height}"><rect width="${width}" height="${height}" rx="${raggio}"/></svg>`;
  return sharp(foto).ensureAlpha().composite([{ input: Buffer.from(forma), blend: 'dest-in' }]);
}
const salva = async (foto: Buffer, nome: string, raggio: number) =>
  (await tonda(foto, raggio)).png({ compressionLevel: 9, palette: true, quality: 95, effort: 10 }).toFile(`${USCITA}/${nome}.png`);
/** Un filo grigio dall'altezza `da` in giù: dove la foto è bianca, sulla pagina bianca non si vedrebbe dove finisce. */
async function conBordo(foto: Buffer, da: number, raggio: number) {
  const { width, height } = await sharp(foto).metadata();
  const filo = `<svg width="${width}" height="${height}"><clipPath id="g"><rect y="${da}" width="${width}" height="${height - da}"/></clipPath>
    <rect clip-path="url(#g)" x="1" y="1" width="${width - 2}" height="${height - 2}" rx="${raggio - 1}" fill="none" stroke="#c9d1d9" stroke-width="2"/></svg>`;
  return sharp(foto).composite([{ input: Buffer.from(filo) }]).png().toBuffer();
}

/* La testata: una barra per anno, alta quanti stipendi servivano per una casa, sul colore del suo decennio. */

interface Formato {
  nome: string;
  largo: number;
  alto: number;
  margine: number;
  /** Quanto spazio prende un anno, e quanti punti è alto uno stipendio. */
  passo: number;
  scala: number;
  /** Dove poggiano le barre. */
  base: number;
  titolo: string;
  corpi: { titolo: number; frase: number; nota: number; cifra: number; anno: number };
}
const FORMATI: Formato[] = [
  {
    nome: 'testata',
    ...{ largo: 1680, alto: 840, margine: 72, passo: 19, scala: 2.12, base: 762 },
    titolo: 'Quanti stipendi',
    corpi: { titolo: 175, frase: 48, nota: 30, cifra: 50, anno: 30 },
  },
  {
    nome: 'testata-telefono',
    ...{ largo: 1000, alto: 1000, margine: 56, passo: 11, scala: 1.75, base: 926 },
    titolo: 'Quanti<br>stipendi',
    corpi: { titolo: 191, frase: 44, nota: 32, cifra: 62, anno: 36 },
  },
];

async function testata({ nome, largo, alto, margine, passo, scala, base, titolo, corpi }: Formato) {
  const valori = ANNI.map((anno) => ({ anno, n: inStipendi('casa', anno, 'operaio-metalmeccanico', 'netta').valore }));
  const noti = valori.filter((v): v is { anno: number; n: number } => v.n !== null);
  const minimo = noti.reduce((a, b) => (b.n < a.n ? b : a));
  const massimo = noti.reduce((a, b) => (b.n > a.n ? b : a));
  const ultimo = noti.at(-1)!;
  const x = (anno: number) => (anno - ANNI[0]) * passo;
  const spazio = Math.round(passo / 3);

  const campi = [...new Set(ANNI.map(decennio))].map((d) => {
    const inizio = Math.max(0, x(d));
    const fine = d === decennio(ULTIMO_ANNO) ? largo : x(d + 10);
    return `<i class="campo" style="left:${inizio}px;width:${fine - inizio}px;background:${COLORI[d]}">${d >= ANNI[0] ? `<b>${d}</b>` : ''}</i>`;
  });
  const barre = valori.map(({ anno, n }) => {
    const segnata = [minimo, massimo, ultimo].some((v) => v.anno === anno);
    return `<i class="barra${segnata ? ' segnata' : ''}" style="left:${x(anno) + spazio / 2}px;height:${n === null ? 3 : n * scala}px"></i>`;
  });
  const cifra = (v: { anno: number; n: number }, stile: string) => `<p class="cifra" style="${stile}"><strong>${Math.round(v.n)}</strong>${v.anno}</p>`;
  // Sopra la barra più alta tra quelle che l'etichetta copre.
  const sopra = (v: { anno: number; n: number }) => {
    const coperti = Math.ceil((corpi.cifra * 1.1) / passo);
    const alta = Math.max(...noti.filter((w) => Math.abs(w.anno - v.anno) <= coperti).map((w) => w.n));
    return cifra(v, `left:${x(v.anno) + passo / 2}px;bottom:${alto - base + alta * scala + 14}px;transform:translateX(-50%);text-align:center`);
  };
  const accanto = (v: { anno: number; n: number }) =>
    cifra(v, `left:${x(v.anno) + passo + 8}px;bottom:${alto - base + v.n * scala - corpi.cifra - corpi.anno}px`);

  const pagina = await browser.newPage({ viewport: { width: largo, height: alto } });
  await pagina.setContent(`<!doctype html><html lang="it"><meta charset="utf-8"><style>
    @font-face { font-family: Archivo; src: url(data:font/woff2;base64,${FONT}) format('woff2'); font-weight: 100 900; font-stretch: 62% 125%; }
    * { margin: 0; box-sizing: border-box; }
    body { position: relative; width: ${largo}px; height: ${alto}px; overflow: hidden; color: #fff; font: 500 30px/1.2 Archivo; }
    .campo { position: absolute; top: 0; bottom: 0; }
    .campo b { position: absolute; left: 4px; top: ${base + 24}px; font: 600 ${corpi.anno - 2}px/1 Archivo; opacity: .9; }
    .barra { position: absolute; bottom: ${alto - base}px; width: ${passo - spazio}px; background: rgb(255 255 255 / .52); }
    .segnata { background: #fff; }
    header { position: absolute; left: ${margine}px; top: ${margine - 10}px; white-space: nowrap; }
    h1 { font: 800 ${corpi.titolo}px/.92 Archivo; font-stretch: 125%; letter-spacing: -.035em; margin-left: -.05em; }
    header p { font-size: ${corpi.frase}px; margin-top: 24px; }
    header small { display: block; font-size: ${corpi.nota}px; margin-top: 12px; opacity: .9; }
    .cifra { position: absolute; font: 600 ${corpi.anno}px/1.05 Archivo; white-space: nowrap; }
    .cifra strong { display: block; font: 800 ${corpi.cifra}px/1 Archivo; font-stretch: 125%; letter-spacing: -.02em; }
  </style><body>${campi.join('')}${barre.join('')}
    <header><h1>${titolo}</h1><p>servivano per comprare casa, anno per anno</p>
    <small>Stime per 90 m² e la paga netta di un operaio metalmeccanico</small></header>
    ${sopra(minimo)}${sopra(massimo)}${accanto(ultimo)}
  </body></html>`);
  await pagina.evaluate(() => document.fonts.ready);
  await salva(await pagina.screenshot(), nome, Math.round(largo / 56));
  await pagina.close();
}

/* Il sito in uso: la striscia degli anni percorsa dal 1950 all'ultimo anno. */

async function animazione() {
  // Alta quanto basta per vedere intero anche il muro più alto, quello del 2007.
  const pagina = await browser.newPage({ viewport: { width: 1200, height: 1060 }, deviceScaleFactor: 1.2, ...COME_CHI_VISITA });
  await pagina.goto(`${SITO}/1950/`, { waitUntil: 'networkidle' });
  // Chi trascina non vede l'anello che segue la tastiera.
  await pagina.addStyleTag({ content: '.striscia-maniglia, .striscia-maniglia::after { outline: none !important; }' });
  const segno = pagina.getByRole('slider').first();
  await segno.focus();
  const foto: Buffer[] = [];
  for (let anno = 1950; anno <= ULTIMO_ANNO; anno++) {
    if (anno > 1950) await segno.press('ArrowRight');
    await pagina.getByRole('heading', { level: 1 }).filter({ hasText: String(anno) }).waitFor();
    foto.push(await pagina.screenshot({ animations: 'disabled' }));
  }
  await pagina.close();
  const fotogrammi = await Promise.all(foto.map(async (f) => (await tonda(f, 22)).png().toBuffer()));
  const pause = foto.map((_, i) => (i === 0 ? 1200 : i === foto.length - 1 ? 3000 : 110));
  await sharp(fotogrammi, { join: { animated: true } })
    .gif({ delay: pause, loop: 0, colours: 96, dither: 0, effort: 10, interFrameMaxError: 0 })
    .toFile(`${USCITA}/anni.gif`);
}

/* Un ritaglio per ogni uso del sito, dalla pagina com'è sul telefono: così le scritte restano grandi. */

const RITAGLIO = { largo: 390, densita: 2 };

/** Dalla cima di `da` al fondo di `a`, centrato sul colore della pagina. Senza `a` prende tutta l'altezza, qualunque cosa ci sia. */
async function ritaglio(nome: string, percorso: string, da: string, a: string | null, { alto = 440, prima }: { alto?: number; prima?: (pagina: any) => Promise<void> } = {}) {
  const { largo, densita } = RITAGLIO;
  const pagina = await browser.newPage({ viewport: { width: largo, height: 844 }, deviceScaleFactor: densita, isMobile: true, hasTouch: true, ...COME_CHI_VISITA });
  await pagina.goto(SITO + percorso, { waitUntil: 'networkidle' });
  await prima?.(pagina);
  await pagina.waitForTimeout(300);
  const sopra = Math.ceil((await pagina.locator(da).first().boundingBox()).y) - (a ? 0 : 20);
  const ultimo = a && (await pagina.locator(a).first().boundingBox());
  const sotto = ultimo ? Math.floor(ultimo.y + ultimo.height) : sopra + alto;
  if (sotto - sopra > alto) throw new Error(`${nome}: il ritaglio è alto ${sotto - sopra}, ce ne stanno ${alto}`);
  const foto = await pagina.screenshot({ fullPage: true, animations: 'disabled', clip: { x: 0, y: sopra, width: largo, height: sotto - sopra } });
  const sfondo = await pagina.evaluate(() => getComputedStyle(document.querySelector('.campo')!).backgroundColor);
  const campo = await pagina.locator('.campo').last().boundingBox();
  const fineColore = Math.round((campo.y + campo.height - sopra) * densita);
  await pagina.close();
  const cima = Math.floor(((alto - (sotto - sopra)) / 2) * densita);
  const intera = await sharp(foto)
    .extend({ top: cima, bottom: (alto - (sotto - sopra)) * densita - cima, background: sfondo })
    .png()
    .toBuffer();
  await salva(a ? intera : await conBordo(intera, fineColore, 28), nome, 28);
}

const parti: Record<string, () => Promise<unknown>> = {
  testate: () => Promise.all(FORMATI.map(testata)),
  animazione,
  ritagli: () =>
    Promise.all([
      ritaglio('un-anno', '/1965/', '.in-alto .contenuto', '.riga-grande'),
      ritaglio('due-anni', '/confronto/?da=1985&a=2015', 'h1', '.comandi'),
      ritaglio('il-tuo-stipendio', '/il-tuo-stipendio/', 'h1', '.aiuto', {
        prima: async (pagina) => {
          await pagina.getByLabel('Quanto prendi al mese').fill('1500');
          await pagina.evaluate(() => (document.activeElement as HTMLElement).blur());
        },
      }),
      ritaglio('nel-tempo', '/nel-tempo/pane/', '.lettura-anno', '.grafico'),
      ritaglio('cerca-lavoro', '/lavori/?cerca=infermiere', 'h1', null, { alto: 500 }),
      ritaglio('un-lavoro', '/lavori/muratore/', 'h1', '.grafico', { alto: 500 }),
    ]),
};
const scelte = process.argv.slice(2);
for (const [nome, fai] of Object.entries(parti)) {
  if (scelte.length && !scelte.includes(nome)) continue;
  await fai();
  console.log(`${nome}: fatto`);
}
await browser.close();
