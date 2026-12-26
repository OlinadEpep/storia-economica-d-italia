// Si lancia con `npm test`. I numeri attesi sono gli esempi di dati/LEGGIMI.md.
import assert from 'node:assert/strict';
import test from 'node:test';
import { ANNI, NOMI_SERIE, PRIMO_ANNO, ULTIMO_ANNO, cambiTra, governiDi, voce } from './archivio.ts';
import { CIBI, GRANDI, MESTIERI, inEuroDiOggi, inMinuti, inStipendi, mestiereDiPartenza, misuraComune, oreDiLavoro, paga, prezzo, riporta } from './calcoli.ts';
import { data, euro, importo, leggiImporto, minuti, numero, percento, quantita, stipendi, tempoDiPaga, testoVoce } from './formato.ts';

const sp = (s: string) => s.replaceAll('\u00a0', ' ');
const OPERAIO = 'operaio-metalmeccanico';

test('il 1981 torna con gli esempi della guida ai dati', () => {
  assert.equal(paga(OPERAIO, 'netta', 1981).valore, 518842);
  assert.equal(quantita(inStipendi('casa', 1981, OPERAIO, 'netta').valore!), '102');
  assert.equal(quantita(inStipendi('monolocale', 1981, OPERAIO, 'netta').valore!), '34');
  assert.equal(quantita(inStipendi('auto', 1981, OPERAIO, 'netta').valore!), '9,8');
  assert.equal(sp(minuti(inMinuti('pane', 1981, OPERAIO, 'netta').valore!)), '17 minuti');
  // In euro di oggi il risultato cambia ogni volta che si aggiunge un anno: l'esempio della guida è fatto con il 2025.
  if (ULTIMO_ANNO === 2025) assert.equal(sp(euro(inEuroDiOggi(518842, 1981))), '1.296 €');
  assert.equal(oreDiLavoro(OPERAIO, 1981).valore, 1820);
});

test('ogni conto dà un numero positivo oppure «non disponibile»', () => {
  for (const anno of ANNI)
    for (const { id } of MESTIERI)
      for (const tipo of ['netta', 'lorda'] as const) {
        const conti = [
          paga(id, tipo, anno),
          ...GRANDI.map((b) => inStipendi(b, anno, id, tipo)),
          ...CIBI.map((c) => inMinuti(c.id, anno, id, tipo)),
          ...CIBI.map((c) => prezzo(c.id, anno)),
        ];
        for (const c of conti) {
          if (c.valore === null) assert.equal(c.etichetta, 'non disponibile');
          else assert.ok(Number.isFinite(c.valore) && c.valore > 0 && c.etichetta !== 'non disponibile', `${anno} ${id} ${tipo}`);
        }
      }
});

test('il netto non supera mai il lordo', () => {
  for (const anno of ANNI)
    for (const { id } of MESTIERI) {
      const [n, l] = [paga(id, 'netta', anno).valore, paga(id, 'lorda', anno).valore];
      assert.equal(n === null, l === null);
      if (n !== null && l !== null) assert.ok(n < l, `${id} ${anno}`);
    }
});

test('un risultato è una stima se lo è uno dei suoi ingredienti', () => {
  assert.equal(voce('prezzo-pane', 1981).etichetta, 'dato');
  assert.equal(oreDiLavoro(OPERAIO, 1981).etichetta, 'stima');
  assert.equal(inMinuti('pane', 1981, OPERAIO, 'netta').etichetta, 'stima');
  assert.equal(prezzo('pane', 1981).etichetta, 'dato');
});

test('l’auto manca fino al 1955 e c’è dal 1956', () => {
  assert.equal(prezzo('auto', 1955).valore, null);
  assert.equal(inStipendi('auto', 1955, OPERAIO, 'netta').etichetta, 'non disponibile');
  assert.ok(prezzo('auto', 1956).valore! > 0);
});

test('il mestiere di partenza cambia solo nel 1946', () => {
  assert.equal(mestiereDiPartenza(1946, 2025), 'impiegato-ministeri');
  assert.equal(mestiereDiPartenza(1947, 2025), OPERAIO);
  assert.ok(paga(mestiereDiPartenza(PRIMO_ANNO), 'netta', PRIMO_ANNO).valore! > 0);
});

test('due anni usano la stessa misura', () => {
  assert.deepEqual(misuraComune(OPERAIO, 'netta', [1981, 2025]), { tipo: 'netta', ripiego: false });
  assert.deepEqual(misuraComune(OPERAIO, 'lorda', [1981, 2025]), { tipo: 'lorda', ripiego: false });
});

test('riportare un importo avanti e indietro non lo cambia', () => {
  for (const [da, a] of [[1981, 2025], [1950, 1999], [2001, 2002], [2010, 1960]]) {
    const giro = riporta(riporta(1000, da, a), a, da);
    assert.ok(Math.abs(giro - 1000) < 1e-9);
  }
  assert.ok(Math.abs(riporta(518842, 1981, ULTIMO_ANNO) - inEuroDiOggi(518842, 1981)) < 1e-9);
});

test('i cambi di definizione non dipendono dall’ordine degli anni', () => {
  assert.deepEqual(cambiTra(['deficit'], 1967, 1968).map((c) => c.anno), [1968]);
  assert.deepEqual(cambiTra(['deficit'], 1968, 1967).map((c) => c.anno), [1968]);
  assert.deepEqual(cambiTra(['deficit'], 1968, 1979), []);
});

test('ogni anno ha almeno un governo', () => {
  for (const anno of ANNI) assert.ok(governiDi(anno).length > 0, String(anno));
  assert.deepEqual(governiDi(1981).map((g) => g.governo), ['Forlani', 'Spadolini I']);
});

test('ogni valore delle tabelle ha un formato', () => {
  const conFormatoProprio = /^(casa|auto|prezzo-|valore-della-moneta)/;
  for (const s of NOMI_SERIE)
    for (const a of ANNI) {
      const v = voce(s, a);
      if (!conFormatoProprio.test(s)) assert.equal(testoVoce(v, ULTIMO_ANNO) === null, v.valore === null);
    }
});

test('i numeri si scrivono all’italiana', () => {
  assert.equal(numero(1053), '1.053');
  assert.equal(numero(-0.04, 1), '0');
  assert.equal(percento(-1.3), '−1,3%');
  assert.equal(percento(17.8, true), '+17,8%');
  assert.equal(quantita(9.96), '10');
  assert.equal(quantita(6.04), '6');
  assert.equal(sp(stipendi(1)), '1 stipendio');
  assert.equal(sp(euro(3.74)), '3,74 €');
  assert.equal(sp(importo(53067510, 1981, true)), '53,1 milioni di lire');
  assert.equal(sp(importo(53067510, 1981)), '53.067.510 lire');
  assert.equal(sp(tempoDiPaga(102.3)), '7 anni e 10 mesi di paga');
  assert.equal(sp(tempoDiPaga(13)), '1 anno di paga');
  assert.equal(sp(tempoDiPaga(25.9)), '2 anni di paga');
  assert.equal(sp(minuti(125)), '2 ore e 5 minuti');
  assert.equal(sp(minuti(60.2)), '1 ora');
  assert.equal(sp(data('1981-06-28')), '28 giugno 1981');
  assert.equal(sp(data('1947-06-01')), '1° giugno 1947');
  assert.equal(sp(testoVoce(voce('nati', 1946), ULTIMO_ANNO)!.valore), '1,04 milioni');
  assert.equal(sp(testoVoce(voce('nati', 1981), ULTIMO_ANNO)!.valore), '628 mila');
});

test('gli importi scritti a mano si leggono in tutti i modi comuni', () => {
  for (const [testo, atteso] of [['1250', 1250], ['1.250', 1250], ['1.250,50', 1250.5], ['1250,5', 1250.5], ['1 250 €', 1250], ['518.842 lire', 518842], ['1.250.000', 1250000], ['1250.50', 1250.5]] as const)
    assert.equal(leggiImporto(testo), atteso, testo);
  for (const testo of ['', 'ciao', '-100', '0', '1,2,3', '12e5', '.']) assert.equal(leggiImporto(testo), null, testo);
});
