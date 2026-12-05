import { defineConfig, devices } from '@playwright/test';

const fixtureEnv = {
  METOVIA_API_ORIGIN: 'http://127.0.0.1:3199',
  METOVIA_PUBLICATION_ID: '00000000-0000-4000-8000-000000000001',
  METOVIA_API_KEY: 'mtv_local_playwright_only',
  VERCEL: '',
};

export default defineConfig({
  testDir: './tests',
  workers: 1,
  reporter: 'list',
  use: {
    ...devices['Desktop Chrome'],
    baseURL: 'http://127.0.0.1:3198',
    channel: process.env.PLAYWRIGHT_CHROMIUM_CHANNEL,
    launchOptions: {
      args: [
        '--use-gl=angle',
        '--use-angle=swiftshader',
        '--enable-unsafe-swiftshader',
      ],
    },
    trace: 'retain-on-failure',
  },
  webServer: [
    {
      command: 'node tests/metovia-fixture.mjs',
      url: 'http://127.0.0.1:3199/__ready',
    },
    {
      command:
        'node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3198',
      url: 'http://127.0.0.1:3198',
      env: { ...fixtureEnv, VERCEL_ENV: 'preview' },
    },
    {
      command:
        'node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3197',
      url: 'http://127.0.0.1:3197',
      env: { ...fixtureEnv, VERCEL_ENV: 'production' },
    },
  ],
});
