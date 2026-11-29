/// <reference lib="webworker" />
import type { BankEntry } from '../core/bank';
import { findHint, puzzleFromBank, puzzleFromGenerator } from '../core/engine';
import type { Level } from '../core/types';
import type { EngineRequest, EngineResponse } from './protocol';

// Banki ładowane leniwie: każdy poziom to osobny plik w buildzie.
const loaders: Record<Level, () => Promise<{ default: BankEntry[] }>> = {
  easy: () => import('../data/bank-easy.json'),
  medium: () => import('../data/bank-medium.json'),
  hard: () => import('../data/bank-hard.json'),
  expert: () => import('../data/bank-expert.json'),
};
const banks = new Map<Level, BankEntry[]>();

async function bank(level: Level) {
  let b = banks.get(level);
  if (!b) {
    b = (await loaders[level]()).default;
    banks.set(level, b);
  }
  return b;
}

const post = (r: EngineResponse) => (self as DedicatedWorkerGlobalScope).postMessage(r);

self.onmessage = async (e: MessageEvent<EngineRequest>) => {
  const req = e.data;
  const t0 = performance.now();
  try {
    if (req.type === 'newPuzzle') {
      try {
        const puzzle = puzzleFromBank(await bank(req.level), req.level, req.seed);
        post({ id: req.id, ok: true, type: 'newPuzzle', puzzle, source: 'bank', ms: performance.now() - t0 });
      } catch {
        const puzzle = puzzleFromGenerator(req.level, req.seed);
        post({ id: req.id, ok: true, type: 'newPuzzle', puzzle, source: 'generator', ms: performance.now() - t0 });
      }
    } else if (req.type === 'hint') {
      const hint = findHint(req.values, req.solution);
      post({ id: req.id, ok: true, type: 'hint', hint, ms: performance.now() - t0 });
    }
  } catch (err) {
    post({ id: req.id, ok: false, error: err instanceof Error ? err.message : String(err) });
  }
};

// Rozgrzewka: wczytaj bank łatwy od razu, żeby pierwsza gra startowała natychmiast.
void bank('easy');
