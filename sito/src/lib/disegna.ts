// Le immagini da scaricare e le anteprime dei link. Lo stesso disegno serve nel browser e quando si costruisce il sito.
import { ANNI, PRIMO_ANNO, ULTIMO_ANNO } from './archivio.ts';
import { inStipendi, mestiere as mestiereDa, paga, type Mestiere, type TipoPaga } from './calcoli.ts';
import { colore } from './colori.ts';
import { SP, diOggi, importo, quantita } from './formato.ts';
import { LARGHEZZA_MURO, altezzaMuro, mattoncini } from './muro.ts';
import { righeGrandi, righePaese, type Cella } from './schede.ts';
import { isolati, posizioneX, posizioneY, tratti, type Andamento, type Misura, type Punto } from './tempo.ts';

export interface Tela {
  ctx: CanvasRenderingContext2D;
  /** Imposta il carattere: nel browser e nella costruzione del sito si fa in modo diverso. */
  carattere: (peso: number, corpo: number, largo: boolean) => void;
}

const BIANCO = '#ffffff';
const VELATO = 'rgba(255, 255, 255, 0.86)';
const FILO = 'rgba(255, 255, 255, 0.32)';

interface Stile {
  peso?: number;
  corpo: number;
  largo?: boolean;
  tinta?: string;
  allinea?: CanvasTextAlign;
  /** La larghezza massima: se il testo è più lungo, si rimpicciolisce. */
  entro?: number;
  contorno?: boolean;
}

/** Scrive una riga e restituisce la sua larghezza. */
function scrivi(t: Tela, testo: string, x: number, y: number, s: Stile): number {
  const { ctx } = t;
  let corpo = s.corpo;
  t.carattere(s.peso ?? 400, corpo, s.largo ?? false);
  let largo = ctx.measureText(testo).width;
  if (s.entro && largo > s.entro) {
    corpo = Math.floor(corpo * (s.entro / largo));
    t.carattere(s.peso ?? 400, corpo, s.largo ?? false);
    largo = ctx.measureText(testo).width;
  }
  ctx.textAlign = s.allinea ?? 'left';
  ctx.textBaseline = 'alphabetic';
  if (s.contorno) {
    ctx.strokeStyle = s.tinta ?? BIANCO;
    ctx.lineWidth = Math.max(2, corpo * 0.018);
    ctx.lineJoin = 'round';
    ctx.strokeText(testo, x, y);
  } else {
    ctx.fillStyle = s.tinta ?? BIANCO;
    ctx.fillText(testo, x, y);
  }
  return largo;
}

/** Scrive un testo su più righe e restituisce la posizione dopo l'ultima. */
function paragrafo(t: Tela, testo: string, x: number, y: number, larghezza: number, s: Stile, interlinea = 1.35, righe = 9): number {
  t.carattere(s.peso ?? 400, s.corpo, s.largo ?? false);
  const uscita: string[] = [];
  let riga = '';
  for (const parola of testo.split(' ')) {
    const prova = riga ? `${riga} ${parola}` : parola;
    if (riga && t.ctx.measureText(prova).width > larghezza) {
      uscita.push(riga);
      riga = parola;
    } else riga = prova;
  }
  uscita.push(riga);
  uscita.slice(0, righe).forEach((r, i) => scrivi(t, r, x, y + i * s.corpo * interlinea, s));
  return y + Math.min(uscita.length, righe) * s.corpo * interlinea;
}

function filo(t: Tela, x: number, y: number, larghezza: number): void {
  t.ctx.fillStyle = FILO;
  t.ctx.fillRect(x, y, larghezza, 2);
}

/** Un muro con l'angolo in basso a sinistra in (x, base). */
function muro(t: Tela, quanti: number, x: number, base: number, scala: number, contorno: boolean): void {
  const { ctx } = t;
  ctx.fillStyle = BIANCO;
  ctx.strokeStyle = BIANCO;
  ctx.lineWidth = 2;
  for (const m of mattoncini(quanti)) {
    const [mx, my, l, a] = [x + m.x * scala, base - (m.y + m.alto) * scala, m.largo * scala, m.alto * scala];
    if (contorno) ctx.strokeRect(mx + 1, my + 1, Math.max(0.5, l - 2), a - 2);
    else ctx.fillRect(mx, my, l, a);
  }
}

function segnoStima(t: Tela, x: number, y: number, corpo: number): number {
  const { ctx } = t;
  t.carattere(500, corpo, false);
  const l = ctx.measureText('stima').width + corpo * 0.7;
  const a = corpo * 1.35;
  ctx.strokeStyle = VELATO;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y - a * 0.76, l, a, 5);
  ctx.stroke();
  scrivi(t, 'stima', x + corpo * 0.35, y, { corpo, peso: 500, tinta: VELATO });
  return l;
}

/** Gli enti da cui vengono i numeri, senza ripetizioni e senza l'ufficio tra parentesi o dopo la virgola. */
const enti = (nomi: string[]): string[] => [...new Set(nomi.flatMap((n) => n.split(/ \(|, /)[0].split(' e ')))];

export interface Scelta {
  anni: number[];
  mestiere: Mestiere;
  tipo: TipoPaga;
}

export const LARGHEZZA = 1080;
/** L'altezza della tela su cui si disegna: quella dell'immagine finale dipende da quanto c'è da scrivere. */
export const ALTEZZA_MASSIMA = 1700;
const ALTEZZA_MINIMA = 1350;

/** L'immagine da scaricare: i sei numeri di uno o due anni. Restituisce l'altezza a cui tagliarla. */
export function disegnaScheda(t: Tela, { anni, mestiere: m, tipo }: Scelta, firma: string): number {
  const { ctx } = t;
  const M = 64;
  const TUTTO = LARGHEZZA - 2 * M;
  const solo = anni.length === 1;
  const GAP = 48;
  const COL = solo ? TUTTO : (TUTTO - GAP) / 2;
  const colonna = (i: number) => M + i * (COL + GAP);

  ctx.fillStyle = colore(anni[0]);
  ctx.fillRect(0, 0, LARGHEZZA, ALTEZZA_MASSIMA);

  scrivi(t, `Quanti stipendi ${tipo === 'netta' ? 'netti' : 'lordi'} servivano`, M, 100, { corpo: 40, peso: 500 });
  scrivi(t, `a ${mestiereDa(m).un}`, M, 148, { corpo: 40, peso: 500 });

  // Gli anni in grande fanno da titolo alle colonne.
  const corpoAnno = solo ? 224 : 172;
  const baseAnno = 148 + 44 + corpoAnno * 0.69;
  anni.forEach((a, i) => {
    const x = colonna(i);
    scrivi(t, String(a), x - corpoAnno * 0.035, baseAnno, { corpo: corpoAnno, peso: 800, largo: true, contorno: i > 0, entro: COL + 12 });
    const p = paga(m, tipo, a).valore;
    const y = baseAnno + 46;
    if (p === null) scrivi(t, 'paga non disponibile', x, y, { corpo: 28 });
    else {
      const oggi = diOggi(p, a, ULTIMO_ANNO);
      scrivi(t, `${importo(p, a)} al mese${solo && oggi ? `, ${oggi}` : ''}`, x, y, { corpo: 28, peso: 600, entro: COL });
      if (oggi && !solo) scrivi(t, oggi, x, y + 34, { corpo: 24, tinta: VELATO });
    }
  });

  let y = baseAnno + (solo ? 74 : 104);
  const grandi = righeGrandi(anni, m, tipo);
  const paese = righePaese(anni);

  const largoNumero = solo ? 330 : 176;
  const cella = (c: Cella, x: number, alto: number, base: number, contorno: boolean) => {
    if (!c.testo) {
      scrivi(t, 'non disponibile', x, base - 34, { corpo: 28, tinta: VELATO });
      return;
    }
    const corpo = solo ? 108 : 84;
    scrivi(t, c.testo.valore, x - corpo * 0.03, base - (solo ? 46 : 40), { corpo, peso: 800, largo: true, entro: largoNumero });
    const l = scrivi(t, c.testo.valore === '1' ? 'stipendio' : 'stipendi', x, base, { corpo: 25 });
    if (c.etichetta === 'stima') segnoStima(t, x + l + 10, base, 18);
    if (c.muro) {
      const inizio = x + largoNumero + 14;
      const scala = Math.min((x + COL - inizio) / LARGHEZZA_MURO, alto / altezzaMuro(c.muro));
      muro(t, c.muro, inizio, base, scala, contorno);
    }
  };

  for (const r of grandi) {
    filo(t, M, y, TUTTO);
    scrivi(t, r.nome, M, y + 42, { corpo: 28, peso: 600 });
    const modelli = r.celle.some((c) => c.sopra);
    if (modelli && solo) scrivi(t, r.celle[0].sopra!, M + COL, y + 42, { corpo: 28, allinea: 'right', tinta: VELATO });
    if (modelli && !solo) r.celle.forEach((c, i) => c.sopra && scrivi(t, c.sopra, colonna(i), y + 78, { corpo: 26, tinta: VELATO, entro: COL }));
    const testa = modelli && !solo ? 92 : 56;
    // Lo spazio dei mattoncini: tutti i muri di una riga hanno la stessa scala.
    const scala = (COL - largoNumero - 14) / LARGHEZZA_MURO;
    const muri = Math.max(...r.celle.map((c) => (c.muro ? altezzaMuro(c.muro) * scala : 0)));
    const alto = Math.max(solo ? 124 : 100, Math.min(muri, solo ? 250 : 170));
    const base = y + testa + alto;
    r.celle.forEach((c, i) => cella(c, colonna(i), alto, base, i > 0));
    y = base + 26;
  }

  filo(t, M, y, TUTTO);
  y += 50;
  const nomi: Record<string, string> = { 'debito-pubblico': `Debito, in % del${SP}PIL` };
  for (const r of paese) {
    r.celle.forEach((c, i) => {
      const x = colonna(i);
      scrivi(t, nomi[r.id] ?? r.nome, x, y, { corpo: 27, peso: 500 });
      if (c.testo) scrivi(t, c.testo.valore.replace(/\sdel\sPIL$/, ''), x + COL, y, { corpo: 32, peso: 800, largo: true, allinea: 'right' });
      else scrivi(t, 'non disponibile', x + COL, y, { corpo: 26, tinta: VELATO, allinea: 'right' });
    });
    y += 46;
  }

  // In fondo: fonti, avvertenze e nome del sito.
  const tutte = [...grandi, ...paese];
  const fonti = enti([...tutte.flatMap((r) => r.fonti), ...anni.flatMap((a) => paga(m, tipo, a).voci.flatMap((v) => v.fonti))].map((f) => f.ente));
  const righe = [
    `Una mensilità è la paga di un anno divisa per 13. «Stima» vuol dire calcolato con un’ipotesi.${
      tutte.some((r) => r.cambi.length) ? ' Tra i due anni è cambiato il modo di contare alcuni dati.' : ''
    }`,
    `Fonti: ${fonti.join(', ')}.`,
  ];
  y += 2;
  filo(t, M, y - 24, TUTTO);
  y += 12;
  for (const r of righe) y = paragrafo(t, r, M, y, TUTTO, { corpo: 21, tinta: VELATO }, 1.32, 3) + 2;
  const altezza = Math.max(ALTEZZA_MINIMA, Math.ceil(y) + 72);
  scrivi(t, firma, M, altezza - 48, { corpo: 28, peso: 800, largo: true });
  return altezza;
}

interface SceltaAndamento {
  titolo: string;
  dati: Andamento;
  misura: Misura;
  mestiere: Mestiere;
  tipo: TipoPaga;
  /** Vero per casa, monolocale e auto, che si contano in stipendi. */
  grande: boolean;
}

/** L'immagine del grafico di un bene in tutti gli anni. Restituisce l'altezza a cui tagliarla. */
export function disegnaAndamento(t: Tela, { titolo, dati, misura, mestiere: m, tipo, grande }: SceltaAndamento, firma: string): number {
  const { ctx } = t;
  const M = 64;
  const TUTTO = LARGHEZZA - 2 * M;
  ctx.fillStyle = colore(ULTIMO_ANNO);
  ctx.fillRect(0, 0, LARGHEZZA, ALTEZZA_MASSIMA);

  scrivi(t, titolo, M - 3, 130, { corpo: 84, peso: 800, largo: true, entro: TUTTO });
  const sotto =
    misura === 'euro'
      ? 'Il prezzo di ogni anno, riportato a oggi'
      : grande
        ? `Quanti stipendi ${tipo === 'netta' ? 'netti' : 'lordi'} servivano a ${mestiereDa(m).un}`
        : `Quanto lavoro costava a ${mestiereDa(m).un}, con la paga ${tipo}`;
  let y = paragrafo(t, sotto, M, 192, TUTTO, { corpo: 38, peso: 500 }, 1.25);

  // Il grafico
  scrivi(t, dati.unita, M, y + 26, { corpo: 24, tinta: VELATO });
  const cimaY = y + 62;
  const alto = 680;
  t.carattere(400, 24, false);
  const scala = Math.max(...dati.tacche.map((x) => ctx.measureText(x.testo).width)) + 18;
  const X = (anno: number) => M + scala + (posizioneX(anno) / 100) * (TUTTO - scala);
  const Y = (v: number) => cimaY + (posizioneY(v, dati.cima) / 100) * alto;
  for (const tacca of dati.tacche) {
    filo(t, M + scala, Y(tacca.valore), TUTTO - scala);
    scrivi(t, tacca.testo, M + scala - 18, Y(tacca.valore) + 9, { corpo: 24, tinta: VELATO, allinea: 'right' });
  }
  ctx.strokeStyle = BIANCO;
  ctx.fillStyle = BIANCO;
  ctx.lineWidth = 6;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  for (const tratto of tratti(dati)) {
    ctx.setLineDash(tratto.stima ? [12, 14] : []);
    ctx.beginPath();
    tratto.punti.forEach((p, i) => (i ? ctx.lineTo(X(p.anno), Y(p.valore!)) : ctx.moveTo(X(p.anno), Y(p.valore!))));
    ctx.stroke();
  }
  ctx.setLineDash([]);
  const pallino = (p: Punto, raggio: number) => {
    ctx.beginPath();
    ctx.arc(X(p.anno), Y(p.valore!), raggio, 0, Math.PI * 2);
    ctx.fillStyle = BIANCO;
    ctx.fill();
  };
  isolati(dati).forEach((p) => pallino(p, 5));
  for (const a of ANNI.filter((x) => x % 10 === 0)) scrivi(t, String(a), X(a), cimaY + alto + 38, { corpo: 24, allinea: 'center', tinta: VELATO });

  const segna = (p: Punto, sottoLinea: boolean) => {
    pallino(p, 9);
    const testo = `${p.corto} nel ${p.anno}`;
    t.carattere(700, 30, false);
    const mezzo = ctx.measureText(testo).width / 2;
    const x = Math.min(LARGHEZZA - M - mezzo, Math.max(M + scala + mezzo, X(p.anno)));
    // Un alone del colore di fondo stacca la scritta dalla linea.
    ctx.textAlign = 'center';
    ctx.strokeStyle = colore(ULTIMO_ANNO);
    ctx.lineWidth = 10;
    // La scritta sta sopra, o sotto, a tutta la linea negli anni che copre.
    const coperti = dati.punti.filter((q) => q.valore !== null && Math.abs(X(q.anno) - x) <= mezzo + 14).map((q) => Y(q.valore!));
    const base = sottoLinea ? Math.max(...coperti) + 46 : Math.min(...coperti) - 24;
    ctx.strokeText(testo, x, base);
    scrivi(t, testo, x, base, { corpo: 30, peso: 700, allinea: 'center' });
  };
  const { massimo, minimo, ultimo } = dati;
  if (massimo) segna(massimo, false);
  if (minimo && minimo !== massimo) segna(minimo, minimo.valore! > dati.cima * 0.1);
  // L'ultimo valore si scrive solo se ha spazio, dalla parte opposta a quella da cui arriva la linea.
  if (ultimo && [massimo, minimo].every((p) => !p || Math.abs(p.anno - ultimo.anno) > 16)) {
    const prima = dati.punti[ultimo.anno - PRIMO_ANNO - 5]?.valore ?? 0;
    segna(ultimo, prima > ultimo.valore! && ultimo.valore! > dati.cima * 0.1);
  }

  y = cimaY + alto + 92;
  filo(t, M, y - 24, TUTTO);
  y += 14;
  const note = [
    grande && misura === 'lavoro' ? 'Una mensilità è la paga di un anno divisa per 13.' : '',
    dati.stime === 'tutte' ? 'Tutti i numeri sono stime, cioè calcolati con un’ipotesi.' : dati.stime === 'alcune' ? 'Dove la linea è tratteggiata il numero è una stima, cioè calcolato con un’ipotesi.' : '',
    ...dati.mancanze,
  ].filter(Boolean);
  if (note.length) y = paragrafo(t, note.join(' '), M, y, TUTTO, { corpo: 21, tinta: VELATO }, 1.32) + 2;
  y = paragrafo(t, `Fonti: ${enti(dati.fonti.map((f) => f.ente)).join(', ')}.`, M, y, TUTTO, { corpo: 21, tinta: VELATO }, 1.32, 4) + 2;
  const altezza = Math.max(ALTEZZA_MINIMA, Math.ceil(y) + 72);
  scrivi(t, firma, M, altezza - 48, { corpo: 28, peso: 800, largo: true });
  scrivi(t, `${PRIMO_ANNO}-${ULTIMO_ANNO}`, LARGHEZZA - M, altezza - 48, { corpo: 26, allinea: 'right', tinta: VELATO });
  return altezza;
}

export const LARGHEZZA_ANTEPRIMA = 1200;
export const ALTEZZA_ANTEPRIMA = 630;

/** L'anteprima che compare quando si manda il link in una chat. */
export function disegnaAnteprima(t: Tela, { anni, mestiere: m, tipo }: Scelta, firma: string): void {
  const { ctx } = t;
  const [anno] = anni;
  ctx.fillStyle = colore(anno);
  ctx.fillRect(0, 0, LARGHEZZA_ANTEPRIMA, ALTEZZA_ANTEPRIMA);
  const M = 64;
  scrivi(t, 'Quanti stipendi servivano nel', M, 96, { corpo: 42, peso: 500 });
  scrivi(t, String(anno), M - 9, 290, { corpo: 250, peso: 800, largo: true });
  const n = (b: 'casa' | 'monolocale' | 'auto') => inStipendi(b, anno, m, tipo).valore;
  const righe = [
    [n('casa'), `per una casa di 90${SP}m²`],
    [n('monolocale'), 'per un monolocale'],
    [n('auto'), 'per l’auto più venduta'],
  ] as const;
  let y = 382;
  for (const [quanti, che] of righe) {
    if (quanti === null) continue;
    const l = scrivi(t, quantita(quanti), M, y, { corpo: 50, peso: 800, largo: true });
    scrivi(t, che, M + l + 16, y, { corpo: 34 });
    y += 62;
  }
  scrivi(t, firma, M, ALTEZZA_ANTEPRIMA - 48, { corpo: 28, peso: 800, largo: true });
  const casa = n('casa');
  if (casa !== null) {
    // Il muro sta a destra, sotto l'anno: al massimo 336 punti di larghezza e 190 di altezza.
    const scala = Math.min(336 / LARGHEZZA_MURO, 190 / altezzaMuro(casa));
    muro(t, casa, LARGHEZZA_ANTEPRIMA - M - LARGHEZZA_MURO * scala, 506, scala, false);
  }
  scrivi(t, `${mestiereDa(m).nome}, paga ${tipo}`, LARGHEZZA_ANTEPRIMA - M, ALTEZZA_ANTEPRIMA - 48, { corpo: 26, allinea: 'right', tinta: VELATO });
}

