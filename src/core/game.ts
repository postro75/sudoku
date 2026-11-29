import { CELLS, PEERS } from './grid';
import { hasNote, removeNote, toggleNote } from './notes';
import type { Grid, Level, Puzzle } from './types';

/** Zmiana jednej komórki: wartość i notatki przed i po. */
export interface CellChange {
  i: number;
  v0: number;
  n0: number;
  v1: number;
  n1: number;
}

/** Jeden ruch gracza = lista zmian (np. wpis cyfry + wyczyszczone notatki sąsiadów). */
export type Move = CellChange[];

export interface GameState {
  givens: Grid;
  solution: Grid;
  level: Level;
  rating: number;
  values: Grid;
  notes: number[];
  undo: Move[];
  redo: Move[];
  /** Liczba wpisanych błędnych cyfr (statystyka, bez kar). */
  mistakes: number;
  /** Liczba użytych podpowiedzi. */
  hintsUsed: number;
  elapsedMs: number;
  completed: boolean;
}

export function newGame(p: Puzzle): GameState {
  return {
    givens: [...p.givens],
    solution: [...p.solution],
    level: p.level,
    rating: p.rating,
    values: [...p.givens],
    notes: new Array(CELLS).fill(0),
    undo: [],
    redo: [],
    mistakes: 0,
    hintsUsed: 0,
    elapsedMs: 0,
    completed: false,
  };
}

export const isGiven = (s: GameState, i: number) => s.givens[i] !== 0;

function applyChanges(s: GameState, move: Move, dir: 'fwd' | 'back'): Pick<GameState, 'values' | 'notes'> {
  const values = [...s.values];
  const notes = [...s.notes];
  for (const c of move) {
    values[c.i] = dir === 'fwd' ? c.v1 : c.v0;
    notes[c.i] = dir === 'fwd' ? c.n1 : c.n0;
  }
  return { values, notes };
}

function commit(s: GameState, move: Move, extra: Partial<GameState> = {}): GameState {
  if (move.length === 0) return s;
  const next: GameState = {
    ...s,
    ...applyChanges(s, move, 'fwd'),
    undo: [...s.undo, move],
    redo: [],
    ...extra,
  };
  next.completed = isSolved(next);
  return next;
}

function placeMove(s: GameState, i: number, v1: number): Move {
  const move: Move = [{ i, v0: s.values[i], n0: s.notes[i], v1, n1: 0 }];
  if (v1 !== 0) {
    for (const p of PEERS[i]) {
      if (s.values[p] === 0 && hasNote(s.notes[p], v1)) {
        move.push({ i: p, v0: 0, n0: s.notes[p], v1: 0, n1: removeNote(s.notes[p], v1) });
      }
    }
  }
  return move;
}

/** Wpisuje cyfrę w pole. Ponowny wpis tej samej cyfry czyści pole. Czyści tę cyfrę z notatek sąsiadów. */
export function setValue(s: GameState, i: number, d: number): GameState {
  if (s.completed || isGiven(s, i)) return s;
  const v1 = s.values[i] === d ? 0 : d;
  const wrong = v1 !== 0 && v1 !== s.solution[i];
  return commit(s, placeMove(s, i, v1), wrong ? { mistakes: s.mistakes + 1 } : {});
}

/** Przełącza notatkę w pustym polu. */
export function toggleCellNote(s: GameState, i: number, d: number): GameState {
  if (s.completed || isGiven(s, i) || s.values[i] !== 0) return s;
  const n0 = s.notes[i];
  return commit(s, [{ i, v0: 0, n0, v1: 0, n1: toggleNote(n0, d) }]);
}

/** Gumka: czyści wartość i notatki pola. */
export function erase(s: GameState, i: number): GameState {
  if (s.completed || isGiven(s, i)) return s;
  if (s.values[i] === 0 && s.notes[i] === 0) return s;
  return commit(s, [{ i, v0: s.values[i], n0: s.notes[i], v1: 0, n1: 0 }]);
}

export function undo(s: GameState): GameState {
  const move = s.undo[s.undo.length - 1];
  if (!move || s.completed) return s;
  return { ...s, ...applyChanges(s, move, 'back'), undo: s.undo.slice(0, -1), redo: [...s.redo, move] };
}

export function redo(s: GameState): GameState {
  const move = s.redo[s.redo.length - 1];
  if (!move || s.completed) return s;
  const next = { ...s, ...applyChanges(s, move, 'fwd'), undo: [...s.undo, move], redo: s.redo.slice(0, -1) };
  next.completed = isSolved(next);
  return next;
}

/** Wpisuje poprawną cyfrę z rozwiązania (podpowiedź „zrób to”). */
export function revealCell(s: GameState, i: number): GameState {
  if (s.completed || isGiven(s, i) || s.values[i] === s.solution[i]) return s;
  return commit(s, placeMove(s, i, s.solution[i]), { hintsUsed: s.hintsUsed + 1 });
}

/** Indeksy pól, których wartość koliduje z inną w wierszu, kolumnie lub bloku. */
export function conflicts(values: Grid): Set<number> {
  const out = new Set<number>();
  for (let i = 0; i < CELLS; i++) {
    const v = values[i];
    if (!v) continue;
    for (const p of PEERS[i]) {
      if (values[p] === v) {
        out.add(i);
        break;
      }
    }
  }
  return out;
}

/** Pola wypełnione niezgodnie z rozwiązaniem. */
export function wrongCells(s: GameState): number[] {
  const out: number[] = [];
  for (let i = 0; i < CELLS; i++) if (s.values[i] !== 0 && s.values[i] !== s.solution[i]) out.push(i);
  return out;
}

export function isSolved(s: Pick<GameState, 'values' | 'solution'>): boolean {
  for (let i = 0; i < CELLS; i++) if (s.values[i] !== s.solution[i]) return false;
  return true;
}

/** Ile razy każda cyfra 1–9 występuje na planszy (indeks = cyfra). */
export function digitCounts(values: Grid): number[] {
  const counts = new Array(10).fill(0);
  for (const v of values) if (v) counts[v]++;
  return counts;
}
