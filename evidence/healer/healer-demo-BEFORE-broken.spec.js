// Healer Agent demonstration (controlled fault, clearly labelled):
// this copy of the generated search test contains ONE deliberately broken
// locator - searchbox name "Find products" instead of the real "Search" -
// simulating a UI label change. The Healer workflow diagnoses it from the
// accessibility snapshot and patches the locator. See evidence/healer/.
const { test, expect } = require('@playwright/test');

test('healer demo: search narrows results', async ({ page }) => {
  await page.goto('/products');
  await page.getByRole('searchbox', { name: 'Find products' }).fill('keyboard');
  await expect(page.getByTestId('product-card')).toHaveCount(1);
});
