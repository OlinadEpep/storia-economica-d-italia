import { raggruppa, type Fonte } from '../lib/archivio.ts';

/** Le fonti raccolte per ente, così un nome lungo non si ripete dieci volte. */
export default function Fonti({ fonti }: { fonti: Fonte[] }) {
  return (
    <ul className="fonti">
      {[...raggruppa(fonti, (f) => f.ente)].map(([ente, sue]) => (
        <li key={ente}>
          <strong>{ente}</strong>:{' '}
          {sue.map((f, i) => (
            <span key={f.codice}>
              {i > 0 && '; '}
              <a href={f.url} rel="noreferrer">
                {f.titolo}
              </a>
            </span>
          ))}
        </li>
      ))}
    </ul>
  );
}
