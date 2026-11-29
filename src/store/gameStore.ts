import { create } from 'zustand';
import type { Hint } from '../core/engine';
import * as G from '../core/game';
import type { GameState } from '../core/game';
import type { Level } from '../core/types';
import { LEVELS } from '../core/types';
import { requestHint, requestPuzzle } from '../engine/client';
import { detectLang, type Lang } from '../i18n';
import { buzz, tap } from './haptics';
import { KEYS, load, save } from './persistence';

export interface Settings {
  lang: Lang;
  haptics: boolean;
  /** Natychmiast pokazuj cyfry niezgodne z rozwiązaniem (domyślnie wyłączone). */
  showMistakes: boolean;
  highlightSame: boolean;
}

export interface LevelStats {
  started: number;
  completed: number;
  bestMs: number | null;
}
export type Stats = Record<Level, LevelStats>;

const emptyStats = (): Stats =>
  Object.fromEntries(LEVELS.map((l) => [l, { started: 0, completed: 0, bestMs: null }])) as Stats;

export type Screen = 'home' | 'game';

interface Store {
  ready: boolean;
  screen: Screen;
  game: GameState | null;
  selected: number | null;
  notesMode: boolean;
  paused: boolean;
  loading: boolean;
  hint: Hint | null;
  /** Ustawiane po ukończeniu: czy to nowy rekord. */
  newRecord: boolean;
  settings: Settings;
  stats: Stats;

  hydrate(): Promise<void>;
  goHome(): void;
  continueGame(): void;
  startGame(level: Level): Promise<void>;
  select(i: number): void;
  moveSelection(dr: number, dc: number): void;
  input(d: number): void;
  erase(): void;
  undo(): void;
  redo(): void;
  toggleNotesMode(): void;
  showHint(): Promise<void>;
  applyHint(): void;
  dismissHint(): void;
  pause(): void;
  resume(): void;
  tick(ms: number): void;
  updateSettings(patch: Partial<Settings>): void;
}

let saveTimer: ReturnType<typeof setTimeout> | undefined;
function scheduleSave(game: GameState | null, immediate = false) {
  clearTimeout(saveTimer);
  if (immediate) void save(KEYS.game, game);
  else saveTimer = setTimeout(() => void save(KEYS.game, game), 250);
}

export const useGame = create<Store>((set, get) => {
  /** Zastosuj czystą funkcję modelu do bieżącej gry, zapisz i obsłuż ukończenie. */
  const update = (fn: (g: GameState) => GameState) => {
    const { game, paused } = get();
    if (!game || paused) return;
    const next = fn(game);
    if (next === game) return;
    set({ game: next, hint: null });
    if (next.completed && !game.completed) onCompleted(next);
    else scheduleSave(next);
  };

  const onCompleted = (g: GameState) => {
    const stats = structuredClone(get().stats);
    const s = stats[g.level];
    s.completed++;
    const record = s.bestMs === null || g.elapsedMs < s.bestMs;
    if (record) s.bestMs = g.elapsedMs;
    set({ stats, newRecord: record, selected: null });
    void save(KEYS.stats, stats);
    scheduleSave(null, true); // ukończonej gry nie wznawiamy
  };

  return {
    ready: false,
    screen: 'home',
    game: null,
    selected: null,
    notesMode: false,
    paused: false,
    loading: false,
    hint: null,
    newRecord: false,
    settings: { lang: detectLang(), haptics: true, showMistakes: false, highlightSame: true },
    stats: emptyStats(),

    async hydrate() {
      const [game, settings, stats] = await Promise.all([
        load<GameState>(KEYS.game),
        load<Partial<Settings>>(KEYS.settings),
        load<Stats>(KEYS.stats),
      ]);
      set((s) => ({
        ready: true,
        game: game && !game.completed ? game : null,
        settings: { ...s.settings, ...settings },
        stats: { ...emptyStats(), ...stats },
      }));
    },

    goHome() {
      scheduleSave(get().game?.completed ? null : get().game, true);
      set({ screen: 'home', hint: null });
    },

    continueGame() {
      if (get().game) set({ screen: 'game', paused: false, hint: null });
    },

    async startGame(level) {
      set({ loading: true, screen: 'game', hint: null, paused: false });
      try {
        const puzzle = await requestPuzzle(level);
        const game = G.newGame(puzzle);
        const stats = structuredClone(get().stats);
        stats[level].started++;
        set({ game, selected: null, notesMode: false, newRecord: false, stats });
        void save(KEYS.stats, stats);
        scheduleSave(game, true);
      } finally {
        set({ loading: false });
      }
    },

    select(i) {
      if (get().paused) return;
      set({ selected: i });
    },

    moveSelection(dr, dc) {
      const sel = get().selected ?? 40;
      const r = (Math.floor(sel / 9) + dr + 9) % 9;
      const c = ((sel % 9) + dc + 9) % 9;
      set({ selected: r * 9 + c });
    },

    input(d) {
      const { selected, notesMode, game, settings } = get();
      if (selected === null || !game || G.isGiven(game, selected)) return;
      if (notesMode && game.values[selected] === 0) {
        update((g) => G.toggleCellNote(g, selected, d));
        tap(settings.haptics);
      } else {
        update((g) => G.setValue(g, selected, d));
        const wrong = d !== game.solution[selected] && game.values[selected] !== d;
        if (wrong && settings.showMistakes) buzz(settings.haptics);
        else tap(settings.haptics);
      }
    },

    erase() {
      const { selected } = get();
      if (selected !== null) update((g) => G.erase(g, selected));
    },
    undo: () => update(G.undo),
    redo: () => update(G.redo),
    toggleNotesMode: () => set((s) => ({ notesMode: !s.notesMode })),

    async showHint() {
      const { game, paused } = get();
      if (!game || game.completed || paused) return;
      const hint = await requestHint(game.values, game.solution);
      if (get().game === game) set({ hint, selected: hint ? hint.cell : get().selected });
    },

    applyHint() {
      const { hint } = get();
      if (!hint) return;
      // Dla błędu i dla ruchu: wpisz poprawną cyfrę z rozwiązania.
      update((g) => G.revealCell(g, hint.cell));
      set({ hint: null });
    },
    dismissHint: () => set({ hint: null }),

    pause() {
      const { game, screen } = get();
      if (!game || game.completed || screen !== 'game') return;
      set({ paused: true });
      scheduleSave(game, true);
    },
    resume: () => set({ paused: false }),

    tick(ms) {
      const { game, paused, loading, screen } = get();
      if (!game || paused || loading || game.completed || screen !== 'game') return;
      set({ game: { ...game, elapsedMs: game.elapsedMs + ms } });
      // Czas zapisujemy rzadziej niż ruchy, ale nie gubimy go przy zamknięciu (pause() zapisuje od razu).
      if (Math.floor((game.elapsedMs + ms) / 5000) !== Math.floor(game.elapsedMs / 5000)) scheduleSave(get().game);
    },

    updateSettings(patch) {
      const settings = { ...get().settings, ...patch };
      set({ settings });
      void save(KEYS.settings, settings);
    },
  };
});
