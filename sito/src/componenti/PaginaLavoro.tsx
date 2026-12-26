// La pagina di un lavoro: la sua paga in tutti gli anni, quanto ci si comprava, come è misurata e da dove viene.
import { useMemo, useState, type CSSProperties } from 'react';
import { ULTIMO_ANNO, voce } from '../lib/archivio.ts';
import { seriePaga, soloLorda } from '../lib/calcoli.ts';
import { ALTEZZA_MASSIMA, LARGHEZZA, disegnaAndamento } from '../lib/disegna.ts';
import { diOggi, importo } from '../lib/formato.ts';
import { PER_SETTORE, mestiere, type Mestiere } from '../lib/mestieri.ts';
import { firma } from '../lib/scarica.ts';
import { giornatePagate, righeGrandi } from '../lib/schede.ts';
import { NOME_SITO, percorso } from '../lib/sito.ts';
import { scriviScelte, usaCollegamenti, usaScelte } from '../lib/stato.ts';
import { andamentoPaga } from '../lib/tempo.ts';
import { ScegliPaga } from './Comandi.tsx';
import Condividi from './Condividi.tsx';
import Fonti from './Fonti.tsx';
import Grafico from './Grafico.tsx';
import { Sinistra } from './Icone.tsx';
import RigaDato from './RigaDato.tsx';

/** Gli anni di seguito con la stessa nota diventano una voce sola: «1998-2006: paga del contratto…». */
function noteDellaPaga(m: Mestiere, tipo: 'netta' | 'lorda', anni: number[]): { periodo: string; testo: string }[] {
  const gruppi: { da: number; a: number; testo: string }[] = [];
  for (const anno of anni) {
    const v = voce(seriePaga(m, tipo), anno);
    if (v.valore === null || !v.nota) continue;
    const ultimo = gruppi[gruppi.length - 1];
    if (ultimo && ultimo.testo === v.nota) ultimo.a = anno;
    else gruppi.push({ da: anno, a: anno, testo: v.nota });
  }
  return gruppi.map((g) => ({ periodo: g.da === g.a ? String(g.da) : `${g.da}-${g.a}`, testo: g.testo }));
}

export default function PaginaLavoro({ lavoro: id }: { lavoro: Mestiere }) {
  const l = mestiere(id);
  const [scelte, cambiaScelte] = usaScelte();
  const tipo = l.netto ? scelte.tipo : 'lorda';
  // Dal menu si va alle altre pagine con questo lavoro già scelto.
  const conQuesto = useMemo(() => ({ mestiere: id, tipo: scelte.tipo }), [id, scelte.tipo]);
  usaCollegamenti(conQuesto);
  const [anno, setAnno] = useState(l.ultimo);
  const dati = useMemo(() => andamentoPaga(id, tipo), [id, tipo]);
  const note = useMemo(() => noteDellaPaga(id, tipo, dati.anni), [id, tipo, dati]);
  const grandi = useMemo(() => righeGrandi([anno], id, tipo), [anno, id, tipo]);

  const p = dati.punti[anno - dati.anni[0]];
  const giornate = giornatePagate(id, anno);
  const cerca = scriviScelte(conQuesto);
  const soloPaga = scriviScelte({ mestiere: null, tipo: scelte.tipo });
  const indirizzo = percorso(`/lavori/${id}/`) + soloPaga;
  const { lavori: vicini } = PER_SETTORE.find((s) => s.nome === l.settore)!;
  const aggettivo = tipo === 'netta' ? 'netti' : 'lordi';
  const unoSolo = l.primo === l.ultimo;

  return (
    <>
      <section className="campo">
        <div className="contenuto nel-tempo">
          <p className="torna">
            <a href={percorso('/lavori/')}>
              <Sinistra />
              Tutti i lavori
            </a>
          </p>
          {/* La parola più lunga decide quanto può essere grande il titolo: su uno schermo stretto «telecomunicazioni» deve starci intera. */}
          <h1 className="titolo-pagina titolo-lavoro" style={{ '--lettere': Math.max(...l.nome.split(' ').map((p) => p.length)) } as CSSProperties}>
            {l.nome}
          </h1>
          <p className="lavoro-misura">
            {l.misura.breve}. {l.nota && `${l.nota}.`}
          </p>
          {l.netto && (
            <div className="comandi">
              <ScegliPaga
                mestiere={id}
                valore={tipo}
                alCambio={(t) => {
                  cambiaScelte({ tipo: t });
                  history.replaceState(null, '', percorso(`/lavori/${id}/`) + scriviScelte({ mestiere: null, tipo: t }));
                }}
              />
            </div>
          )}
          <div className="lettura lettura-lavoro">
            <p className="lettura-anno">{anno}</p>
            <div>
              <p className="lettura-valore">
                <strong>{p.valore === null ? 'non disponibile' : p.corto}</strong> {p.valore !== null && `${aggettivo} al mese`}{' '}
                {p.valore !== null && p.etichetta === 'stima' && <span className="stima">stima</span>}
              </p>
              {giornate !== null && <p className="lettura-prezzo">Giornate pagate in media: {giornate}.</p>}
              {p.prezzo !== null && anno !== ULTIMO_ANNO && <p className="lettura-prezzo">Sono euro di oggi. Allora erano {p.prezzo}.</p>}
            </div>
          </div>
          {!unoSolo && <Grafico dati={dati} anno={anno} alCambio={setAnno} nome={`${l.nome}, paga ${tipo} in euro di oggi`} />}
          <p className="didascalia">
            {unoSolo ? `Per questo lavoro c’è solo la paga del ${l.primo}.` : 'La paga di un mese di ogni anno, riportata a oggi con l’aumento medio dei prezzi.'}{' '}
            {!l.netto && `C’è solo il lordo. ${l.misura.senzaNetto}`}
            {tipo === 'netta' && dati.anni.some((a) => soloLorda(id, a)) && `Per alcuni anni c’è solo il lordo. ${l.misura.senzaNetto}`}{' '}
            {dati.stime === 'tutte' ? 'Tutti i numeri sono stime.' : dati.stime === 'alcune' ? 'Dove la linea è tratteggiata il numero è una stima.' : ''}
          </p>
          <Condividi
            indirizzo={indirizzo}
            nomeFile={`quanti-stipendi-${id}.png`}
            misure={[LARGHEZZA, ALTEZZA_MASSIMA]}
            disegna={(t) =>
              disegnaAndamento(t, { titolo: l.nome, sotto: `Quanti euro ${aggettivo} al mese, riportati a oggi. ${l.misura.breve}`, dati, mensilita: true }, firma(NOME_SITO))
            }
          />
        </div>
      </section>

      <section className="campo sei scheda-sola quanto-comprava" aria-labelledby="quanto">
        <div className="contenuto">
          <h2 id="quanto">Quanti stipendi servivano nel {anno}</h2>
          <p className="legenda">
            <span className="segno" aria-hidden="true" />
            Ogni mattoncino è uno stipendio, ogni fila è un anno di paga: 13 mensilità.
          </p>
          {grandi.map((r) => (
            <RigaDato key={r.id} riga={r} aspetto="grande" anni={[anno]} cerca={cerca} />
          ))}
          <p className="invito">
            <a href={percorso(`/${anno}/`) + cerca}>Apri il {anno} con questo lavoro</a>: ci sono anche i prezzi del cibo e i conti del Paese.
          </p>
        </div>
      </section>

      <div className="contenuto altri">
        {!unoSolo && (
          <section aria-labelledby="tabella">
            <h2 id="tabella">Tutte le paghe</h2>
            <details className="apri">
              <summary>
                <span className="da-chiusa">Apri la tabella</span>
                <span className="da-aperta">Chiudi la tabella</span>
              </summary>
              <div className="tabella-lunga" role="region" aria-label={`${l.nome}, paga ${tipo} di ogni anno`} tabIndex={0}>
                <table className="tabella tabella-numeri">
                  <thead>
                    <tr>
                      <th scope="col">Anno</th>
                      <th scope="col">Paga di allora</th>
                      <th scope="col">In euro di oggi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...dati.punti].reverse().filter((x) => x.anno >= l.primo).map((x) => (
                      <tr key={x.anno}>
                        <th scope="row">
                          <a href={percorso(`/${x.anno}/`) + cerca}>{x.anno}</a>
                        </th>
                        <td>{x.prezzo ?? 'n.d.'}</td>
                        <td>
                          {x.corto}
                          {x.valore !== null && x.etichetta === 'stima' && <span className="stima">stima</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
            <p className="premessa">
              n.d. vuol dire non disponibile. Le paghe di tutti i lavori sono in due tabelle CSV:{' '}
              <a href={percorso('/dati/mestieri.csv')} download>
                mestieri.csv
              </a>{' '}
              e{' '}
              <a href={percorso('/dati/mestieri-paghe.csv')} download>
                mestieri-paghe.csv
              </a>
              .
            </p>
          </section>
        )}

        <section aria-labelledby="come">
          <h2 id="come">Che cosa misura</h2>
          <div className="testo">
            {l.altri.length > 0 && <p>Si trova anche cercando: {l.altri.join(', ')}.</p>}
            {dati.spiegazioni.map((t) => (
              <p key={t}>{t}</p>
            ))}
            {dati.mancanze.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
          {dati.cambi.length > 0 && (
            <div className="testo">
              <h3>Quando è cambiato il modo di contare</h3>
              <ul>
                {dati.cambi.map((c) => (
                  <li key={c.anno + c.testo}>
                    <strong>{c.anno}</strong>: {c.testo}.
                  </li>
                ))}
              </ul>
            </div>
          )}
          {note.length > 0 && (
            <div className="testo">
              <h3>Da dove viene ogni numero</h3>
              <details className="apri">
                <summary>
                  <span className="da-chiusa">Leggi il conto anno per anno</span>
                  <span className="da-aperta">Chiudi il conto anno per anno</span>
                </summary>
                <ul>
                  {note.map((n) => (
                    <li key={n.periodo}>
                      <strong>{n.periodo}</strong>: {n.testo}.
                    </li>
                  ))}
                </ul>
              </details>
            </div>
          )}
          <div className="testo">
            <h3>Fonti</h3>
            <Fonti fonti={dati.fonti} />
          </div>
        </section>

        <section aria-labelledby="vicini">
          <h2 id="vicini">{l.settore}</h2>
          <ul className="nomi-lavori">
            {vicini.map((x) => (
              <li key={x.id}>
                <a href={percorso(`/lavori/${x.id}/`) + soloPaga} aria-current={x.id === id ? 'page' : undefined}>
                  {x.nome}
                </a>
              </li>
            ))}
          </ul>
        </section>
        <nav className="prosegui" aria-label="Continua">
          <a href={percorso('/lavori/')}>Cerca un altro lavoro</a>
          <a href={percorso('/confronto/') + scriviScelte(conQuesto, { da: l.primo, a: l.ultimo })}>Confronta due anni con questo lavoro</a>
          <a href={percorso('/il-tuo-stipendio/') + cerca}>Confronta il tuo stipendio</a>
        </nav>
      </div>
    </>
  );
}
