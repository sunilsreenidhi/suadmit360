import { defineConfig, devices } from '@playwright/test';
//import 'dotenv/config';
import { urls } from './config/urls.js';

export default defineConfig({
  testDir: './tests',
  testMatch: /.*\.spec\.(ts|js)$/,
  
     timeout: 60000,
     
  use: {
 viewport: null,
    launchOptions: {
      args: ['--start-maximized'],
    },        baseURL: urls.baseURL,
        browserName: 'chromium',
        headless: false,
        screenshot: 'only-on-failure',
        trace: 'retain-on-failure'

    },
  /* Run tests in files in parallel */
 fullyParallel: true,
forbidOnly: !!process.env.CI,
retries: process.env.CI ? 2 : 0,
workers: 4, // Forces 4 workers regardless of process.env.CI
  reporter: 'html',
  projects: [
    {
      name: 'chromium',
      use: {
        browserName: 'chromium',
        viewport: null,
    }
  },
  ],

});
