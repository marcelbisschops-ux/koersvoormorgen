import { defineConfig, devices } from '@playwright/test';
// N-205 (13-11-2026): de staging-CORS staat alleen localhost:8799 toe, dus de poort blijft 8799. Met
// reuseExistingServer kon een server uit een ANDERE werkboom worden hergebruikt (testte dan andere bestanden);
// globalSetup controleert daarom dat de draaiende server exact deze werkboom serveert en stopt anders met een fout.
// Centraal suiteslot (27-11-2026): scripts/fe-suite-slot.sh kiest 8799 of 8801 (beide in de staging-CORS) en zet KVM_FE_PORT.
const PORT = Number(process.env.KVM_FE_PORT || 8799);
// Eén vaste dag per testrun: de knoppentest kiest trajecttype/sector op dagnummer. Zonder dit kon een run rond
// middernacht UTC in verschillende workers andere testtitels krijgen ('Test not found in the worker process').
if (!process.env.KNOPPENTEST_DAG) process.env.KNOPPENTEST_DAG = String(Math.floor(Date.now() / 864e5));

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.js',
  globalSetup: './tests/global-setup-server.mjs',
  fullyParallel: false,
  workers: 1,
  timeout: 30000,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:' + PORT,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: {
    command: 'node tests/statische-server.mjs ' + PORT, // N-156: robuust onder belasting (was python3 -m http.server)
    url: 'http://localhost:' + PORT + '/mna.html',
    reuseExistingServer: true,
    timeout: 20000,
  },
});
