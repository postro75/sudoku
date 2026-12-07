import { expect, test, type Page } from '@playwright/test';

const GAME_KEY = 'CapacitorStorage.sudoku.game.v1';

async function savedGame(page: Page) {
  await expect.poll(() => page.evaluate((k) => localStorage.getItem(k), GAME_KEY)).not.toBeNull();
  return JSON.parse((await page.evaluate((k) => localStorage.getItem(k), GAME_KEY))!) as {
    givens: number[];
    solution: number[];
    values: number[];
    elapsedMs: number;
  };
}

const cell = (page: Page, i: number) => page.locator(`[data-cell="${i}"]`);
const key = (page: Page, d: number) => page.locator('.keypad button').nth(d - 1);

test('pełna partia: notatki, cofanie, wznowienie po zamknięciu, ukończenie', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-level="easy"]').click();
  await expect(page.locator('.board .cell')).toHaveCount(81);

  const g = await savedGame(page);
  const empties = g.givens.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
  const first = empties[0];

  // Notatka, potem wpis cyfry, cofnięcie
  await cell(page, first).click();
  await page.getByRole('button', { name: /Notatki|Notes/ }).click();
  await key(page, 5).click();
  await expect(cell(page, first).locator('.notes')).toContainText('5');
  await page.getByRole('button', { name: /Notatki|Notes/ }).click();
  await key(page, g.solution[first]).click();
  await expect(cell(page, first)).toHaveText(String(g.solution[first]));
  await page.getByRole('button', { name: /Cofnij|Undo/ }).click();
  await expect(cell(page, first).locator('.notes')).toContainText('5');

  // Połowa planszy, potem „zamknięcie” aplikacji (przeładowanie) i Kontynuuj
  const half = empties.slice(0, Math.floor(empties.length / 2));
  for (const i of half) {
    await cell(page, i).click();
    await key(page, g.solution[i]).click();
  }
  await page.waitForTimeout(400); // autosave z opóźnieniem 250 ms
  await page.reload();
  await page.getByRole('button', { name: /Kontynuuj|Continue/ }).click();
  for (const i of half) await expect(cell(page, i)).toHaveText(String(g.solution[i]));

  // Pauza zasłania planszę
  await page.getByRole('button', { name: /Pauza|Pause/ }).click();
  await expect(page.locator('.paused-cover')).toBeVisible();
  await page.locator('.paused-cover').click();

  // Podpowiedź wskazuje pole i można ją zastosować
  await page.getByRole('button', { name: /Podpowiedź|Hint/ }).click();
  await expect(page.locator('.hintbar')).toBeVisible();
  await page.locator('.hintbar .primary').click();

  // Reszta planszy
  await expect(page.locator('.hintbar')).toHaveCount(0);
  await page.waitForTimeout(400);
  const now = await savedGame(page);
  for (const i of empties) {
    if (now.values[i] === g.solution[i]) continue;
    await cell(page, i).click();
    await key(page, g.solution[i]).click();
  }
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('dialog')).toContainText(/Rozwiązane|Solved/);
});

test('nowa gra z banku startuje szybko na każdym poziomie', async ({ page }) => {
  await page.goto('/');
  for (const level of ['easy', 'medium', 'hard', 'expert']) {
    const t0 = Date.now();
    await page.locator(`[data-level="${level}"]`).click();
    await expect(page.locator('.board .cell')).toHaveCount(81);
    console.log(`${level}: ${Date.now() - t0} ms`);
    await page.getByRole('button', { name: /Wróć|Back/ }).click();
  }
});

test('instrukcja działa w obu językach i nie zmienia rozpoczętej planszy', async ({ page }) => {
  await page.goto('/');
  const help = page.getByRole('button', { name: /Jak grać|How to play/ });
  await help.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('3 × 3');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();

  await page.getByRole('button', { name: 'Język / Language' }).click();
  await help.click();
  await expect(dialog).toHaveAccessibleName(/Jak grać|How to play/);
  const isPolish = (await page.locator('html').getAttribute('lang')) === 'pl';
  await expect(dialog).toHaveAccessibleName(isPolish ? 'Jak grać?' : 'How to play');
  await dialog.getByRole('button', { name: /Zamknij|Close/ }).click();

  await page.locator('[data-level="easy"]').click();
  await expect(page.locator('.board .cell')).toHaveCount(81);
  const g = await savedGame(page);
  const first = g.givens.findIndex((digit) => digit === 0);
  await cell(page, first).click();
  await help.click();
  await expect(dialog).toBeVisible();
  await page.keyboard.press(String(g.solution[first]));
  await dialog.getByRole('button', { name: /Zamknij|Close/ }).click();
  await expect(cell(page, first)).toHaveText('');
  await key(page, g.solution[first]).click();
  await expect(cell(page, first)).toHaveText(String(g.solution[first]));
});
