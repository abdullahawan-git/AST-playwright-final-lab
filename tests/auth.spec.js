// Authentication & session management tests
const { test, expect } = require('../fixtures/test');

// These tests start logged OUT (override the saved session)
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Authentication', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('TC-AUTH-01 valid login reaches dashboard @smoke', async ({ page, loginPage, dashboardPage }) => {
    await expect(loginPage.heading).toBeVisible();
    await loginPage.login('customer@shoplab.test', 'customer123');
    await page.waitForURL('**/dashboard');
    await expect(dashboardPage.welcomeHeading).toBeVisible();
    await expect(dashboardPage.userEmail).toHaveText('customer@shoplab.test');
  });

  test('TC-AUTH-02 invalid password shows error and stays on login @smoke @regression', async ({ page, loginPage }) => {
    await loginPage.login('customer@shoplab.test', 'wrongpass');
    await expect(loginPage.errorAlert).toBeVisible();
    await expect(loginPage.errorAlert).toHaveText('Invalid email or password');
    await expect(page).toHaveURL(/\/login/);
  });

  test('TC-AUTH-03 unknown user is rejected @regression', async ({ loginPage }) => {
    await loginPage.login('nobody@shoplab.test', 'customer123');
    await expect(loginPage.errorAlert).toBeVisible();
  });

  test('TC-AUTH-04 unauthenticated visit to dashboard redirects to login @regression', async ({ page }) => {
    await page.goto('/dashboard');
    await page.waitForURL('**/login');
    await expect(page.locator('#loginBtn')).toBeVisible();
  });

  test('TC-AUTH-05 remember-me checkbox can be checked @regression', async ({ loginPage }) => {
    await loginPage.rememberCheckbox.check();
    await expect(loginPage.rememberCheckbox).toBeChecked();
    await loginPage.rememberCheckbox.uncheck();
    await expect(loginPage.rememberCheckbox).not.toBeChecked();
  });
});

test.describe('Session management (saved storageState)', () => {
  test('TC-AUTH-06 saved session opens dashboard without login form @smoke', async ({ browser }) => {
    const context = await browser.newContext({ storageState: '.auth/customer.json' });
    const page = await context.newPage();
    await page.goto('/dashboard');
    await expect(page.getByTestId('welcome-heading')).toBeVisible();
    await expect(page.locator('#loginBtn')).toBeHidden();
    await context.close();
  });

  test('TC-AUTH-07 logout ends session and protected page redirects @regression', async ({ browser }) => {
    const context = await browser.newContext({ storageState: '.auth/customer.json' });
    const page = await context.newPage();
    await page.goto('/dashboard');
    await page.locator('xpath=//button[text()="Logout"]').click(); // XPath locator
    await page.waitForURL('**/login');
    await page.goto('/orders');
    await page.waitForURL('**/login');
    await context.close();
  });
});
