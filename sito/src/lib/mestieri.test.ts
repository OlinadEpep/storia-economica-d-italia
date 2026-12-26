// I lavori: nomi, articoli e ricerca.
import assert from 'node:assert/strict';
import test from 'node:test';
import { CON_LE_ORE } from './calcoli.ts';
import { ESEMPI, GRUPPI, MESTIERI, PER_SETTORE, altroNome, cerca, conArticolo, distanza, eMestiere, mestiere, semplice } from './mestieri.ts';

const trova = (testo: string) => cerca(testo).trovati.map((m) => m.id);

test('ogni lavoro ha nome, settore e codice adatti a un indirizzo', () => {
  assert.equal(new Set(MESTIERI.map((m) => m.id)).size, MESTIERI.length);
  assert.equal(new Set(MESTIERI.map((m) => m.nome)).size, MESTIERI.length);
  const settori = PER_SETTORE.map((s) => s.nome);
  for (const m of MESTIERI) {
    assert.match(m.id, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.match(m.nome, /^\p{Lu}/u, m.id);
    assert.ok(settori.includes(m.settore), m.id);
    for (const t of [m.nome, m.nota ?? '', m.misura.breve, m.misura.misura, m.misura.senzaNetto, ...m.altri]) assert.doesNotMatch(t, /['"]| {2}|undefined/, `${m.id}: «${t}»`);
    for (const t of [m.nome, m.nota ?? 'x', m.misura.breve]) assert.doesNotMatch(t, /[.,;:]$/, `${m.id}: «${t}»`);
    if (!m.netto) assert.match(m.misura.senzaNetto, /\.$/, `${m.id}: non dice perché manca il netto`);
  }
  assert.equal(PER_SETTORE.flatMap((s) => s.lavori).length, MESTIERI.length);
  assert.ok(ESEMPI.length > 5 && GRUPPI.length === 2);
  for (const g of GRUPPI) assert.ok(MESTIERI.filter((m) => m.gruppo === g).length > 10, g);
  assert.ok(eMestiere('muratore') && !eMestiere('astronauta') && !eMestiere(null));
  for (const id of CON_LE_ORE) assert.ok(eMestiere(id), id);
});

test('articoli e preposizioni', () => {
  const casi: [string, 'm' | 'f', string, string][] = [
    ['Muratore', 'm', 'un muratore', 'del muratore'],
    ['Operaio metalmeccanico', 'm', 'un operaio metalmeccanico', 'dell’operaio metalmeccanico'],
    ['Sviluppatore di software', 'm', 'uno sviluppatore di software', 'dello sviluppatore di software'],
    ['Psicologo', 'm', 'uno psicologo', 'dello psicologo'],
    ['Sindaco', 'm', 'un sindaco', 'del sindaco'],
    ['Mondina', 'f', 'una mondina', 'della mondina'],
    ['Ostetrica', 'f', 'un’ostetrica', 'dell’ostetrica'],
    ['Avvocato dello Stato', 'm', 'un avvocato dello Stato', 'dell’avvocato dello Stato'],
  ];
  for (const [nome, genere, un, dell] of casi) assert.deepEqual(conArticolo(nome, genere), { un, dell });
  assert.equal(mestiere('muratore').a, 'a un muratore');
  // Ce n'è uno solo.
  assert.equal(mestiere('presidente-della-repubblica').un, 'il presidente della Repubblica');
  assert.equal(mestiere('presidente-della-repubblica').a, 'al presidente della Repubblica');
});

test('la ricerca trova un lavoro con il femminile, il plurale, gli accenti e gli altri nomi', () => {
  for (const [testo, id] of [
    ['muratore', 'muratore'],
    ['MURATORI', 'muratore'],
    ['infermiera', 'infermiere'],
    ['mondine', 'mondina'],
    ['software engineer', 'sviluppatore-software'],
    ['programmatrice', 'programmatore'],
    ['attrice', 'attore'],
    ['maestra', 'maestro-scuola-primaria'],
    ['dattilografo', 'dattilografa'],
    ['l’attore', 'attore'],
    ['operaio', 'operaio-metalmeccanico'],
    ['impiegato', 'impiegato-industria'],
  ])
    assert.equal(trova(testo)[0], id, testo);
  assert.ok(trova('lattaio').length > 0);
  // Anche con la parola a metà.
  assert.ok(trova('infe').includes('infermiere'));
  assert.deepEqual(cerca('  ').trovati.length, MESTIERI.length);
});

test('si può cercare anche un tipo di lavoro', () => {
  const pubblici = MESTIERI.filter((m) => m.misura.id === 'pubblico');
  for (const testo of ['dipendente pubblico', 'dipendenti pubblici']) for (const m of pubblici) assert.ok(trova(testo).includes(m.id), `${testo}: manca ${m.nome}`);
  assert.equal(trova('partita iva').length >= MESTIERI.filter((m) => m.misura.id === 'autonomo').length, true);
  assert.ok(trova('commerciante').length > 30);
  // Chi ha proprio quella parola nel nome resta davanti al gruppo.
  assert.equal(trova('commerciante')[0], 'commerciante-di-bestiame');
  assert.equal(trova('medico')[0], 'medico-ospedaliero');
});

test('ogni lavoro si trova con il suo nome e con ognuno degli altri nomi', () => {
  for (const m of MESTIERI) {
    const col = cerca(m.nome);
    assert.equal(col.trovati[0].id, m.id, m.nome);
    assert.equal(col.vicini, false, m.nome);
    for (const altro of m.altri) assert.ok(trova(altro).includes(m.id), `${altro} → ${m.nome}`);
  }
});

test('un errore di battitura si perdona, una parola che non c’entra no', () => {
  for (const [testo, id] of [['panetteire', 'panettiere'], ['idralico', 'idraulico'], ['avocato', 'avvocato'], ['murtore', 'muratore']]) {
    const r = cerca(testo);
    assert.ok(r.vicini && r.trovati.some((m) => m.id === id), testo);
  }
  for (const testo of ['youtuber', 'zzzz', 'influencer']) assert.equal(trova(testo).length, 0, testo);
  assert.equal(distanza('infermeire', 'infermiere'), 1);
});

test('i risultati dicono con quale altro nome sono stati trovati', () => {
  const [caseificio] = cerca('lattaio').trovati;
  assert.equal(altroNome(caseificio, 'lattaio'), 'lattaio');
  assert.equal(altroNome(mestiere('muratore'), 'muratori'), undefined);
  assert.equal(altroNome(mestiere('sviluppatore-software'), 'software'), undefined);
  assert.equal(altroNome(mestiere('medico-ospedaliero'), 'medico pubblico'), undefined);
});

test('senza accenti, segni e maiuscole', () => {
  assert.equal(semplice(' Addetto all’Università '), 'addetto all universita');
});
