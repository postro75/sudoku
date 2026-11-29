import type { Grid } from './types';
import { shuffle } from './random';

/**
 * Przekształcenie planszy zachowujące unikalność rozwiązania i trudność:
 * permutacja cyfr, permutacje wierszy w pasach i pasów, kolumn w stosach i stosów, transpozycja.
 * Pomysł jak w `sudoku-gen` (MIT); implementacja własna.
 */
export interface Transform {
  digits: number[]; // digits[d] = nowa cyfra dla d (indeks 0 nieużywany)
  rows: number[]; // rows[r] = stary wiersz trafiający na pozycję r
  cols: number[];
  transpose: boolean;
}

function lineOrder(rnd: () => number): number[] {
  const bands = shuffle([0, 1, 2], rnd);
  return bands.flatMap((b) => shuffle([0, 1, 2], rnd).map((r) => b * 3 + r));
}

export function randomTransform(rnd: () => number): Transform {
  return {
    digits: [0, ...shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], rnd)],
    rows: lineOrder(rnd),
    cols: lineOrder(rnd),
    transpose: rnd() < 0.5,
  };
}

export function applyTransform(g: Grid, t: Transform): Grid {
  const out = new Array(81).fill(0);
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const v = g[t.rows[r] * 9 + t.cols[c]];
      const target = t.transpose ? c * 9 + r : r * 9 + c;
      out[target] = v ? t.digits[v] : 0;
    }
  }
  return out;
}
