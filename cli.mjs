#!/usr/bin/env node
// making-of: point it at a repo, get a film of its interface growing up.
import { parseArgs } from 'node:util'; import path from 'node:path';
const HELP = `making-of — a film of your interface, from first commit to today

  making-of make <repo>          capture every version, then render the film (the one command most people need)
  making-of capture <repo>       run old versions and record each screen (in a sealed Docker container)
  making-of film <name>          render out/<name>.mp4
  making-of watch <name>         scrub through the film in your browser
  making-of doctor               check that everything needed is installed

<repo> is a GitHub link or a folder. Options:
  --name excalidraw  --title Excalidraw    what to call it (default: the repo's name)
  --max 20                                how many versions to try (spread across the history)
  --app apps/web  --route /docs,/          which app in a monorepo, which page to film
  --setup file.js  --dismiss "Skip,Close"  skip onboarding or logins (see setups/)
  --cmd "npm run dev -- -p {port}"         how to start it, if it can't be worked out
  --via <branch>  --all  --dark             follow a side branch, include every merge, dark mode
  --style studio|git|devtools|terminal|editor   --seconds 40   --fps 60
  --local                                  run the project directly on this machine, without Docker (only for code you trust)`;
const { values: v, positionals: pos } = parseArgs({ allowPositionals: true, options: {
  route: { type: 'string', default: '/' }, app: { type: 'string' }, cmd: { type: 'string' }, max: { type: 'string', default: '20' }, all: { type: 'boolean' }, dark: { type: 'boolean' },
  name: { type: 'string' }, title: { type: 'string' }, settle: { type: 'string', default: '700' }, width: { type: 'string', default: '1280' }, height: { type: 'string', default: '800' },
  seconds: { type: 'string', default: '40' }, fps: { type: 'string', default: '60' }, port: { type: 'string', default: '3791' }, frame: { type: 'string' }, style: { type: 'string', default: 'studio' },
  dismiss: { type: 'string', default: '' }, setup: { type: 'string' }, via: { type: 'string' }, local: { type: 'boolean' }, inside: { type: 'boolean' }, repodir: { type: 'string' }, help: { type: 'boolean', short: 'h' } } });

const looksLikeRepo = x => /^(https?:|git@|ssh:)/.test(x || '') || /^[\w.-]+\/[\w.-]+$/.test(x || '') && !['make', 'capture', 'film', 'watch', 'doctor'].includes(x);
let [cmd, target] = pos; if (looksLikeRepo(cmd)) [cmd, target] = ['make', cmd]; // making-of <link> is short for making-of make <link>
if (/^[\w.-]+\/[\w.-]+$/.test(target || '') && (cmd === 'make' || cmd === 'capture') && !(await import('node:fs')).existsSync(target)) target = `https://github.com/${target}`; // owner/repo
const sealed = v.inside || process.env.MAKING_OF_SEALED === '1'; // already inside the container
const fail = m => { console.error(`\n${m}\n`); process.exit(1); };
if (cmd === 'doctor') { const ok = await (await import('./lib/doctor.mjs')).doctor(); process.exit(ok ? 0 : 1); }
if (v.help || !target || !['make', 'capture', 'film', 'watch'].includes(cmd)) { console.log(HELP); process.exit(v.help ? 0 : 1); }
const remote = /^(https?:|git@|ssh:)/.test(target);
const name = v.name || (cmd === 'make' || cmd === 'capture' ? path.basename(remote ? target.replace(/\/+$/, '') : path.resolve(target)).replace(/\.git$/, '') : target);
if (!/^[\w.-]+$/.test(name)) fail(`"${name}" can't be used as a name. Pick one with --name (letters, numbers, - and _).`);
if (!v.setup && (cmd === 'make' || cmd === 'capture')) { const known = path.join(import.meta.dirname, 'setups', name + '.js'); if ((await import('node:fs')).existsSync(known)) { v.setup = known; console.log(`Using setups/${name}.js`); } }
const title = v.title || name.charAt(0).toUpperCase() + name.slice(1);

try {
  if (cmd === 'make' || cmd === 'capture') {
    const o = { ...v, repo: target, name, title, routes: v.route.split(','), dismiss: v.dismiss.split(',').filter(Boolean), max: +v.max, settle: +v.settle, width: +v.width, height: +v.height };
    if (sealed || v.local) {
      if (v.local && !sealed) console.log('Running the project directly on this machine (--local). Only do this with code you trust.');
      await (await import('./lib/capture.mjs')).capture(o);
    } else {
      const S = await import('./lib/sandbox.mjs');
      if (!S.dockerReady()) fail('Captures run in a sealed Docker container, and Docker is not running.\nStart Docker Desktop (or `colima start`), or run `making-of doctor` to see what is missing.\nFor your own code only, --local runs it directly on this machine.');
      const argv = ['capture', target, '--name', name, '--title', title]; for (const [k, x] of Object.entries(v)) if (!['local', 'inside', 'repodir', 'name', 'title', 'help'].includes(k) && x !== undefined && x !== false) argv.push(`--${k}`, ...(x === true ? [] : [String(x)]));
      await S.captureInDocker(o, argv);
    }
    if (cmd === 'make') { console.log('\nRendering the film…'); await (await import('./lib/film.mjs')).film({ ...v, name, seconds: +v.seconds, fps: +v.fps }); }
  } else await (await import('./lib/film.mjs'))[cmd]({ ...v, name: target, seconds: +v.seconds, fps: +v.fps });
} catch (x) { fail(x.message); }
