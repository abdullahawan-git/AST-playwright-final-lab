// Genuine Playwright MCP session: starts the official @playwright/mcp server
// over stdio and drives ShopLab Pro through MCP tools (navigate, snapshot,
// type, click, screenshot). Saves a session log + screenshot as evidence.
// Prerequisite: app running on http://localhost:4173 (npm start)
const fs = require('fs');
const path = require('path');
const { Client } = require('@modelcontextprotocol/sdk/client/index.js');
const { StdioClientTransport } = require('@modelcontextprotocol/sdk/client/stdio.js');

const log = [];
function record(step, detail) {
  const line = `[${new Date().toISOString()}] ${step}: ${detail}`;
  log.push(line);
  console.log(line);
}
function textOf(result) {
  return (result.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('\n');
}
async function snapshotText(call) {
  const { text } = await call('browser_snapshot', {});
  const m = text.match(/\((\.playwright-mcp\/[^)]+\.yml)\)/);
  if (m && fs.existsSync(m[1])) return fs.readFileSync(m[1], 'utf8');
  return text;
}
function refOf(snapshot, pattern) {
  const m = snapshot.match(pattern);
  return m ? m[1] : null;
}

(async () => {
  const transport = new StdioClientTransport({
    command: 'npx',
    args: ['@playwright/mcp', '--headless', '--isolated', '--no-sandbox',
      '--executable-path', require('@playwright/test').chromium.executablePath()],
    stderr: 'pipe',
  });
  const client = new Client({ name: 'shoplab-mcp-evidence', version: '1.0.0' });
  await client.connect(transport);
  record('MCP CONNECT', 'Connected to @playwright/mcp server over stdio');

  const tools = await client.listTools();
  record('MCP TOOLS', `${tools.tools.length} tools exposed: ` + tools.tools.slice(0, 8).map((t) => t.name).join(', ') + ', ...');

  const call = async (name, args) => {
    record('MCP CALL', `${name} ${JSON.stringify(args)}`);
    const res = await client.callTool({ name, arguments: args });
    const text = textOf(res);
    record('MCP RESULT', text.split('\n').slice(0, 3).join(' | ').slice(0, 300));
    return { res, text };
  };

  await call('browser_navigate', { url: 'http://localhost:4173/login' });
  let snap = await snapshotText(call);
  const emailRef = refOf(snap, /textbox "Email"[^\n]*\[ref=([^\]]+)\]/);
  const passRef = refOf(snap, /textbox "Password"[^\n]*\[ref=([^\]]+)\]/);
  const loginRef = refOf(snap, /button "Login"[^\n]*\[ref=([^\]]+)\]/);
  record('MCP SNAPSHOT REFS', `email=${emailRef} password=${passRef} login=${loginRef}`);

  await call('browser_type', { element: 'Email textbox', target: emailRef, text: 'customer@shoplab.test', submit: false });
  await call('browser_type', { element: 'Password textbox', target: passRef, text: 'customer123', submit: false });
  await call('browser_click', { element: 'Login button', target: loginRef });
  await call('browser_wait_for', { text: 'Welcome to ShopLab Pro' });
  snap = await snapshotText(call);
  record('MCP DASHBOARD', snap.includes('Welcome to ShopLab Pro') ? 'Dashboard heading found in accessibility snapshot' : 'heading NOT found');

  const productsRef = refOf(snap, /link "Products"[^\n]*\[ref=([^\]]+)\]/);
  await call('browser_click', { element: 'Products link', target: productsRef });
  await call('browser_wait_for', { text: 'Wireless Mouse' });
  snap = await snapshotText(call);
  record('MCP PRODUCTS', snap.includes('Mechanical Keyboard') ? 'Product catalogue visible via MCP snapshot' : 'catalogue NOT visible');

  const shot = await call('browser_take_screenshot', { type: 'png' });
  const image = (shot.res.content || []).find((c) => c.type === 'image');
  if (image) {
    const out = path.join(__dirname, '..', 'evidence', 'screenshots', 'ai', 'mcp-products-page.png');
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, Buffer.from(image.data, 'base64'));
    record('MCP SCREENSHOT', `Saved ${out} (${image.data.length} base64 chars)`);
  }

  await call('browser_close', {});
  await client.close();
  const logPath = path.join(__dirname, '..', 'evidence', 'mcp-session.log');
  fs.writeFileSync(logPath, log.join('\n') + '\n');
  record('MCP DONE', `Session log saved to ${logPath}`);
})().catch((err) => {
  console.error('MCP session failed:', err);
  process.exit(1);
});
