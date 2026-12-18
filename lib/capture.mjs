import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto'; import { chromium } from 'playwright';
import * as R from './repo.mjs'; import { snapshot } from './snapshot.js';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const INK = `*,*::before,*::after{background:transparent!important;border-color:transparent!important;box-shadow:none!important;outline-color:transparent!important;backdrop-filter:none!important}nextjs-portal{display:none!important}`;
const TRACK = /google-analytics|googletagmanager|segment\.|hotjar|clarity\.ms|posthog|mixpanel|facebook|doubleclick|sentry|plausible|vercel-insights/;

export async function capture(o) {
  const remote = /^(https?:|git@|ssh:)/.test(o.repo), repo = remote ? o.repo : path.resolve(o.repo), name = o.name, work = path.resolve(import.meta.dirname, '..', 'work', name), shots = path.join(work, 'shots'); fs.mkdirSync(shots, { recursive: true });
  const dir = R.clone(repo, o.repodir || path.join(work, 'repo')), src = remote ? dir : repo, all = R.commits(src, o), list = R.sample(all, o.max), app = path.join(dir, o.app || '');
  if (!all.length) throw new Error("No commits that touch the interface were found.");
  console.log(`${all.length} commits could have changed the screen, trying ${list.length}`);
  const total = +R.git(src, 'rev-list', '--count', 'HEAD'), log = [], browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: o.width, height: o.height }, deviceScaleFactor: 2, reducedMotion: 'reduce', colorScheme: o.dark ? 'dark' : 'light', serviceWorkers: 'block' });
  await ctx.clock.setFixedTime(new Date(all.at(-1).date)); // same clock for every version, so only the design changes
  await ctx.route('**/*', r => { const q = r.request(), local = /^https?:\/\/(127\.0\.0\.1|localhost)/.test(q.url()); return !local && (q.method() !== 'GET' || TRACK.test(q.url())) ? r.abort() : r.continue(); });
  if (o.setup) await ctx.addInitScript({ path: path.resolve(o.setup) });
  let srv, deps, badDeps, prev = ''; const stop = () => { srv?.stop(); srv = null; }; process.on('exit', stop); for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(1));
  const save = () => fs.writeFileSync(path.join(work, 'capture.json'), JSON.stringify({ name, title: o.title || name, repo: remote ? o.repo : './' + path.basename(repo), total, width: o.width, height: o.height, first: all[0]?.date, last: all.at(-1)?.date, log }));
  for (const [i, c] of list.entries()) {
    const t0 = Date.now(), e = { hash: c.hash, date: c.date, subject: c.subject, n: +R.git(src, 'rev-list', '--count', c.hash) }; log.push(e);
    try {
      R.checkout(dir, c.hash); if (!fs.existsSync(app)) throw new Error('nothing to run yet');
      const key = R.depsKey(dir);
      if (key !== deps) { stop(); if (key === badDeps) throw new Error('install failed (same packages as before)'); try { R.install(dir); deps = key; } catch (x) { badDeps = key; deps = null; throw x; } }
      if (srv && !srv.alive()) srv = null; srv ??= await R.serve(o.app ? app : R.findApp(dir), o.cmd); await sleep(350);
      const page = await ctx.newPage();
      try {
        const load = async () => {
          for (const route of o.routes) {
            if (o.setup) { await page.goto(srv.url + route, { waitUntil: 'load', timeout: 60000 }).catch(() => {}); await sleep(250); } // first visit lets the app store its state, the second starts from it
            const res = await page.goto(srv.url + route, { waitUntil: 'load', timeout: 60000 }); if (res.status() === 404) continue; if (res.status() >= 400) throw new Error(`page returned ${res.status()}`);
            await page.waitForLoadState('networkidle', { timeout: 3500 }).catch(() => {}); await page.evaluate(() => document.fonts.ready); await sleep(o.settle);
            const bad = await page.evaluate(() => { const texts = [document.body?.innerText || '', ...[...document.querySelectorAll('iframe')].map(f => { try { return f.contentDocument?.body?.innerText || ''; } catch { return ''; } })];
              const built = texts.find(t => /^\s*(Failed to compile|Compiled with problems)/.test(t)); if (built) return built.replace(/\s+/g, ' ').slice(0, 160);
              const crashed = texts.slice(1).find(t => /This screen is visible only in development|^\s*Unhandled Runtime Error/.test(t)); if (crashed) return 'app crashed: ' + crashed.replace(/\s+/g, ' ').slice(0, 140); // React's crash screen, in its own frame
              const d = document.querySelector('nextjs-portal')?.shadowRoot?.querySelector('[data-nextjs-dialog],[role=dialog]') || document.querySelector('vite-error-overlay')?.shadowRoot; return d ? (d.innerText || d.textContent || 'unknown').replace(/\s+/g, ' ').slice(0, 160) : ''; });
            if (bad && !/^(Console|Security|Recoverable|Hydration)/i.test(bad)) throw new Error('error overlay: ' + bad);
            await page.evaluate(() => document.getAnimations().forEach(a => { try { a.finish(); } catch { a.pause(); a.currentTime = 0; } }));
            // entrance animations that never ran leave their start state inline: show the end state instead
            await page.evaluate(() => document.querySelectorAll('[style]').forEach(el => { const s = el.style; if (/blur/.test(s.filter) || (s.opacity !== '' && +s.opacity < .05 && s.transform)) { s.filter = 'none'; s.opacity = 1; s.transform = 'none'; } })); await page.addStyleTag({ content: 'nextjs-portal{display:none!important}*{caret-color:transparent!important;transition:none!important}::-webkit-scrollbar{display:none}' });
            for (const label of o.dismiss) for (let k = 0; k < 6; k++) { const b = page.getByRole('button', { name: label, exact: true }).first(); if (!await b.isVisible().catch(() => false)) break; await b.click({ timeout: 1500 }).catch(() => {}); await sleep(450); }
            await page.mouse.move(0, 0); await page.evaluate(() => document.activeElement?.blur()); return route;
          } throw new Error('page does not exist yet');
        };
        e.route = await load(); let s = await page.evaluate(snapshot), h = createHash('sha1').update(JSON.stringify(s)).digest('hex');
        if (h === prev) { await sleep(900); await load(); s = await page.evaluate(snapshot); h = createHash('sha1').update(JSON.stringify(s)).digest('hex'); } // the dev server may have been a step behind
        if (s.items.length < 2) throw new Error('blank page');
        if (h === prev) e.same = true; else {
          const id = String(i).padStart(4, '0'); await page.screenshot({ path: path.join(shots, id + '.full.png') });
          // pictures, gradients and masked icons: photograph each alone so it can move by itself
          const tx = s.items.filter(q => q.tex).sort((a, b) => b.r[2] * b.r[3] - a.r[2] * a.r[3]), st = await page.addStyleTag({ content: '/* */' });
          for (const q of tx.slice(0, 30)) { const sel = `[data-mo-tex="${q.tex}"]`; await st.evaluate((n, c) => n.textContent = c, q.glass ? `${sel} *{visibility:hidden!important}` /* glass: keep what shows through it */ : `html,body{background:transparent!important}*,*::before,*::after{visibility:hidden!important}${sel},${sel}::before,${sel}::after{visibility:visible!important}`);
            await page.screenshot({ path: path.join(shots, `${id}.t${q.tex}.png`), omitBackground: true, clip: { x: q.r[0], y: q.r[1], width: q.r[2], height: q.r[3] } }); } tx.slice(30).forEach(q => q.tex = 0); await st.evaluate(n => n.remove());
          await page.addStyleTag({ content: INK }); await page.screenshot({ path: path.join(shots, id + '.ink.png'), omitBackground: true });
          fs.writeFileSync(path.join(shots, id + '.json'), JSON.stringify(s)); e.id = id; prev = h;
        }
      } finally { await page.close(); }
    } catch (x) { e.error = String(x.message).split('\n')[0].slice(0, 220); if (!/not exist yet|to run yet/.test(e.error)) stop(); }
    save(); console.log(`${String(i + 1).padStart(3)}/${list.length} ${c.date.slice(0, 10)} ${c.hash.slice(0, 7)} ${e.error ? 'x ' + e.error : e.same ? '· no visible change' : '● captured'} ${((Date.now() - t0) / 1000).toFixed(1)}s  ${c.subject.slice(0, 60)}`);
  }
  stop(); await browser.close();
  (await import('./film.mjs')).headlines(name, dir); // read the repo's facts here, where the clone lives
  const n = k => log.filter(k).length; console.log(`\n${n(e => e.id)} distinct screens, ${n(e => e.same)} unchanged, ${n(e => e.error)} failed`);
}
