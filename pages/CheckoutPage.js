// Page Object: Checkout page
class CheckoutPage {
  constructor(page) {
    this.page = page;
    this.total = page.getByTestId('checkout-total');
    this.fullNameInput = page.locator('#fullName');              // CSS
    this.addressInput = page.locator('#address');                // CSS
    this.citySelect = page.locator('#city');                     // CSS
    this.cardRadio = page.locator('input[name="payment"][value="Card"]'); // CSS attribute
    this.codRadio = page.locator('xpath=//input[@name="payment" and @value="Cash on Delivery"]'); // XPath
    this.placeOrderButton = page.locator('#placeOrderBtn');      // CSS
    this.successMessage = page.getByTestId('order-success');
  }
  async goto() { await this.page.goto('/checkout'); }
  async fillForm({ name, address, city, payment }) {
    await this.fullNameInput.fill(name);
    await this.addressInput.fill(address);
    if (city) await this.citySelect.selectOption(city);
    if (payment === 'Card') await this.cardRadio.check();
    if (payment === 'Cash on Delivery') await this.codRadio.check();
  }
  async placeOrder() {
    await Promise.all([
      this.page.waitForResponse((r) => r.url().includes('/api/orders') && r.request().method() === 'POST'),
      this.placeOrderButton.click(),
    ]);
  }
}
module.exports = { CheckoutPage };
