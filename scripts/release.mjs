#!/usr/bin/env node
// Publishes @kodax-ai/botui to npm. Modeled on KodaX's scripts/release.mjs,
// minus the build: BotUI ships its source files as they are.
//
// One command (`npm run release <args>` is the same; flags then need `npm run release -- <args>`):
//   node scripts/release.mjs alpha           # 0.1.0 -> 0.1.1-alpha.0; again -> alpha.1
//   node scripts/release.mjs alpha minor     # 0.1.0 -> 0.2.0-alpha.0 (level only when starting from a final version)
//   node scripts/release.mjs beta            # 0.2.0-alpha.3 -> 0.2.0-beta.0; again -> beta.1
//   node scripts/release.mjs rc              # 0.2.0-beta.1 -> 0.2.0-rc.0
//   node scripts/release.mjs final           # 0.2.0-rc.2 -> 0.2.0, published as latest
//   node scripts/release.mjs patch           # 0.2.0 -> 0.2.1 (also minor / major / prerelease / an exact x.y.z)
//   node scripts/release.mjs                 # publish the version you wrote in package.json yourself (committed);
//                                            # HEAD gets tagged v<version> if it is not already
//   node scripts/release.mjs beta --dry-run  # rehearse: every step, nothing committed, npm publish --dry-run
//   node scripts/release.mjs --pack-only     # tarball in .release/ for `npm install <path>`; no publish
// Each release commits "Release v<version>", tags it, asks y/N, publishes, and pushes.
// The new version must be higher than the current one.
//
// Flags:
//   --dry-run        rehearse; git and package.json are left untouched
//   --pack-only      write .release/<name>-<version>.tgz; no publish
//   --otp=123456     one-time password for npm 2FA
//   --tag=next       npm dist-tag; default is the prerelease id (beta, rc...) or latest
//   --preid=beta     prerelease id for pre* bumps (default: the current one, else beta)
//   --yes            do not ask before the real publish
//   --no-push        do not push the release commit and tag to origin afterwards
//   --skip-check     skip the headless Chrome run of tests/check.html
//
// Steps:
//   1. Sanity: package name, files allowlist, exports, LICENSE, target version not yet on npm.
//   2. Git: no tracked changes; tag v<target> must not exist on any other commit.
//   3. tests/check.html in headless Chrome must say PASS.
//   4. npm pack with private:false and the target version written into package.json,
//      then restore the pristine bytes (try/finally). The repo stays private, so a
//      bare `npm publish` is refused.
//   5. Audit the tarball: required files present, no dev files, every packed file
//      committed and unmodified, every relative import resolves inside the tarball,
//      and the package imports by name in Node.
//   6. With a bump: write the version, commit "Release v<target>", tag v<target>.
//      Without one: tag HEAD v<version> unless it already is.
//      Everything that can fail has already run, so a failed audit leaves no commit behind.
//   7. Confirm, then npm publish <tarball> to registry.npmjs.org (whatever .npmrc says).
//   8. git push origin <branch> v<target>.

import {existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {spawnSync} from 'node:child_process';
import {createInterface} from 'node:readline/promises';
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
const BUMPS = ['major', 'minor', 'patch', 'premajor', 'preminor', 'prepatch', 'prerelease'];
const STAGES = ['alpha', 'beta', 'rc'];
const LEVELS = ['patch', 'minor', 'major'];
const SEMVER = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/;

// `npm run release --dry-run` does not pass --dry-run on: npm keeps the flag and
// exports it as npm_config_dry_run. Reading both makes `npm run release <anything>`
// behave exactly like `node scripts/release.mjs <anything>`.
const FLAGS = ['dry-run', 'pack-only', 'skip-check', 'yes', 'no-push'];
const OPTIONS = ['otp', 'tag', 'preid'];
const usage = (msg) => { console.error(`[release] ERROR ${msg}`); process.exit(1); };
const envKey = (name) => `npm_config_${name.replace(/-/g, '_')}`;
const argv = process.argv.slice(2);
for (const a of argv.filter((a) => a.startsWith('-'))) {
  const known = FLAGS.includes(a.slice(2)) || OPTIONS.some((o) => a.startsWith(`--${o}=`));
  if (!known) usage(`unknown option ${a}; known: ${[...FLAGS.map((f) => `--${f}`), ...OPTIONS.map((o) => `--${o}=...`)].join(' ')}`);
}
const flag = (name) => argv.includes(`--${name}`) || process.env[envKey(name)] === 'true';
const option = (name) => argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1] ?? (process.env[envKey(name)] || undefined);
const positional = argv.filter((a) => !a.startsWith('-'));
const dryRun = flag('dry-run');
const packOnly = flag('pack-only');
const skipCheck = flag('skip-check');
const assumeYes = flag('yes');
const push = !flag('no-push') && process.env.npm_config_push !== '' && process.env.npm_config_push !== 'false';
const otp = option('otp');
const [bump, level] = positional;
if (positional.length > 2) usage(`too many arguments: ${positional.join(' ')}`);

// The npm processes this script starts must not inherit those flags
// (npm_config_dry_run would turn `npm pack` into a dry run that writes nothing).
const CHILD_ENV = Object.fromEntries(Object.entries(process.env).filter(([k]) => ![...FLAGS, 'push', ...OPTIONS].map(envKey).includes(k)));

const log = (msg) => console.log(`[release] ${msg}`);

function run(cmd, args, {capture = false, cwd = root} = {}) {
  const result = spawnSync(cmd, args, {cwd, env: CHILD_ENV, encoding: 'utf8', stdio: capture ? 'pipe' : 'inherit', shell: process.platform === 'win32' && cmd === 'npm'});
  if (result.status !== 0) {
    throw new Error(`${cmd} ${args.join(' ')} exited with code ${result.status}${capture ? `\n${result.stderr || result.stdout}` : ''}`);
  }
  return result.stdout ?? '';
}

const git = (args) => run('git', args, {capture: true}).trim();

// alpha / beta / rc / final walk the prerelease ladder; the rest follow `npm version <bump>`.
function nextVersion(current, how, preid, level) {
  const [, ma, mi, pa, pre] = SEMVER.exec(current);
  const [x, y, z] = [Number(ma), Number(mi), Number(pa)];
  if (level !== undefined && !STAGES.includes(how)) throw new Error(`unexpected argument "${level}"`);
  if (STAGES.includes(how)) {
    if (pre) {
      if (level !== undefined) throw new Error(`${current} is already a prerelease of ${x}.${y}.${z}; "${level}" only applies when starting from a final version`);
      const parts = pre.split('.');
      const last = Number(parts.at(-1));
      return parts[0] === how && Number.isInteger(last) ? `${x}.${y}.${z}-${how}.${last + 1}` : `${x}.${y}.${z}-${how}.0`;
    }
    if (!LEVELS.includes(level ?? 'patch')) throw new Error(`level must be ${LEVELS.join(' / ')}, got "${level}"`);
    const base = {patch: `${x}.${y}.${z + 1}`, minor: `${x}.${y + 1}.0`, major: `${x + 1}.0.0`}[level ?? 'patch'];
    return `${base}-${how}.0`;
  }
  if (how === 'final') {
    if (!pre) throw new Error(`${current} is already a final version; use patch / minor / major`);
    return `${x}.${y}.${z}`;
  }
  if (SEMVER.test(how)) return how;
  if (!BUMPS.includes(how)) throw new Error(`unknown version "${how}"; use ${[...STAGES, 'final', ...BUMPS].join(' / ')} or an exact x.y.z`);
  const id = preid || pre?.split('.')[0].replace(/^\d+$/, '') || 'beta';
  switch (how) {
    case 'major': return pre && y === 0 && z === 0 ? `${x}.0.0` : `${x + 1}.0.0`;
    case 'minor': return pre && z === 0 ? `${x}.${y}.0` : `${x}.${y + 1}.0`;
    case 'patch': return pre ? `${x}.${y}.${z}` : `${x}.${y}.${z + 1}`;
    case 'premajor': return `${x + 1}.0.0-${id}.0`;
    case 'preminor': return `${x}.${y + 1}.0-${id}.0`;
    case 'prepatch': return `${x}.${y}.${z + 1}-${id}.0`;
    case 'prerelease': {
      if (!pre) return `${x}.${y}.${z + 1}-${id}.0`;
      const parts = pre.split('.');
      const last = Number(parts.at(-1));
      if (preid && parts[0] !== preid) return `${x}.${y}.${z}-${id}.0`;
      return Number.isInteger(last) ? `${x}.${y}.${z}-${[...parts.slice(0, -1), last + 1].join('.')}` : `${x}.${y}.${z}-${pre}.0`;
    }
  }
}

// Semver precedence: -1, 0 or 1.
function compareVersions(a, b) {
  const [, ...pa] = SEMVER.exec(a);
  const [, ...pb] = SEMVER.exec(b);
  for (let i = 0; i < 3; i++) if (Number(pa[i]) !== Number(pb[i])) return Number(pa[i]) < Number(pb[i]) ? -1 : 1;
  if (!pa[3] || !pb[3]) return pa[3] === pb[3] ? 0 : pa[3] ? -1 : 1;
  const [qa, qb] = [pa[3].split('.'), pb[3].split('.')];
  for (let i = 0; i < Math.max(qa.length, qb.length); i++) {
    if (qa[i] === undefined || qb[i] === undefined) return qa[i] === undefined ? -1 : 1;
    const [na, nb] = [/^d+$/.test(qa[i]), /^d+$/.test(qb[i])];
    if (na && nb && Number(qa[i]) !== Number(qb[i])) return Number(qa[i]) < Number(qb[i]) ? -1 : 1;
    if (na !== nb) return na ? -1 : 1;
    if (qa[i] !== qb[i]) return qa[i] < qb[i] ? -1 : 1;
  }
  return 0;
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
  const result = spawnSync('npm', ['view', `${name}@${version}`, 'version', `--registry=${REGISTRY}`], {cwd: root, env: CHILD_ENV, encoding: 'utf8', shell: process.platform === 'win32'});
  return result.status === 0 && result.stdout.trim() === version;
}

// Untracked files outside the package do not matter; packed files are checked in audit().
// Returns true when HEAD still needs the v<version> tag (version written by hand, not yet tagged).
function checkGit(version) {
  const problems = [];
  if (git(['status', '--porcelain', '--untracked-files=no']) !== '') problems.push('tracked files have uncommitted changes');
  const tagExists = git(['tag', '--list', `v${version}`]) !== '';
  const tagOnHead = git(['tag', '--points-at', 'HEAD']).split(/\s+/).includes(`v${version}`);
  if (tagExists && (bump || !tagOnHead)) {
    problems.push(`tag v${version} already exists on another commit; choose a new version`);
  }
  if (problems.length) {
    if (!dryRun && !packOnly) throw new Error(problems.join('; '));
    for (const p of problems) log(`WARNING: ${p}. A real publish would refuse.`);
  }
  const needTag = !bump && !tagExists;
  if (needTag) log(`-- HEAD is not tagged yet; v${version} will be tagged on HEAD after you confirm`);
  return needTag;
}

// npm pack with the given fields written into package.json, then restore the exact bytes.
function pack(overrides) {
  mkdirSync(outDir, {recursive: true});
  const pristine = readFileSync(pkgPath, 'utf8');
  if (Object.keys(overrides).length) writeFileSync(pkgPath, JSON.stringify({...JSON.parse(pristine), ...overrides}, null, 2) + '\n');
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

function audit({tarball, files}, {strict}) {
  const present = new Set(files);
  const missing = REQUIRED.filter((f) => !present.has(f));
  if (missing.length) throw new Error(`tarball is missing: ${missing.join(', ')}`);
  const leaked = files.filter((f) => FORBIDDEN.some((re) => re.test(f)));
  if (leaked.length) throw new Error(`tarball contains dev files: ${leaked.join(', ')}`);

  // What ships must be exactly what is committed (package.json is rewritten on purpose).
  const shipped = files.filter((f) => f !== 'package.json');
  const tracked = new Set(git(['ls-files', '--', ...shipped]).split('\n'));
  const dirty = git(['status', '--porcelain', '--untracked-files=no', '--', ...shipped]);
  const uncommitted = [...shipped.filter((f) => !tracked.has(f)).map((f) => `${f} (untracked)`), ...(dirty ? dirty.split('\n') : [])];
  if (uncommitted.length) {
    const detail = `packed files are not committed: ${uncommitted.join(', ')}`;
    if (strict) throw new Error(detail);
    log(`WARNING: ${detail}. A real publish would refuse.`);
  }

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

// Rewrites only the "version" value so the file keeps its hand-written layout.
function commitVersion(version) {
  const raw = readFileSync(pkgPath, 'utf8');
  const next = raw.replace(/("version"\s*:\s*")[^"]*(")/, `$1${version}$2`);
  if (next === raw) throw new Error('could not find "version" in package.json');
  writeFileSync(pkgPath, next);
  git(['add', 'package.json']);
  git(['commit', '-m', `Release v${version}`]);
  git(['tag', '-a', `v${version}`, '-m', `v${version}`]);
  log(`-- committed and tagged v${version}`);
}

async function confirm(question) {
  if (assumeYes) return true;
  if (!process.stdin.isTTY) throw new Error('not a terminal; pass --yes to publish without the prompt');
  const rl = createInterface({input: process.stdin, output: process.stdout});
  try {
    return /^y(es)?$/i.test((await rl.question(`[release] ${question} [y/N] `)).trim());
  } finally {
    rl.close();
  }
}

async function main() {
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
  const {name} = pkg;
  const current = pkg.version;
  const version = bump ? nextVersion(current, bump, option('preid'), level) : current;
  if (!SEMVER.test(version)) throw new Error(`"${version}" is not a valid version`);
  if (bump && compareVersions(version, current) <= 0) throw new Error(`${version} is not higher than the current ${current}; versions must only go up`);
  const distTag = option('tag') ?? (version.includes('-') ? version.split('-')[1].split('.')[0] : 'latest');
  const real = !dryRun && !packOnly;
  const mode = packOnly ? 'PACK ONLY' : dryRun ? `DRY RUN, tag ${distTag}` : `REAL PUBLISH, tag ${distTag}`;
  log(`${name}@${version}${bump ? ` (from ${current})` : ''}  ${mode}`);

  sanity(pkg);
  if (!packOnly && versionPublished(name, version)) throw new Error(`${name}@${version} is already on npm; pass a new version (e.g. node scripts/release.mjs patch)`);
  const needTag = checkGit(version);

  if (skipCheck) {
    log('-- skipping tests/check.html (--skip-check)');
  } else {
    log('-- tests/check.html in headless Chrome');
    const {ok, text} = await runCheck();
    if (!ok) throw new Error(`self-check failed:\n${text}`);
    log(`   ${text}`);
  }

  log('-- npm pack');
  const overrides = {...(packOnly ? {} : {private: false}), ...(version !== current ? {version} : {})};
  const packed = pack(overrides);
  audit(packed, {strict: real});
  log(`   ${packed.files.length} files, audit passed: ${path.relative(root, packed.tarball)}`);

  if (packOnly) {
    log('');
    log('Tarball keeps private:true, so npm will refuse to publish it. To try it in another project:');
    log(`  npm install ${packed.tarball}`);
    return;
  }

  if (real) {
    if (!(await confirm(`Publish ${name}@${version} to npm with tag "${distTag}"? This cannot be undone.`))) {
      log('Cancelled. Nothing was committed or published.');
      return;
    }
    if (bump) {
      commitVersion(version);
    } else if (needTag) {
      git(['tag', '-a', `v${version}`, '-m', `v${version}`]);
      log(`-- tagged HEAD as v${version}`);
    }
  }

  const args = ['publish', packed.tarball, `--registry=${REGISTRY}`, `--tag=${distTag}`, '--access=public'];
  if (dryRun) args.push('--dry-run');
  if (otp) args.push(`--otp=${otp}`);
  log(`-- npm ${args.join(' ')}`);
  try {
    run('npm', args);
  } catch (error) {
    if (real && bump) {
      log(`The release commit and tag v${version} exist locally but nothing was published.`);
      log('Fix the cause (often a missing or expired --otp) and run again without the bump:');
      log('  node scripts/release.mjs --otp=123456');
    }
    throw error;
  }

  log('');
  if (dryRun) {
    log('Dry run complete. Nothing was committed or published.');
    return;
  }
  log(`Published ${name}@${version} (${distTag}).`);
  const branch = git(['rev-parse', '--abbrev-ref', 'HEAD']);
  if (push) {
    log(`-- git push origin ${branch} v${version}`);
    run('git', ['push', 'origin', branch, `v${version}`]);
  } else {
    log(`Not pushed (--no-push). Later: git push origin ${branch} v${version}`);
  }
  log(`Verify: npm view ${name}@${version} version --registry=${REGISTRY}  (propagation can take a minute)`);
}

try {
  await main();
} catch (error) {
  console.error(`[release] ERROR ${error.message}`);
  process.exit(1);
}
