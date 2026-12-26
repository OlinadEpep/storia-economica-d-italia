/** Il colore pieno di ogni decennio. Il testo bianco ha sempre un contrasto di almeno 5 a 1, anche all'85%. */
export const COLORI: Record<number, string> = {
  1940: '#2d6049',
  1950: '#1a6594',
  1960: '#b3271c',
  1970: '#865700',
  1980: '#a3205f',
  1990: '#6a3a9e',
  2000: '#1f50a8',
  2010: '#56650f',
  2020: '#0b6167',
};
export const decennio = (anno: number): number => Math.floor(anno / 10) * 10;
export const colore = (anno: number): string => COLORI[decennio(anno)] ?? COLORI[2020];
