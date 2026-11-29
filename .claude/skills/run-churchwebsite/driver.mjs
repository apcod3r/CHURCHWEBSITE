// Drive the running Kanisa site in headless Google Chrome over the DevTools protocol
// (no Playwright/Puppeteer needed: Node 22's built-in fetch + WebSocket).
//
//   node .claude/skills/run-churchwebsite/driver.mjs <outDir> [page ...]
//
// page = "<path>" or "<path>@<width>x<height>", e.g.  /  /habari  /@390x844  /admin/news
// No pages -> a default tour of public pages + the admin panel.
// Any /admin page (other than /admin/login) logs in first via the API and plants the
// tokens in localStorage, exactly where the app keeps them.
// Prints one line per page; exits 1 if any page threw a JS exception or logged a console error.
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';

const SITE = process.env.SITE ?? 'http://localhost:5173';
const API = process.env.API ?? 'http://localhost:8000/api/v1';
const EMAIL = process.env.ADMIN_EMAIL ?? 'admin@moravian-tz.or.tz';
const PASSWORD = process.env.ADMIN_PASSWORD ?? 'admin123';
const PORT = 9333;

const [OUT, ...args] = process.argv.slice(2);
if (!OUT) { console.error('usage: driver.mjs <outDir> [path[@WxH] ...]'); process.exit(2); }
const pages = args.length ? args : [
  '/', '/habari', '/mawasiliano', '/@390x844',
  '/admin/login', '/admin', '/admin/news', '/admin/hero',
];
mkdirSync(OUT, { recursive: true });
const profile = `${OUT}/.chrome-profile`;

const chrome = spawn('google-chrome', [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
  `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, 'about:blank',
], { stdio: 'ignore' });

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// Never leave headless Chrome behind: an uncaught error used to orphan ~7 chrome processes.
async function quit(code, message) {
  if (message) console.error(message);
  try { ws?.close(); } catch {}
  chrome.kill();
  await wait(500);
  rmSync(profile, { recursive: true, force: true });
  process.exit(code);
}
process.on('unhandledRejection', (e) => quit(1, `driver error: ${e?.message ?? e}`));
process.on('uncaughtException', (e) => quit(1, `driver error: ${e?.message ?? e}`));
let ws;
let target;
for (let i = 0; i < 60 && !target; i++) {
  try { target = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === 'page'); }
  catch { await wait(250); }
}
if (!target) await quit(1, `Chrome did not open its debugging port ${PORT}`);

ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let id = 0; const pending = new Map(); const errors = [];
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description?.split('\n')[0] ?? m.params.exceptionDetails.text);
  if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errors.push(m.params.entry.text);
});
const send = (method, params = {}) => new Promise((r) => { const n = ++id; pending.set(n, r); ws.send(JSON.stringify({ id: n, method, params })); });
const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result.result?.value;

await send('Runtime.enable'); await send('Log.enable'); await send('Page.enable');

let loggedIn = false;
async function login() {
  const res = await fetch(`${API}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: EMAIL, password: PASSWORD }) });
  const tok = await res.json();
  if (!tok.access_token) await quit(1, `admin login failed for ${EMAIL} (HTTP ${res.status}): ${JSON.stringify(tok)}`);
  // localStorage is per-origin: be on the site before writing to it
  await send('Page.navigate', { url: `${SITE}/admin/login` }); await wait(1500);
  await evaluate(`localStorage.setItem('access_token', ${JSON.stringify(tok.access_token)}); localStorage.setItem('refresh_token', ${JSON.stringify(tok.refresh_token)}); true`);
  loggedIn = true;
}

let failed = false;
for (const spec of pages) {
  const [path, size] = spec.split('@');
  const [width, height] = (size ?? '1366x900').split('x').map(Number);
  if (path.startsWith('/admin') && path !== '/admin/login' && !loggedIn) await login();

  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 500 });
  errors.length = 0;
  await send('Page.navigate', { url: SITE + path });
  await wait(3000); // SPA boot + API fetches
  // Public pages fade sections in with framer-motion whileInView (once: true): scroll the whole
  // page first or the screenshot has blank sections. Use documentElement.scrollHeight -
  // body.scrollHeight is shorter here and stops before the last sections.
  await evaluate(`(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 400) { scrollTo(0, y); await new Promise(r => setTimeout(r, 150)); } scrollTo(0, 0); })()`);
  await wait(1200);

  const name = (path === '/' ? 'home' : path.slice(1).replaceAll('/', '-')) + (size ? `@${size}` : '');
  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
  writeFileSync(`${OUT}/${name}.png`, Buffer.from(shot.result.data, 'base64'));
  const info = await evaluate(`({ url: location.pathname, heading: (document.querySelector('h1,h2')?.innerText ?? '').replace(/\\s+/g, ' ').slice(0, 60), hidden: [...document.querySelectorAll('section *')].filter(e => getComputedStyle(e).opacity === '0').length })`);
  const errs = [...new Set(errors)];
  if (errs.length) failed = true;
  const redirected = info.url !== path ? `  (ended on ${info.url})` : '';
  console.log(`${name}.png  "${info.heading}"${redirected}${info.hidden ? `  still-hidden=${info.hidden}` : ''}${errs.length ? `  ERRORS: ${errs.join(' ; ')}` : ''}`);
}

await quit(failed ? 1 : 0);
