# making-of

A film of your interface growing up, from the first commit to today.

Point it at a repo. It checks out old versions, runs each one, records the screen, and makes a film where the interface
changes from version to version: panels slide, text moves, new parts grow in. Below it, a timeline shows the commit graph,
the lines changed, and a terminal replaying what ran.

<a href="docs/excalidraw.mp4"><img src="docs/excalidraw.gif" alt="Excalidraw's interface changing from its first commit in January 2020 to December 2026, with a commit graph and terminal below" width="100%"></a>

**Excalidraw, 2020 → 2026.** 60 versions tried, 51 filmed. [Watch in full quality (1080p, 60fps)](docs/excalidraw.mp4)

Make your own:

```
docker run --rm -v ./out:/app/out ghcr.io/amythkid/making-of excalidraw/excalidraw
```

## Make a film: no install (on GitHub)

1. Fork this repo (top right: **Fork**).
2. In your fork, open the **Actions** tab and click **I understand my workflows, go ahead and enable them**.
3. Pick **Make a film**, click **Run workflow**, paste a link like `https://github.com/excalidraw/excalidraw`.
4. Come back in about 15–30 minutes. The film is under the run's **Artifacts**.

It runs on GitHub's computers, free for public repos. Nothing runs on yours.

## Make a film: one command (needs Docker)

```
docker run --rm -v ./out:/app/out ghcr.io/amythkid/making-of excalidraw/excalidraw
```

The film lands in `./out/excalidraw.mp4`. The first run downloads the container (about 2 GB).
Add `--title "Excalidraw" --max 30 --style git` to change it. On Linux, add `--user $(id -u)` after `docker run`.

No Docker? On a Mac: `brew install colima docker && colima start` (run the command from a folder inside your home folder: Colima only shares that).

## For tinkerers: run from source

You need Node 20+, git, ffmpeg and Docker.

```
git clone https://github.com/amythkid/making-of && cd making-of
npm install && npm run setup
npm run doctor                                   # checks everything, says how to fix what's missing
node cli.mjs excalidraw/excalidraw               # → out/excalidraw.mp4 (capture runs sealed in Docker)
node cli.mjs watch excalidraw                    # scrub through it in the browser
node cli.mjs film excalidraw --style git         # re-render in another look, about a minute
```

Looks: `studio` (default: dark, commit graph, filmstrip, terminal), `git`, `devtools`, `terminal`, `editor`.
Each version takes 1–5 minutes to install and run; `--max` (default 20) sets how many are tried.

## What works

- **Web apps in JavaScript** that start with one command: Next.js, Vite, Create React App, plain HTML. Monorepos are fine (the app folder is found, or pass `--app apps/web`).
- **Old versions.** Each one runs on the Node it was written for (from `.nvmrc` or `engines`, downloaded once), with npm, yarn, pnpm or bun as the project used. node-sass is swapped for Dart Sass so 2019-era projects still build.
- Versions that fail to build or show nothing are skipped and listed; the film moves past them.

## What doesn't (yet)

- **Apps that need a database, API keys or a real account.** They run, but show an error or an empty page.
- **Logins and onboarding** need a small setup script that runs before each page loads: `--setup setups/excalidraw.js` is an example that preloads a drawing. `--dismiss "Skip,Close"` clicks buttons away.
- Native mobile and desktop apps, and Python, Ruby or Go web apps.
- Windows is untested.

## Safety

**Filming a repo runs that repo's code**: its install, its config files and its dev server. So every capture runs inside a
sealed Docker container:

- the project sees only its own folder; the clone and its packages live in a Docker volume, not on your disk;
- your home folder, keys and other projects are not visible to it;
- no extra privileges, capped memory, CPU and processes;
- reading facts from the repo (commit messages, line counts) also happens inside, so `git` on your machine never touches the clone;
- in the browser, the app can only fetch from other sites (fonts, images); anything that sends data out, and analytics, are blocked.

It does have network access: it has to, to clone and install. Only your capture.json and screenshots come back to `work/<name>`.

`--local` skips the container and runs the project directly on your machine. Use it only for your own code.
A project's clone is kept in a Docker volume so re-captures are quick: `docker volume rm making-of-repo-<name>` deletes it.

## How it works

`lib/repo.mjs` lists the commits that could change the screen and samples them across the history; `lib/capture.mjs`
runs each version and photographs it as pieces (text, icons, panels) using `lib/snapshot.js`; `film/match.js` pairs the
pieces between versions; `film/engine.js` draws any moment of the film; `film/styles.js` draws the stage and timeline.
The player and the renderer share the same code.

`npm test` runs the matching tests.

## Licence

MIT

Fonts in `film/fonts` (Inter, Geist, Geist Mono) are under the SIL Open Font License 1.1; their licences are next to them.
