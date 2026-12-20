// Captures organized, genuine evidence screenshots by driving ShopLab Pro
// with Playwright (Chromium / Firefox / WebKit / tablet / mobile viewports).
// Prerequisite: app running on http://localhost:4173 (npm start)
const fs = require('fs');
const path = require('path');
const { chromium, firefox, webkit, devices, request } = require('@playwright/test');

const BASE = 'http://localhost:4173';
const OUT = path.join(__dirname, '..', 'evidence', 'screenshots');
const shot = async (page, folder, name) => {
  const dir = path.join(OUT, folder);
  fs.mkdirSync(dir, { recursive: true });
  await page.screenshot({ path: path.join(dir, name), fullPage: false });
  console.log('captured', folder + '/' + name);
};

(async () => {
  const api = await request.newContext({ baseURL: BASE });
  await api.post('/api/test/reset');

  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  // --- Login (positive + negative) ---
  await page.goto(BASE + '/login');
  await shot(page, 'app', '01-login-page.png');
  await page.locator('#email').fill('customer@shoplab.test');
  await page.locator('#password').fill('wrongpass');
  await page.getByRole('button', { name: 'Login' }).click();
  await page.locator('#loginError').waitFor({ state: 'visible' });
  await shot(page, 'app', '02-login-negative-error.png');
  await page.locator('#password').fill('customer123');
  await page.getByRole('button', { name: 'Login' }).click();
  await page.waitForURL('**/dashboard');
  await page.getByTestId('stat-products').waitFor();
  await shot(page, 'app', '03-dashboard.png');

  // --- Products / search / detail ---
  await page.goto(BASE + '/products');
  await page.getByTestId('product-card').first().waitFor();
  await shot(page, 'app', '04-products-list.png');
  await page.locator('#search').fill('keyboard');
  await page.waitForFunction(() => document.querySelectorAll('[data-testid="product-card"]').length === 1);
  await shot(page, 'app', '05-products-search-filter.png');
  await page.goto(BASE + '/product?id=2');
  await page.locator('#pName').waitFor();
  await shot(page, 'app', '06-product-detail.png');
  await page.locator('#qty').fill('1');
  await page.locator('#addBtn').click();
  await page.locator('#addedMsg').waitFor({ state: 'visible' });
  await shot(page, 'app', '07-product-added-to-cart.png');

  // --- Cart / checkout / orders ---
  await page.goto(BASE + '/cart');
  await shot(page, 'app', '08-cart.png');
  await page.locator('#discount').fill('STUDENT10');
  await page.locator('#applyDiscount').click();
  await shot(page, 'app', '09-cart-discount-applied.png');
  await page.locator('#checkoutBtn').click();
  await page.waitForURL('**/checkout');
  await page.locator('#fullName').fill('Muhammad Abdullah Awan');
  await page.locator('#address').fill('COMSATS University, Park Road');
  await shot(page, 'app', '10-checkout-form.png');
  await page.locator('#placeOrderBtn').click();
  await page.getByTestId('order-success').waitFor({ state: 'visible' });
  await shot(page, 'app', '11-order-placed-success.png');
  await page.goto(BASE + '/orders');
  await page.getByTestId('order-card').first().waitFor();
  await shot(page, 'app', '12-orders-list.png');
  await page.goto(BASE + '/admin');
  await page.getByTestId('admin-row').first().waitFor();
  await shot(page, 'app', '13-admin-product-management.png');

  // --- Mocking states ---
  const mockPage = await context.newPage();
  await mockPage.route('**/api/products', (route) =>
    route.fulfill({ status: 500, contentType: 'application/json', body: '{"error":"boom"}' }));
  await mockPage.goto(BASE + '/products');
  await mockPage.locator('#productsError').waitFor({ state: 'visible' });
  await shot(mockPage, 'mocking', '14-mocked-api-error-500.png');
  await mockPage.unroute('**/api/products');
  await mockPage.route('**/api/products', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  await mockPage.goto(BASE + '/products');
  await mockPage.getByTestId('empty-state').waitFor({ state: 'visible' });
  await shot(mockPage, 'mocking', '15-mocked-empty-catalogue.png');
  await mockPage.close();

  // --- Responsive: tablet + mobile (same authenticated context state) ---
  const state = await context.storageState();
  const tablet = await browser.newContext({ ...devices['iPad (gen 7)'], storageState: state });
  const tabletPage = await tablet.newPage();
  await tabletPage.goto(BASE + '/products');
  await tabletPage.getByTestId('product-card').first().waitFor();
  await shot(tabletPage, 'responsive', '16-tablet-products.png');
  await tablet.close();

  const mobile = await browser.newContext({ ...devices['Pixel 7'], storageState: state });
  const mobilePage = await mobile.newPage();
  await mobilePage.goto(BASE + '/products');
  await mobilePage.getByTestId('product-card').first().waitFor();
  await shot(mobilePage, 'responsive', '17-mobile-products.png');
  await mobilePage.goto(BASE + '/dashboard');
  await shot(mobilePage, 'responsive', '18-mobile-dashboard.png');
  await mobile.close();
  await browser.close();

  // --- Cross-browser: Firefox + WebKit dashboard ---
  for (const [name, engine] of [['firefox', firefox], ['webkit', webkit]]) {
    const b = await engine.launch();
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage();
    await p.goto(BASE + '/login');
    await p.locator('#email').fill('customer@shoplab.test');
    await p.locator('#password').fill('customer123');
    await p.getByRole('button', { name: 'Login' }).click();
    await p.waitForURL('**/dashboard');
    await p.goto(BASE + '/products');
    await p.getByTestId('product-card').first().waitFor();
    await shot(p, 'cross-browser', `19-${name}-products.png`);
    await b.close();
  }

  await api.post('/api/test/reset');
  console.log('Evidence capture complete.');
})().catch((err) => { console.error(err); process.exit(1); });
