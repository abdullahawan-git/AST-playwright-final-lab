// Cart + checkout end-to-end flows
const { test, expect } = require('../fixtures/test');

// Record video for every test in this file (evidence), not only failures
test.use({ video: 'on' });

test.describe('Cart and Checkout', () => {
  test.beforeAll(async ({ request }) => {
    await request.post('/api/test/reset');
  });
  test.afterEach(async ({ page }) => {
    await page.evaluate(() => localStorage.removeItem('shoplab_cart')).catch(() => {});
  });

  test('TC-CART-01 seeded cart totals include quantity @smoke @regression', async ({ seededCartPage, cartPage }) => {
    await cartPage.goto();
    await expect(cartPage.rows).toHaveCount(2);
    // 2 x 2500 + 1 x 900 = 5900
    await expect(cartPage.subtotal).toHaveText('Rs. 5,900');
    await expect(cartPage.total).toHaveText('Rs. 5,900');
  });

  test('TC-CART-02 quantity increase and decrease update totals @regression', async ({ seededCartPage, cartPage }) => {
    await cartPage.goto();
    await cartPage.increaseQty('Notebook Pack'); // 2x2500 + 2x900 = 6800
    await expect(cartPage.total).toHaveText('Rs. 6,800');
    await cartPage.decreaseQty('Wireless Mouse'); // 1x2500 + 2x900 = 4300
    await expect(cartPage.total).toHaveText('Rs. 4,300');
  });

  test('TC-CART-03 removing an item updates the cart @regression', async ({ seededCartPage, cartPage }) => {
    await cartPage.goto();
    await cartPage.removeItem('Notebook Pack');
    await expect(cartPage.rows).toHaveCount(1);
    await expect(cartPage.rowByName('Notebook Pack')).toBeHidden();
    await expect(cartPage.total).toHaveText('Rs. 5,000');
  });

  test('TC-CART-04 STUDENT10 discount applies 10 percent @regression', async ({ seededCartPage, cartPage }) => {
    await cartPage.goto();
    await cartPage.applyDiscount('STUDENT10');
    await expect(cartPage.discount).toHaveText('Rs. 590');
    await expect(cartPage.total).toHaveText('Rs. 5,310');
  });

  test('TC-CART-05 invalid discount code is rejected @regression', async ({ seededCartPage, cartPage }) => {
    await cartPage.goto();
    await cartPage.applyDiscount('FREEBIE');
    await expect(cartPage.discount).toHaveText('Rs. 0');
    await expect(cartPage.total).toHaveText('Rs. 5,900');
  });

  test('TC-CART-06 empty cart shows empty message @regression', async ({ page, cartPage }) => {
    await page.goto('/dashboard');
    await page.evaluate(() => localStorage.removeItem('shoplab_cart'));
    await cartPage.goto();
    await expect(cartPage.emptyMessage).toBeVisible();
  });

  test('TC-E2E-01 complete purchase: detail -> cart -> checkout -> orders @smoke', async ({
    page, productDetailPage, cartPage, checkoutPage, ordersPage,
  }) => {
    await productDetailPage.goto(2); // Mechanical Keyboard Rs. 8,500
    await expect(productDetailPage.name).toHaveText('Mechanical Keyboard');
    await productDetailPage.addToCart(1);
    await expect(productDetailPage.addedMessage).toBeVisible();
    await productDetailPage.goToCartLink.click();
    await page.waitForURL('**/cart');
    await expect(cartPage.total).toHaveText('Rs. 8,500');
    await cartPage.proceedToCheckout();
    await expect(checkoutPage.total).toHaveText('Rs. 8,500');
    await checkoutPage.fillForm({
      name: 'Muhammad Abdullah Awan', address: 'COMSATS University, Park Road',
      city: 'Islamabad', payment: 'Cash on Delivery',
    });
    await checkoutPage.placeOrder();
    await expect(checkoutPage.successMessage).toBeVisible();
    await expect(checkoutPage.successMessage).toContainText('placed successfully');
    await ordersPage.goto();
    await expect(ordersPage.heading).toBeVisible();
    await expect(ordersPage.orderCards.first()).toContainText('Mechanical Keyboard');
  });
});
