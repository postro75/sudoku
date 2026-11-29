import { describe, expect, it } from 'vitest';
import {
  conflicts,
  digitCounts,
  erase,
  newGame,
  redo,
  revealCell,
  setValue,
  toggleCellNote,
  undo,
  wrongCells,
} from './game';
import { parseGrid } from './grid';
import { hasNote } from './notes';
import type { Puzzle } from './types';

// Klasyczna plansza (Wikipedia „Sudoku”, przykład z jednoznacznym rozwiązaniem).
const GIVENS = '530070000600195000098000060800060003400803001700020006060000280000419005000080079';
const SOLUTION = '534678912672195348198342567859761423426853791713924856961537284287419635345286179';
const puzzle: Puzzle = { givens: parseGrid(GIVENS), solution: parseGrid(SOLUTION), level: 'easy', rating: 2 };

describe('model gry', () => {
  it('nie pozwala zmieniać pól startowych', () => {
    const g = newGame(puzzle);
    expect(setValue(g, 0, 9)).toBe(g);
    expect(erase(g, 0)).toBe(g);
  });

  it('wpisuje cyfrę, ponowny wpis tej samej czyści pole', () => {
    let g = newGame(puzzle);
    g = setValue(g, 2, 4);
    expect(g.values[2]).toBe(4);
    g = setValue(g, 2, 4);
    expect(g.values[2]).toBe(0);
  });

  it('liczy błędy bez kar i wykrywa konflikty', () => {
    let g = newGame(puzzle);
    g = setValue(g, 2, 5); // 5 już jest w wierszu 0
    expect(g.mistakes).toBe(1);
    expect(conflicts(g.values).has(2)).toBe(true);
    expect(conflicts(g.values).has(0)).toBe(true);
    expect(wrongCells(g)).toEqual([2]);
  });

  it('notatki: przełączanie i automatyczne czyszczenie u sąsiadów', () => {
    let g = newGame(puzzle);
    g = toggleCellNote(g, 2, 4);
    g = toggleCellNote(g, 3, 4); // ten sam wiersz
    g = toggleCellNote(g, 78, 4); // inne miejsce, nie jest sąsiadem pola 2
    expect(hasNote(g.notes[3], 4)).toBe(true);
    g = setValue(g, 2, 4);
    expect(g.notes[2]).toBe(0);
    expect(hasNote(g.notes[3], 4)).toBe(false);
    expect(hasNote(g.notes[78], 4)).toBe(true);
    // Cofnięcie przywraca też notatki sąsiada
    g = undo(g);
    expect(g.values[2]).toBe(0);
    expect(hasNote(g.notes[2], 4)).toBe(true);
    expect(hasNote(g.notes[3], 4)).toBe(true);
  });

  it('undo/redo', () => {
    let g = newGame(puzzle);
    g = setValue(g, 2, 4);
    g = setValue(g, 3, 6);
    g = undo(g);
    expect(g.values[3]).toBe(0);
    g = undo(g);
    expect(g.values[2]).toBe(0);
    expect(undo(g)).toBe(g);
    g = redo(g);
    g = redo(g);
    expect([g.values[2], g.values[3]]).toEqual([4, 6]);
    g = setValue(g, 4, 7);
    expect(g.redo).toHaveLength(0);
  });

  it('wykrywa ukończenie i blokuje dalsze ruchy', () => {
    let g = newGame(puzzle);
    for (let i = 0; i < 81; i++) if (g.values[i] === 0) g = setValue(g, i, puzzle.solution[i]);
    expect(g.completed).toBe(true);
    expect(digitCounts(g.values).slice(1)).toEqual(new Array(9).fill(9));
    expect(erase(g, 2)).toBe(g);
  });

  it('revealCell wpisuje poprawną cyfrę i liczy podpowiedź', () => {
    let g = newGame(puzzle);
    g = setValue(g, 2, 1);
    g = revealCell(g, 2);
    expect(g.values[2]).toBe(4);
    expect(g.hintsUsed).toBe(1);
    g = undo(g);
    expect(g.values[2]).toBe(1);
  });
});
