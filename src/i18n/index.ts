import type { Level } from '../core/types';

export type Lang = 'pl' | 'en';

const pl = {
  appName: 'Sudoku',
  continue: 'Kontynuuj',
  newGame: 'Nowa gra',
  chooseLevel: 'Wybierz poziom',
  level: { easy: 'Łatwy', medium: 'Średni', hard: 'Trudny', expert: 'Ekspert' } as Record<Level, string>,
  undo: 'Cofnij',
  redo: 'Ponów',
  erase: 'Gumka',
  notes: 'Notatki',
  hint: 'Podpowiedź',
  pause: 'Pauza',
  resume: 'Wznów',
  paused: 'Gra wstrzymana',
  back: 'Wróć',
  loading: 'Przygotowuję planszę…',
  solved: 'Rozwiązane!',
  time: 'Czas',
  mistakes: 'Błędy',
  hintsUsed: 'Podpowiedzi',
  bestTime: 'Najlepszy czas',
  newRecord: 'Nowy rekord!',
  playAgain: 'Zagraj jeszcze raz',
  home: 'Menu',
  hintMistake: 'To pole zawiera błędną cyfrę.',
  hintReveal: 'Tu pasuje cyfra {d}.',
  hintTechnique: 'Spójrz na zaznaczone pole. Technika: {t}.',
  apply: 'Wpisz',
  close: 'Zamknij',
  help: 'Jak grać?',
  helpRules:
    'Uzupełnij planszę 9 × 9. Każda cyfra od 1 do 9 ma wystąpić dokładnie raz w każdym wierszu, kolumnie i bloku 3 × 3.',
  helpEntry: 'Dotknij pustego pola, a potem cyfry pod planszą. Cyfr startowych nie można zmienić.',
  helpPencil: 'Włącz Notatki, aby zapisywać możliwe cyfry. Wyłącz Notatki, aby wpisać cyfrę na planszę.',
  helpTools: 'Gumka czyści wybrane pole, Cofnij cofa ostatni ruch, a Podpowiedź wskazuje kolejny krok lub błąd.',
  helpTipLabel: 'Na początek:',
  helpTip: 'Poszukaj wiersza z jednym pustym polem. Jeśli brakuje tylko 7, wpisz 7.',
  cell: 'Wiersz {r}, kolumna {c}',
  empty: 'puste',
  given: 'stała',
  remaining: 'zostało {n}',
};

type Dict = typeof pl;

const en: Dict = {
  appName: 'Sudoku',
  continue: 'Continue',
  newGame: 'New game',
  chooseLevel: 'Choose difficulty',
  level: { easy: 'Easy', medium: 'Medium', hard: 'Hard', expert: 'Expert' },
  undo: 'Undo',
  redo: 'Redo',
  erase: 'Erase',
  notes: 'Notes',
  hint: 'Hint',
  pause: 'Pause',
  resume: 'Resume',
  paused: 'Paused',
  back: 'Back',
  loading: 'Preparing puzzle…',
  solved: 'Solved!',
  time: 'Time',
  mistakes: 'Mistakes',
  hintsUsed: 'Hints',
  bestTime: 'Best time',
  newRecord: 'New record!',
  playAgain: 'Play again',
  home: 'Menu',
  hintMistake: 'This cell contains a wrong digit.',
  hintReveal: 'Digit {d} goes here.',
  hintTechnique: 'Look at the highlighted cell. Technique: {t}.',
  apply: 'Fill in',
  close: 'Close',
  help: 'How to play',
  helpRules:
    'Complete the 9 × 9 grid. Each digit from 1 to 9 must appear exactly once in every row, column, and 3 × 3 box.',
  helpEntry: 'Tap an empty cell, then a digit below the board. Given digits cannot be changed.',
  helpPencil: 'Turn on Notes to jot down possible digits. Turn Notes off to enter a digit on the board.',
  helpTools: 'Erase clears the selected cell, Undo reverses your last move, and Hint points out a next step or a mistake.',
  helpTipLabel: 'Start here:',
  helpTip: 'Look for a row with one empty cell. If only 7 is missing, enter 7.',
  cell: 'Row {r}, column {c}',
  empty: 'empty',
  given: 'given',
  remaining: '{n} left',
};

export const DICTS: Record<Lang, Dict> = { pl, en };

/** Nazwy technik (id z TACTICS w sudoku-core). */
export const TACTIC_NAMES: Record<string, Record<Lang, string>> = {
  'open-singles': { pl: 'ostatnie wolne pole', en: 'Open Single' },
  'hidden-single': { pl: 'ukryta pojedyncza', en: 'Hidden Single' },
  'naked-single': { pl: 'jedyny kandydat', en: 'Naked Single' },
  'pointing-elimination': { pl: 'wskazujące kandydaty', en: 'Pointing' },
  'naked-pair': { pl: 'naga para', en: 'Naked Pair' },
  'x-wing': { pl: 'X-Wing', en: 'X-Wing' },
  'hidden-pair': { pl: 'ukryta para', en: 'Hidden Pair' },
  'hidden-groups': { pl: 'ukryta trójka/czwórka', en: 'Hidden Triple/Quad' },
  'naked-triple': { pl: 'naga trójka', en: 'Naked Triple' },
  'naked-quad': { pl: 'naga czwórka', en: 'Naked Quad' },
  swordfish: { pl: 'Swordfish', en: 'Swordfish' },
  skyscraper: { pl: 'Skyscraper (wieżowiec)', en: 'Skyscraper' },
  'two-string-kite': { pl: 'Two-String Kite (latawiec)', en: 'Two-String Kite' },
  crane: { pl: 'Crane (żuraw)', en: 'Crane' },
  'y-wing': { pl: 'Y-Wing', en: 'Y-Wing' },
  'w-wing': { pl: 'W-Wing', en: 'W-Wing' },
  'xyz-wing': { pl: 'XYZ-Wing', en: 'XYZ-Wing' },
  'simple-colouring': { pl: 'proste kolorowanie', en: 'Simple Colouring' },
  'empty-rectangle': { pl: 'pusty prostokąt', en: 'Empty Rectangle' },
  'finned-x-wing': { pl: 'Finned X-Wing', en: 'Finned X-Wing' },
  'unique-rectangle': { pl: 'unikalny prostokąt', en: 'Unique Rectangle' },
  'wxyz-wing': { pl: 'WXYZ-Wing', en: 'WXYZ-Wing' },
  'finned-swordfish': { pl: 'Finned Swordfish', en: 'Finned Swordfish' },
  'bug-plus-one': { pl: 'BUG+1', en: 'BUG+1' },
  jellyfish: { pl: 'Jellyfish', en: 'Jellyfish' },
  'finned-jellyfish': { pl: 'Finned Jellyfish', en: 'Finned Jellyfish' },
  'x-chain': { pl: 'X-Chain (łańcuch X)', en: 'X-Chain' },
  'xy-chain': { pl: 'XY-Chain (łańcuch XY)', en: 'XY-Chain' },
  '3d-medusa': { pl: '3D Medusa', en: '3D Medusa' },
  aic: { pl: 'łańcuch AIC', en: 'AIC' },
  nishio: { pl: 'Nishio', en: 'Nishio' },
};

export function format(s: string, vars: Record<string, string | number>) {
  return s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));
}

export function detectLang(): Lang {
  return typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('pl') ? 'pl' : 'en';
}
