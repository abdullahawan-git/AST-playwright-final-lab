// Page Object: Cart page
class CartPage {
  constructor(page) {
    this.page = page;
    this.rows = page.getByTestId('cart-row');
    this.emptyMessage = page.getByTestId('empty-cart');
    this.subtotal = page.getByTestId('cart-subtotal');
    this.discount = page.getByTestId('cart-discount');
    this.total = page.getByTestId('cart-total');
    this.discountInput = page.locator('#discount');              // CSS
    this.applyDiscountButton = page.locator('#applyDiscount');   // CSS
    this.checkoutButton = page.locator('xpath=//a[@id="checkoutBtn"]'); // XPath
  }
  async goto() { await this.page.goto('/cart'); }
  rowByName(name) {
    return this.page.locator(`xpath=//tr[@data-testid="cart-row"][.//td[contains(@class,"cart-item-name") and text()="${name}"]]`);
  }
  async increaseQty(name) { await this.rowByName(name).locator('button.qty-inc').click(); }
  async decreaseQty(name) { await this.rowByName(name).locator('button.qty-dec').click(); }
  async removeItem(name) { await this.rowByName(name).locator('button.remove-item').click(); }
  async applyDiscount(code) {
    await this.discountInput.fill(code);
    await this.applyDiscountButton.click();
  }
  async proceedToCheckout() {
    await this.checkoutButton.click();
    await this.page.waitForURL('**/checkout');
  }
}
module.exports = { CartPage };
