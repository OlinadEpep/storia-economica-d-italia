// I lavori: come si chiamano, che cosa misura la loro paga e come si cercano.
import { LAVORI, estremi, type MisuraPaga } from './archivio.ts';

/** Il codice di un lavoro, quello che sta negli indirizzi: «muratore», «commesso»… */
export type Mestiere = string;

export interface Lavoro {
  id: Mestiere;
  nome: string;
  /** «un muratore», «una sarta»: con l'articolo, per stare in una frase. */
  un: string;
  /** «a un muratore». */
  a: string;
  /** «del muratore». */
  dell: string;
  settore: string;
  misura: MisuraPaga;
  altri: string[];
  gruppo?: string;
  nota?: string;
  /** Gli anni tra cui c'è una paga lorda. */
  primo: number;
  ultimo: number;
  /** Falso se c'è solo la paga lorda. */
  netto: boolean;
}

const VOCALE = /^[aeiouàèéìòù]/i;
/** Davanti a questi suoni il maschile vuole «uno» e «dello». */
const VUOLE_LO = /^(s[^aeiou]|z|gn|ps|pn|x|y|i[aeiou])/i;

/** Il nome dentro una frase: «avvocato dello Stato». */
export const nellaFrase = (nome: string): string => nome[0].toLowerCase() + nome.slice(1);

export function conArticolo(nome: string, genere: 'm' | 'f'): { un: string; dell: string } {
  const n = nellaFrase(nome);
  if (VOCALE.test(n) && !VUOLE_LO.test(n)) return { un: `${genere === 'f' ? 'un’' : 'un '}${n}`, dell: `dell’${n}` };
  if (genere === 'f') return { un: `una ${n}`, dell: `della ${n}` };
  return VUOLE_LO.test(n) ? { un: `uno ${n}`, dell: `dello ${n}` } : { un: `un ${n}`, dell: `del ${n}` };
}

/** Chi è uno solo non prende «un»: «il presidente della Repubblica», «al presidente della Repubblica». */
const UNICI = new Set(['presidente-della-repubblica']);

export const MESTIERI: readonly Lavoro[] = Object.entries(LAVORI.elenco).map(([id, l]) => {
  const { un, dell } = conArticolo(l.nome, l.genere);
  const unico = UNICI.has(id);
  const minuscolo = nellaFrase(l.nome);
  // I sei lavori con una tabella propria hanno sempre anche il netto.
  const suaTabella = l.da === undefined;
  const { primo, ultimo } = suaTabella ? estremi(`paga-${id}-lorda`) : { primo: l.da!, ultimo: l.da! + l.lorda!.v.length - 1 };
  return {
    id,
    nome: l.nome,
    un: unico ? `il ${minuscolo}` : un,
    a: unico ? `al ${minuscolo}` : `a ${un}`,
    dell,
    settore: LAVORI.settori[l.settore],
    misura: LAVORI.misure[l.misura],
    altri: l.altri ? l.altri.split(/, */) : [],
    gruppo: l.gruppo === undefined ? undefined : LAVORI.gruppi[l.gruppo],
    nota: l.nota,
    primo,
    ultimo,
    netto: suaTabella || l.netta !== undefined,
  };
});

const perCodice = new Map(MESTIERI.map((m) => [m.id, m]));
export const eMestiere = (x: unknown): x is Mestiere => typeof x === 'string' && perCodice.has(x);
export function mestiere(id: Mestiere): Lavoro {
  const m = perCodice.get(id);
  if (!m) throw new Error(`Lavoro sconosciuto: ${id}`);
  return m;
}

/** I lavori di ogni settore, in ordine alfabetico. */
export const PER_SETTORE: readonly { nome: string; lavori: readonly Lavoro[] }[] = LAVORI.settori.map((nome) => ({
  nome,
  lavori: MESTIERI.filter((m) => m.settore === nome).sort((x, y) => x.nome.localeCompare(y.nome, 'it')),
}));
/** «spariti o quasi», «nati dopo il 1946». */
export const GRUPPI: readonly string[] = LAVORI.gruppi;

/** Da dove cominciare, per chi non sa che cosa cercare. */
export const ESEMPI: readonly Lavoro[] = [
  'operaio-metalmeccanico',
  'commesso',
  'muratore',
  'infermiere',
  'maestro-scuola-primaria',
  'cameriere',
  'medico-ospedaliero',
  'sviluppatore-software',
  'mondina',
  'dattilografa',
].map(mestiere);

// ------------------------------------------------------------------ ricerca

/** Minuscole, senza accenti e senza segni: «Caffè» e «caffe» sono la stessa parola. */
export const semplice = (t: string): string =>
  t
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/** La parte di una parola che non cambia tra maschile e femminile, singolare e plurale: «infermiera» → «infermier», «attrice» → «attor». */
const radice = (parola: string): string =>
  parola.length < 5
    ? parola
    : parola
        .replace(/tric[ei]$/, 'tor')
        .replace(/(?<=^.{5,})ess[ae]$/, '')
        .replace(/[aeiou]$/, '')
        .replace(/(?<=[cg])h$/, '');

const PAROLINE = new Set('a ad agli ai al all alla alle allo con d da dal dall dalla dei del dell della delle dello degli di e ed gli i il in l la le lo nel nell nella o per su sul sull sulla un una uno'.split(' '));

/** Quante lettere separano una parola cercata da un'altra: sbagliate, mancanti, in più o scambiate. */
export function distanza(cercata: string, parola: string): number {
  // Quasi nessuno sbaglia la prima lettera: guardare solo le parole che cominciano uguale evita accostamenti senza senso.
  if (cercata[0] !== parola[0]) return Infinity;
  let [prima, riga]: number[][] = [[], Array.from({ length: parola.length + 1 }, (_, j) => j)];
  for (let i = 1; i <= cercata.length; i++) {
    const nuova = [i];
    for (let j = 1; j <= parola.length; j++) {
      const uguali = cercata[i - 1] === parola[j - 1];
      nuova[j] = Math.min(riga[j] + 1, nuova[j - 1] + 1, riga[j - 1] + (uguali ? 0 : 1));
      if (i > 1 && j > 1 && cercata[i - 1] === parola[j - 2] && cercata[i - 2] === parola[j - 1]) nuova[j] = Math.min(nuova[j], prima[j - 2] + 1);
    }
    [prima, riga] = [riga, nuova];
  }
  // Se la parola cercata è lunga, l'altra può continuare: forse chi cerca non ha finito di scrivere.
  return cercata.length < 6 ? riga[parola.length] : Math.min(...riga.slice(cercata.length - 2));
}

interface Indice {
  lavoro: Lavoro;
  nome: string;
  nomi: string[];
  radici: string[];
  altri: string[];
  altriInteri: Set<string>;
  /** Le parole che valgono per tutto un gruppo di lavori, come «dipendente pubblico». */
  gruppo: string[];
}
/** Chi non cerca un lavoro preciso ma un tipo di lavoro lo trova così, senza ripetere le stesse parole in centinaia di righe. */
const parolaDiGruppo = ({ misura, settore }: Lavoro): string =>
  misura.id === 'pubblico' ? 'dipendente pubblico' : misura.id !== 'autonomo' ? '' : `lavoratore autonomo partita iva${settore === 'Negozi e commercio' ? ' commerciante negoziante' : ''}`;
const INDICE: Indice[] = MESTIERI.map((m) => {
  const nome = semplice(m.nome);
  const altri = m.altri.map(semplice);
  const nomi = nome.split(' ');
  return { lavoro: m, nome, nomi, radici: nomi.map(radice), altri: [...new Set(altri.flatMap((x) => x.split(' ')))], altriInteri: new Set(altri), gruppo: parolaDiGruppo(m).split(' ').filter(Boolean) };
});

const DI_GRUPPO = 7;

/** Quanto una parola cercata somiglia a un lavoro: più basso è meglio, nullo se non c'entra. */
function punti(parola: string, l: Indice): number | null {
  const r = radice(parola);
  const comincia = (x: string[], y: string) => x.some((p) => p.startsWith(y));
  // La prima parola del nome è quella che conta: «Maestro di scuola» prima di «Operatore e maestranza».
  const posto = l.nomi.findIndex((p, i) => p === parola || l.radici[i] === r);
  if (posto >= 0) return (l.nomi[posto] === parola ? 0 : 0.5) + (posto > 0 ? 0.25 : 0);
  if (comincia(l.nomi, parola)) return 1 + (l.nomi[0].startsWith(parola) ? 0 : 0.25);
  if (comincia(l.nomi, r)) return 2;
  if (l.altri.includes(parola)) return 3;
  if (comincia(l.altri, parola)) return 4;
  if (comincia(l.altri, r)) return 5;
  if (parola.length > 3 && [...l.nomi, ...l.altri].some((p) => p.includes(parola))) return 6;
  if (parola.length > 2 && comincia(l.gruppo, r)) return DI_GRUPPO;
  return null;
}

function puntiConErrori(parola: string, l: Indice): number | null {
  const giusta = punti(parola, l);
  if (giusta !== null) return giusta;
  if (parola.length < 4) return null;
  const ammessi = parola.length < 8 ? 1 : 2;
  const quanti = (x: string[]) => Math.min(...x.map((p) => distanza(parola, p)));
  const [n, a] = [quanti(l.nomi), l.altri.length ? quanti(l.altri) : Infinity];
  return n <= ammessi ? 8 + n : a <= ammessi ? 12 + a : null;
}

export interface Ricerca {
  trovati: Lavoro[];
  /** Vero se nessun lavoro ha proprio quelle parole e questi sono i più vicini. */
  vicini: boolean;
}

/** Le parole che contano in quello che si è scritto. */
function parolePiene(testo: string): string[] {
  const tutte = semplice(testo).split(' ').filter(Boolean);
  const piene = tutte.filter((p) => !PAROLINE.has(p));
  return piene.length ? piene : tutte;
}

/** Cerca nei nomi e negli altri nomi, anche con le parole a metà. Se non trova niente, prova a perdonare gli errori di battitura. */
export function cerca(testo: string, tra: readonly Lavoro[] = MESTIERI): Ricerca {
  const intero = semplice(testo);
  const parole = parolePiene(testo);
  if (!parole.length) return { trovati: [...tra], vicini: false };
  const ammessi = tra === MESTIERI ? null : new Set(tra.map((m) => m.id));
  const con = (misura: typeof punti): Lavoro[] =>
    INDICE.flatMap((l) => {
      if (ammessi && !ammessi.has(l.lavoro.id)) return [];
      let somma = 0;
      let lungo = l.nome.length;
      for (const p of parole) {
        const x = misura(p, l);
        if (x === null) return [];
        somma += x;
        if (x === DI_GRUPPO) lungo = 0;
      }
      // Chi si chiama proprio così viene prima di tutti; a parità, chi ha il nome più corto. Un gruppo intero si legge meglio in ordine alfabetico.
      if (l.nome === intero) somma -= 100;
      else if (l.altriInteri.has(intero)) somma -= 20;
      else if (l.nome.startsWith(intero)) somma -= 10;
      return [{ l, somma, lungo }];
    })
      .sort((x, y) => x.somma - y.somma || x.lungo - y.lungo || x.l.nome.localeCompare(y.l.nome, 'it'))
      .map((x) => x.l.lavoro);
  const trovati = con(punti);
  if (trovati.length) return { trovati, vicini: false };
  return { trovati: con(puntiConErrori), vicini: true };
}

/** L'altro nome che spiega perché un lavoro è tra i risultati, quando il suo nome non basta: cercando «lattaio» si trova il titolare di caseificio. */
export function altroNome(l: Lavoro, testo: string): string | undefined {
  const parole = parolePiene(testo);
  const quante = (nome: string): number => {
    const sue = semplice(nome).split(' ');
    return parole.filter((p) => sue.some((x) => x.startsWith(p) || x.startsWith(radice(p)))).length;
  };
  const nelNome = quante(l.nome);
  if (nelNome === parole.length) return undefined;
  const [migliore] = l.altri.map((nome) => ({ nome, n: quante(nome) })).sort((x, y) => y.n - x.n);
  return migliore && migliore.n > nelNome ? migliore.nome : undefined;
}
