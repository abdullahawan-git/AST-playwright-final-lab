// ShopLab Pro - local e-commerce application under test (AUT)
// AST Final Lab Project (Playwright). Node built-in http server, no dependencies.
// Run: node app/server.js   ->  http://localhost:4173
const http = require('http');
const crypto = require('crypto');

const PORT = process.env.PORT || 4173;

// ---------------- In-memory database (reset via POST /api/test/reset) ----------------
const USERS = [
  { id: 1, name: 'Admin User', email: 'admin@shoplab.test', password: 'admin123', role: 'admin' },
  { id: 2, name: 'Abdullah Customer', email: 'customer@shoplab.test', password: 'customer123', role: 'customer' },
];
const SEED_PRODUCTS = [
  { id: 1, name: 'Wireless Mouse', category: 'Electronics', price: 2500, stock: 40, rating: 4.5, description: 'Ergonomic wireless mouse with silent clicks.' },
  { id: 2, name: 'Mechanical Keyboard', category: 'Electronics', price: 8500, stock: 25, rating: 4.8, description: 'Hot-swappable mechanical keyboard, RGB backlight.' },
  { id: 3, name: 'Laptop Stand', category: 'Accessories', price: 3200, stock: 60, rating: 4.3, description: 'Aluminium adjustable laptop stand.' },
  { id: 4, name: 'USB-C Hub', category: 'Electronics', price: 4500, stock: 0, rating: 4.1, description: '7-in-1 USB-C hub with HDMI and card reader.' },
  { id: 5, name: 'Notebook Pack', category: 'Stationery', price: 900, stock: 200, rating: 4.6, description: 'Pack of 3 ruled notebooks, 200 pages each.' },
  { id: 6, name: 'Gel Pens (Box of 12)', category: 'Stationery', price: 600, stock: 150, rating: 4.4, description: 'Smooth gel pens, assorted colours.' },
  { id: 7, name: 'Desk Lamp', category: 'Accessories', price: 3800, stock: 35, rating: 4.2, description: 'LED desk lamp with 3 brightness levels.' },
  { id: 8, name: 'Noise-Cancel Headphones', category: 'Electronics', price: 15000, stock: 15, rating: 4.9, description: 'Over-ear headphones with active noise cancellation.' },
];
let products, orders, nextProductId, nextOrderId;
const sessions = new Map(); // sessions survive test resets so saved storageState stays valid
function resetDb() {
  products = JSON.parse(JSON.stringify(SEED_PRODUCTS));
  orders = [];
  nextProductId = 9;
  nextOrderId = 1001;
}
resetDb();

// ---------------- Helpers ----------------
function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(body);
}
function readBody(req) {
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (c) => (data += c));
    req.on('end', () => {
      try { resolve(data ? JSON.parse(data) : {}); } catch { resolve({}); }
    });
  });
}
function sessionUser(req) {
  const cookie = req.headers.cookie || '';
  const match = cookie.match(/shoplab_session=([^;]+)/);
  if (!match) return null;
  const userId = sessions.get(match[1]);
  return USERS.find((u) => u.id === userId) || null;
}
const money = (n) => 'Rs. ' + Number(n).toLocaleString('en-PK');

// ---------------- HTML shell ----------------
function layout(title, bodyHtml, script) {
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} | ShopLab Pro</title>
<style>
  *{box-sizing:border-box} body{font-family:Arial,Helvetica,sans-serif;margin:0;background:#f4f6fb;color:#1c2430}
  header{background:#1f3a93;color:#fff;padding:12px 20px;display:flex;flex-wrap:wrap;gap:14px;align-items:center}
  header .logo{font-size:22px;font-weight:bold;margin-right:10px}
  header nav{display:flex;gap:14px;flex-wrap:wrap} header a{color:#fff;text-decoration:none;font-weight:bold}
  header a:hover{text-decoration:underline} .spacer{flex:1}
  main{max-width:1080px;margin:24px auto;padding:0 16px}
  .card{background:#fff;border-radius:10px;padding:20px;box-shadow:0 2px 8px rgba(0,0,0,.08);margin-bottom:18px}
  .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:16px}
  .product-card{background:#fff;border-radius:10px;padding:16px;box-shadow:0 2px 8px rgba(0,0,0,.08)}
  .price{font-size:19px;font-weight:bold;color:#1f3a93}
  button,.btn{background:#1f3a93;color:#fff;border:0;border-radius:6px;padding:9px 16px;cursor:pointer;font-size:15px;text-decoration:none;display:inline-block}
  button:hover,.btn:hover{background:#162c70} button.secondary{background:#e8ecf7;color:#1f3a93}
  button.danger{background:#c0392b} input,select,textarea{padding:9px;border:1px solid #b9c2d4;border-radius:6px;font-size:15px;width:100%}
  label{font-weight:bold;display:block;margin:12px 0 5px}
  .error{background:#fdecea;color:#922b21;border:1px solid #f5b7b1;padding:12px;border-radius:8px;margin:14px 0}
  .success{background:#eafaf1;color:#1e8449;border:1px solid #a9dfbf;padding:12px;border-radius:8px;margin:14px 0}
  .toolbar{display:flex;gap:12px;flex-wrap:wrap;align-items:end} .toolbar>div{flex:1;min-width:160px}
  table{width:100%;border-collapse:collapse} th,td{padding:10px;border-bottom:1px solid #e3e8f2;text-align:left}
  .badge{background:#f39c12;color:#fff;border-radius:50%;padding:1px 8px;font-size:13px;margin-left:5px}
  .stat{font-size:30px;font-weight:bold;color:#1f3a93}
  @media (max-width:640px){ header{flex-direction:column;align-items:flex-start} main{margin:12px auto} }
</style></head><body>
<header>
  <span class="logo">ShopLab Pro</span>
  <nav aria-label="Main">
    <a href="/dashboard">Dashboard</a>
    <a href="/products">Products</a>
    <a href="/cart">Cart<span class="badge" data-testid="cart-count" id="cartCount">0</span></a>
    <a href="/orders">Orders</a>
    <a href="/admin">Admin</a>
  </nav>
  <span class="spacer"></span>
  <span id="userEmail" data-testid="user-email"></span>
  <button id="logoutBtn" class="secondary" type="button">Logout</button>
</header>
<main>${bodyHtml}</main>
<script>
  const money = (n) => 'Rs. ' + Number(n).toLocaleString('en-PK');
  function getCart(){ try { return JSON.parse(localStorage.getItem('shoplab_cart') || '[]'); } catch { return []; } }
  function setCart(c){ localStorage.setItem('shoplab_cart', JSON.stringify(c)); updateCartBadge(); }
  function updateCartBadge(){ const el=document.getElementById('cartCount'); if(el) el.textContent = getCart().reduce((s,i)=>s+i.qty,0); }
  function addToCart(product, qty){
    const cart = getCart(); const found = cart.find(i => i.id === product.id);
    if (found) found.qty += qty; else cart.push({id:product.id,name:product.name,price:product.price,qty});
    setCart(cart);
  }
  async function requireAuth(){
    const r = await fetch('/api/auth/me');
    if (!r.ok) { window.location.href = '/login'; return null; }
    const me = await r.json();
    document.getElementById('userEmail').textContent = me.email;
    return me;
  }
  document.getElementById('logoutBtn').addEventListener('click', async () => {
    await fetch('/api/auth/logout', {method:'POST'});
    localStorage.removeItem('shoplab_cart');
    window.location.href = '/login';
  });
  updateCartBadge();
</script>
<script>${script || ''}</script>
</body></html>`;
}

const PAGES = {
  '/login': () => layout('Login', `
    <div class="card" style="max-width:440px;margin:40px auto">
      <h1>Login to ShopLab Pro</h1>
      <div class="error" id="loginError" role="alert" hidden></div>
      <form id="loginForm">
        <label for="email">Email</label>
        <input id="email" name="email" type="email" placeholder="customer@shoplab.test" required>
        <label for="password">Password</label>
        <input id="password" name="password" type="password" placeholder="Your password" required>
        <label style="font-weight:normal"><input type="checkbox" id="remember" style="width:auto"> Remember me</label>
        <button type="submit" id="loginBtn" style="width:100%;margin-top:14px">Login</button>
      </form>
      <p>Demo accounts: customer@shoplab.test / customer123<br>admin@shoplab.test / admin123</p>
    </div>`, `
    document.getElementById('loginForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;
      const res = await fetch('/api/auth/login', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})});
      if (res.ok) { window.location.href = '/dashboard'; }
      else {
        const data = await res.json();
        const err = document.getElementById('loginError');
        err.textContent = data.error || 'Login failed';
        err.hidden = false;
      }
    });`),
  '/dashboard': () => layout('Dashboard', `
    <h1 data-testid="welcome-heading">Welcome to ShopLab Pro</h1>
    <div class="card" id="promoBanner" data-testid="promo-banner">
      <strong>Student Offer:</strong> Use code <b>STUDENT10</b> for 10% off at cart.
      <button type="button" id="hidePromo" class="secondary">Hide offer</button>
    </div>
    <div class="grid">
      <div class="card"><div class="stat" data-testid="stat-products">-</div><div>Products available</div></div>
      <div class="card"><div class="stat" data-testid="stat-orders">-</div><div>Your orders</div></div>
      <div class="card"><div class="stat" data-testid="stat-categories">-</div><div>Categories</div></div>
    </div>
    <h2>Featured Products</h2>
    <div class="grid" id="featured" data-testid="featured-products"></div>`, `
    (async () => {
      await requireAuth();
      document.getElementById('hidePromo').addEventListener('click', () => {
        document.getElementById('promoBanner').hidden = true;
      });
      const products = await (await fetch('/api/products')).json();
      document.querySelector('[data-testid="stat-products"]').textContent = products.length;
      document.querySelector('[data-testid="stat-categories"]').textContent = new Set(products.map(p=>p.category)).size;
      const myOrders = await (await fetch('/api/orders')).json();
      document.querySelector('[data-testid="stat-orders"]').textContent = myOrders.length;
      document.getElementById('featured').innerHTML = products.slice(0,3).map(p => \`
        <div class="product-card"><h3>\${p.name}</h3><p class="price">\${money(p.price)}</p>
        <a class="btn" href="/product?id=\${p.id}">View</a></div>\`).join('');
    })();`),
  '/products': () => layout('Products', `
    <h1>Products</h1>
    <div class="card toolbar">
      <div><label for="search">Search</label><input id="search" type="search" placeholder="Search products..."></div>
      <div><label for="category">Category</label>
        <select id="category"><option value="">All Categories</option><option>Electronics</option><option>Accessories</option><option>Stationery</option></select></div>
      <div><label for="sort">Sort by</label>
        <select id="sort"><option value="">Default</option><option value="price-asc">Price: Low to High</option><option value="price-desc">Price: High to Low</option><option value="name">Name A-Z</option></select></div>
      <div><label style="font-weight:normal"><input type="checkbox" id="inStock" style="width:auto"> In stock only</label></div>
    </div>
    <div class="error" id="productsError" role="alert" hidden></div>
    <p data-testid="result-count"></p>
    <div class="grid" id="productGrid" data-testid="product-grid"></div>
    <div class="card" id="emptyState" data-testid="empty-state" hidden>No products found. Try a different search.</div>`, `
    let allProducts = [];
    function render(){
      const q = document.getElementById('search').value.toLowerCase();
      const cat = document.getElementById('category').value;
      const sort = document.getElementById('sort').value;
      const inStock = document.getElementById('inStock').checked;
      let list = allProducts.filter(p =>
        p.name.toLowerCase().includes(q) && (!cat || p.category === cat) && (!inStock || p.stock > 0));
      if (sort === 'price-asc') list.sort((a,b)=>a.price-b.price);
      if (sort === 'price-desc') list.sort((a,b)=>b.price-a.price); // DEF-01 fixed: true descending order
      if (sort === 'name') list.sort((a,b)=>a.name.localeCompare(b.name));
      document.querySelector('[data-testid="result-count"]').textContent = list.length + ' product(s) found';
      document.getElementById('emptyState').hidden = list.length > 0;
      document.getElementById('productGrid').innerHTML = list.map(p => \`
        <div class="product-card" data-testid="product-card" data-product-id="\${p.id}">
          <h3 class="product-name">\${p.name}</h3>
          <p>\${p.category} | Rating \${p.rating}</p>
          <p class="price">\${money(p.price)}</p>
          <p>\${p.stock > 0 ? 'In stock: ' + p.stock : 'Out of stock'}</p>
          <a class="btn secondary" href="/product?id=\${p.id}">View Details</a>
          <button type="button" class="add-to-cart" data-id="\${p.id}" \${p.stock===0?'disabled':''}>Add to Cart</button>
        </div>\`).join('');
      document.querySelectorAll('.add-to-cart').forEach(btn => btn.addEventListener('click', () => {
        const p = allProducts.find(x => x.id === Number(btn.dataset.id));
        addToCart(p, 1);
        btn.textContent = 'Added ✓';
      }));
    }
    (async () => {
      await requireAuth();
      try {
        const res = await fetch('/api/products');
        if (!res.ok) throw new Error('Server error ' + res.status);
        allProducts = await res.json();
      } catch (e) {
        const err = document.getElementById('productsError');
        err.textContent = 'Could not load products. Please try again later.';
        err.hidden = false;
        allProducts = [];
      }
      render();
      ['search','category','sort','inStock'].forEach(id =>
        document.getElementById(id).addEventListener('input', render));
    })();`),
  '/product': () => layout('Product Detail', `
    <a href="/products">&larr; Back to Products</a>
    <div class="card" id="detail" data-testid="product-detail" style="margin-top:16px">
      <h1 id="pName">Loading...</h1>
      <p id="pMeta"></p><p class="price" id="pPrice"></p><p id="pDesc"></p>
      <label for="qty">Quantity</label>
      <input id="qty" type="number" value="1" min="1" max="10" style="width:110px">
      <div style="margin-top:16px">
        <button type="button" id="addBtn">Add to Cart</button>
        <a class="btn secondary" href="/cart">Go to Cart</a>
      </div>
      <div class="success" id="addedMsg" hidden>Added to cart successfully.</div>
    </div>`, `
    (async () => {
      await requireAuth();
      const id = new URLSearchParams(location.search).get('id');
      const p = await (await fetch('/api/products/' + id)).json();
      document.getElementById('pName').textContent = p.name;
      document.getElementById('pMeta').textContent = p.category + ' | Rating ' + p.rating + ' | Stock ' + p.stock;
      document.getElementById('pPrice').textContent = money(p.price);
      document.getElementById('pDesc').textContent = p.description;
      document.getElementById('addBtn').addEventListener('click', () => {
        addToCart(p, Number(document.getElementById('qty').value));
        document.getElementById('addedMsg').hidden = false;
      });
    })();`),
  '/cart': () => layout('Cart', `
    <h1>Shopping Cart</h1>
    <div class="card" id="emptyCart" data-testid="empty-cart" hidden>
      Your cart is empty. <a href="/products">Browse products</a>
    </div>
    <div class="card" id="cartCard">
      <table><thead><tr><th>Product</th><th>Unit Price</th><th>Quantity</th><th>Line Total</th><th></th></tr></thead>
      <tbody id="cartBody"></tbody></table>
      <div style="margin-top:16px">
        <label for="discount">Discount code</label>
        <input id="discount" placeholder="STUDENT10" style="width:220px">
        <button type="button" id="applyDiscount" class="secondary">Apply</button>
        <span id="discountMsg"></span>
      </div>
      <p>Subtotal: <strong data-testid="cart-subtotal">Rs. 0</strong></p>
      <p>Discount: <strong data-testid="cart-discount">Rs. 0</strong></p>
      <p style="font-size:20px">Total: <strong data-testid="cart-total">Rs. 0</strong></p>
      <a class="btn" href="/checkout" id="checkoutBtn">Proceed to Checkout</a>
    </div>`, `
    let discountRate = 0;
    function renderCart(){
      const cart = getCart();
      document.getElementById('emptyCart').hidden = cart.length > 0;
      document.getElementById('cartCard').hidden = cart.length === 0;
      document.getElementById('cartBody').innerHTML = cart.map(i => \`
        <tr data-testid="cart-row" data-product-id="\${i.id}">
          <td class="cart-item-name">\${i.name}</td><td>\${money(i.price)}</td>
          <td><button type="button" class="qty-dec secondary" data-id="\${i.id}">-</button>
              <span data-testid="qty-value">\${i.qty}</span>
              <button type="button" class="qty-inc secondary" data-id="\${i.id}">+</button></td>
          <td>\${money(i.price * i.qty)}</td>
          <td><button type="button" class="remove-item danger" data-id="\${i.id}">Remove</button></td>
        </tr>\`).join('');
      // DEF-02 fixed: subtotal multiplies unit price by quantity
      const subtotal = cart.reduce((s,i) => s + i.price * i.qty, 0);
      const discount = Math.round(subtotal * discountRate);
      document.querySelector('[data-testid="cart-subtotal"]').textContent = money(subtotal);
      document.querySelector('[data-testid="cart-discount"]').textContent = money(discount);
      document.querySelector('[data-testid="cart-total"]').textContent = money(subtotal - discount);
      document.querySelectorAll('.qty-inc').forEach(b => b.addEventListener('click', () => changeQty(Number(b.dataset.id), 1)));
      document.querySelectorAll('.qty-dec').forEach(b => b.addEventListener('click', () => changeQty(Number(b.dataset.id), -1)));
      document.querySelectorAll('.remove-item').forEach(b => b.addEventListener('click', () => {
        setCart(getCart().filter(i => i.id !== Number(b.dataset.id))); renderCart();
      }));
    }
    function changeQty(id, delta){
      const cart = getCart(); const item = cart.find(i => i.id === id);
      if (item) item.qty = Math.max(1, item.qty + delta);
      setCart(cart); renderCart();
    }
    (async () => {
      await requireAuth(); renderCart();
      document.getElementById('applyDiscount').addEventListener('click', () => {
        const code = document.getElementById('discount').value.trim().toUpperCase();
        if (code === 'STUDENT10') { discountRate = 0.10; document.getElementById('discountMsg').textContent = '10% discount applied'; }
        else { discountRate = 0; document.getElementById('discountMsg').textContent = 'Invalid discount code'; }
        renderCart();
      });
    })();`),
  '/checkout': () => layout('Checkout', `
    <h1>Checkout</h1>
    <div class="card">
      <p>Order total: <strong data-testid="checkout-total">Rs. 0</strong></p>
      <form id="checkoutForm">
        <label for="fullName">Full name</label><input id="fullName" required placeholder="Muhammad Abdullah Awan">
        <label for="address">Address</label><input id="address" required placeholder="Street address">
        <label for="city">City</label>
        <select id="city"><option>Islamabad</option><option>Lahore</option><option>Karachi</option><option>Rawalpindi</option></select>
        <label>Payment method</label>
        <label style="font-weight:normal"><input type="radio" name="payment" value="Cash on Delivery" checked style="width:auto"> Cash on Delivery</label>
        <label style="font-weight:normal"><input type="radio" name="payment" value="Card" style="width:auto"> Card</label>
        <button type="submit" id="placeOrderBtn" style="margin-top:16px">Place Order</button>
      </form>
      <div class="success" id="orderSuccess" data-testid="order-success" hidden></div>
    </div>`, `
    (async () => {
      await requireAuth();
      const cart = getCart();
      const total = cart.reduce((s,i)=>s+i.price*i.qty,0);
      document.querySelector('[data-testid="checkout-total"]').textContent = money(total);
      document.getElementById('checkoutForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = {
          customer: document.getElementById('fullName').value,
          address: document.getElementById('address').value,
          city: document.getElementById('city').value,
          payment: document.querySelector('input[name="payment"]:checked').value,
          items: getCart(), total
        };
        const res = await fetch('/api/orders', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
        const order = await res.json();
        const ok = document.getElementById('orderSuccess');
        ok.textContent = 'Order #' + order.id + ' placed successfully. Thank you!';
        ok.hidden = false;
        setCart([]);
      });
    })();`),
  '/orders': () => layout('Orders', `
    <h1>My Orders</h1>
    <div class="card" id="noOrders" data-testid="no-orders" hidden>No orders yet.</div>
    <div id="ordersList" data-testid="orders-list"></div>`, `
    (async () => {
      await requireAuth();
      const orders = await (await fetch('/api/orders')).json();
      document.getElementById('noOrders').hidden = orders.length > 0;
      document.getElementById('ordersList').innerHTML = orders.map(o => \`
        <div class="card" data-testid="order-card">
          <strong>Order #\${o.id}</strong> - \${o.status}<br>
          \${o.items.map(i=>i.name + ' x' + i.qty).join(', ')}<br>
          Total: <strong>\${money(o.total)}</strong> | \${o.payment} | \${o.city}
        </div>\`).join('');
    })();`),
  '/admin': () => layout('Admin', `
    <h1>Admin - Product Management</h1>
    <div class="card">
      <h2>Add Product</h2>
      <form id="addProductForm">
        <label for="newName">Product name</label><input id="newName" required>
        <label for="newCategory">Category</label>
        <select id="newCategory"><option>Electronics</option><option>Accessories</option><option>Stationery</option></select>
        <label for="newPrice">Price (Rs.)</label><input id="newPrice" type="number" min="1" required>
        <label for="newStock">Stock</label><input id="newStock" type="number" min="0" value="10" required>
        <button type="submit" style="margin-top:14px">Add Product</button>
      </form>
      <div class="success" id="adminMsg" hidden></div>
    </div>
    <div class="card"><h2>All Products</h2>
      <table><thead><tr><th>ID</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead>
      <tbody id="adminBody"></tbody></table>
    </div>`, `
    async function loadAdmin(){
      const products = await (await fetch('/api/products')).json();
      document.getElementById('adminBody').innerHTML = products.map(p => \`
        <tr data-testid="admin-row" data-product-id="\${p.id}"><td>\${p.id}</td><td class="admin-name">\${p.name}</td>
        <td>\${p.category}</td><td>\${money(p.price)}</td><td>\${p.stock}</td>
        <td><button type="button" class="price-up secondary" data-id="\${p.id}">Price +100</button>
        <button type="button" class="delete-product danger" data-id="\${p.id}">Delete</button></td></tr>\`).join('');
      document.querySelectorAll('.delete-product').forEach(b => b.addEventListener('click', async () => {
        await fetch('/api/products/' + b.dataset.id, {method:'DELETE'}); loadAdmin();
      }));
      document.querySelectorAll('.price-up').forEach(b => b.addEventListener('click', async () => {
        const p = products.find(x => x.id === Number(b.dataset.id));
        await fetch('/api/products/' + p.id, {method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({price:p.price+100})});
        loadAdmin();
      }));
    }
    (async () => {
      await requireAuth(); loadAdmin();
      document.getElementById('addProductForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = { name: document.getElementById('newName').value,
          category: document.getElementById('newCategory').value,
          price: Number(document.getElementById('newPrice').value),
          stock: Number(document.getElementById('newStock').value) };
        const res = await fetch('/api/products', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
        const created = await res.json();
        const msg = document.getElementById('adminMsg');
        msg.textContent = 'Product "' + created.name + '" added with ID ' + created.id;
        msg.hidden = false; loadAdmin();
      });
    })();`),
};

// ---------------- API ----------------
async function handleApi(req, res, url) {
  const path = url.pathname;
  const method = req.method;
  if (path === '/api/test/reset' && method === 'POST') { resetDb(); return sendJson(res, 200, { reset: true }); }
  if (path === '/api/auth/login' && method === 'POST') {
    const { email, password } = await readBody(req);
    const user = USERS.find((u) => u.email === email && u.password === password);
    if (!user) return sendJson(res, 401, { error: 'Invalid email or password' });
    const token = crypto.randomBytes(16).toString('hex');
    sessions.set(token, user.id);
    res.writeHead(200, { 'Content-Type': 'application/json', 'Set-Cookie': `shoplab_session=${token}; Path=/; HttpOnly` });
    return res.end(JSON.stringify({ email: user.email, name: user.name, role: user.role }));
  }
  if (path === '/api/auth/logout' && method === 'POST') {
    res.writeHead(200, { 'Content-Type': 'application/json', 'Set-Cookie': 'shoplab_session=; Path=/; Max-Age=0' });
    return res.end(JSON.stringify({ loggedOut: true }));
  }
  if (path === '/api/auth/me' && method === 'GET') {
    const user = sessionUser(req);
    if (!user) return sendJson(res, 401, { error: 'Not authenticated' });
    return sendJson(res, 200, { email: user.email, name: user.name, role: user.role });
  }
  if (path === '/api/products' && method === 'GET') return sendJson(res, 200, products);
  if (path === '/api/products' && method === 'POST') {
    const user = sessionUser(req);
    if (!user) return sendJson(res, 401, { error: 'Authentication required' });
    const body = await readBody(req);
    if (!body.name || !body.price) return sendJson(res, 400, { error: 'name and price are required' });
    const product = { id: nextProductId++, name: body.name, category: body.category || 'Electronics',
      price: Number(body.price), stock: Number(body.stock ?? 10), rating: body.rating ?? 4.0,
      description: body.description || '' };
    products.push(product);
    return sendJson(res, 201, product);
  }
  const productMatch = path.match(/^\/api\/products\/(\d+)$/);
  if (productMatch) {
    const id = Number(productMatch[1]);
    const idx = products.findIndex((p) => p.id === id);
    if (method === 'GET') {
      if (idx === -1) return sendJson(res, 404, { error: 'Product not found' });
      return sendJson(res, 200, products[idx]);
    }
    const user = sessionUser(req);
    if (!user) return sendJson(res, 401, { error: 'Authentication required' });
    if (idx === -1) return sendJson(res, 404, { error: 'Product not found' });
    if (method === 'PUT') {
      const body = await readBody(req);
      products[idx] = { ...products[idx], ...body, id };
      return sendJson(res, 200, products[idx]);
    }
    if (method === 'PATCH') {
      const body = await readBody(req);
      Object.assign(products[idx], body, { id });
      return sendJson(res, 200, products[idx]);
    }
    if (method === 'DELETE') {
      const [removed] = products.splice(idx, 1);
      return sendJson(res, 200, { deleted: true, id: removed.id });
    }
  }
  if (path === '/api/orders' && method === 'GET') {
    const user = sessionUser(req);
    if (!user) return sendJson(res, 401, { error: 'Authentication required' });
    return sendJson(res, 200, orders.filter((o) => o.userId === user.id));
  }
  if (path === '/api/orders' && method === 'POST') {
    const user = sessionUser(req);
    if (!user) return sendJson(res, 401, { error: 'Authentication required' });
    const body = await readBody(req);
    const order = { id: nextOrderId++, userId: user.id, status: 'Confirmed', ...body };
    orders.push(order);
    return sendJson(res, 201, order);
  }
  return sendJson(res, 404, { error: 'Not found' });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  if (url.pathname.startsWith('/api/')) return handleApi(req, res, url);
  if (url.pathname === '/') { res.writeHead(302, { Location: '/dashboard' }); return res.end(); }
  const page = PAGES[url.pathname];
  if (page) {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    return res.end(page());
  }
  res.writeHead(404, { 'Content-Type': 'text/html' });
  res.end('<h1>404 - Page not found</h1>');
});
server.listen(PORT, () => console.log(`ShopLab Pro running at http://localhost:${PORT}`));
