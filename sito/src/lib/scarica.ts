// Le immagini create nel browser: niente passa da un server.
import type { Tela } from './disegna.ts';

/** Aspetta che i caratteri siano pronti: se no, l'immagine uscirebbe con quelli del sistema. */
async function caratteriPronti(): Promise<void> {
  const servono = ["400 30px 'Archivo'", "500 30px 'Archivo'", "600 30px 'Archivo'", "800 80px 'Archivo Largo'"];
  await Promise.all(servono.map((f) => document.fonts.load(f, 'Aa0')));
}

export function telaDi(canvas: HTMLCanvasElement): Tela {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Il browser non riesce a disegnare immagini');
  return { ctx, carattere: (peso, corpo, largo) => (ctx.font = `${peso} ${corpo}px ${largo ? "'Archivo Largo'" : "'Archivo'"}, sans-serif`) };
}

/** Disegna, taglia all'altezza giusta e scarica un file PNG. */
export async function scaricaImmagine(nome: string, larghezza: number, altezzaMassima: number, disegna: (t: Tela) => number): Promise<void> {
  await caratteriPronti();
  const grande = document.createElement('canvas');
  grande.width = larghezza;
  grande.height = altezzaMassima;
  const altezza = disegna(telaDi(grande));
  const finale = document.createElement('canvas');
  finale.width = larghezza;
  finale.height = altezza;
  finale.getContext('2d')!.drawImage(grande, 0, 0);
  const file = await new Promise<Blob | null>((fatto) => finale.toBlob(fatto, 'image/png'));
  if (!file) throw new Error('Immagine non creata');
  const indirizzo = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = indirizzo;
  a.download = nome;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(indirizzo), 60_000);
}

/** Copia un testo. Senza connessione sicura il browser vieta la via normale: allora si usa quella vecchia. */
export async function copia(testo: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(testo);
    return true;
  } catch {
    const campo = document.createElement('textarea');
    campo.value = testo;
    campo.style.cssText = 'position:fixed;top:0;opacity:0';
    document.body.append(campo);
    campo.select();
    const fatto = document.execCommand('copy');
    campo.remove();
    return fatto;
  }
}

/** Che cosa scrivere in fondo alle immagini: il nome del sito e, quando sarà pubblico, il suo indirizzo. */
export function firma(nomeSito: string): string {
  const locale = /^(localhost|127\.|10\.|192\.168\.|100\.|\[)/.test(location.host) || !location.host.includes('.');
  return locale ? nomeSito : `${nomeSito}, ${location.host}`;
}
