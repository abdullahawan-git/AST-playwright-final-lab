// Data-driven testing: same test logic executed over JSON and CSV data sets
const { test, expect } = require('../fixtures/test');
const fs = require('fs');
const path = require('path');
const users = require('../test-data/users.json');
const newProducts = require('../test-data/products.json');

test.describe('Data-driven login (users.json)', () => {
  test.use({ storageState: { cookies: [], origins: [] } });
  for (const user of users) {
    test(`TC-DATA-LOGIN ${user.case} @regression`, async ({ page, loginPage }) => {
      await loginPage.goto();
      await loginPage.login(user.email, user.password);
      if (user.shouldPass) {
        await page.waitForURL('**/dashboard');
        await expect(page.getByTestId('welcome-heading')).toBeVisible();
      } else {
        await expect(loginPage.errorAlert).toBeVisible();
        await expect(page).toHaveURL(/\/login/);
      }
    });
  }
});

// Parse CSV test data (searches.csv) into rows
const csvPath = path.join(__dirname, '..', 'test-data', 'searches.csv');
const [header, ...lines] = fs.readFileSync(csvPath, 'utf8').trim().split('\n');
const keys = header.split(',');
const searches = lines.map((line) => {
  const values = line.split(',');
  return Object.fromEntries(keys.map((k, i) => [k, values[i] || '']));
});

test.describe('Data-driven search (searches.csv)', () => {
  test.beforeAll(async ({ request }) => { await request.post('/api/test/reset'); });
  for (const row of searches) {
    test(`TC-DATA-SEARCH "${row.term}" -> ${row.expectedCount} result(s) @regression`, async ({ productsPage }) => {
      await productsPage.goto();
      await productsPage.search(row.term);
      await expect(productsPage.productCards).toHaveCount(Number(row.expectedCount));
      if (row.firstResult) {
        await expect(productsPage.productNames.first()).toHaveText(row.firstResult);
      } else {
        await expect(productsPage.emptyState).toBeVisible();
      }
    });
  }
});

test.describe('Data-driven API product creation (products.json)', () => {
  for (const product of newProducts) {
    test(`TC-DATA-API create "${product.name}" @api`, async ({ apiClient }) => {
      const res = await apiClient.post('/api/products', { data: product });
      expect(res.status()).toBe(201);
      const created = await res.json();
      expect(created).toMatchObject(product);
      await apiClient.delete(`/api/products/${created.id}`); // cleanup
    });
  }
});
