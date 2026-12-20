// Page Object: Products listing page (search / filter / sort)
class ProductsPage {
  constructor(page) {
    this.page = page;
    this.searchInput = page.locator('#search');                  // CSS
    this.categorySelect = page.locator('#category');             // CSS
    this.sortSelect = page.locator('#sort');                     // CSS
    this.inStockCheckbox = page.locator('#inStock');             // CSS
    this.productCards = page.getByTestId('product-card');
    this.productNames = page.locator('.product-card .product-name'); // CSS descendant
    this.resultCount = page.getByTestId('result-count');
    this.emptyState = page.getByTestId('empty-state');
    this.errorAlert = page.locator('#productsError');            // CSS
  }
  async goto() {
    await Promise.all([
      this.page.waitForResponse((r) => r.url().includes('/api/products') && r.request().method() === 'GET'),
      this.page.goto('/products'),
    ]);
  }
  async search(text) { await this.searchInput.fill(text); }
  async filterByCategory(category) { await this.categorySelect.selectOption(category); }
  async sortBy(value) { await this.sortSelect.selectOption(value); }
  async onlyInStock() { await this.inStockCheckbox.check(); }
  cardByName(name) {
    return this.page.locator(`xpath=//div[@data-testid="product-card"][.//h3[text()="${name}"]]`); // XPath
  }
  async addToCart(name) {
    await this.cardByName(name).locator('button.add-to-cart').click(); // CSS inside XPath card
  }
  async openDetails(name) {
    await this.cardByName(name).getByRole('link', { name: 'View Details' }).click();
    await this.page.waitForURL('**/product?id=*');
  }
  async visiblePrices() {
    const texts = await this.page.locator('.product-card .price').allTextContents();
    return texts.map((t) => Number(t.replace(/[^0-9]/g, '')));
  }
}
module.exports = { ProductsPage };
