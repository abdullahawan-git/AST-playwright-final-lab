# ShopLab Pro - Test Plan (Planner Agent output)

> Produced by executing the official Playwright Planner Agent workflow
> (`npx playwright init-agents --loop=claude` / `--loop=codex` definitions):
> the application was explored live through the Playwright MCP server
> (accessibility snapshots of login, dashboard and products pages - see
> `evidence/mcp-session.log`), then this plan was written from the observed UI.
> Executed by Muse following the official agent definitions; rerun prompts
> for Codex / Claude Code are in README.md.

## Application overview (observed)
ShopLab Pro is a local e-commerce app: header navigation (Dashboard, Products,
Cart with count badge, Orders, Admin, Logout), login form (Email, Password,
Remember me), dashboard (welcome heading, promo banner, statistics, featured
products), product catalogue (search, category filter, sort, in-stock toggle,
product cards with View Details / Add to Cart), product detail (quantity,
Add to Cart), cart (quantity +/-, remove, discount code, totals), checkout
(name, address, city, payment radio, Place Order), orders list, admin product
management (add/delete/price update).

## Assumptions
- Fresh state: seed data reset (`POST /api/test/reset`), empty cart.
- Customer account: customer@shoplab.test / customer123.
- Each scenario is independent and can run in any order.

## Scenarios

### 1. Authentication
#### 1.1 Successful login
Steps: open /login; enter valid email and password; click Login.
Expected: redirected to /dashboard; "Welcome to ShopLab Pro" heading visible;
user email shown in header.
#### 1.2 Invalid password
Steps: open /login; enter valid email, wrong password; click Login.
Expected: error alert "Invalid email or password" visible; still on /login.
#### 1.3 Protected page without login
Steps: open /dashboard in a fresh browser context.
Expected: redirected to /login.

### 2. Product catalogue
#### 2.1 Search narrows results
Steps: log in; open Products; type "keyboard" in Search.
Expected: exactly 1 product card; its name is "Mechanical Keyboard".
#### 2.2 Category filter
Steps: open Products; select category "Stationery".
Expected: 2 product cards; "Notebook Pack" visible; "Wireless Mouse" hidden.
#### 2.3 Sort by price descending
Steps: open Products; select sort "Price: High to Low".
Expected: first card price is the maximum (Rs. 15,000); prices non-increasing.
#### 2.4 Empty search result
Steps: open Products; search "xyz-not-a-product".
Expected: 0 cards; empty-state message visible.

### 3. Cart and checkout
#### 3.1 Add to cart from listing updates badge
Steps: open Products; click Add to Cart on "Desk Lamp".
Expected: cart badge shows 1.
#### 3.2 Complete purchase
Steps: open product detail for Mechanical Keyboard; Add to Cart; go to Cart;
Proceed to Checkout; fill name/address; select Cash on Delivery; Place Order.
Expected: success message containing "placed successfully"; order appears on
Orders page with the product name.
#### 3.3 Discount code
Steps: seed cart with items; open Cart; enter STUDENT10; Apply.
Expected: discount equals 10% of subtotal; total reduced accordingly.

### 4. Edge cases
#### 4.1 Out-of-stock product cannot be added
Steps: open Products; find "USB-C Hub" (stock 0).
Expected: its Add to Cart button is disabled; enabling "In stock only" hides it.
#### 4.2 Invalid discount code
Steps: open Cart with items; enter FREEBIE; Apply.
Expected: discount Rs. 0; total unchanged.
