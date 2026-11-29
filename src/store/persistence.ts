import { Preferences } from '@capacitor/preferences';

/** Zapis w @capacitor/preferences (na Androidzie SharedPreferences, w przeglądarce localStorage). */
export async function load<T>(key: string): Promise<T | null> {
  try {
    const { value } = await Preferences.get({ key });
    return value ? (JSON.parse(value) as T) : null;
  } catch {
    return null;
  }
}

export async function save(key: string, value: unknown): Promise<void> {
  try {
    if (value === null) await Preferences.remove({ key });
    else await Preferences.set({ key, value: JSON.stringify(value) });
  } catch {
    // Zapis nie może przerwać gry.
  }
}

export const KEYS = { game: 'sudoku.game.v1', settings: 'sudoku.settings.v1', stats: 'sudoku.stats.v1' } as const;
