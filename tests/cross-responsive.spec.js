// Cross-browser (@cross: Firefox/WebKit/Chromium) and responsive (@responsive: tablet/mobile) subsets
const { test, expect } = require('../fixtures/test');

test.describe('Cross-browser checks', () => {
  test.beforeAll(async ({ request }) => { await request.post('/api/test/reset'); });
  test('TC-XB-01 login page renders and login works in this browser @cross', async ({ page, loginPage }) => {
    const context = await page.context().browser().newContext();
    const fresh = await context.newPage();
    await fresh.goto('/login');
    await fresh.locator('#email').fill('customer@shoplab.test');
    await fresh.locator('#password').fill('customer123');
    await fresh.getByRole('button', { name: 'Login' }).click();
    await fresh.waitForURL('**/dashboard');
    await expect(fresh.getByTestId('welcome-heading')).toBeVisible();
    await context.close();
  });

  test('TC-XB-02 products grid and search work in this browser @cross', async ({ productsPage }) => {
    await productsPage.goto();
    await expect(productsPage.productCards).toHaveCount(8);
    await productsPage.search('headphones');
    await expect(productsPage.productCards).toHaveCount(1);
  });

  test('TC-XB-03 add to cart works in this browser @cross', async ({ page, productsPage }) => {
    await productsPage.goto();
    await productsPage.addToCart('Gel Pens (Box of 12)');
    await expect(page.getByTestId('cart-count')).toHaveText('1');
  });
});

test.describe('Responsive design checks', () => {
  test('TC-RESP-01 layout fits viewport without horizontal scroll @responsive', async ({ page, productsPage }) => {
    await productsPage.goto();
    await expect(productsPage.productCards.first()).toBeVisible();
    const overflow = await page.evaluate(() =>
      document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test('TC-RESP-02 navigation and search remain usable on small screens @responsive', async ({ page, productsPage }) => {
    await productsPage.goto();
    await expect(page.getByRole('link', { name: 'Products' })).toBeVisible();
    await productsPage.search('mouse');
    await expect(productsPage.productCards).toHaveCount(1);
  });

  test('TC-RESP-03 login form fits small screens @responsive', async ({ page }) => {
    const context = await page.context().browser().newContext({
      viewport: page.viewportSize(),
    });
    const fresh = await context.newPage();
    await fresh.goto('/login');
    await expect(fresh.locator('#loginBtn')).toBeVisible();
    const overflow = await fresh.evaluate(() =>
      document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
    await context.close();
  });
});
