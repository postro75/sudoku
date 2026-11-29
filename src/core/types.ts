/** Komórki planszy w kolejności wierszami: indeks = wiersz * 9 + kolumna. 0 = puste pole. */
export type Grid = number[];

/** Poziomy trudności w aplikacji. */
export const LEVELS = ['easy', 'medium', 'hard', 'expert'] as const;
export type Level = (typeof LEVELS)[number];

/**
 * Mapowanie poziomów aplikacji na poziomy `sudoku-core` (L1–L10).
 * Poziom sudoku-core wynika z najtrudniejszej techniki potrzebnej do rozwiązania.
 */
export const LEVEL_RANGES: Record<Level, readonly [number, number]> = {
  easy: [1, 3], // pojedyncze (open, hidden, naked single)
  medium: [4, 5], // pointing, naked pair
  hard: [6, 7], // pary/trójki ukryte, X-Wing, Swordfish, Skyscraper, Kite
  expert: [8, 10], // skrzydła, kolorowanie, łańcuchy
};

export function levelForCoreRating(rating: number): Level | null {
  for (const level of LEVELS) {
    const [lo, hi] = LEVEL_RANGES[level];
    if (rating >= lo && rating <= hi) return level;
  }
  return null;
}

export interface Puzzle {
  /** Cyfry startowe (0 = puste). */
  givens: Grid;
  /** Pełne rozwiązanie. */
  solution: Grid;
  level: Level;
  /** Ocena sudoku-core 1–10. */
  rating: number;
}
