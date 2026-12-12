import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.ts',
  timeout: 90000,
  expect: { timeout: 10000 },
  use: { actionTimeout: 25000, baseURL: 'http://127.0.0.1:4173/Blade-and-Banner/' },
  projects: [
    { name: 'desktop', use: { browserName:'chromium', viewport:{width:1440,height:900} } },
    { name: 'tablet', use: { browserName:'webkit', viewport:{width:1024,height:768},
      isMobile:true, hasTouch:true, deviceScaleFactor:2,
      launchOptions:{ executablePath:process.env.WEBKIT_BIN } } },
  ],
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173/Blade-and-Banner/',
    reuseExistingServer: !process.env.CI,
  },
})
