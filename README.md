# Sudoku

Prosta, szybka gra w Sudoku na Androida, działająca offline. React + TypeScript + Vite, opakowana w Capacitor.

Plan pracy i źródła: `sudoku-plan-pracy.md`, `sudoku-zrodla-mit.md` (pliki projektu).

## Uruchomienie

```sh
npm install
npm run dev          # gra w przeglądarce, http://localhost:5173
npm test             # testy jednostkowe (Vitest)
npm run e2e          # testy E2E w Chromium (Playwright, emulacja Pixel 7)
npm run lint         # Oxlint
npm run format       # Prettier
```

## Android

Wymaga Android Studio (z Android SDK) i JDK 21.

```sh
npm run android:sync   # build web + kopiowanie do projektu android/
npm run android:open   # otwiera projekt w Android Studio (Run ▶ na telefonie/emulatorze)
npm run android:apk    # debug APK: android/app/build/outputs/apk/debug/app-debug.apk
```

CI na GitHub Actions (`.github/workflows/ci.yml`) robi lint, testy, build, E2E i buduje debug APK jako artefakt.

## Struktura

| Katalog                  | Zawartość                                                                                               |
| ------------------------ | ------------------------------------------------------------------------------------------------------- |
| `src/core/`              | Czysta logika w TS, bez Reacta: model gry (`game.ts`), transformacje plansz, bank, silnik (`engine.ts`) |
| `src/engine/`            | Web Worker z silnikiem (`worker.ts`) i klient z Promise API (`client.ts`)                               |
| `src/store/`             | Store Zustand, autosave (`@capacitor/preferences`), haptyka                                             |
| `src/ui/`                | Komponenty: plansza, klawiatura, pasek narzędzi, ekrany                                                 |
| `src/i18n/`              | Teksty PL/EN i nazwy technik                                                                            |
| `src/data/`              | Bank plansz offline (generowany skryptem)                                                               |
| `scripts/build-bank.mjs` | Budowanie banku z Sudoku Exchange                                                                       |
| `e2e/`                   | Testy Playwright                                                                                        |

## Silnik i plansze

- Nowa gra losuje planszę z banku offline (`src/data/bank-*.json`, 2000 plansz na poziom) i przekształca ją losową symetrią
  (permutacja cyfr, wierszy/kolumn w pasach, pasów, transpozycja). Zachowuje to unikalność i trudność, a z każdej planszy daje
  ponad miliard wariantów. Start gry w przeglądarce: ok. 70–160 ms (z Workerem).
- Gdy bank zawiedzie, Worker generuje planszę przez `sudoku-core` (`generate`, 0,1–0,5 s).
- Podpowiedź: najpierw wskazuje błędną cyfrę, potem następny ruch z `hint()` `sudoku-core` i nazwą najtrudniejszej potrzebnej techniki.

Poziomy aplikacji → oceny `sudoku-core` (najtrudniejsza potrzebna technika):

| Poziom  | Oceny  | Rozkład w banku             |
| ------- | ------ | --------------------------- |
| Łatwy   | L1–L3  | L3: 2000                    |
| Średni  | L4–L5  | L4: 1688, L5: 312           |
| Trudny  | L6–L7  | L6: 1127, L7: 873           |
| Ekspert | L8–L10 | L8: 1649, L9: 170, L10: 181 |

Przebudowa banku: `npm run bank -- [katalog-z-plikami-txt] [liczba-na-poziom]` (bez katalogu pobiera pliki z GitHuba, ok. 1 min).

## Licencje zależności

Patrz `THIRD_PARTY.md`. Wszystkie wbudowane zależności są na MIT / ISC / OFL-1.1, bank plansz to public domain.
