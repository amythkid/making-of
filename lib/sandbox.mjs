// Runs a capture inside Docker, so the project being filmed never touches this machine.
// Inside: the cloned repo (in a Docker volume), its installs, its dev server and the browser.
// Out to this machine: only capture.json and the screenshots, in work/<name>.
import { spawnSync, spawn } from 'node:child_process'; import { createHash } from 'node:crypto'; import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(import.meta.dirname, '..');
const docker = (...a) => spawnSync('docker', a, { encoding: 'utf8' });
export const dockerReady = () => docker('info', '--format', '{{.ServerVersion}}').status === 0;

// The image is rebuilt only when the tool itself changes.
export function image() {
  const files = ['Dockerfile', 'docker-entrypoint.sh', 'package.json', 'package-lock.json', 'cli.mjs', ...['lib', 'film', 'setups'].flatMap(d => fs.readdirSync(path.join(ROOT, d), { recursive: true }).map(f => path.join(d, f)))]
    .filter(f => !f.startsWith(path.join('setups', 'private')) && fs.statSync(path.join(ROOT, f)).isFile()).sort();
  const h = createHash('sha1'); for (const f of files) h.update(f).update(fs.readFileSync(path.join(ROOT, f)));
  const tag = `making-of:${h.digest('hex').slice(0, 12)}`;
  if (docker('image', 'inspect', tag).status !== 0) {
    console.log(`Building the capture container (${tag}). The first time this downloads about 2 GB.`);
    const b = spawnSync('docker', ['build', '-t', tag, ROOT], { stdio: 'inherit' }); if (b.status !== 0) throw new Error('docker build failed');
  }
  return tag;
}

export async function captureInDocker(o, argv) {
  const tag = image(), name = o.name, work = path.join(ROOT, 'work', name); fs.mkdirSync(work, { recursive: true });
  const remote = /^(https?:|git@|ssh:)/.test(o.repo), mounts = ['-v', `${work}:/app/work/${name}`, '-v', `making-of-repo-${name}:/home/pwuser/repo`, '-v', 'making-of-cache:/home/pwuser/.cache'];
  let repo = o.repo;
  if (!remote) { const abs = path.resolve(o.repo); repo = `/src/${path.basename(abs)}`; mounts.push('-v', `${abs}:${repo}:ro`); }
  const args = [...argv], swap = (flag, to) => { const i = args.indexOf(flag); if (i >= 0) args[i + 1] = to; };
  args[args.indexOf(o.repo)] = repo;
  if (o.setup) { const abs = path.resolve(o.setup); mounts.push('-v', `${abs}:/setup/${path.basename(abs)}:ro`); swap('--setup', `/setup/${path.basename(abs)}`); }
  const run = ['run', '--rm', '--init', '--name', `making-of-${name}-${process.pid}`,
    '--cap-drop', 'ALL', '--cap-add', 'CHOWN', '--cap-add', 'SETUID', '--cap-add', 'SETGID', '--security-opt', 'no-new-privileges', '--pids-limit', '4096', '--memory', '6g', '--cpus', '4', '--tmpfs', '/tmp:rw,exec,size=3g',
    ...mounts, tag, ...args, '--inside', '--repodir', '/home/pwuser/repo/' + name];
  console.log('Running in a sealed container: the project can only see its own work folder.');
  const p = spawn('docker', run, { stdio: 'inherit' }); const code = await new Promise(r => p.on('exit', r));
  if (code) throw new Error(`capture exited with ${code}`);
}
// Forget a project's private clone and packages (kept between runs so re-captures are fast).
export const forget = name => docker('volume', 'rm', '-f', `making-of-repo-${name}`);
