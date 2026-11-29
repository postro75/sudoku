import type { Hint } from '../core/engine';
import type { Grid, Level, Puzzle } from '../core/types';
import type { EngineRequest, EngineResponse } from './protocol';

type Pending = { resolve: (r: EngineResponse) => void };

let worker: Worker | null = null;
let nextId = 1;
const pending = new Map<number, Pending>();

function getWorker(): Worker {
  if (!worker) {
    worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (e: MessageEvent<EngineResponse>) => {
      const p = pending.get(e.data.id);
      if (p) {
        pending.delete(e.data.id);
        p.resolve(e.data);
      }
    };
  }
  return worker;
}

type WithoutId<T> = T extends unknown ? Omit<T, 'id'> : never;

function call(req: WithoutId<EngineRequest>): Promise<EngineResponse> {
  const id = nextId++;
  return new Promise((resolve) => {
    pending.set(id, { resolve });
    getWorker().postMessage({ ...req, id });
  });
}

export async function requestPuzzle(level: Level, seed?: number): Promise<Puzzle> {
  const r = await call({ type: 'newPuzzle', level, seed });
  if (!r.ok) throw new Error(r.error);
  if (r.type !== 'newPuzzle') throw new Error('Nieoczekiwana odpowiedź silnika');
  if (import.meta.env.DEV) console.info(`[silnik] nowa plansza ${level} z ${r.source} w ${r.ms.toFixed(0)} ms`);
  return r.puzzle;
}

export async function requestHint(values: Grid, solution: Grid): Promise<Hint | null> {
  const r = await call({ type: 'hint', values, solution });
  if (!r.ok) throw new Error(r.error);
  if (r.type !== 'hint') throw new Error('Nieoczekiwana odpowiedź silnika');
  return r.hint;
}

/** Uruchamia Workera z wyprzedzeniem (wczytanie banku). */
export function warmUpEngine() {
  getWorker();
}
