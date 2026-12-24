const { defineConfig } = require('@playwright/test');

// PLAYWRIGHT_CHROMIUM lets a machine use a Chromium it already has.
module.exports = defineConfig({
  testDir: 'tests',
  timeout: 60000,
  retries: 0,
  use: {
    viewport: { width: 390, height: 844 },
    locale: 'en-CA',
    timezoneId: 'America/Toronto',
    serviceWorkers: 'block', // only offline.spec.js turns the offline copy on
    baseURL: 'http://localhost:8123',
    launchOptions: process.env.PLAYWRIGHT_CHROMIUM ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM } : {},
  },
  webServer: { command: 'node tests/server.js', url: 'http://localhost:8123/icon-192.png', reuseExistingServer: true },
});
