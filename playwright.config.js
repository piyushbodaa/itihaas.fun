import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  timeout: 45000,
  testMatch: '**/*.spec.js',
  use: {
    baseURL: process.env.GAME_URL || 'http://127.0.0.1:4173',
    actionTimeout: 6500,
    launchOptions: { executablePath: process.env.CHROME_BIN },
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
  },
  webServer: process.env.GAME_URL
    ? undefined
    : {
        command: 'npm run build && npm run preview -- --host 127.0.0.1 --strictPort',
        port: 4173,
        reuseExistingServer: false,
      },
})
