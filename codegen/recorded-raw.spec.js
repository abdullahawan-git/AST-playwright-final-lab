const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({
    headless: false
  });
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto('http://localhost:4173/login');
  await page.getByRole('textbox', { name: 'Email' }).click();
  await page.getByRole('textbox', { name: 'Email' }).fill('customer@shoplab.test');
  await page.getByRole('textbox', { name: 'Password' }).click();
  await page.getByRole('textbox', { name: 'Password' }).fill('customer123');
  await page.getByRole('button', { name: 'Login' }).click();
  await page.getByRole('link', { name: 'Products' }).click();
  await page.close();

  // ---------------------
  await context.close();
  await browser.close();
})();