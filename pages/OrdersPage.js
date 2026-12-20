// Page Object: Orders page
class OrdersPage {
  constructor(page) {
    this.page = page;
    this.orderCards = page.getByTestId('order-card');
    this.noOrdersMessage = page.getByTestId('no-orders');
    this.heading = page.locator('xpath=//h1[text()="My Orders"]'); // XPath
  }
  async goto() { await this.page.goto('/orders'); }
}
module.exports = { OrdersPage };
