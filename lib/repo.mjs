import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto'; import fs from 'node:fs'; import path from 'node:path'; import net from 'node:net'; import os from 'node:os';
export const git = (cwd, ...a) => execFileSync('git', a, { cwd, encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const NOT_UI = /(^|\/)(__tests__|tests?|e2e|docs\/superpowers|\.github)\/|\.(test|spec)\.|\.md$|LICENSE|\.sh$/;

// Every commit that could have changed the screen, oldest first. Merges count as one step unless --all.
// --via <branch> follows that branch's own steps until it was merged, then carries on.
export function commits(repo, { all, via } = {}) {
  const read = (...a) => git(repo, 'log', '--reverse', ...a, '--name-only', '--format=%x01%H%x02%aI%x02%s%x02');
  const raw = via ? read('--first-parent', '-m', via) + '\n' + read('--first-parent', '-m', '--ancestry-path', `${via}..HEAD`) : read(...(all ? ['--topo-order'] : ['--first-parent', '-m']));
  const seen = new Set();
  return raw.split('\x01').slice(1).map((r, n) => { const [hash, date, subject, files] = r.split('\x02'); return { hash, date, subject, n, files: files.trim().split('\n').filter(Boolean) }; })
    .filter(c => !seen.has(c.hash) && seen.add(c.hash)).filter(c => c.files.some(f => !NOT_UI.test(f)));
}
export function sample(list, max) {
  if (list.length <= max) return list; const idx = new Set(); for (let i = 0; i < max; i++) idx.add(Math.round(i * (list.length - 1) / (max - 1))); return [...idx].map(i => list[i]);
}
// A private clone: the original repo is only ever read.
export function clone(repo, dir) {
  if (!fs.existsSync(dir)) { fs.mkdirSync(path.dirname(dir), { recursive: true }); execFileSync('git', ['clone', '-q', '--no-hardlinks', '--no-checkout', repo, dir]); git(dir, 'remote', 'remove', 'origin'); }
  return dir;
}
export const checkout = (dir, hash) => { git(dir, 'checkout', '-q', '-f', '--detach', hash); git(dir, 'clean', '-fdq'); }; // clean keeps ignored files: node_modules, build cache

export function depsKey(dir) {
  const h = createHash('sha1'); for (const f of git(dir, 'ls-files').split('\n')) if (/(^|\/)(package\.json|pnpm-lock\.yaml|pnpm-workspace\.yaml|package-lock\.json|yarn\.lock|bun\.lockb?|\.nvmrc|\.node-version)$/.test(f)) h.update(f + fs.readFileSync(path.join(dir, f))); return h.digest('hex').slice(0, 10);
}
// Old versions run on the Node they were written for (.nvmrc, .node-version or engines), downloaded once from nodejs.org.
// 16 is the oldest Node built for Apple Silicon; 22 and newer use this machine's own Node.
let nodePath = null;
function pinnedMajor(dir) {
  for (const f of ['.nvmrc', '.node-version']) { try { const m = fs.readFileSync(path.join(dir, f), 'utf8').match(/(\d+)/); if (m) return +m[1]; } catch {} }
  const m = String(readPkg(dir)?.engines?.node || '').match(/(\d+)/); return m ? +m[1] : null;
}
function useNode(dir) {
  const want = pinnedMajor(dir); nodePath = null;
  if (!want || want >= 22) return;
  const major = Math.max(16, want), cache = path.join(os.homedir(), '.cache', 'making-of', 'node');
  const have = fs.existsSync(cache) && fs.readdirSync(cache).find(v => v.startsWith(`v${major}.`));
  let ver = have;
  if (!ver) {
    ver = JSON.parse(execFileSync('curl', ['-fsSL', 'https://nodejs.org/dist/index.json'], { encoding: 'utf8', maxBuffer: 1 << 26 })).find(r => r.version.startsWith(`v${major}.`)).version;
    const arch = process.arch === 'arm64' ? 'arm64' : 'x64', plat = process.platform === 'darwin' ? 'darwin' : 'linux', tmp = path.join(cache, ver + '.tmp');
    fs.mkdirSync(tmp, { recursive: true });
    execFileSync('sh', ['-c', `curl -fsSL https://nodejs.org/dist/${ver}/node-${ver}-${plat}-${arch}.tar.gz | tar -xz -C "${tmp}" --strip-components 1`]);
    fs.renameSync(tmp, path.join(cache, ver));
  }
  nodePath = path.join(cache, ver, 'bin');
}
// Webpack 4 hashes with md4, which OpenSSL 3 (Node 17+) only allows with the legacy provider; Node 16 rejects the flag.
const withNode = env => { const major = nodePath ? +path.basename(path.dirname(nodePath)).slice(1).split('.')[0] : +process.versions.node.split('.')[0];
  return { ...env, ...(nodePath ? { PATH: nodePath + ':' + env.PATH } : {}), ...(major >= 17 ? { NODE_OPTIONS: '--openssl-legacy-provider' } : {}) }; };
// node-sass is a native module with no build for Apple Silicon or new Node. Dart Sass (pure JS) does the same job:
// put it in node-sass's place so old projects compile unchanged.
function swapNodeSass(dir) {
  const ns = path.join(dir, 'node_modules', 'node-sass'), sass = path.join(dir, 'node_modules', 'sass');
  if (!fs.existsSync(ns)) return;
  if (!fs.existsSync(sass)) {
    const cache = path.join(os.homedir(), '.cache', 'making-of', 'sass-1.32.13');
    if (!fs.existsSync(cache)) { const tmp = cache + '.tmp'; fs.mkdirSync(tmp, { recursive: true }); execFileSync('sh', ['-c', `curl -fsSL https://registry.npmjs.org/sass/-/sass-1.32.13.tgz | tar -xz -C "${tmp}" --strip-components 1`]); fs.renameSync(tmp, cache); }
    fs.cpSync(cache, sass, { recursive: true });
  }
  fs.writeFileSync(path.join(ns, 'making-of-shim.js'), "module.exports = require('sass');\n");
  const pj = JSON.parse(fs.readFileSync(path.join(ns, 'package.json'), 'utf8')); pj.main = 'making-of-shim.js'; fs.writeFileSync(path.join(ns, 'package.json'), JSON.stringify(pj));
}
// When a project changes package manager (npm -> yarn -> pnpm), the old tree must go, or both sets of packages mix.
function clearIfManagerChanged(dir, kind) {
  const mark = path.join(dir, 'node_modules', '.making-of-manager');
  if (fs.existsSync(mark) && fs.readFileSync(mark, 'utf8') === kind) return;
  const out = execFileSync('find', [dir, '-name', 'node_modules', '-type', 'd', '-prune', '-not', '-path', '*/.git/*'], { encoding: 'utf8' }).split('\n').filter(Boolean);
  for (const d of out) fs.rmSync(d, { recursive: true, force: true });
}
export function install(dir) {
  useNode(dir);
  const has = f => fs.existsSync(path.join(dir, f)); if (!has('package.json')) return 'no packages';
  const kind = has('pnpm-lock.yaml') ? 'pnpm' : has('yarn.lock') ? 'yarn' : has('bun.lock') || has('bun.lockb') ? 'bun' : 'npm';
  clearIfManagerChanged(dir, kind);
  const tries = has('pnpm-lock.yaml') ? [['pnpm', 'install', '--ignore-scripts', '--prefer-offline', '--frozen-lockfile'], ['pnpm', 'install', '--ignore-scripts', '--prefer-offline', '--no-frozen-lockfile']]
    : has('yarn.lock') ? [[...yarn(), 'install', '--ignore-scripts', '--ignore-engines', '--frozen-lockfile'], [...yarn(), 'install', '--ignore-scripts', '--ignore-engines']] : has('bun.lock') || has('bun.lockb') ? [['bun', 'install', '--ignore-scripts']]
    : [['npm', has('package-lock.json') ? 'ci' : 'install', '--ignore-scripts', '--prefer-offline', '--no-audit', '--no-fund'], ['npm', 'install', '--ignore-scripts', '--legacy-peer-deps', '--no-audit', '--no-fund']];
  let last; for (const [c, ...a] of tries) { last = spawnSync(c, a, { cwd: dir, encoding: 'utf8', timeout: 300000, env: withNode({ ...process.env, CI: '1' }) }); if (last.status === 0) { swapNodeSass(dir); try { fs.writeFileSync(path.join(dir, 'node_modules', '.making-of-manager'), kind); } catch {} return 'ok'; } }
  throw new Error('install failed: ' + (last.stderr || last.stdout || last.error?.message || '').trim().split('\n').slice(-2).join(' ').slice(0, 200));
}
// Dev servers behave differently when they think an AI agent started them (Next.js exits). Old versions should run as they did in a terminal.
const plainEnv = extra => ({ ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(CLAUDE|AI_AGENT|CODEX|CURSOR_|GEMINI_CLI|npm_)/.test(k))), ...extra });
export const freePort = () => new Promise(r => { const s = net.createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => r(port)); }); });

// yarn 1 without installing it globally: old projects pinned to yarn still install.
const yarn = () => spawnSync('yarn', ['--version']).status === 0 ? ['yarn'] : ['npx', '-y', 'yarn@1.22.22'];
const readPkg = dir => { try { return JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8')); } catch { return null; } };
const deps = p => ({ ...p?.dependencies, ...p?.devDependencies });
const runnable = dir => { const d = deps(readPkg(dir)), has = f => fs.existsSync(path.join(dir, f)); return !!(d['react-scripts'] || (d.next && ['app', 'pages', 'src'].some(has)) || ((d.vite || fs.readdirSync(dir).some(f => /^vite\.config\./.test(f))) && has('index.html'))); };
// A tool installed in this folder or any parent (workspaces hoist them), so npx never downloads a newer one.
const bin = (dir, name) => { for (let d = dir; ; d = path.dirname(d)) { const b = path.join(d, 'node_modules', '.bin', name); if (fs.existsSync(b)) return b; if (d === path.dirname(d)) return null; } };
// Monorepos: when the root has no app, take the workspace that looks like one (named app/web/site first).
export function findApp(dir) {
  if (runnable(dir) || fs.existsSync(path.join(dir, 'index.html'))) return dir;
  const ws = readPkg(dir)?.workspaces; let globs = Array.isArray(ws) ? ws : ws?.packages || [];
  try { globs = globs.concat([...fs.readFileSync(path.join(dir, 'pnpm-workspace.yaml'), 'utf8').matchAll(/^\s*-\s*['"]?([^'"\s#]+)/gm)].map(m => m[1])); } catch {}
  const found = [];
  for (const g of globs) { const base = path.join(dir, g.replace(/\/\*+$/, '')); if (g.endsWith('*')) { if (fs.existsSync(base)) for (const e of fs.readdirSync(base)) if (fs.statSync(path.join(base, e)).isDirectory()) found.push(path.join(base, e)); } else if (fs.existsSync(base)) found.push(base); }
  const apps = found.filter(d => fs.existsSync(path.join(d, 'index.html')) || runnable(d)) .filter(d => readPkg(d) && !/example|demo|test|docs?$/.test(path.basename(d)));
  return apps.sort((a, b) => /app|web|site/.test(path.basename(b)) - /app|web|site/.test(path.basename(a)))[0] || dir;
}
export function serveCommand(dir, port, cmd) {
  if (cmd) return ['sh', ['-c', cmd.replaceAll('{port}', port)]];
  const d = deps(readPkg(dir)), run = (name, args) => { const b = bin(dir, name); return b ? [b, args] : ['npx', [name, ...args]]; };
  if (d.next) return run('next', ['dev', '-H', '127.0.0.1', '-p', port]);
  const viteCfg = fs.readdirSync(dir).some(f => /^vite\.config\./.test(f));
  if (d.vite || viteCfg) return run('vite', ['--host', '127.0.0.1', '--port', port, '--strictPort']);
  if (d['react-scripts']) return run('react-scripts', ['start']);
  if (fs.existsSync(path.join(dir, 'index.html'))) return ['python3', ['-m', 'http.server', port, '--bind', '127.0.0.1']];
  throw new Error('nothing to run yet');
}
export async function serve(dir, cmd) {
  const port = String(await freePort()), [c, a] = serveCommand(dir, port, cmd); let log = '', dead = false;
  const p = spawn(c, a, { cwd: dir, detached: true, env: withNode(plainEnv({ PORT: port, HOST: '127.0.0.1', NEXT_TELEMETRY_DISABLED: '1', BROWSER: 'none', SKIP_PREFLIGHT_CHECK: 'true', DISABLE_ESLINT_PLUGIN: 'true', TSC_COMPILE_ON_ERROR: 'true', FAST_REFRESH: 'false' })) });
  p.stdout.on('data', d => log = (log + d).slice(-4000)); p.stderr.on('data', d => log = (log + d).slice(-4000)); p.on('exit', () => dead = true); p.on('error', e => { dead = true; log += e.message; });
  const stop = () => { try { process.kill(-p.pid, 'SIGKILL'); } catch {} };
  for (let i = 0; i < 120; i++) { if (dead) throw new Error('server died: ' + log.trim().split('\n').slice(-2).join(' ').slice(0, 200)); if (await new Promise(r => { const s = net.connect(+port, '127.0.0.1', () => { s.destroy(); r(true); }).on('error', () => r(false)); })) return { url: `http://127.0.0.1:${port}`, stop, alive: () => !dead }; await new Promise(r => setTimeout(r, 250)); }
  stop(); throw new Error('server never opened its port');
}
