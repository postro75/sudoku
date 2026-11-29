#!/usr/bin/env node
/**
 * Buduje bank plansz offline z Sudoku Exchange Puzzle Bank (grantm, public domain).
 * Każdą planszę przelicza silnikiem sudoku-core i przypisuje do poziomu aplikacji
 * według oceny L1–L10 (mapowanie jak w src/core/types.ts).
 *
 * Użycie: node scripts/build-bank.mjs [katalog-z-plikami-txt] [liczba-na-poziom]
 * Jeśli katalogu nie ma, pliki są pobierane z GitHuba.
 */
import { analyze } from 'sudoku-core';
import fs from 'node:fs';
import path from 'node:path';

const SRC_DIR = process.argv[2] ?? '.bank-src';
const PER_LEVEL = Number(process.argv[3] ?? 2000);
const OUT_DIR = path.join(import.meta.dirname, '..', 'src', 'data');
const BASE = 'https://raw.githubusercontent.com/grantm/sudoku-exchange-puzzle-bank/master/';

const RANGES = { easy: [1, 3], medium: [4, 5], hard: [6, 7], expert: [8, 10] };
// Z których plików banku szukamy plansz dla danego poziomu (w tej kolejności).
const SOURCES = { easy: ['easy'], medium: ['medium', 'hard'], hard: ['hard'], expert: ['diabolical', 'hard'] };
const MAX_SCAN = 40000; // ile linii pliku przeglądamy najwyżej

async function ensureFile(name) {
  const p = path.join(SRC_DIR, `${name}.txt`);
  if (!fs.existsSync(p)) {
    fs.mkdirSync(SRC_DIR, { recursive: true });
    console.log(`Pobieram ${name}.txt…`);
    const res = await fetch(BASE + `${name}.txt`);
    if (!res.ok) throw new Error(`HTTP ${res.status} dla ${name}.txt`);
    fs.writeFileSync(p, await res.text());
  }
  return p;
}

const levelOf = (r) => Object.keys(RANGES).find((l) => r >= RANGES[l][0] && r <= RANGES[l][1]);

const out = { easy: [], medium: [], hard: [], expert: [] };
const seen = new Set();
const lineCursor = {};

for (const level of Object.keys(out)) {
  const t0 = Date.now();
  for (const src of SOURCES[level]) {
    const lines = fs.readFileSync(await ensureFile(src), 'utf8').split('\n');
    let i = lineCursor[src] ?? 0;
    for (; i < Math.min(lines.length, MAX_SCAN) && out[level].length < PER_LEVEL; i++) {
      const puzzle = lines[i].split(/\s+/)[1];
      if (!puzzle || puzzle.length !== 81 || seen.has(puzzle)) continue;
      const a = analyze([...puzzle].map((c) => (c === '0' ? null : Number(c))));
      if (!a.hasUniqueSolution || !a.difficulty) continue;
      const rating = Number(a.difficulty.slice(1));
      const l = levelOf(rating);
      // Planszę z innego poziomu też zachowujemy, jeśli tamten poziom jeszcze nie jest pełny.
      if (l && out[l].length < PER_LEVEL) {
        out[l].push(puzzle + rating.toString(16));
        seen.add(puzzle);
      }
    }
    lineCursor[src] = i;
    if (out[level].length >= PER_LEVEL) break;
  }
  console.log(`${level}: ${out[level].length} plansz (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
}

fs.mkdirSync(OUT_DIR, { recursive: true });
for (const [level, entries] of Object.entries(out)) {
  fs.writeFileSync(path.join(OUT_DIR, `bank-${level}.json`), JSON.stringify(entries));
}
const hist = Object.fromEntries(
  Object.entries(out).map(([l, e]) => [
    l,
    e.reduce((h, x) => ((h['L' + parseInt(x[81], 16)] = (h['L' + parseInt(x[81], 16)] ?? 0) + 1), h), {}),
  ]),
);
console.log('Rozkład ocen:', JSON.stringify(hist));
