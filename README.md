# ShopLab Pro — Playwright Automated Testing Framework

AST Final Lab Project (Automated Software Testing, BSE7B)
Muhammad Abdullah Awan — FA23-BSE-059

A complete Playwright testing framework for **ShopLab Pro**, a local e-commerce
web application (login, dashboard, products, product detail, cart, checkout,
orders, admin) built with a Node.js built-in HTTP server and REST API.
The framework demonstrates locators (CSS + XPath), actions, assertions,
auto-waiting, navigation, hooks, groups/tags, Codegen, screenshots/video/trace,
HTML reporting, Page Object Model (7 page objects), built-in + custom fixtures,
data-driven testing (JSON + CSV), authentication/session management
(storageState), network interception/API mocking, API testing
(GET/POST/PUT/PATCH/DELETE), visual regression, cross-browser testing
(Chromium/Firefox/WebKit), responsive testing (tablet/mobile), GitHub Actions
CI, Playwright MCP, and the Planner / Generator / Healer test agents with a
manual-vs-AI-generated comparison.

## Run it on your PC — the exact 3 commands

Open this folder in VS Code, open the integrated terminal
(Terminal → New Terminal), then run these three commands one by one:

```powershell
npm install
npx playwright install
npm test
```

1. `npm install` — installs Playwright 1.66.0 (pinned), `@playwright/mcp`
   and the MCP client SDK from `package.json`.
2. `npx playwright install` — downloads the Chromium, Firefox and WebKit
   browser builds matching the pinned Playwright version.
3. `npm test` — starts ShopLab Pro automatically (webServer in
   `playwright.config.js`) and runs the full suite across all projects,
   generating the HTML report in `playwright-report\`.

Then view the report with `npx playwright show-report`, and take your
screenshots of the VS Code terminal and the HTML report for your evidence.

> **Node version note:** Playwright 1.66 needs Node.js 20 or newer.
> Check with `node -v`. If your Node is older than 20, install Node 20 LTS
> first. Do **not** run `npm audit fix --force` — it can upgrade Playwright
> past the pinned version and break the browser match.
>
> **Visual baselines:** the committed screenshot baselines were generated on
> Linux (`*-visual-linux.png`). On Windows the first visual run creates
> `*-visual-win32.png` baselines; run
> `npx playwright test --project=visual --update-snapshots` once on your PC,
> then `npm test` compares against them.

Useful extra commands:

```powershell
npm run test:smoke        # only @smoke tests
npm run test:regression   # only @regression tests
npm run test:api          # only @api tests
npm start                 # run ShopLab Pro alone at http://localhost:4173
npm run codegen           # record a flow with Playwright Codegen (app must be running)
npm run mcp               # genuine Playwright MCP session (app must be running)
npx playwright test -c playwright.ai.config.js      # AI-generated tests
npx playwright test -c playwright.healer.config.js  # Healer demonstration test
```

Demo accounts: `customer@shoplab.test / customer123`,
`admin@shoplab.test / admin123`.

## Playwright AI agents — rerun them in Codex (signed in) or Claude Code

Agent definitions were generated with the official commands and are committed
in this repo (they do not conflict):

- Codex: `.codex/agents/playwright_test_planner.toml`,
  `playwright_test_generator.toml`, `playwright_test_healer.toml`
- Claude Code: `.claude/agents/playwright-test-planner.md`,
  `playwright-test-generator.md`, `playwright-test-healer.md`
- MCP config: `.mcp.json` (playwright-test server) and `.vscode/mcp.json`
  (official `@playwright/mcp` browser server + playwright-test server)

The committed outputs (`specs/shoplab-test-plan.md`,
`tests-ai-generated/generated-checkout-flow.spec.js`,
`evidence/healer/`) were produced by executing the official agent workflow
against the live app; to rerun the agents yourself inside **Codex** in VS Code
(you are signed in), first start the app (`npm start` in a terminal), then use
these prompts one at a time:

**Planner prompt**
> Use the playwright_test_planner agent. Explore ShopLab Pro starting from the
> seed test in tests/seed.spec.js (app at http://localhost:4173, customer
> login customer@shoplab.test / customer123). Cover authentication, product
> search/filter/sort, cart, checkout and edge cases. Save the plan to
> specs/shoplab-test-plan.md.

**Generator prompt**
> Use the playwright_test_generator agent. Generate Playwright tests from
> specs/shoplab-test-plan.md scenarios 1.1, 2.1 and 3.2 into
> tests-ai-generated/. Verify every locator live against the running app
> before writing it, then run the generated tests with
> `npx playwright test -c playwright.ai.config.js`.

**Healer prompt**
> Use the playwright_test_healer agent. The test in
> tests-healer/healer-demo.spec.js is failing. Run it with
> `npx playwright test -c playwright.healer.config.js`, diagnose the failure
> from the page snapshot, patch the test if the application behaviour is
> correct, and rerun until it passes. Do not weaken assertions.

Claude Code alternative: same prompts, using the `playwright-test-planner`,
`playwright-test-generator` and `playwright-test-healer` agents from
`.claude/agents/`.

## GitHub repository + CI (your login needed)

The GitHub Actions workflow is ready at `.github/workflows/playwright.yml`
(installs dependencies and browsers, runs the suite, uploads the HTML report
as an artifact). To publish and get a real CI run under your account
(`abdullahawan-git`):

```powershell
git init
git add .
git commit -m "AST Final Lab Project: Playwright framework for ShopLab Pro"
git branch -M main
git remote add origin https://github.com/abdullahawan-git/shoplab-pro-playwright.git
git push -u origin main
```

Create the empty `shoplab-pro-playwright` repository on github.com first
(no README/gitignore), then push. The Actions tab will show the workflow run;
screenshot it for your evidence. Until you push, CI is prepared but not yet
executed — the report states this honestly.

## Project structure

```
app/server.js                 ShopLab Pro (pages + REST API)
pages/                        7 Page Object classes
tests/                        Main suite (auth, products, cart/checkout, API,
                              data-driven, mocking, navigation/actions,
                              cross-browser/responsive, visual, codegen, seed)
tests-ai-generated/           Generator Agent output tests
tests-healer/                 Healer demonstration (controlled fault, healed)
fixtures/test.js              Custom fixtures (POMs, auth, seeded cart, API)
test-data/                    users.json, products.json, searches.csv
specs/                        Planner Agent test plan
codegen/                      Raw Codegen recording + cleaned test
scripts/                      MCP session + evidence capture scripts
evidence/                     Screenshots, logs, video, defect + healer records
playwright.config.js          Projects, reporters, evidence capture settings
.github/workflows/            GitHub Actions CI workflow
```
