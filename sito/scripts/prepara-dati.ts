// Legge le tabelle CSV della cartella `dati` e ne fa un solo file per il sito.
// Se una tabella non torna, si ferma e dice quale: meglio nessun sito che un sito sbagliato.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parse } from 'csv-parse/sync';

type Riga = Record<string, string>;

const CARTELLA = resolve(process.cwd(), process.env.DATI ?? '../dati');
const USCITA = resolve(process.cwd(), 'src/generati');
const ULTIMO_ANNO_LIRE = 2001;
const ETICHETTE: Record<string, string> = { dato: 'd', stima: 's', 'non disponibile': 'n' };

const errori: string[] = [];
const leggi = (nome: string): Riga[] =>
  parse(readFileSync(join(CARTELLA, `${nome}.csv`)), { columns: true, bom: true, skip_empty_lines: true });

/** Apostrofi e virgolette come nei testi stampati. Le tabelle da scaricare restano come sono. */
const testo = (t: string): string => t.replace(/(?<=\p{L})'(?=[\p{L}\d])/gu, '’').replace(/"([^"]*)"/g, '«$1»');

/** Elenco senza ripetizioni: nei dati resta solo la posizione. */
function elenco<T>(chiave: (x: T) => string = String) {
  const voci: T[] = [];
  const posizioni = new Map<string, number>();
  return {
    voci,
    posizione(x: T) {
      const k = chiave(x);
      if (!posizioni.has(k)) posizioni.set(k, voci.push(x) - 1);
      return posizioni.get(k)!;
    },
  };
}

const elencoSerie = leggi('serie');
const fonti = leggi('fonti');
const posizioneFonte = new Map(fonti.map((f, i) => [f.codice, i]));

const note = elenco<string>();
const unita = elenco<string>();
const gruppiFonti = elenco<number[]>((g) => g.join(','));
note.posizione('');
unita.posizione('');
gruppiFonti.posizione([]);

const anniDi = (righe: Riga[]) => righe.map((r) => Number(r.anno));
const anni = anniDi(leggi(elencoSerie[0].serie));
const primoAnno = anni[0];
const ultimoAnno = anni[anni.length - 1];
if (anni.some((a, i) => a !== primoAnno + i)) errori.push(`${elencoSerie[0].serie}: gli anni non sono di seguito`);

const serie: Record<string, unknown> = {};
let auto: { modello: string[]; versione: string[] } | undefined;

for (const s of elencoSerie) {
  const righe = leggi(s.serie);
  if (anniDi(righe).join() !== anni.join()) {
    errori.push(`${s.serie}: ha ${righe.length} righe, ne servono ${anni.length}, dal ${primoAnno} al ${ultimoAnno}`);
    continue;
  }
  const v: (number | null)[] = [];
  let e = '';
  const u: number[] = [];
  const f: number[] = [];
  const n: number[] = [];
  for (const r of righe) {
    const dove = `${s.serie} ${r.anno}`;
    const lettera = ETICHETTE[r.etichetta];
    if (!lettera) errori.push(`${dove}: etichetta sconosciuta «${r.etichetta}»`);
    // Una casella vuota è un dato che manca, non uno zero.
    const valore = r.valore === '' ? null : Number(r.valore);
    if (valore !== null && !Number.isFinite(valore)) errori.push(`${dove}: «${r.valore}» non è un numero`);
    if ((valore === null) !== (lettera === 'n')) errori.push(`${dove}: valore ed etichetta non vanno d'accordo`);
    const codici = r.fonte ? r.fonte.split(';') : [];
    if (valore !== null && codici.length === 0) errori.push(`${dove}: manca la fonte`);
    for (const c of codici) if (!posizioneFonte.has(c)) errori.push(`${dove}: la fonte «${c}» non è in fonti.csv`);
    v.push(valore);
    e += lettera ?? 'n';
    u.push(unita.posizione(testo(r.unita)));
    f.push(gruppiFonti.posizione(codici.map((c) => posizioneFonte.get(c) ?? -1)));
    n.push(note.posizione(testo(r.nota)));
  }
  serie[s.serie] = { nome: testo(s.nome), campo: testo(s.campo), misura: testo(s.che_cosa_misura), v, e, u, f, n };
  if ('modello' in righe[0]) auto = { modello: righe.map((r) => testo(r.modello)), versione: righe.map((r) => testo(r.versione)) };
}
if (!auto) errori.push('manca la colonna «modello» nella tabella delle auto');

const cambi: Record<string, [number, string][]> = {};
for (const c of leggi('cambi-di-definizione')) {
  if (!serie[c.serie]) errori.push(`cambi-di-definizione: la serie «${c.serie}» non esiste`);
  (cambi[c.serie] ??= []).push([Number(c.anno), testo(c.che_cosa_cambia)]);
}

// I lavori della pagina «Lavori». I sei che hanno le loro serie qui hanno solo la scheda.
/** [che cosa, quante volte, che cosa, quante volte…]: una paga ha spesso la stessa fonte per molti anni di seguito. */
const inFila = (voci: number[]): number[] => {
  const uscita: number[] = [];
  for (const x of voci) {
    if (uscita.length && uscita[uscita.length - 2] === x) uscita[uscita.length - 1]++;
    else uscita.push(x, 1);
  }
  return uscita;
};
const perMestiere = (righe: Riga[]) => {
  const m = new Map<string, Riga[]>();
  for (const r of righe) m.set(r.mestiere, [...(m.get(r.mestiere) ?? []), r]);
  return m;
};
const settori = leggi('mestieri-settori');
const misure = leggi('mestieri-misure');
const gruppi = elenco<string>();
const paghe = perMestiere(leggi('mestieri-paghe'));
const cambiPaghe = perMestiere(leggi('mestieri-cambi'));
const mestieri: Record<string, unknown> = {};

for (const m of leggi('mestieri')) {
  const id = m.mestiere;
  const settore = settori.findIndex((s) => s.settore === m.settore);
  const misura = misure.findIndex((x) => x.misura === m.misura);
  if (mestieri[id]) errori.push(`mestieri: «${id}» c'è due volte`);
  if (settore < 0) errori.push(`mestieri ${id}: settore sconosciuto «${m.settore}»`);
  if (misura < 0) errori.push(`mestieri ${id}: misura sconosciuta «${m.misura}»`);
  if (!/^[a-z0-9-]+$/.test(id)) errori.push(`mestieri: il codice «${id}» non va bene in un indirizzo`);
  const scheda = {
    nome: testo(m.nome),
    genere: m.genere,
    settore,
    misura,
    altri: testo(m.altri_nomi),
    gruppo: m.gruppo ? gruppi.posizione(testo(m.gruppo)) : undefined,
    nota: testo(m.nota) || undefined,
  };
  const righe = new Map((paghe.get(id) ?? []).map((r) => [Number(r.anno), r]));
  if (righe.size === 0) {
    if (!serie[`paga-${id}-lorda`]) errori.push(`mestieri ${id}: non ha nessuna paga`);
    mestieri[id] = scheda;
    continue;
  }
  const [primo, ultimo] = [Number(m.primo_anno), Number(m.ultimo_anno)];
  if (Math.min(...righe.keys()) !== primo || Math.max(...righe.keys()) !== ultimo) errori.push(`mestieri ${id}: gli anni non sono quelli delle sue paghe`);
  const [l, n]: (number | null)[][] = [[], []];
  let e = '';
  const [fl, dl, fn, dn]: number[][] = [[], [], [], []];
  const fontiDi = (dove: string, codici: string): number => {
    const elencate = codici ? codici.split(';') : [];
    for (const c of elencate) if (!posizioneFonte.has(c)) errori.push(`${dove}: la fonte «${c}» non è in fonti.csv`);
    return gruppiFonti.posizione(elencate.map((c) => posizioneFonte.get(c) ?? -1));
  };
  for (let anno = primo; anno <= ultimo; anno++) {
    const r = righe.get(anno);
    const dove = `mestieri-paghe ${id} ${anno}`;
    const [lorda, netta] = [r?.lorda, r?.netta].map((x) => (x ? Number(x) : null));
    if (r && (lorda === null || !(lorda > 0) || (netta !== null && !(netta > 0)))) errori.push(`${dove}: «${r.lorda}» o «${r.netta}» non va bene come paga`);
    if (r && !['dato', 'stima'].includes(r.etichetta_lorda)) errori.push(`${dove}: etichetta sconosciuta «${r.etichetta_lorda}»`);
    if (r && r.unita !== (anno <= ULTIMO_ANNO_LIRE ? 'lire al mese' : 'euro al mese')) errori.push(`${dove}: unità sbagliata «${r.unita}»`);
    if (r && !r.fonte) errori.push(`${dove}: manca la fonte`);
    l.push(lorda);
    n.push(netta);
    e += r ? ETICHETTE[r.etichetta_lorda] : 'n';
    fl.push(fontiDi(dove, r?.fonte ?? ''));
    dl.push(note.posizione(testo(r?.nota ?? '')));
    fn.push(fontiDi(dove, r?.fonte_netta ?? ''));
    dn.push(note.posizione(testo(r?.nota_netta ?? '')));
  }
  const netto = n.some((x) => x !== null);
  if (netto !== (m.paga_netta === 'sì')) errori.push(`mestieri ${id}: la colonna paga_netta non va d'accordo con le sue paghe`);
  mestieri[id] = {
    ...scheda,
    da: primo,
    lorda: { v: l, e, f: inFila(fl), n: inFila(dl) },
    netta: netto ? { v: n, f: inFila(fn), n: inFila(dn) } : undefined,
    cambi: (cambiPaghe.get(id) ?? []).map((c) => [Number(c.anno), note.posizione(testo(c.che_cosa_cambia)), c.solo_per_la_paga ? 1 : 0]),
  };
}
for (const nome of [...paghe.keys(), ...cambiPaghe.keys()]) if (!mestieri[nome]) errori.push(`«${nome}» ha delle paghe ma non è in mestieri.csv`);

const governi = leggi('governi').map((g) => ({
  governo: testo(g.governo),
  presidente: testo(g.presidente),
  inizio: g.inizio,
  fine: g.fine || null,
}));

if (errori.length) {
  console.error(`Tabelle da correggere in ${CARTELLA}:\n- ${errori.join('\n- ')}`);
  process.exit(1);
}

const archivio = {
  primoAnno,
  ultimoAnno,
  fonti: fonti.map((f) => ({ codice: f.codice, ente: testo(f.ente), titolo: testo(f.titolo), url: f.url, condizioni: testo(f.condizioni_d_uso) })),
  note: note.voci,
  unita: unita.voci,
  gruppiFonti: gruppiFonti.voci,
  serie,
  auto,
  cambi,
  governi,
  lavori: {
    settori: settori.map((s) => testo(s.nome)),
    misure: misure.map((x) => ({ id: x.misura, breve: testo(x.in_breve), misura: testo(x.che_cosa_misura), senzaNetto: testo(x.perche_manca_il_netto) })),
    gruppi: gruppi.voci,
    elenco: mestieri,
  },
};

mkdirSync(USCITA, { recursive: true });
writeFileSync(join(USCITA, 'archivio.json'), JSON.stringify(archivio));
writeFileSync(
  join(USCITA, 'nomi.ts'),
  `// Scritto da scripts/prepara-dati.ts: non modificare a mano.\nexport type NomeSerie =\n${elencoSerie.map((s) => `  | '${s.serie}'`).join('\n')};\n`,
);
console.log(`${elencoSerie.length} serie dal ${primoAnno} al ${ultimoAnno}, ${Object.keys(mestieri).length} lavori, ${fonti.length} fonti`);
