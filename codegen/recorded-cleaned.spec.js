// Cleaned version of the Codegen recording (codegen/recorded-raw.spec.js).
// Raw recording: genuine Playwright Codegen session
//   npx playwright codegen --target javascript -o codegen/recorded-raw.spec.js http://localhost:4173/login
// Actions were performed in the Codegen browser (login, then open Products)
// and recorded by Codegen itself. This cleaned copy converts the raw script
// into a Playwright Test with assertions, following the project conventions.
const { test, expect } = require('../fixtures/test');

test.use({ storageState: { cookies: [], origins: [] } });

test('TC-CODEGEN-01 recorded login and open products @regression', async ({ page }) => {
  await page.goto('/login');
  await page.getByRole('textbox', { name: 'Email' }).click();
  await page.getByRole('textbox', { name: 'Email' }).fill('customer@shoplab.test');
  await page.getByRole('textbox', { name: 'Password' }).click();
  await page.getByRole('textbox', { name: 'Password' }).fill('customer123');
  await page.getByRole('button', { name: 'Login' }).click();
  await page.waitForURL('**/dashboard');
  await expect(page.getByTestId('welcome-heading')).toBeVisible();
  await page.getByRole('link', { name: 'Products' }).click();
  await page.waitForURL('**/products');
  await expect(page.getByTestId('product-card').first()).toBeVisible();
});
