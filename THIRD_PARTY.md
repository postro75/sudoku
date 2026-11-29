# Komponenty zewnętrzne

Źródło do ekranu „Licencje open source” (Etap 3). Licencje sprawdzone w `node_modules/*/package.json` i plikach LICENSE (29.11.2026).

| Komponent                                            | Wersja | Licencja                                       | Uwagi                                  |
| ---------------------------------------------------- | ------ | ---------------------------------------------- | -------------------------------------- |
| sudoku-core                                          | 4.1.1  | MIT © Komeil Mehranfar                         | Silnik: generator, solver, podpowiedzi |
| Sudoku Exchange Puzzle Bank (grantm)                 | –      | public domain (Unlicense-style, `LICENSE.txt`) | Plansze w `src/data/`                  |
| React, React DOM                                     | 19.x   | MIT © Meta Platforms                           |                                        |
| Zustand                                              | 5.1.0  | MIT                                            |                                        |
| lucide-react                                         | 1.x    | ISC © Lucide Contributors                      | Ikony                                  |
| Inter (@fontsource/inter)                            | 5.x    | OFL-1.1 © The Inter Project Authors            | Czcionka                               |
| Capacitor (core, android, app, haptics, preferences) | 8.x    | MIT © Ionic                                    |                                        |

Transformacje plansz (`src/core/transform.ts`): pomysł jak w `sudoku-gen` (MIT), implementacja własna, bez kopiowania kodu.
