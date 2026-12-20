// Page Object: Dashboard page
class DashboardPage {
  constructor(page) {
    this.page = page;
    this.welcomeHeading = page.getByTestId('welcome-heading');
    this.promoBanner = page.getByTestId('promo-banner');
    this.hidePromoButton = page.locator('#hidePromo');           // CSS
    this.statProducts = page.getByTestId('stat-products');
    this.statOrders = page.getByTestId('stat-orders');
    this.userEmail = page.getByTestId('user-email');
    this.logoutButton = page.locator('xpath=//button[text()="Logout"]'); // XPath
    this.productsLink = page.getByRole('link', { name: 'Products' });
    this.cartCount = page.getByTestId('cart-count');
  }
  async goto() { await this.page.goto('/dashboard'); }
  async hidePromo() { await this.hidePromoButton.click(); }
  async logout() {
    await this.logoutButton.click();
    await this.page.waitForURL('**/login');
  }
}
module.exports = { DashboardPage };
