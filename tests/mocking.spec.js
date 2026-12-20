// Network interception & API mocking with page.route()
const { test, expect } = require('../fixtures/test');

test.describe('Network interception and API mocking', () => {
  test('TC-MOCK-01 mocked empty product list shows empty state @regression', async ({ page, productsPage }) => {
    await page.route('**/api/products', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
    await page.goto('/products');
    await expect(productsPage.productCards).toHaveCount(0);
    await expect(productsPage.emptyState).toBeVisible();
    await expect(productsPage.resultCount).toHaveText('0 product(s) found');
  });

  test('TC-MOCK-02 mocked server error (500) shows error message @regression', async ({ page, productsPage }) => {
    await page.route('**/api/products', (route) =>
      route.fulfill({ status: 500, contentType: 'application/json', body: '{"error":"boom"}' }));
    await page.goto('/products');
    await expect(productsPage.errorAlert).toBeVisible();
    await expect(productsPage.errorAlert).toContainText('Could not load products');
  });

  test('TC-MOCK-03 mocked custom catalogue renders mocked data @regression', async ({ page, productsPage }) => {
    const mocked = [
      { id: 101, name: 'Mocked VR Headset', category: 'Electronics', price: 45000, stock: 3, rating: 5.0, description: 'Mock' },
      { id: 102, name: 'Mocked Smart Watch', category: 'Electronics', price: 12000, stock: 9, rating: 4.9, description: 'Mock' },
    ];
    await page.route('**/api/products', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(mocked) }));
    await page.goto('/products');
    await expect(productsPage.productCards).toHaveCount(2);
    await expect(productsPage.cardByName('Mocked VR Headset')).toBeVisible();
  });

  test('TC-MOCK-04 slow API response: UI waits and then renders (auto-waiting) @regression', async ({ page, productsPage }) => {
    await page.route('**/api/products', async (route) => {
      await new Promise((r) => setTimeout(r, 1500)); // simulated slow network
      await route.continue();
    });
    await page.goto('/products');
    // Playwright auto-waits for the assertion instead of needing a fixed sleep
    await expect(productsPage.productCards.first()).toBeVisible({ timeout: 10_000 });
  });

  test('TC-MOCK-05 aborted request is handled without crashing the page @regression', async ({ page, productsPage }) => {
    await page.route('**/api/products', (route) => route.abort());
    await page.goto('/products');
    await expect(productsPage.errorAlert).toBeVisible();
    await expect(page.locator('h1')).toHaveText('Products');
  });
});
