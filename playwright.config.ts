import { defineConfig, devices } from '@playwright/test';
import 'dotenv/config';
import { urls } from './config/urls.js';

export default defineConfig({
  //testDir: './tests',
  testDir: './',
  testMatch: /.*\.spec\.(ts|js)$/,
  
     timeout: 60000,
     
     
  use: {
 
    // launchOptions: {
    //   args: ['--start-maximized'],
    // },        baseURL: urls.baseURL,
    baseURL: urls.baseURL || process.env.BASE_URL,
         channel: 'chrome',
        headless: true,
        viewport: { width: 1920, height: 1080 },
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
        
    }
  },
  ],

});
