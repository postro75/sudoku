import type { Grid } from './types';

export const SIZE = 9;
export const CELLS = 81;

export const rowOf = (i: number) => Math.floor(i / 9);
export const colOf = (i: number) => i % 9;
export const boxOf = (i: number) => Math.floor(rowOf(i) / 3) * 3 + Math.floor(colOf(i) / 3);

/** Dla każdej komórki: indeksy 20 komórek „widzących” ją (wiersz, kolumna, blok). */
export const PEERS: readonly (readonly number[])[] = Array.from({ length: CELLS }, (_, i) => {
  const peers: number[] = [];
  for (let j = 0; j < CELLS; j++) {
    if (j !== i && (rowOf(j) === rowOf(i) || colOf(j) === colOf(i) || boxOf(j) === boxOf(i))) {
      peers.push(j);
    }
  }
  return peers;
});

export function parseGrid(s: string): Grid {
  if (s.length !== CELLS) throw new Error(`Plansza musi mieć 81 znaków, ma ${s.length}`);
  return [...s].map((c) => (c === '.' || c === '0' ? 0 : Number(c)));
}

export function gridToString(g: Grid): string {
  return g.map((v) => (v ? String(v) : '0')).join('');
}

/** Konwersja na format sudoku-core (null = puste). */
export function toCoreBoard(g: Grid): (number | null)[] {
  return g.map((v) => (v ? v : null));
}

export function fromCoreBoard(b: readonly (number | null)[]): Grid {
  return b.map((v) => v ?? 0);
}
