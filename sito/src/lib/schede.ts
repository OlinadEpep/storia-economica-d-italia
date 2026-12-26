// Che cosa mostra la scheda di uno o due anni. Produce testi e numeri già pronti,
// che la pagina e l'immagine da scaricare si limitano a disegnare.
import { ULTIMO_ANNO, descrizione, fonteDi, governiDi, motivoMancanza, voce, type Cambio, type Fonte, type NomeSerie } from './archivio.ts';
import {
  CIBI,
  METRI,
  calcola,
  cambiDi,
  fontiDi,
  inEuroDiOggi,
  inLire,
  inMinuti,
  inStipendi,
  inStipendiDi,
  mestiere,
  modelloAuto,
  oreDiLavoro,
  paga,
  prezzo,
  quotaStranieri,
  type Bene,
  type Grande,
  type Mestiere,
  type Numero,
  type TipoPaga,
} from './calcoli.ts';
import { SP, al, dal, diOggi, euro, il, importo, minuti, numero, percento, quantita, tempoDiPaga, testoVoce, unisci, type Testo } from './formato.ts';

export interface Cella {
  anno: number;
  /** Nullo se il dato non è disponibile. */
  testo: Testo | null;
  etichetta: Numero['etichetta'];
  /** Una precisazione sopra al numero, per esempio il modello dell'auto. */
  sopra?: string;
  /** Il prezzo, sotto al numero degli stipendi o dei minuti. */
  prezzo?: string;
  /** Quanti mattoncini disegnare: uno per stipendio. */
  muro?: number;
  /** Perché il dato manca, se si sa. */
  perche?: string;
}

export interface Nota {
  titolo: string;
  testo: string;
}

export interface Riga {
  id: string;
  nome: string;
  precisazione?: string;
  celle: Cella[];
  spiegazioni: string[];
  note: Nota[];
  cambi: Cambio[];
  fonti: Fonte[];
  /** Il bene di cui si possono vedere tutti gli anni. */
  bene?: Bene;
}

export interface Gruppo {
  id: string;
  titolo: string;
  /** Una frase da leggere prima delle righe, quando serve. */
  premessa?: string;
  righe: Riga[];
}

/** Come si chiama una serie dentro una nota. */
const nomeInNota = (s: NomeSerie): string => {
  if (s.startsWith('paga-')) return s.endsWith('-netta') ? 'Paga netta' : 'Paga lorda';
  if (s.startsWith('ore-')) return 'Ore di lavoro';
  if (s.startsWith('prezzo-') || s === 'casa-prezzo-al-metro' || s === 'auto-piu-venduta') return 'Prezzo';
  return descrizione(s).nome;
};

/** Le note delle tabelle. Se due anni hanno la stessa nota, si scrive una volta sola. */
function noteDi(numeri: Numero[]): Nota[] {
  const perTesto = new Map<string, { nome: string; anni: number[]; testo: string }>();
  for (const v of numeri.flatMap((n) => n.voci)) {
    if (!v.nota) continue;
    const nome = nomeInNota(v.serie);
    const chiave = `${nome}|${v.nota}`;
    const gia = perTesto.get(chiave);
    if (!gia) perTesto.set(chiave, { nome, anni: [v.anno], testo: v.nota });
    else if (!gia.anni.includes(v.anno)) gia.anni.push(v.anno);
  }
  return [...perTesto.values()].map(({ nome, anni, testo }) => ({ titolo: `${nome}, ${anni.join(' e ')}`, testo }));
}

/** Perché un numero manca: guarda la prima voce che non c'è. */
const percheManca = (n: Numero): string | undefined => {
  const v = n.voci.find((x) => x.valore === null);
  return v && motivoMancanza(v);
};

function riga(
  base: Pick<Riga, 'id' | 'nome' | 'precisazione' | 'bene'>,
  anni: number[],
  numeri: Numero[],
  cella: (n: Numero, anno: number) => Omit<Cella, 'anno' | 'etichetta'>,
  spiegazioni: string[],
): Riga {
  return {
    ...base,
    celle: numeri.map((n, i) => ({
      anno: anni[i],
      etichetta: n.etichetta,
      perche: percheManca(n),
      ...cella(n, anni[i]),
    })),
    spiegazioni,
    note: noteDi(numeri),
    cambi: anni.length > 1 ? cambiDi(numeri, anni[0], anni[1]) : [],
    fonti: fontiDi(numeri),
  };
}

const rigaSemplice = (serie: NomeSerie, anni: number[], altro: Partial<Pick<Riga, 'nome' | 'precisazione'>> = {}): Riga => {
  const d = descrizione(serie);
  return riga(
    { id: serie, nome: altro.nome ?? d.nome, precisazione: altro.precisazione },
    anni,
    anni.map((a) => calcola([voce(serie, a)], (x) => x)),
    (n) => ({ testo: testoVoce(n.voci[0], ULTIMO_ANNO) }),
    [d.misura],
  );
};

const testoPrezzo = (n: number, anno: number): string => {
  const oggi = diOggi(n, anno, ULTIMO_ANNO);
  return importo(n, anno, true) + (oggi ? `, ${oggi}` : '');
};

/** Oltre questo numero di mattoncini il muro non si leggerebbe più. */
const MASSIMO_MURO = 400;

const NOMI_GRANDI: Record<Grande, { nome: string; precisazione?: string }> = {
  casa: { nome: `Casa di 90${SP}m²` },
  monolocale: { nome: `Monolocale di 30${SP}m²` },
  auto: { nome: 'Auto più venduta' },
};

/** Casa, monolocale e auto: quanti stipendi servono, con il muro di mattoncini. */
const righeBeni = (anni: number[], quanti: (b: Grande, anno: number) => Numero, divisore: string): Riga[] =>
  (['casa', 'monolocale', 'auto'] as const).map((b) =>
    riga(
      { id: b, ...NOMI_GRANDI[b], bene: b },
      anni,
      anni.map((a) => quanti(b, a)),
      (n, anno) => {
        const p = prezzo(b, anno).valore;
        return {
          sopra: b === 'auto' ? modelloAuto(anno).modello : undefined,
          testo: n.valore === null ? null : { valore: quantita(n.valore), sotto: tempoDiPaga(n.valore) },
          muro: n.valore !== null && n.valore <= MASSIMO_MURO ? n.valore : undefined,
          prezzo: p === null ? undefined : testoPrezzo(p, anno),
        };
      },
      b === 'auto'
        ? [
            descrizione('auto-piu-venduta').misura,
            `Il conto: prezzo diviso ${divisore}.`,
            ...anni.filter((a) => modelloAuto(a).versione).map((a) => `Versione base del ${a}: ${modelloAuto(a).versione}.`),
          ]
        : ['Il prezzo medio in Italia delle abitazioni vendute, nuove e usate.', `Il conto: prezzo al metro quadrato per ${METRI[b]}, diviso ${divisore}.`],
    ),
  );

export const righeGrandi = (anni: number[], m: Mestiere, tipo: TipoPaga): Riga[] =>
  righeBeni(anni, (b, a) => inStipendi(b, a, m, tipo), `la paga di un mese ${mestiere(m).dell}`);

/** Le stesse righe con l'importo scritto da chi visita: un importo per ogni anno, già nella moneta di quell'anno. */
export const righeStipendio = (anni: number[], importi: number[]): Riga[] =>
  righeBeni(anni, (b, a) => inStipendiDi(b, a, importi[anni.indexOf(a)]), 'il tuo stipendio');

export function righePaese(anni: number[]): Riga[] {
  const moneta = (a: number) => (inLire(a) ? 'lire' : 'euro');
  const una = (serie: NomeSerie, nome: string, valore: (n: number) => string, sotto: (n: number, anno: number) => string): Riga =>
    riga(
      { id: serie, nome },
      anni,
      anni.map((a) => calcola([voce(serie, a)], (x) => x)),
      (n, anno) => ({ testo: n.valore === null ? null : { valore: valore(n.valore), sotto: sotto(n.valore, anno) } }),
      [descrizione(serie).misura],
    );
  return [
    una('inflazione', 'Inflazione', percento, (n, a) => `In un anno una spesa da 100${SP}${moneta(a)} è passata a${SP}${inLire(a) ? numero(100 + n, 1) : numero(100 + n, 2, true)}.`),
    una('disoccupati', 'Disoccupati', percento, (n) => `Circa ${numero(n)} ogni${SP}100 persone che lavorano o cercano lavoro.`),
    una(
      'debito-pubblico',
      'Debito pubblico',
      (n) => `${percento(n)} del${SP}PIL`,
      (n, a) => `Ogni 100${SP}${moneta(a)} ${inLire(a) ? 'prodotte' : 'prodotti'} nell’anno, ${numero(n)} di${SP}debito.`,
    ),
  ];
}

export function righePaga(anni: number[], m: Mestiere): Riga[] {
  const una = (tipo: TipoPaga, nome: string, precisazione: string): Riga =>
    riga(
      { id: `paga-${tipo}`, nome, precisazione },
      anni,
      anni.map((a) => paga(m, tipo, a)),
      (n) => ({ testo: testoVoce(n.voci[0], ULTIMO_ANNO) }),
      [
        tipo === 'lorda'
          ? descrizione(`paga-${m}-lorda`).misura
          : descrizione(`paga-${m}-lorda`).misura.replace('prima di contributi e imposte', 'dopo contributi e imposte, per chi non ha familiari a carico'),
      ],
    );
  return [
    una('netta', 'Paga netta', 'al mese, quella che resta in tasca'),
    una('lorda', 'Paga lorda', 'al mese, prima di contributi e imposte'),
    riga(
      { id: 'ore', nome: 'Ore di lavoro', precisazione: 'all’anno, secondo il contratto' },
      anni,
      anni.map((a) => oreDiLavoro(m, a)),
      (n) => ({ testo: testoVoce(n.voci[0], ULTIMO_ANNO) }),
      [descrizione(`ore-${m}`).misura],
    ),
  ];
}

const rigaMoneta = (anni: number[]): Riga =>
  riga(
    { id: 'valore-della-moneta', nome: 'Il valore dei soldi', precisazione: 'quanto valgono oggi' },
    anni,
    anni.map((a) => calcola([voce('valore-della-moneta', a)], (x) => x)),
    (_, anno) => ({
      testo: inLire(anno)
        ? { valore: euro(inEuroDiOggi(1000, anno)), sotto: `per ogni 1.000${SP}lire di${SP}allora` }
        : { valore: euro(inEuroDiOggi(100, anno)), sotto: anno === ULTIMO_ANNO ? 'è l’anno di riferimento' : `per ogni 100${SP}€ di${SP}allora` },
    }),
    ['Serve a riportare a oggi gli importi del passato: tiene conto di quanto sono aumentati i prezzi.'],
  );

const righeCibo = (anni: number[], m: Mestiere, tipo: TipoPaga): Riga[] =>
  CIBI.map((c) =>
    riga(
      { id: c.id, nome: c.nome, precisazione: c.quanto, bene: c.id },
      anni,
      anni.map((a) => inMinuti(c.id, a, m, tipo)),
      (n, anno) => {
        const p = prezzo(c.id, anno).valore;
        return {
          testo: n.valore === null ? null : { valore: minuti(n.valore), sotto: 'di lavoro' },
          prezzo: p === null ? undefined : testoPrezzo(p, anno),
          // Se manca solo il lato del lavoro, lo dice la premessa del gruppo: qui basta il prezzo.
          perche: p === null ? percheManca(n) : undefined,
        };
      },
      [descrizione(c.serie).misura, `Il conto: prezzo diviso la paga di un’ora ${mestiere(m).dell}.`],
    ),
  );

const rigaStranieri = (anni: number[]): Riga => {
  const r = rigaSemplice('stranieri-residenti', anni);
  return {
    ...r,
    celle: r.celle.map((c) => {
      const q = quotaStranieri(c.anno).valore;
      return c.testo && q !== null ? { ...c, testo: { ...c.testo, sotto: `${percento(q)} dei residenti` } } : c;
    }),
  };
};

const rigaGoverno = (anni: number[]): Riga => ({
  id: 'governo',
  nome: 'Governo in carica',
  celle: anni.map((anno) => {
    const governi = governiDi(anno);
    const cambi = governi.slice(1).map((g) => il(g.inizio, false));
    return {
      anno,
      etichetta: 'dato' as const,
      testo: {
        valore: governi.map((g) => g.governo).join(', '),
        sotto: cambi.length ? `${cambi.length === 1 ? 'cambio' : 'cambi'} ${unisci(cambi)}` : undefined,
      },
    };
  }),
  spiegazioni: ['I governi in carica nell’anno, anche solo per qualche giorno. Le date sono quelle del giuramento.'],
  note: [...new Map(anni.flatMap(governiDi).map((g) => [g.governo, g])).values()].map((g) => ({
    titolo: g.governo,
    testo: `${g.presidente}, ${dal(g.inizio)} ${g.fine ? al(g.fine) : 'a oggi'}`,
  })),
  cambi: [],
  fonti: ['wikipedia-governi', 'governo-it'].map(fonteDi),
});

/** Prima del 2005 le ore di lavoro ci sono solo per due mestieri: senza, i minuti non si calcolano. */
function premessaCibo(anni: number[], m: Mestiere): string | undefined {
  const senza = anni.filter((a) => oreDiLavoro(m, a).valore === null);
  if (!senza.length) return undefined;
  const v = oreDiLavoro(m, senza[0]).voci[0];
  return `Per ${mestiere(m).un} i minuti di lavoro non si calcolano: mancano le ore previste dal contratto. ${motivoMancanza(v)}. Resta il prezzo.`;
}

export function altriDati(anni: number[], m: Mestiere, tipo: TipoPaga): Gruppo[] {
  const s = (serie: NomeSerie, altro?: Partial<Pick<Riga, 'nome' | 'precisazione'>>) => rigaSemplice(serie, anni, altro);
  return [
    { id: 'prezzi', titolo: 'Prezzi', premessa: premessaCibo(anni, m), righe: [...righeCibo(anni, m, tipo), rigaMoneta(anni)] },
    {
      id: 'conti',
      titolo: 'Conti dello Stato',
      righe: [
        s('pil', { precisazione: 'quello che il Paese produce in un anno' }),
        s('crescita-pil', { precisazione: 'rispetto all’anno prima' }),
        s('debito-pubblico-importo', { nome: 'Debito pubblico', precisazione: 'quanto è, in tutto' }),
        s('deficit', { precisazione: 'spese meno entrate' }),
        s('interessi-sul-debito', { precisazione: 'pagati nell’anno' }),
        s('pressione-fiscale', { precisazione: 'tutti insieme' }),
      ],
    },
    { id: 'lavoro', titolo: 'Lavoro', righe: [s('occupati', { precisazione: 'persone che lavorano' }), s('scioperi', { precisazione: 'ore non lavorate' })] },
    {
      id: 'popolazione',
      titolo: 'Popolazione',
      righe: [
        s('residenti', { precisazione: 'al 1° gennaio' }),
        s('nati', { precisazione: 'nell’anno' }),
        s('morti', { precisazione: 'nell’anno' }),
        s('emigrati', { precisazione: 'andati a vivere all’estero' }),
        s('rimpatriati', { precisazione: 'dall’estero' }),
      ],
    },
    { id: 'immigrazione', titolo: 'Immigrazione', righe: [rigaStranieri(anni)] },
    { id: 'pensioni', titolo: 'Pensioni', righe: [s('pensioni-numero', { precisazione: 'a fine anno' }), s('pensione-media', { precisazione: 'all’anno, prima delle imposte' })] },
    { id: 'governo', titolo: 'Governo', righe: [rigaGoverno(anni)] },
  ];
}
