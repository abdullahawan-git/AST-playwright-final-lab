// Runs the controlled-fault Healer demonstration in tests-healer/.
const base = require('./playwright.config.js');
module.exports = {
  ...base,
  testDir: './tests-healer',
  projects: base.projects.filter((p) => ['setup', 'chromium'].includes(p.name))
    .map((p) => p.name === 'chromium' ? { ...p, testIgnore: undefined } : { ...p, testDir: './tests' }),
};
