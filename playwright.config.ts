import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  timeout: 60_000,
  use: { baseURL: 'http://localhost:4173', trace: 'off' },
  projects: [
    {
      name: 'pixel',
      use: {
        ...devices['Pixel 7'],
        // Opcjonalnie własna przeglądarka (np. w środowisku CI bez pobranych przeglądarek Playwright).
        launchOptions: process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
      },
    },
  ],
  webServer: {
    command: 'npm run build && npx vite preview --port 4173 --strictPort',
    port: 4173,
    reuseExistingServer: true,
  },
});
