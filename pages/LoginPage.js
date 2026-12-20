// Page Object: Login page. Locators live here; tests call actions only.
class LoginPage {
  constructor(page) {
    this.page = page;
    this.emailInput = page.locator('#email');                    // CSS selector
    this.passwordInput = page.locator('#password');              // CSS selector
    this.rememberCheckbox = page.locator('#remember');           // CSS selector
    this.loginButton = page.getByRole('button', { name: 'Login' });
    this.errorAlert = page.locator('#loginError');               // CSS selector
    this.heading = page.locator('xpath=//h1[contains(text(),"Login to ShopLab Pro")]'); // XPath
  }
  async goto() { await this.page.goto('/login'); }
  async login(email, password) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await Promise.all([
      this.page.waitForResponse((r) => r.url().includes('/api/auth/login')),
      this.loginButton.click(),
    ]);
  }
}
module.exports = { LoginPage };
