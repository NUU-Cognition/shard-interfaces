#!/usr/bin/env node
// Find text that a person cannot read in a freeform card: text with the colour of its background, or near to it.
// The script draws the card in headless Chrome, in the frame that NUU Artifacts uses (assets/ast-iface-frame.html), in
// the light and the dark theme. It points at each control and clicks it, and reads the contrast check of the frame after
// each step. So it also finds a text that goes black on black only in a selected tab.
// Invocation: flint shard iface check-card --html-file <path> [--html-file <path> ...]
//             flint shard iface check-card <interface ref> [<cardId>]
// Outputs: one line for each card, then one line for each bad text. Exit 0: no bad text. Exit 1: a bad text or an error
//          in the script of the card. Exit 2: the check did not run.

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync, spawn } = require('child_process');

const USAGE = 'Usage: flint shard iface check-card --html-file <path> [...] | <interface ref> [<cardId>]';
const WIDTH = 900;
const CONTROLS = 40;
// The frame checks 350 ms after the last change.
const SETTLE = 550;
const PARALLEL = 6;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

class NoCheck extends Error {}

function readCards(argv) {
  const files = [];
  const rest = [];
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--html-file') files.push(argv[(i += 1)]);
    else if (argv[i].startsWith('-')) throw new NoCheck(`Unknown option ${argv[i]}. ${USAGE}`);
    else rest.push(argv[i]);
  }
  if (files.some((file) => !file) || (files.length > 0) === (rest.length > 0) || rest.length > 2) throw new NoCheck(USAGE);
  if (files.length > 0) return files.map((file) => ({ name: path.basename(file), html: fs.readFileSync(file, 'utf8') }));
  const [ref, cardId] = rest;
  const all = JSON.parse(execFileSync('flint', ['orbh', 'interface', 'get', ref, '--json'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })).cards;
  const cards = all.filter((card) => card.html && (!cardId || card.cardId === cardId));
  if (cards.length === 0) throw new NoCheck(cardId ? `The Interface has no freeform card "${cardId}" with HTML.` : 'The Interface has no freeform card with HTML.');
  return cards.map((card) => ({ name: `${card.cardId} (rev ${card.rev})`, html: card.html }));
}

function readFrame() {
  const folder = path.join(__dirname, '..', 'assets');
  const file = ['ast-iface-frame.html', 'dev-ast-iface-frame.html'].map((name) => path.join(folder, name)).find((name) => fs.existsSync(name));
  if (!file) throw new NoCheck(`The frame file is missing in ${folder}.`);
  return fs.readFileSync(file, 'utf8');
}

function findChrome() {
  const found = [process.env.IFACE_CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'].find((file) => file && fs.existsSync(file));
  if (!found) throw new NoCheck('No Chrome was found. Give its path in IFACE_CHROME.');
  return found;
}

async function connect(url) {
  const socket = new WebSocket(url);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = () => reject(new NoCheck('Chrome refused the connection.')); });
  const waits = new Map();
  const events = new Map();
  let seq = 0;
  socket.onmessage = (event) => {
    const message = JSON.parse(event.data);
    if (message.id) {
      const wait = waits.get(message.id);
      waits.delete(message.id);
      if (message.error) wait.reject(new Error(message.error.message));
      else wait.resolve(message.result);
    } else if (events.has(message.method)) events.get(message.method)(message.params);
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    seq += 1;
    waits.set(seq, { resolve, reject });
    socket.send(JSON.stringify({ id: seq, method, params }));
  });
  return { send, once: (method) => new Promise((resolve) => events.set(method, resolve)), close: () => socket.close() };
}

// This code runs in the page. The top window is the host and the frame at once, so it reads its own messages.
const LISTEN = `window.__texts = []; window.__errors = [];
addEventListener('message', function (event) {
  var data = event.data || {};
  if (data.channelId !== 'check-card') return;
  if (data.type === 'iface:contrast') window.__texts = data.texts;
  if (data.type === 'iface:error') window.__errors.push(data.message);
});`;
const controls = `Array.from(document.querySelectorAll('button,summary,select,input,[onclick],[role=button],[role=tab]')).slice(0, ${CONTROLS})`;
const press = (index) => `(function (node) {
  if (!node || !node.isConnected) return;
  if (node.type === 'range') { node.value = node.value === node.max ? node.min : node.max; node.dispatchEvent(new Event('input', { bubbles: true })); node.dispatchEvent(new Event('change', { bubbles: true })); }
  else if (node.nodeName === 'SELECT') { node.selectedIndex = node.options.length - 1; node.dispatchEvent(new Event('change', { bubbles: true })); }
  else node.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
})(window.__controls[${index}])`;
const centre = (index) => `(function (node) {
  var box = node && node.isConnected ? node.getBoundingClientRect() : null;
  return box && box.width && box.height ? { x: box.x + box.width / 2, y: box.y + box.height / 2, name: node.getAttribute('data-el') || (node.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 30) || node.nodeName.toLowerCase() } : null;
})(window.__controls[${index}])`;

async function checkCard(port, file, theme) {
  const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
  const page = await connect(target.webSocketDebuggerUrl);
  const read = async (expression) => (await page.send('Runtime.evaluate', { expression, returnByValue: true })).result.value;
  const size = (height) => page.send('Emulation.setDeviceMetricsOverride', { width: WIDTH, height, deviceScaleFactor: 1, mobile: false });
  const found = new Map();
  const errors = new Set();
  const note = async (when) => {
    const state = await read('({ texts: window.__texts, errors: window.__errors })');
    for (const text of state.texts) {
      const key = `${text.elementId} ${text.text}`;
      if (!found.has(key) || found.get(key).ratio > text.ratio) found.set(key, { ...text, theme, when });
    }
    for (const error of state.errors) errors.add(error);
  };
  try {
    await page.send('Page.enable');
    await page.send('Emulation.setFocusEmulationEnabled', { enabled: true });
    await page.send('Page.addScriptToEvaluateOnNewDocument', { source: LISTEN });
    await size(2000);
    const loaded = page.once('Page.loadEventFired');
    await page.send('Page.navigate', { url: require('url').pathToFileURL(file).href });
    await Promise.race([loaded, sleep(10000)]);
    // A point outside the window has no element, so the window holds the whole card.
    await size(Math.min(12000, Math.max(400, Math.ceil(await read('document.body.scrollHeight')) + 400)));
    await read(`window.postMessage({ channelId: 'check-card', type: 'iface:sync', theme: '${theme}', highlightMode: false, threads: [], activeThreadId: null, draft: null }, '*')`);
    await sleep(1300);
    await note('at the start');
    const count = await read(`(window.__controls = ${controls}).length`);
    for (let i = 0; i < count; i += 1) {
      const at = await read(centre(i));
      if (!at) continue;
      await page.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: at.x, y: at.y });
      await sleep(SETTLE);
      await note(`with the pointer on "${at.name}"`);
      await read(press(i));
      await sleep(SETTLE);
      await note(`after a click on "${at.name}"`);
    }
    return { found: [...found.values()], errors: [...errors], steps: 1 + count * 2 };
  } finally {
    page.close();
    await fetch(`http://127.0.0.1:${port}/json/close/${target.id}`).catch(() => undefined);
  }
}

async function main() {
  if (typeof WebSocket === 'undefined') throw new NoCheck('This Node.js has no WebSocket. Use Node.js 22 or later.');
  const cards = readCards(process.argv.slice(2));
  const frame = readFrame();
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'iface-check-'));
  const chrome = spawn(findChrome(), ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${path.join(folder, 'profile')}`, '--no-first-run', '--no-default-browser-check',
    '--hide-scrollbars', '--disable-gpu', '--disable-extensions', '--mute-audio', '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
    '--disable-backgrounding-occluded-windows', 'about:blank'], { stdio: 'ignore' });
  const ended = new Promise((resolve) => { chrome.once('exit', resolve); chrome.once('error', resolve); });
  try {
    let port = null;
    for (let i = 0; i < 100 && !port; i += 1) {
      await sleep(100);
      try { port = fs.readFileSync(path.join(folder, 'profile', 'DevToolsActivePort'), 'utf8').split('\n')[0].trim(); } catch { /* Chrome still starts. */ }
    }
    if (!port) throw new NoCheck('Chrome did not start. A sandbox can stop it.');
    const jobs = cards.flatMap((card, index) => {
      const file = path.join(folder, `${index}.html`);
      fs.writeFileSync(file, frame.replace('<!--IFACE-CARD-HTML-->', () => card.html));
      card.results = [];
      return ['light', 'dark'].map((theme) => async () => card.results.push(await checkCard(port, file, theme)));
    });
    await Promise.all(Array.from({ length: PARALLEL }, async () => { while (jobs.length > 0) await jobs.shift()(); }));

    let bad = false;
    for (const card of cards) {
      const texts = card.results.flatMap((result) => result.found).sort((a, b) => a.ratio - b.ratio);
      const errors = [...new Set(card.results.flatMap((result) => result.errors))];
      const steps = card.results.reduce((sum, result) => sum + result.steps, 0);
      bad = bad || texts.length > 0 || errors.length > 0;
      console.log(`${texts.length || errors.length ? 'bad' : 'ok '}  ${card.name}: ${texts.length} unreadable ${texts.length === 1 ? 'text' : 'texts'} in ${steps} states, light and dark`);
      for (const text of texts) console.log(`     ${text.ratio.toFixed(2)}  ${text.theme}  ${text.elementId ? `#${text.elementId}` : '(no data-el)'} "${text.text}" ${text.color} on ${text.background}, ${text.when}`);
      for (const error of errors) console.log(`     script error: ${error}`);
    }
    if (bad) console.log('Give each text a ratio of 3 or more: --paper on --ink, and --ink or --g1 on --paper or --g3. Set the text colour in each rule that sets a background.');
    process.exitCode = bad ? 1 : 0;
  } finally {
    chrome.kill();
    await Promise.race([ended, sleep(3000)]);
    fs.rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}

main().catch((error) => {
  process.stderr.write(`check-card: ${error instanceof NoCheck ? error.message : error.stack}\n`);
  process.exitCode = 2;
});
