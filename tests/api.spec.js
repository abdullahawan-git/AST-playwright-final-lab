// API testing with Playwright request context: GET, POST, PUT, PATCH, DELETE
const { test, expect } = require('../fixtures/test');

test.describe('Products API', () => {
  test.beforeAll(async ({ request }) => {
    await request.post('/api/test/reset');
  });

  test('TC-API-01 GET /api/products returns seeded list @api @smoke', async ({ request }) => {
    const res = await request.get('/api/products');
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body).toHaveLength(8);
    expect(body[0]).toMatchObject({ id: 1, name: 'Wireless Mouse', price: 2500 });
  });

  test('TC-API-02 GET /api/products/:id returns one product @api', async ({ request }) => {
    const res = await request.get('/api/products/8');
    expect(res.status()).toBe(200);
    expect((await res.json()).name).toBe('Noise-Cancel Headphones');
  });

  test('TC-API-03 GET unknown product returns 404 @api @regression', async ({ request }) => {
    const res = await request.get('/api/products/9999');
    expect(res.status()).toBe(404);
    expect((await res.json()).error).toBe('Product not found');
  });

  test('TC-API-04 POST creates a product (201) @api', async ({ apiClient }) => {
    const res = await apiClient.post('/api/products', {
      data: { name: 'Webcam HD', category: 'Electronics', price: 6500, stock: 20 },
    });
    expect(res.status()).toBe(201);
    const created = await res.json();
    expect(created.id).toBeGreaterThan(8);
    expect(created.name).toBe('Webcam HD');
    await apiClient.delete(`/api/products/${created.id}`); // cleanup
  });

  test('TC-API-05 POST without authentication returns 401 @api @regression', async ({ playwright, baseURL }) => {
    const anon = await playwright.request.newContext({ baseURL, storageState: undefined });
    const res = await anon.post('/api/products', { data: { name: 'X', price: 100 } });
    expect(res.status()).toBe(401);
    await anon.dispose();
  });

  test('TC-API-06 POST with missing fields returns 400 @api @regression', async ({ apiClient }) => {
    const res = await apiClient.post('/api/products', { data: { category: 'Electronics' } });
    expect(res.status()).toBe(400);
  });

  test('TC-API-07 PUT fully updates a product @api', async ({ apiClient }) => {
    const created = await (await apiClient.post('/api/products', {
      data: { name: 'Temp Product', category: 'Accessories', price: 1000, stock: 5 },
    })).json();
    const res = await apiClient.put(`/api/products/${created.id}`, {
      data: { name: 'Temp Product V2', category: 'Accessories', price: 1200, stock: 7, rating: 4.7, description: 'Updated' },
    });
    expect(res.status()).toBe(200);
    const updated = await res.json();
    expect(updated).toMatchObject({ name: 'Temp Product V2', price: 1200, stock: 7 });
    await apiClient.delete(`/api/products/${created.id}`); // cleanup
  });

  test('TC-API-08 PATCH partially updates price only @api', async ({ apiClient }) => {
    const res = await apiClient.patch('/api/products/1', { data: { price: 2700 } });
    expect(res.status()).toBe(200);
    const updated = await res.json();
    expect(updated.price).toBe(2700);
    expect(updated.name).toBe('Wireless Mouse'); // unchanged fields preserved
    await apiClient.patch('/api/products/1', { data: { price: 2500 } }); // restore
  });

  test('TC-API-09 DELETE removes a product, then GET returns 404 @api', async ({ apiClient }) => {
    const created = await (await apiClient.post('/api/products', {
      data: { name: 'Disposable Product', category: 'Stationery', price: 100, stock: 1 },
    })).json();
    const del = await apiClient.delete(`/api/products/${created.id}`);
    expect(del.status()).toBe(200);
    expect((await del.json()).deleted).toBe(true);
    const after = await apiClient.get(`/api/products/${created.id}`);
    expect(after.status()).toBe(404);
  });

  test('TC-API-10 login API rejects bad credentials with 401 @api @regression', async ({ request }) => {
    const res = await request.post('/api/auth/login', {
      data: { email: 'customer@shoplab.test', password: 'bad' },
    });
    expect(res.status()).toBe(401);
  });
});
