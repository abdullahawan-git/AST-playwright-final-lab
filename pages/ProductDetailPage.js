// Page Object: Product detail page
class ProductDetailPage {
  constructor(page) {
    this.page = page;
    this.name = page.locator('#pName');                          // CSS
    this.price = page.locator('#pPrice');                        // CSS
    this.quantityInput = page.locator('#qty');                   // CSS
    this.addButton = page.locator('xpath=//button[@id="addBtn"]'); // XPath
    this.addedMessage = page.locator('#addedMsg');               // CSS
    this.goToCartLink = page.getByRole('link', { name: 'Go to Cart' });
    this.backLink = page.getByRole('link', { name: /Back to Products/ });
  }
  async goto(id) { await this.page.goto(`/product?id=${id}`); }
  async addToCart(quantity) {
    if (quantity) await this.quantityInput.fill(String(quantity));
    await this.addButton.click();
  }
}
module.exports = { ProductDetailPage };
