// Checks everything making-of needs, and says how to fix what is missing.
import { spawnSync } from 'node:child_process'; import fs from 'node:fs';
const has = (c, a = ['--version']) => { const r = spawnSync(c, a, { encoding: 'utf8' }); return r.status === 0 ? (r.stdout || r.stderr).trim().split('\n')[0] : null; };
export async function doctor() {
  const mac = process.platform === 'darwin', rows = [];
  const add = (ok, what, detail, fix) => rows.push({ ok, what, detail, fix });
  const major = +process.versions.node.split('.')[0];
  add(major >= 20, 'Node.js 20 or newer', `v${process.versions.node}`, mac ? 'brew install node' : 'https://nodejs.org');
  const git = has('git'); add(!!git, 'git', git, mac ? 'xcode-select --install' : 'apt install git');
  const ff = has('ffmpeg', ['-version']); add(!!ff, 'ffmpeg (to render films)', ff?.split(' ').slice(0, 3).join(' '), mac ? 'brew install ffmpeg' : 'apt install ffmpeg');
  let browser = null; try { const { chromium } = await import('playwright'); browser = fs.existsSync(chromium.executablePath()) ? 'installed' : null; } catch {}
  add(!!browser, 'Playwright browser (to render films)', browser, 'npm run setup');
  const dk = has('docker'), up = dk && spawnSync('docker', ['info'], { encoding: 'utf8' }).status === 0;
  add(!!up, 'Docker running (captures run sealed inside it)', up ? dk : dk ? 'installed, not running' : null, dk ? (mac ? 'open Docker Desktop, or: colima start' : 'sudo systemctl start docker') : (mac ? 'brew install colima docker && colima start   (or install Docker Desktop)' : 'https://docs.docker.com/engine/install/'));
  console.log('\nmaking-of doctor\n');
  for (const r of rows) console.log(`  ${r.ok ? '✓' : '✗'} ${r.what}${r.detail ? `  (${r.detail})` : ''}${r.ok ? '' : `\n      fix: ${r.fix}`}`);
  const ok = rows.every(r => r.ok);
  console.log(ok ? '\nAll set. Try: making-of make https://github.com/excalidraw/excalidraw --max 20\n' : '\nFix the items marked ✗, then run making-of doctor again.\n');
  return ok;
}
