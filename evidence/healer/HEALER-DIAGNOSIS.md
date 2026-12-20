# Healer Agent demonstration - diagnosis record

Controlled fault (labelled): `tests-healer/healer-demo.spec.js` was copied from
the generated search test with one deliberately broken locator -
`getByRole('searchbox', { name: 'Find products' })` - simulating a UI label
change. It is NOT part of the main suite.

1. BEFORE run (`healer-run-BEFORE-failure.log`): test failed, locator timeout
   waiting for searchbox "Find products".
2. Diagnosis: accessibility snapshot of the live products page
   (`products-accessibility-snapshot.txt`) shows the real element is
   `searchbox "Search"`. The application behaviour is correct; only the test
   locator is stale, so healing the test (not skipping it) is appropriate.
3. Patch (`healer-patch.diff`): one-line locator change
   "Find products" -> "Search". No assertion was weakened.
4. AFTER run (`healer-run-AFTER-pass.log`): test passes.

Executed by Muse following the official Playwright Healer Agent definition
(.claude/agents/playwright-test-healer.md /
.codex/agents/playwright_test_healer.toml). Rerun prompt for Codex / Claude
Code is in README.md.
