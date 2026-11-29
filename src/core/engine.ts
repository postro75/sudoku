import { TACTICS, generate, getUniqueSolution, hint as coreHint, type Difficulty } from 'sudoku-core';
import { decodeEntry, type BankEntry } from './bank';
import { CELLS, fromCoreBoard, toCoreBoard } from './grid';
import { mulberry32, randomSeed } from './random';
import { applyTransform, randomTransform } from './transform';
import { LEVEL_RANGES, type Grid, type Level, type Puzzle } from './types';

/** Czyste funkcje silnika. Wywoływane w Web Workerze (src/engine/worker.ts) i w testach. */

export function solveUnique(givens: Grid): Grid | null {
  const s = getUniqueSolution(toCoreBoard(givens));
  return s ? fromCoreBoard(s) : null;
}

/** Losuje planszę z banku i przekształca ją losową symetrią (miliony wariantów z jednej planszy). */
export function puzzleFromBank(bank: readonly BankEntry[], level: Level, seed = randomSeed()): Puzzle {
  if (bank.length === 0) throw new Error(`Pusty bank dla poziomu ${level}`);
  const rnd = mulberry32(seed);
  const { givens, rating } = decodeEntry(bank[Math.floor(rnd() * bank.length)]);
  const t = randomTransform(rnd);
  const g = applyTransform(givens, t);
  const solution = solveUnique(g);
  if (!solution) throw new Error('Plansza z banku nie ma jednoznacznego rozwiązania');
  return { givens: g, solution, level, rating };
}

/** Generuje nową planszę przez sudoku-core (wolniejsze, zapas dla banku). */
export function puzzleFromGenerator(level: Level, seed = randomSeed()): Puzzle {
  const [lo, hi] = LEVEL_RANGES[level];
  const rnd = mulberry32(seed);
  const rating = lo + Math.floor(rnd() * (hi - lo + 1));
  const board = generate(`L${rating}` as Difficulty, { seed });
  const givens = fromCoreBoard(board);
  const solution = solveUnique(givens);
  if (!solution) throw new Error('Generator zwrócił planszę bez jednoznacznego rozwiązania');
  return { givens, solution, level, rating };
}

const TACTIC_BY_TITLE = new Map<string, (typeof TACTICS)[number]>(TACTICS.map((t) => [t.title, t]));

export type Hint =
  /** Gracz ma błędną cyfrę w polu. */
  | { kind: 'mistake'; cell: number }
  /** Następny logiczny ruch: pole, cyfra i najtrudniejsza potrzebna technika. */
  | { kind: 'technique'; cell: number; digit: number; tactic: string; rank: number }
  /** Techniki nie wystarczają: pokazujemy pole i cyfrę z rozwiązania. */
  | { kind: 'reveal'; cell: number; digit: number };

export function findHint(values: Grid, solution: Grid): Hint | null {
  for (let i = 0; i < CELLS; i++) {
    if (values[i] !== 0 && values[i] !== solution[i]) return { kind: 'mistake', cell: i };
  }
  const empty = values.findIndex((v) => v === 0);
  if (empty < 0) return null;

  const res = coreHint(toCoreBoard(values));
  const steps = res.steps ?? [];
  const last = steps[steps.length - 1];
  const placed = last?.updates.find((u) => u.filledValue != null);
  if (last && placed && placed.filledValue === solution[placed.index] && values[placed.index] === 0) {
    let best = { id: 'unknown', rank: 0 };
    for (const st of steps) {
      const t = TACTIC_BY_TITLE.get(st.strategy);
      if (t && t.rank >= best.rank) best = { id: t.id, rank: t.rank };
    }
    return { kind: 'technique', cell: placed.index, digit: placed.filledValue, tactic: best.id, rank: best.rank };
  }
  return { kind: 'reveal', cell: empty, digit: solution[empty] };
}
