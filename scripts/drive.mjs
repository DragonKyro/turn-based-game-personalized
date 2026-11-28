// Headless browser driver (dev only): drives Edge/Chrome over the DevTools
// protocol through a list of steps, saving screenshots and failing on any
// console error or uncaught exception. Needs `npm run dev` running.
//
//   node scripts/drive.mjs <outDir> [steps…]
//
// Steps:
//   shot:name            screenshot → <outDir>/name.png
//   text:Label           click the first button whose text contains Label
//   click:x,y            click at page coordinates
//   tile:x,y             click map tile (x, y) on the battle canvas
//   key:Enter            press a key
//   wait:ms              sleep
//   eval:js              run JS in the page
//   size:w,h             viewport size (default 1440×900)
//   perf:ms              print main-thread busy time while idling for ms
//
// BASE defaults to http://127.0.0.1:5317/turn-based-game-personalized/
// It launches its own browser on a random debug port (never a fixed one).

import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';

const [outArg, ...steps] = process.argv.slice(2);
const outDir = resolve(outArg ?? 'playtests/drive');
const BASE = process.env.BASE ?? 'http://127.0.0.1:5317/turn-based-game-personalized/';
mkdirSync(outDir, { recursive: true });

const exe = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].find(existsSync);
if (!exe) throw new Error('No Edge/Chrome found');

const profile = mkdtempSync(join(tmpdir(), 'oath-'));
const browser = spawn(exe, ['--headless=new', '--hide-scrollbars', '--mute-audio', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--window-size=1440,900', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function target() {
  for (let i = 0; i < 100; i++) {
    try {
      const [port] = readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').split(/\r?\n/);
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const page = list.find((t) => t.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch {}
    await sleep(200);
  }
  throw new Error("browser didn't start");
}

const ws = new WebSocket(await target());
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let id = 0;
const pending = new Map();
const problems = [];
ws.addEventListener('message', (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
    return;
  }
  if (msg.method === 'Runtime.exceptionThrown') problems.push(`exception: ${msg.params.exceptionDetails.exception?.description ?? msg.params.exceptionDetails.text}`);
  if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') problems.push(`console.error: ${msg.params.args.map((a) => a.value ?? a.description).join(' ')}`);
});
const send = (method, params = {}) =>
  new Promise((res) => {
    const i = ++id;
    pending.set(i, res);
    ws.send(JSON.stringify({ id: i, method, params }));
  });
const evaluate = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.result?.exceptionDetails) throw new Error(`eval failed: ${r.result.exceptionDetails.exception?.description ?? r.result.exceptionDetails.text}`);
  return r.result?.result?.value;
};
async function clickAt(x, y) {
  for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1, pointerType: 'mouse' });
}

await send('Runtime.enable');
await send('Page.enable');
await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: BASE + (process.env.QUERY ?? '') });
await sleep(2500);

try {
  for (const step of steps) {
    const i = step.indexOf(':');
    const kind = step.slice(0, i);
    const arg = step.slice(i + 1);
    if (kind === 'shot') {
      const r = await send('Page.captureScreenshot', { format: 'png' });
      const file = join(outDir, `${arg}.png`);
      writeFileSync(file, Buffer.from(r.result.data, 'base64'));
      console.log('shot', file);
    } else if (kind === 'text') {
      const pos = await evaluate(`(() => { const b = [...document.querySelectorAll('button')].find(b => b.textContent.includes(${JSON.stringify(arg)}) && !b.disabled); if (!b) return null; const r = b.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
      if (!pos) throw new Error(`no button "${arg}"`);
      await clickAt(pos[0], pos[1]);
      await sleep(350);
    } else if (kind === 'click') {
      const [x, y] = arg.split(',').map(Number);
      await clickAt(x, y);
      await sleep(250);
    } else if (kind === 'tile') {
      const [tx, ty] = arg.split(',').map(Number);
      const pos = await evaluate(`(() => { const c = document.querySelector('.mapwrap canvas'); if (!c) return null; const r = c.getBoundingClientRect(); const t = window.__oath?.tile?.(${tx}, ${ty}); return t ? [r.x + t[0], r.y + t[1]] : null; })()`);
      if (!pos) throw new Error('no battle canvas');
      await clickAt(pos[0], pos[1]);
      await sleep(400);
    } else if (kind === 'key') {
      await send('Input.dispatchKeyEvent', { type: 'keyDown', key: arg, code: arg, windowsVirtualKeyCode: arg === 'Enter' ? 13 : arg === 'Escape' ? 27 : 0 });
      await send('Input.dispatchKeyEvent', { type: 'keyUp', key: arg, code: arg });
      await sleep(200);
    } else if (kind === 'perf') {
      // perf:ms — main-thread busy time while idling for ms.
      await send('Performance.enable');
      const m = async () => Object.fromEntries((await send('Performance.getMetrics')).result.metrics.map((x) => [x.name, x.value]));
      const a = await m();
      await sleep(Number(arg));
      const b = await m();
      const busy = (b.TaskDuration - a.TaskDuration) * 1000;
      console.log(`perf: ${busy.toFixed(0)} ms busy over ${arg} ms (${((busy / Number(arg)) * 100).toFixed(1)}%), script ${((b.ScriptDuration - a.ScriptDuration) * 1000).toFixed(0)} ms, layout ${((b.LayoutDuration - a.LayoutDuration) * 1000).toFixed(0)} ms`);
    } else if (kind === 'wait') await sleep(Number(arg));
    else if (kind === 'eval') console.log('eval →', JSON.stringify(await evaluate(arg)));
    else if (kind === 'size') {
      const [w, h] = arg.split(',').map(Number);
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
      await sleep(300);
    } else throw new Error(`unknown step ${step}`);
  }
} finally {
  ws.close();
  browser.kill();
  try {
    rmSync(profile, { recursive: true, force: true });
  } catch {}
}
if (problems.length) {
  console.error('PROBLEMS:\n' + problems.join('\n'));
  process.exit(1);
}
console.log('ok');
