#!/usr/bin/env node
// Publishes @kodax-ai/botui to npm. Modeled on KodaX's scripts/release.mjs,
// minus the build: BotUI ships its source files as they are.
//
// Usual flow:
//   npm version patch            # or minor / major / 0.2.0-beta.0; commits and tags v<version>
//   npm run release:dry          # everything below, but npm publish --dry-run
//   npm run release              # real publish (irreversible)
//   git push --follow-tags
//
// Flags:
//   --dry-run        run every step, publish with --dry-run
//   --pack-only      write .release/<name>-<version>.tgz for `npm install <path>`; no publish
//   --otp=123456     one-time password for npm 2FA
//   --tag=next       npm dist-tag; default is the prerelease id (beta, rc...) or latest
//   --skip-check     skip the headless Chrome run of tests/check.html
//   --allow-dirty    skip the clean-worktree and git-tag checks (dry-run / pack-only only)
//
// Steps:
//   1. Sanity: package name, files allowlist, exports, LICENSE, version not yet on npm.
//   2. Git: worktree clean and tag v<version> on HEAD (real publish only; warns otherwise).
//   3. tests/check.html in headless Chrome must say PASS.
//   4. Flip package.json private:true -> false, npm pack, restore the pristine bytes
//      (try/finally). The dev tree stays private so a bare `npm publish` is refused.
//   5. Audit the tarball: required files present, no dev files, every relative
//      import resolves inside the tarball, and the package imports by name in Node.
//   6. npm publish <tarball> to registry.npmjs.org (whatever .npmrc says).

import {existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {runCheck} from './check.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkgPath = path.join(root, 'package.json');
const outDir = path.join(root, '.release');
const REGISTRY = 'https://registry.npmjs.org/';
const EXPECTED_NAME = '@kodax-ai/botui';

// What a consumer must get, and what must never leave the repo.
const REQUIRED = ['package.json', 'README.md', 'LICENSE', 'NOTICE', 'index.js', 'index.d.ts', 'element.js', 'core/core.js', 'core/registry.js', 'core/states.js', 'themes/solids/index.js'];
const FORBIDDEN = [/^tests\//, /^avatar-lab\//, /^docs\//, /^scripts\//, /\/shots\//, /\.html$/, /\.png$/, /playground/, /^HANDOFF\.md$/, /\.cmd$/];
// Imported by name in Node to prove exports resolve. element.js needs a DOM, so it is only checked for presence.
const NODE_IMPORTS = ['', '/themes/solids', '/core'];

const argv = process.argv.slice(2);
const flag = (name) => argv.includes(`--${name}`);
const option = (name) => argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1];
const dryRun = flag('dry-run');
const packOnly = flag('pack-only');
const skipCheck = flag('skip-check');
const allowDirty = flag('allow-dirty');
const otp = option('otp');

const log = (msg) => console.log(`[release] ${msg}`);

function run(cmd, args, {capture = false, cwd = root} = {}) {
  const result = spawnSync(cmd, args, {cwd, encoding: 'utf8', stdio: capture ? 'pipe' : 'inherit', shell: process.platform === 'win32' && cmd === 'npm'});
  if (result.status !== 0) {
    throw new Error(`${cmd} ${args.join(' ')} exited with code ${result.status}${capture ? `\n${result.stderr || result.stdout}` : ''}`);
  }
  return result.stdout ?? '';
}

function git(args) {
  return spawnSync('git', args, {cwd: root, encoding: 'utf8'});
}

function sanity(pkg) {
  if (pkg.name !== EXPECTED_NAME) throw new Error(`package.json#name is ${JSON.stringify(pkg.name)}, expected ${EXPECTED_NAME}`);
  if (pkg.private !== true) throw new Error('package.json#private must stay true in the repo; this script flips it only inside the tarball');
  if (!Array.isArray(pkg.files) || pkg.files.length === 0) throw new Error('package.json#files is empty; npm would pack the whole repo');
  if (!pkg.exports?.['.'] || !pkg.exports['./themes/solids']) throw new Error('package.json#exports is missing "." or "./themes/solids"');
  if (pkg.publishConfig?.access !== 'public') throw new Error('package.json#publishConfig.access must be "public" for a scoped package');
  if (!existsSync(path.join(root, 'LICENSE'))) throw new Error('LICENSE is missing; add one before publishing');
  if (!pkg.license) throw new Error('package.json#license is missing');
}

function versionPublished(name, version) {
  const result = spawnSync('npm', ['view', `${name}@${version}`, 'version', `--registry=${REGISTRY}`], {cwd: root, encoding: 'utf8', shell: process.platform === 'win32'});
  return result.status === 0 && result.stdout.trim() === version;
}

function checkGit(version) {
  const problems = [];
  if (git(['status', '--porcelain']).stdout.trim() !== '') problems.push('worktree has uncommitted changes');
  const tagged = git(['tag', '--points-at', 'HEAD']).stdout.split(/\s+/);
  if (!tagged.includes(`v${version}`)) problems.push(`HEAD is not tagged v${version} (run \`npm version <patch|minor|major|x.y.z>\`)`);
  if (problems.length === 0) return;
  if (dryRun || packOnly) {
    for (const p of problems) log(`WARNING: ${p}. A real publish would refuse.`);
  } else if (allowDirty) {
    throw new Error('--allow-dirty is only for --dry-run or --pack-only');
  } else {
    throw new Error(problems.join('; '));
  }
}

// npm pack with private:false written into package.json, then restore the exact bytes.
function pack({publishable}) {
  mkdirSync(outDir, {recursive: true});
  const pristine = readFileSync(pkgPath, 'utf8');
  if (publishable) {
    const pkg = JSON.parse(pristine);
    pkg.private = false;
    writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');
  }
  try {
    const json = run('npm', ['pack', '--json', '--pack-destination', outDir], {capture: true});
    const [info] = JSON.parse(json.slice(json.indexOf('[')));
    return {tarball: path.join(outDir, info.filename), files: info.files.map((f) => f.path.replace(/\\/g, '/'))};
  } finally {
    writeFileSync(pkgPath, pristine);
  }
}

// Extracts an npm pack tarball (ustar, every entry under package/) into dir.
// Done in Node because GNU tar from Git Bash reads "C:" as a remote host.
function untar(tarball, dir) {
  const data = gunzipSync(readFileSync(tarball));
  const field = (offset, length) => data.toString('utf8', offset, offset + length).replace(/\0[\s\S]*$/, '');
  for (let at = 0; at + 512 <= data.length && data[at] !== 0;) {
    const name = [field(at + 345, 155), field(at, 100)].filter(Boolean).join('/');
    const size = parseInt(field(at + 124, 12).trim() || '0', 8);
    const type = field(at + 156, 1) || '0';
    const body = at + 512;
    if (type === '0') {
      const file = path.join(dir, name.replace(/^package\//, ''));
      mkdirSync(path.dirname(file), {recursive: true});
      writeFileSync(file, data.subarray(body, body + size));
    }
    at = body + Math.ceil(size / 512) * 512;
  }
}

function audit({tarball, files}) {
  const present = new Set(files);
  const missing = REQUIRED.filter((f) => !present.has(f));
  if (missing.length) throw new Error(`tarball is missing: ${missing.join(', ')}`);
  const leaked = files.filter((f) => FORBIDDEN.some((re) => re.test(f)));
  if (leaked.length) throw new Error(`tarball contains dev files: ${leaked.join(', ')}`);

  // Every relative import must land on a file that is in the tarball.
  const broken = [];
  for (const file of files.filter((f) => f.endsWith('.js'))) {
    const source = readFileSync(path.join(root, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    for (const [, spec] of source.matchAll(/(?:from|import)\s*\(?\s*['"](\.{1,2}\/[^'"]+)['"]/g)) {
      const target = path.posix.normalize(path.posix.join(path.posix.dirname(file), spec));
      if (!present.has(target)) broken.push(`${file} -> ${spec}`);
    }
  }
  if (broken.length) throw new Error(`imports point outside the tarball (fix package.json#files):\n  ${broken.join('\n  ')}`);

  // Install the tarball the way a consumer would and import it by name.
  const sandbox = mkdtempSync(path.join(tmpdir(), 'botui-release-'));
  try {
    const target = path.join(sandbox, 'node_modules', ...EXPECTED_NAME.split('/'));
    mkdirSync(target, {recursive: true});
    untar(tarball, target);
    const script = NODE_IMPORTS.map((sub) => `await import('${EXPECTED_NAME}${sub}');`).join(' ');
    run(process.execPath, ['--input-type=module', '-e', script], {capture: true, cwd: sandbox});
  } finally {
    rmSync(sandbox, {recursive: true, force: true});
  }
}

async function main() {
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
  const {name, version} = pkg;
  const distTag = option('tag') ?? (version.includes('-') ? version.split('-')[1].split('.')[0] : 'latest');
  log(`${name}@${version}  ${packOnly ? 'PACK ONLY' : dryRun ? `DRY RUN (tag ${distTag})` : `REAL PUBLISH (tag ${distTag}, irreversible)`}`);

  sanity(pkg);
  if (!packOnly && versionPublished(name, version)) throw new Error(`${name}@${version} is already on npm; bump the version first (npm version patch)`);
  checkGit(version);

  if (skipCheck) {
    log('-- skipping tests/check.html (--skip-check)');
  } else {
    log('-- tests/check.html in headless Chrome');
    const {ok, text} = await runCheck();
    if (!ok) throw new Error(`self-check failed:\n${text}`);
    log(`   ${text}`);
  }

  log('-- npm pack');
  const packed = pack({publishable: !packOnly});
  audit(packed);
  log(`   ${packed.files.length} files, audit passed: ${path.relative(root, packed.tarball)}`);

  if (packOnly) {
    log('');
    log('Tarball keeps private:true, so npm will refuse to publish it. To try it in another project:');
    log(`  npm install ${packed.tarball}`);
    return;
  }

  const args = ['publish', packed.tarball, `--registry=${REGISTRY}`, `--tag=${distTag}`, '--access=public'];
  if (dryRun) args.push('--dry-run');
  if (otp) args.push(`--otp=${otp}`);
  log(`-- npm ${args.join(' ')}`);
  run('npm', args);

  log('');
  if (dryRun) {
    log('Dry run complete. Nothing was published.');
  } else {
    log(`Published ${name}@${version} (${distTag}).`);
    log('Next: git push --follow-tags');
    log(`Verify: npm view ${name}@${version} version --registry=${REGISTRY}  (propagation can take a minute)`);
  }
}

try {
  await main();
} catch (error) {
  console.error(`[release] ERROR ${error.message}`);
  process.exit(1);
}
