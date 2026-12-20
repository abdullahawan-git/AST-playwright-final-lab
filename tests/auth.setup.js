// Authentication setup project: log in ONCE and save the session (storageState).
// All authenticated projects reuse .auth/customer.json instead of logging in per test.
const { test: setup, expect } = require('@playwright/test');
const fs = require('fs');

setup('authenticate as customer and save session', async ({ page }) => {
  fs.mkdirSync('.auth', { recursive: true });
  await page.goto('/login');
  await page.locator('#email').fill('customer@shoplab.test');
  await page.locator('#password').fill('customer123');
  await page.getByRole('button', { name: 'Login' }).click();
  await page.waitForURL('**/dashboard');
  await expect(page.getByTestId('welcome-heading')).toBeVisible();
  await page.context().storageState({ path: '.auth/customer.json' });
});
