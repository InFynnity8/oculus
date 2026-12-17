import { defineConfig, devices } from '@playwright/test';

const PORT = 8099;

export default defineConfig({
  testDir: './e2e',
  timeout: 120_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${PORT}`,
    ...devices['Pixel 7'],
    trace: 'retain-on-failure',
  },
  webServer: {
    // EXPO_PUBLIC_E2E exposes each question's answer to the test runner only.
    command: `npx expo start --web --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    env: { EXPO_PUBLIC_E2E: '1', CI: '1' },
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
  },
});
