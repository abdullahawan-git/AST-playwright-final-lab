// Runs the AI-generated tests (tests-ai-generated/) with the same settings
// as the main suite. Usage: npx playwright test -c playwright.ai.config.js
const base = require('./playwright.config.js');
module.exports = {
  ...base,
  testDir: './tests-ai-generated',
  projects: base.projects.filter((p) => ['setup', 'chromium'].includes(p.name))
    .map((p) => p.name === 'chromium' ? { ...p, testIgnore: undefined } : { ...p, testDir: './tests' }),
};
