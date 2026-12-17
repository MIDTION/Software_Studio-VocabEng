import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  globalSetup: './tests/start-preview.mjs',
  workers: 2,
  reporter: 'list',
});
