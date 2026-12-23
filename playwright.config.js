import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  // Software WebGL replays can stall other pages sharing the same GPU process.
  workers: 1,
  fullyParallel: true,
  timeout: 90000,
  testMatch: '**/*.spec.js',
  use: {
    baseURL: process.env.GAME_URL || 'http://127.0.0.1:4173',
    actionTimeout: 15000,
    launchOptions: {
      executablePath: process.env.CHROME_BIN,
      args: process.env.RENDER_GPU
        ? ['--use-angle=gl', '--use-gl=angle', '--enable-gpu', '--disable-accelerated-video-decode']
        : ['--enable-unsafe-swiftshader'],
    },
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
