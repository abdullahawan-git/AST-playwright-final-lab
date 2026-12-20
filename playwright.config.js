// Playwright configuration - AST Final Lab Project (ShopLab Pro)
// Demonstrates: HTML reporting, screenshots/video/trace evidence,
// cross-browser projects, responsive device projects, visual regression project.
const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  timeout: 30_000,
  expect: { timeout: 5_000, toHaveScreenshot: { maxDiffPixelRatio: 0.02 } },
  fullyParallel: false,          // shared in-memory DB: run serially for determinism
  workers: 1,
  retries: 0,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['json', { outputFile: 'test-results/results.json' }],
  ],
  use: {
    baseURL: 'http://localhost:4173',
    trace: 'retain-on-failure',        // trace evidence on failure
    screenshot: 'only-on-failure',     // screenshot evidence on failure
    video: 'retain-on-failure',        // video evidence on failure (key E2E test records always)
    actionTimeout: 10_000,
  },
  webServer: {
    command: 'node app/server.js',
    url: 'http://localhost:4173/login',
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
  projects: [
    // Authentication setup: logs in once, saves storageState for reuse
    { name: 'setup', testMatch: /auth\.setup\.js/ },
    // Main suite: Chromium desktop, authenticated via saved session
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], storageState: '.auth/customer.json' },
      dependencies: ['setup'],
      testIgnore: /visual\.spec\.js/,
    },
    // Cross-browser subsets (tests tagged @cross)
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'], storageState: '.auth/customer.json' },
      dependencies: ['setup'],
      grep: /@cross/,
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'], storageState: '.auth/customer.json' },
      dependencies: ['setup'],
      grep: /@cross/,
    },
    // Responsive subsets (tests tagged @responsive)
    {
      name: 'tablet',
      use: { ...devices['iPad (gen 7)'], storageState: '.auth/customer.json' },
      dependencies: ['setup'],
      grep: /@responsive/,
    },
    {
      name: 'mobile',
      use: { ...devices['Pixel 7'], storageState: '.auth/customer.json' },
      dependencies: ['setup'],
      grep: /@responsive/,
    },
    // Visual regression (Chromium only, stable baselines)
    {
      name: 'visual',
      use: { ...devices['Desktop Chrome'], storageState: '.auth/customer.json' },
      dependencies: ['setup'],
      testMatch: /visual\.spec\.js/,
    },
  ],
});
