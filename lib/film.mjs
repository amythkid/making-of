import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { spawn, spawnSync, execFileSync } from 'node:child_process'; import { once } from 'node:events'; import { chromium } from 'playwright';
const ROOT = path.resolve(import.meta.dirname, '..'), TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };
// Only the player and captures are served, only to this machine. The cloned source is not.
const host = port => new Promise((ok, no) => { const s = http.createServer((q, r) => { const p = path.normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!/^\/film\/(fonts\/)?[\w.-]*$|^\/work\/[\w.-]+\/(capture\.json|shots\/[\w.-]+)$/.test(p)) { r.writeHead(404); return r.end(); }
  fs.readFile(path.join(ROOT, p === '/film/' ? '/film/index.html' : p), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(p)] || 'text/html', 'cache-control': 'no-store' }); r.end(b); }); }).on('error', no).listen(port, '127.0.0.1', () => ok(s)); });
// Each version shows the most telling commit since the previous one: a feature, then a fix, never a dependency bump if anything else happened.
const VISUAL = /toolbar|menu|dialog|sidebar|panel|button|icon|colou?r|theme|dark|\bui\b|font|library|zoom|shape|arrow|text|frame|layout|design|style|picker|modal|welcome|canvas|mobile|page|screen|nav|card|onboard|search|view/i;
const score = m => /^(merge|revert)\b/i.test(m) || /^(chore|ci|test|docs|build|refactor|perf)\b/i.test(m) || /\bbump\b.+\bfrom\b/i.test(m) ? 0 : (/^feat/i.test(m) ? 3 : /^fix/i.test(m) ? 2 : 1.5) + (VISUAL.test(m) ? 1 : 0);
// Facts for the developer views, all read from the repo: the most telling commit since the previous version shown,
// lines and files changed (lockfiles left out), merges, the Node and package manager it ran with, and whether it reinstalled.
export function headlines(name, repoDir) {
  const file = path.join(ROOT, 'work', name, 'capture.json'), cap = JSON.parse(fs.readFileSync(file, 'utf8')), repo = repoDir || path.join(ROOT, 'work', name, 'repo'); if (!fs.existsSync(repo)) return;
  const git = (...a) => { try { return execFileSync('git', a, { cwd: repo, encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return ''; } };
  const cached = (() => { try { return fs.readdirSync(path.join(os.homedir(), '.cache', 'making-of', 'node')).filter(v => /^v\d/.test(v)); } catch { return []; } })();
  const nodeAt = h => { let m = (git('show', `${h}:.nvmrc`) || git('show', `${h}:.node-version`)).match(/(\d+)/); if (!m) { try { m = String(JSON.parse(git('show', `${h}:package.json`)).engines?.node || '').match(/(\d+)/); } catch {} }
    const want = m ? +m[1] : null; if (!want || want >= 22) return process.versions.node; const major = Math.max(16, want); return (cached.find(v => v.startsWith(`v${major}.`)) || `v${major}`).slice(1); };
  const LOCKS = ['pnpm-lock.yaml', 'yarn.lock', 'package-lock.json', 'bun.lock', 'bun.lockb'];
  const pmAt = h => { const top = git('ls-tree', '--name-only', h).split('\n'); return top.includes('pnpm-lock.yaml') ? 'pnpm' : top.includes('yarn.lock') ? 'yarn' : top.includes('bun.lock') || top.includes('bun.lockb') ? 'bun' : top.includes('package.json') ? 'npm' : ''; };
  const lockAt = h => LOCKS.map(f => git('rev-parse', `${h}:${f}`).trim()).join(',') + git('rev-parse', `${h}:package.json`).trim();
  const runAt = h => { let p = {}; try { p = JSON.parse(git('show', `${h}:package.json`)); } catch {} const d = { ...p.dependencies, ...p.devDependencies };
    if (d.next) return 'next dev'; if (d['react-scripts']) return 'react-scripts start'; if (d.vite || /(^|\/)vite\.config\./m.test(git('ls-tree', '-r', '--name-only', h))) return 'vite'; return 'python3 -m http.server'; };
  let prev = null, lock = null;
  for (const e of cap.log) { if (!e.id) continue;
    const range = prev ? `${prev}..${e.hash}` : e.hash, subs = git('log', '--first-parent', '--format=%s', range, ...(prev ? [] : ['-1'])).split('\n').filter(Boolean);
    e.headline = (subs.length ? subs : [e.subject]).reduce((b, m) => score(m) > score(b) ? m : b, e.subject);
    e.short = e.hash.slice(0, 7);
    const stat = (prev ? git('diff', '--shortstat', prev, e.hash, '--', '.', ...LOCKS.map(f => `:(exclude)**/${f}`)) : git('show', '--shortstat', '--format=', e.hash)).match(/(\d+) files? changed(?:, (\d+) insertions?\(\+\))?(?:, (\d+) deletions?\(-\))?/) || [];
    e.files = +(stat[1] || 0); e.add = +(stat[2] || 0); e.del = +(stat[3] || 0);
    e.merges = prev ? git('log', '--first-parent', '--merges', '--format=%h', range).split('\n').filter(Boolean).length : 0;
    e.node = nodeAt(e.hash); e.pm = pmAt(e.hash); e.run = runAt(e.hash); const l = lockAt(e.hash); e.installed = l !== lock; lock = l;
    prev = e.hash; }
  // first version shown to the last: the whole change, for the ending
  const shown = cap.log.filter(e => e.id), a = shown[0], b = shown[shown.length - 1];
  if (a && b) { const m = git('diff', '--shortstat', a.hash, b.hash, '--', '.', ...LOCKS.map(f => `:(exclude)**/${f}`)).match(/(\d+) files? changed(?:, (\d+) insertions?\(\+\))?(?:, (\d+) deletions?\(-\))?/) || [];
    cap.compare = { files: +(m[1] || 0), add: +(m[2] || 0), del: +(m[3] || 0) }; }
  cap.facts = true; fs.writeFileSync(file, JSON.stringify(cap));
}
const capOf = name => { const f = path.join(ROOT, 'work', name, 'capture.json'); if (!fs.existsSync(f)) throw new Error(`No capture called "${name}". Run: making-of capture <repo> --name ${name}`); return JSON.parse(fs.readFileSync(f, 'utf8')); };
const ensureFacts = name => { if (!capOf(name).facts) headlines(name); };
const needFfmpeg = () => { if (spawnSync('ffmpeg', ['-version']).status !== 0) throw new Error('ffmpeg is not installed. On a Mac: brew install ffmpeg. On Linux: apt install ffmpeg.'); };
export async function watch(o) { ensureFacts(o.name); await host(+o.port); console.log(`http://127.0.0.1:${o.port}/film/?name=${o.name}&seconds=${o.seconds}&style=${o.style || 'studio'}`); }
export async function film(o) {
  ensureFacts(o.name); needFfmpeg(); fs.mkdirSync(path.join(ROOT, 'out'), { recursive: true });
  const s = await host(0), b = await chromium.launch({ channel: 'chromium' }), p = await b.newPage(); p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(`http://127.0.0.1:${s.address().port}/film/?render&name=${o.name}&seconds=${o.seconds}&style=${o.style || 'studio'}`); await p.waitForFunction(() => window.film, null, { timeout: 60000 }); const total = await p.evaluate(() => film.total); fs.mkdirSync(path.join(ROOT, 'out'), { recursive: true });
  if (o.frame) { for (const t of o.frame.split(',')) fs.writeFileSync(path.join(ROOT, 'out', `${o.name}${o.style && o.style !== 'studio' ? '-' + o.style : ''}-${t}.jpg`), Buffer.from(await p.evaluate(t => film.frame(t), +t), 'base64')); console.log('total', total.toFixed(2)); }
  else { const file = path.join(ROOT, 'out', `${o.name}${o.style && o.style !== 'studio' ? '-' + o.style : ''}.mp4`), ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(o.fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', file], { stdio: ['pipe', 'inherit', 'inherit'] }), n = Math.round(total * o.fps);
    for (let i = 0; i < n; i++) { if (!ff.stdin.write(Buffer.from(await p.evaluate(t => film.frame(t), i / o.fps), 'base64'))) await once(ff.stdin, 'drain'); if (i % 300 === 0) console.log(`${i}/${n}`); }
    ff.stdin.end(); const [code] = await once(ff, 'close'); if (code) throw new Error('ffmpeg failed'); console.log(file); }
  await b.close(); s.close();
}
