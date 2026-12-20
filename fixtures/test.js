// Custom fixtures built on Playwright's built-in fixtures (page, request, browser).
// Tests import { test, expect } from here instead of @playwright/test.
const base = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { DashboardPage } = require('../pages/DashboardPage');
const { ProductsPage } = require('../pages/ProductsPage');
const { ProductDetailPage } = require('../pages/ProductDetailPage');
const { CartPage } = require('../pages/CartPage');
const { CheckoutPage } = require('../pages/CheckoutPage');
const { OrdersPage } = require('../pages/OrdersPage');

const test = base.test.extend({
  // Page Object fixtures
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  dashboardPage: async ({ page }, use) => use(new DashboardPage(page)),
  productsPage: async ({ page }, use) => use(new ProductsPage(page)),
  productDetailPage: async ({ page }, use) => use(new ProductDetailPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
  ordersPage: async ({ page }, use) => use(new OrdersPage(page)),

  // Custom fixture: a page already authenticated via saved storageState.
  // (The chromium project loads .auth/customer.json created by auth.setup.js.)
  authenticatedPage: async ({ page }, use) => {
    await page.goto('/dashboard');
    await use(page);
  },

  // Custom fixture: cart pre-seeded with 2x Wireless Mouse + 1x Notebook Pack.
  seededCartPage: async ({ page }, use) => {
    await page.addInitScript(() => {
      localStorage.setItem('shoplab_cart', JSON.stringify([
        { id: 1, name: 'Wireless Mouse', price: 2500, qty: 2 },
        { id: 5, name: 'Notebook Pack', price: 900, qty: 1 },
      ]));
    });
    await use(page);
  },

  // Custom fixture: API client authenticated as admin (for CRUD tests).
  apiClient: async ({ playwright, baseURL }, use) => {
    const ctx = await playwright.request.newContext({ baseURL });
    const login = await ctx.post('/api/auth/login', {
      data: { email: 'admin@shoplab.test', password: 'admin123' },
    });
    if (!login.ok()) throw new Error('apiClient login failed: ' + login.status());
    await use(ctx);
    await ctx.dispose();
  },
});

module.exports = { test, expect: base.expect };
