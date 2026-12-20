// Visual regression testing with screenshot comparison (toHaveScreenshot)
// Baselines are generated on first run (--update-snapshots) and compared afterwards.
const { test, expect } = require('../fixtures/test');

test.describe('Visual regression', () => {
  test.beforeAll(async ({ request }) => { await request.post('/api/test/reset'); });

  test('TC-VIS-01 login page visual baseline', async ({ page }) => {
    const context = await page.context().browser().newContext();
    const fresh = await context.newPage();
    await fresh.goto('/login');
    await expect(fresh.locator('.card')).toHaveScreenshot('login-card.png');
    await context.close();
  });

  test('TC-VIS-02 dashboard visual baseline', async ({ dashboardPage }) => {
    await dashboardPage.goto();
    await expect(dashboardPage.statProducts).toHaveText('8');
    await expect(dashboardPage.page).toHaveScreenshot('dashboard.png', { fullPage: true });
  });

  test('TC-VIS-03 products page visual baseline', async ({ productsPage }) => {
    await productsPage.goto();
    await expect(productsPage.productCards).toHaveCount(8);
    await expect(productsPage.page).toHaveScreenshot('products.png', { fullPage: true });
  });
});
