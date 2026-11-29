import { parseGrid } from './grid';
import type { Grid } from './types';

/**
 * Bank plansz offline. Każdy wpis to 82 znaki: 81 cyfr planszy (0 = puste)
 * i ocena sudoku-core zapisana szesnastkowo (1–9, „a” = 10).
 * Źródło: Sudoku Exchange Puzzle Bank (grantm), public domain.
 */
export type BankEntry = string;

export function decodeEntry(e: BankEntry): { givens: Grid; rating: number } {
  if (e.length !== 82) throw new Error('Nieprawidłowy wpis banku');
  return { givens: parseGrid(e.slice(0, 81)), rating: parseInt(e[81], 16) };
}

export function encodeEntry(puzzle81: string, rating: number): BankEntry {
  return puzzle81 + rating.toString(16);
}
