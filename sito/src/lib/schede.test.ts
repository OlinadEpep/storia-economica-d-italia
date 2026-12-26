// Costruisce tutte le schede e tutti i grafici possibili e controlla che testi e numeri siano a posto.
import assert from 'node:assert/strict';
import test from 'node:test';
import { ANNI, FONTI, NOMI_SERIE, PRIMO_ANNO, ULTIMO_ANNO, descrizione } from './archivio.ts';
import { CIBI, GRANDI, MESTIERI, inStipendi, mestiereDiPartenza, misuraComune, type Bene } from './calcoli.ts';
import { disegnaScheda } from './disegna.ts';
import { LARGHEZZA_MURO, altezzaMuro, mattoncini } from './muro.ts';
import { altriDati, righeGrandi, righePaese, righePaga, righeStipendio, type Riga } from './schede.ts';
import { andamento, isolati, posizioneX, posizioneY, tratti } from './tempo.ts';

/** Tutti i testi dentro un oggetto, tranne indirizzi e codici. */
function testi(x: unknown, uscita: string[] = []): string[] {
  if (typeof x === 'string') uscita.push(x);
  else if (Array.isArray(x)) for (const y of x) testi(y, uscita);
  else if (x && typeof x === 'object') for (const [k, y] of Object.entries(x)) if (!['url', 'codice', 'id', 'serie', 'bene'].includes(k)) testi(y, uscita);
  return uscita;
}
const visti = new Set<string>();
function controlla(x: unknown, dove: string): void {
  for (const t of testi(x)) {
    if (visti.has(t)) continue;
    visti.add(t);
    assert.ok(t.trim() === t && t !== '', `${dove}: spazi o testo vuoto in «${t}»`);
    assert.doesNotMatch(t, /undefined|NaN|null|Infinity|\[object/, `${dove}: «${t}»`);
    assert.doesNotMatch(t, /\p{L}'|"/u, `${dove}: apostrofo o virgolette dritte in «${t}»`);
    assert.doesNotMatch(t, / {2}|\.\.| [,.;]/, `${dove}: punteggiatura in «${t}»`);
  }
}
function controllaRighe(righe: Riga[], anni: number[], dove: string): void {
  for (const r of righe) {
    controlla(r, `${dove}, ${r.id}`);
    assert.equal(r.celle.length, anni.length);
    assert.deepEqual(r.celle.map((c) => c.anno), anni);
    // La pagina aggiunge il punto finale a note e cambi: non devono averlo già.
    for (const n of [...r.note.map((x) => x.testo), ...r.cambi.map((c) => c.testo)]) assert.doesNotMatch(n, /[.:;,]$/, `${dove}, ${r.id}: «${n}»`);
    for (const t of r.spiegazioni) assert.match(t, /[.)]$/, `${dove}, ${r.id}: «${t}»`);
    if (r.celle.some((c) => c.testo)) assert.ok(r.fonti.length > 0, `${dove}, ${r.id}: senza fonti`);
  }
}
const scheda = (anni: number[], m: (typeof MESTIERI)[number]['id'], tipo: 'netta' | 'lorda') => [
  ...righeGrandi(anni, m, tipo),
  ...righePaese(anni),
  ...righePaga(anni, m),
  ...altriDati(anni, m, tipo).flatMap((g) => g.righe),
];

test('la scheda di ogni anno e il suo confronto con l’ultimo, per ogni mestiere, netta e lorda', () => {
  for (const anno of ANNI)
    for (const { id } of MESTIERI)
      for (const tipo of ['netta', 'lorda'] as const)
        for (const anni of [[anno], [anno, ULTIMO_ANNO]]) {
          const dove = `${anni.join(' e ')} ${id} ${tipo}`;
          const righe = scheda(anni, id, tipo);
          controllaRighe(righe, anni, dove);
          controlla(altriDati(anni, id, tipo).map((g) => [g.titolo, g.premessa]).flat().filter(Boolean), dove);
          // Con un anno solo non c'è niente da confrontare.
          if (anni.length === 1) assert.ok(righe.every((r) => r.cambi.length === 0), dove);
        }
});

test('il confronto tra ogni coppia di anni, in tutti e due i versi', () => {
  for (const a of ANNI)
    for (const b of ANNI) {
      if (a === b) continue;
      const m = mestiereDiPartenza(a, b);
      controllaRighe(scheda([a, b], m, misuraComune(m, 'netta', [a, b]).tipo), [a, b], `${a} e ${b}`);
    }
});

test('ogni dato che manca ha una spiegazione', () => {
  for (const anno of ANNI)
    for (const r of scheda([anno], mestiereDiPartenza(anno), 'netta'))
      for (const c of r.celle) if (!c.testo && !c.prezzo) assert.ok(c.perche, `${anno}, ${r.id}`);
});

test('il proprio stipendio dà gli stessi conti della paga di un mestiere', () => {
  const paga = 518842;
  const mia = righeStipendio([1981], [paga]).map((r) => r.celle[0].testo?.valore);
  const sua = righeGrandi([1981], 'operaio-metalmeccanico', 'netta').map((r) => r.celle[0].testo?.valore);
  assert.deepEqual(mia, sua);
});

test('il muro ha un mattoncino per stipendio, in file da 13', () => {
  assert.equal(mattoncini(102).length, 102);
  assert.equal(mattoncini(1).length, 1);
  assert.equal(mattoncini(9.8).length, 10);
  assert.ok(Math.abs(mattoncini(9.8)[9].largo - 8) < 1e-9);
  // Un avanzo sotto un ventesimo non si vedrebbe, ma mezzo stipendio da solo sì.
  assert.equal(mattoncini(34.02).length, 34);
  assert.equal(mattoncini(0.4).length, 1);
  for (const anno of ANNI) {
    const n = inStipendi('casa', anno, mestiereDiPartenza(anno), 'netta').valore!;
    for (const x of mattoncini(n)) assert.ok(x.x + x.largo <= LARGHEZZA_MURO + 1e-9 && x.y + x.alto <= altezzaMuro(n) + 1e-9);
  }
});

test('nell’immagine da scaricare i mattoncini sono grandi uguale in tutte le righe', () => {
  for (const anno of ANNI)
    for (const { id } of MESTIERI)
      for (const anni of [[anno], [anno, ULTIMO_ANNO]]) {
        // Una tela finta, che segna solo l'altezza dei mattoncini: i fili sono alti 2 e lo sfondo più di 1.000.
        const altezze = new Set<string>();
        const finta: Record<string, unknown> = {
          measureText: (testo: string) => ({ width: testo.length * 10 }),
          fillRect: (_x: number, _y: number, _largo: number, alto: number) => alto > 2 && alto < 100 && altezze.add(alto.toFixed(3)),
        };
        const ctx = new Proxy(finta, { get: (o, nome) => o[String(nome)] ?? (() => {}) }) as unknown as CanvasRenderingContext2D;
        disegnaScheda({ ctx, carattere: () => {} }, { anni, mestiere: id, tipo: 'netta' }, 'firma');
        assert.ok(altezze.size <= 1, `${anni.join(' e ')} ${id}: ${[...altezze].join(', ')}`);
        if (anno !== PRIMO_ANNO) assert.equal(altezze.size, 1, `${anni.join(' e ')} ${id}`);
      }
});

const BENI: Bene[] = [...GRANDI, ...CIBI.map((c) => c.id)];
test('ogni grafico, per ogni bene, mestiere e misura', () => {
  for (const b of BENI)
    for (const { id } of MESTIERI)
      for (const tipo of ['netta', 'lorda'] as const)
        for (const misura of ['lavoro', 'euro'] as const) {
          const dove = `${b} ${id} ${tipo} ${misura}`;
          const d = andamento(b, id, tipo, misura);
          controlla(d, dove);
          assert.equal(d.punti.length, ANNI.length, dove);
          assert.ok(d.massimo && d.minimo, dove);
          assert.ok(d.tacche.length >= 2 && d.tacche.length <= 7, `${dove}: ${d.tacche.length} tacche`);
          assert.equal(new Set(d.tacche.map((t) => t.testo)).size, d.tacche.length, `${dove}: tacche uguali`);
          for (const t of d.tacche) assert.ok(t.valore <= d.cima, dove);
          for (const p of d.punti)
            if (p.valore !== null) {
              const y = posizioneY(p.valore, d.cima);
              assert.ok(y >= 0 && y <= 100, dove);
            }
          // Ogni valore sta nella linea oppure è un punto isolato.
          const nella = new Set(tratti(d).flatMap((t) => t.punti.map((p) => p.anno)));
          const soli = new Set(isolati(d).map((p) => p.anno));
          for (const p of d.punti) assert.equal(p.valore !== null, nella.has(p.anno) || soli.has(p.anno), `${dove} ${p.anno}`);
        }
  assert.ok(posizioneX(PRIMO_ANNO) > 0 && posizioneX(ULTIMO_ANNO) < 100);
});

test('serie e fonti hanno testi a posto e indirizzi veri', () => {
  for (const s of NOMI_SERIE) controlla(descrizione(s), s);
  for (const f of FONTI) {
    controlla([f.ente, f.titolo, f.condizioni], f.codice);
    assert.match(f.url, /^https?:\/\/[^\s]+$/, f.codice);
  }
});
