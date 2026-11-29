import { analyze, isUniqueSolution } from 'sudoku-core';
import { describe, expect, it } from 'vitest';
import { encodeEntry } from './bank';
import { findHint, puzzleFromBank, puzzleFromGenerator } from './engine';
import { newGame, revealCell, setValue } from './game';
import { gridToString, parseGrid, toCoreBoard } from './grid';
import { mulberry32 } from './random';
import { applyTransform, randomTransform } from './transform';
import { LEVELS } from './types';
import easyBank from '../data/bank-easy.json';
import mediumBank from '../data/bank-medium.json';
import hardBank from '../data/bank-hard.json';
import expertBank from '../data/bank-expert.json';

const GIVENS = '530070000600195000098000060800060003400803001700020006060000280000419005000080079';
const BANKS = { easy: easyBank, medium: mediumBank, hard: hardBank, expert: expertBank };

describe('transformacje plansz', () => {
  it('zachowują unikalność rozwiązania i ocenę trudności', () => {
    const g = parseGrid(GIVENS);
    const before = analyze(toCoreBoard(g)).difficulty;
    for (let s = 1; s <= 20; s++) {
      const t = applyTransform(g, randomTransform(mulberry32(s)));
      expect(t.filter(Boolean)).toHaveLength(g.filter(Boolean).length);
      expect(isUniqueSolution(toCoreBoard(t))).toBe(true);
      expect(analyze(toCoreBoard(t)).difficulty).toBe(before);
    }
  });

  it('są deterministyczne dla tego samego seeda', () => {
    const g = parseGrid(GIVENS);
    expect(applyTransform(g, randomTransform(mulberry32(7)))).toEqual(
      applyTransform(g, randomTransform(mulberry32(7))),
    );
  });
});

describe('bank plansz', () => {
  it.each(LEVELS)('poziom %s: niepusty, poprawne wpisy, oceny w zakresie', (level) => {
    const bank = BANKS[level] as string[];
    expect(bank.length).toBeGreaterThan(500);
    expect(bank.every((e) => /^[0-9]{81}[1-9a]$/.test(e))).toBe(true);
    const p = puzzleFromBank(bank, level, 123);
    expect(p.level).toBe(level);
    expect(isUniqueSolution(toCoreBoard(p.givens))).toBe(true);
    // Rating po transformacji jest taki sam jak zapisany w banku
    expect(analyze(toCoreBoard(p.givens)).difficulty).toBe(`L${p.rating}`);
  });

  it('format wpisu', () => {
    expect(encodeEntry(GIVENS, 10)).toBe(GIVENS + 'a');
  });
});

describe('M1: losowanie, rozegranie i podpowiedź', () => {
  it.each(LEVELS)('poziom %s: partia rozegrana samymi podpowiedziami', (level) => {
    const p = puzzleFromBank(BANKS[level] as string[], level, 42);
    let g = newGame(p);
    let techniques = 0;
    for (let n = 0; n < 81 && !g.completed; n++) {
      const h = findHint(g.values, g.solution);
      expect(h).not.toBeNull();
      if (h!.kind === 'technique') techniques++;
      expect(h!.kind).not.toBe('mistake');
      g = h!.kind === 'mistake' ? g : setValue(g, h!.cell, h!.digit);
    }
    expect(g.completed).toBe(true);
    expect(techniques).toBeGreaterThan(0);
  });

  it('podpowiedź wskazuje błędną cyfrę', () => {
    const p = puzzleFromBank(easyBank as string[], 'easy', 1);
    let g = newGame(p);
    const empty = g.values.findIndex((v) => v === 0);
    g = setValue(g, empty, (p.solution[empty] % 9) + 1);
    expect(findHint(g.values, g.solution)).toEqual({ kind: 'mistake', cell: empty });
    g = revealCell(g, empty);
    expect(findHint(g.values, g.solution)?.kind).toBe('technique');
  });

  it('generator sudoku-core jako zapas daje planszę w zakresie poziomu', () => {
    const p = puzzleFromGenerator('medium', 5);
    expect([4, 5]).toContain(p.rating);
    expect(gridToString(p.solution)).not.toContain('0');
  });
});
