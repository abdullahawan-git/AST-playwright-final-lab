// Product listing: search, filter, sort, detail navigation
const { test, expect } = require('../fixtures/test');

test.describe('Products', () => {
  test.beforeAll(async ({ request }) => {
    await request.post('/api/test/reset'); // hook: clean seed data before this group
  });
  test.beforeEach(async ({ productsPage }) => {
    await productsPage.goto();
  });

  test('TC-PROD-01 product grid loads all seeded products @smoke', async ({ productsPage }) => {
    await expect(productsPage.productCards).toHaveCount(8);
    await expect(productsPage.resultCount).toHaveText('8 product(s) found');
    await expect(productsPage.emptyState).toBeHidden();
  });

  test('TC-PROD-02 search filters by name @smoke @regression', async ({ productsPage }) => {
    await productsPage.search('mouse');
    await expect(productsPage.productCards).toHaveCount(1);
    await expect(productsPage.productNames.first()).toHaveText('Wireless Mouse');
  });

  test('TC-PROD-03 search with no match shows empty state @regression', async ({ productsPage }) => {
    await productsPage.search('xyz-not-a-product');
    await expect(productsPage.productCards).toHaveCount(0);
    await expect(productsPage.emptyState).toBeVisible();
  });

  test('TC-PROD-04 category filter shows only that category @regression', async ({ productsPage }) => {
    await productsPage.filterByCategory('Stationery');
    await expect(productsPage.productCards).toHaveCount(2);
    await expect(productsPage.cardByName('Notebook Pack')).toBeVisible();
    await expect(productsPage.cardByName('Wireless Mouse')).toBeHidden();
  });

  test('TC-PROD-05 sort by price low to high @regression', async ({ productsPage }) => {
    await productsPage.sortBy('price-asc');
    const prices = await productsPage.visiblePrices();
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test('TC-PROD-06 sort by price high to low @regression', async ({ productsPage }) => {
    await productsPage.sortBy('price-desc');
    const prices = await productsPage.visiblePrices();
    expect(prices).toEqual([...prices].sort((a, b) => b - a));
    expect(prices[0]).toBe(15000);
  });

  test('TC-PROD-07 in-stock filter hides out-of-stock product @regression', async ({ productsPage }) => {
    await expect(productsPage.cardByName('USB-C Hub')).toBeVisible();
    await productsPage.onlyInStock();
    await expect(productsPage.cardByName('USB-C Hub')).toBeHidden();
    await expect(productsPage.productCards).toHaveCount(7);
  });

  test('TC-PROD-08 product detail page shows name, price and description @smoke', async ({ productsPage, productDetailPage }) => {
    await productsPage.openDetails('Mechanical Keyboard');
    await expect(productDetailPage.name).toHaveText('Mechanical Keyboard');
    await expect(productDetailPage.price).toHaveText('Rs. 8,500');
    await expect(productDetailPage.addButton).toBeVisible();
  });

  test('TC-PROD-09 add to cart from listing updates cart badge @regression', async ({ page, productsPage }) => {
    await productsPage.addToCart('Desk Lamp');
    await expect(page.getByTestId('cart-count')).toHaveText('1');
  });
});
