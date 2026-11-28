#!/usr/bin/env node
// Runs tests/check.html in headless Chrome and exits non-zero unless it says PASS.
//
//   node scripts/check.mjs
//
// ES modules do not load from file://, so this serves the repo on a random
// local port for the duration of the run. Chrome is found at the usual install
// paths; set CHROME_PATH to override.

import {createServer} from 'node:http';
import {existsSync, readFileSync, statSync} from 'node:fs';
import {execFile} from 'node:child_process';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json'};

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe'),
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ];
  return candidates.find((p) => p && existsSync(p));
}

function serve() {
  const server = createServer((req, res) => {
    const file = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!file.startsWith(root) || !existsSync(file) || !statSync(file).isFile()) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, {'content-type': TYPES[path.extname(file)] || 'application/octet-stream'});
    res.end(readFileSync(file));
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

export async function runCheck() {
  const chrome = findChrome();
  if (!chrome) throw new Error('Chrome not found. Set CHROME_PATH to a Chrome or Edge executable.');
  const server = await serve();
  try {
    const url = `http://127.0.0.1:${server.address().port}/tests/check.html`;
    // Async on purpose: the server answers Chrome from this same event loop.
    const dom = await new Promise((resolve, reject) => {
      execFile(chrome, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
        '--virtual-time-budget=10000', '--dump-dom', url], {maxBuffer: 64 * 1024 * 1024, timeout: 120000},
      (error, stdout) => (error ? reject(error) : resolve(stdout)));
    });
    const out = /<pre id="out"[^>]*>([\s\S]*?)<\/pre>/.exec(dom)?.[1];
    if (!out || out.startsWith('running')) throw new Error('tests/check.html produced no result. Is the page still printing PASS/FAIL?');
    const text = out.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').trim();
    return {ok: text.startsWith('PASS'), text};
  } finally {
    server.close();
  }
}

/** The package entry must load the default theme only; every other theme arrives when imported. */
export async function checkEntry() {
  const {themeNames, createAvatar, getTheme} = await import('../index.js');
  const names = themeNames();
  if (names.length !== 1 || names[0] !== 'solids') throw new Error('The package entry loaded more than the default theme: ' + names.join(', '));
  if (!getTheme('solids') || typeof createAvatar !== 'function') throw new Error('The package entry did not register the solids');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    await checkEntry();
    const {ok, text} = await runCheck();
    console.log(text);
    process.exit(ok ? 0 : 1);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
