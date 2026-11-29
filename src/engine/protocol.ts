import type { Hint } from '../core/engine';
import type { Grid, Level, Puzzle } from '../core/types';

export type EngineRequest =
  | { id: number; type: 'newPuzzle'; level: Level; seed?: number }
  | { id: number; type: 'hint'; values: Grid; solution: Grid };

export type EngineResponse =
  | { id: number; ok: true; type: 'newPuzzle'; puzzle: Puzzle; source: 'bank' | 'generator'; ms: number }
  | { id: number; ok: true; type: 'hint'; hint: Hint | null; ms: number }
  | { id: number; ok: false; error: string };
