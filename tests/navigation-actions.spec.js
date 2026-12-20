// Navigation, actions (hover/keyboard/check/select), assertions, hooks
const { test, expect } = require('../fixtures/test');

test.describe('Navigation and user actions', () => {
  test.beforeAll(async ({ request }) => { await request.post('/api/test/reset'); });

  test.beforeEach(async ({ page }) => {
    await page.evaluate(() => localStorage.removeItem('shoplab_cart')).catch(() => {});
  });

  test('TC-NAV-01 goto, back, forward and reload navigation @smoke @regression', async ({ page, dashboardPage, productsPage }) => {
    await dashboardPage.goto();
    await expect(dashboardPage.welcomeHeading).toBeVisible();
    await dashboardPage.productsLink.click();
    await page.waitForURL('**/products');
    await expect(productsPage.productCards.first()).toBeVisible();
    await page.goBack();
    await page.waitForURL('**/dashboard');
    await page.goForward();
    await page.waitForURL('**/products');
    await page.reload();
    await expect(productsPage.productCards.first()).toBeVisible();
  });

  test('TC-ACT-01 promo banner can be hidden (toBeVisible -> toBeHidden) @regression', async ({ dashboardPage }) => {
    await dashboardPage.goto();
    await expect(dashboardPage.promoBanner).toBeVisible();
    await dashboardPage.hidePromo();
    await expect(dashboardPage.promoBanner).toBeHidden();
  });

  test('TC-ACT-02 keyboard typing and Enter in search box @regression', async ({ page, productsPage }) => {
    await productsPage.goto();
    await productsPage.searchInput.click();
    await page.keyboard.type('lamp');
    await expect(productsPage.productCards).toHaveCount(1);
    await page.keyboard.press('Control+A');
    await page.keyboard.press('Backspace');
    await expect(productsPage.productCards).toHaveCount(8);
  });

  test('TC-ACT-03 hover over a product card and read its price @regression', async ({ productsPage }) => {
    await productsPage.goto();
    const card = productsPage.cardByName('Laptop Stand');
    await card.hover();
    await expect(card.locator('.price')).toHaveText('Rs. 3,200');
  });

  test('TC-ACT-04 dashboard statistics match seeded data @smoke', async ({ dashboardPage }) => {
    await dashboardPage.goto();
    await expect(dashboardPage.statProducts).toHaveText('8');
    await expect(dashboardPage.userEmail).toHaveText('customer@shoplab.test');
  });

  test('TC-ACT-05 admin can add a product through the UI @regression', async ({ page, request }) => {
    await page.goto('/admin');
    await page.locator('#newName').fill('UI Added Speaker');
    await page.locator('#newCategory').selectOption('Electronics');
    await page.locator('#newPrice').fill('5500');
    await page.locator('#newStock').fill('12');
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/products') && r.request().method() === 'POST'),
      page.getByRole('button', { name: 'Add Product' }).click(),
    ]);
    await expect(page.locator('#adminMsg')).toContainText('UI Added Speaker');
    await expect(page.locator('.admin-name', { hasText: 'UI Added Speaker' })).toBeVisible();
    await request.post('/api/test/reset'); // cleanup for later groups
  });
});
