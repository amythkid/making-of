# making-of

A film of your interface growing up, from the first commit to today.

Point it at a repo. It checks out old versions, runs each one, records the screen, and makes a film where the interface
changes from version to version: panels slide, text moves, new parts grow in. Below it, a timeline shows the commit graph,
the lines changed, and a terminal replaying what ran.

```
making-of make https://github.com/excalidraw/excalidraw
```

## Install

You need Node 20+, git, ffmpeg and Docker.

```
git clone <this repo> && cd making-of
npm install
npm run setup          # downloads the browser used to render films
npm run doctor         # checks everything, says how to fix what's missing
```

On a Mac: `brew install node ffmpeg colima docker && colima start` covers it (or use Docker Desktop).

## Make a film

```
node cli.mjs make https://github.com/you/your-app          # → out/your-app.mp4
node cli.mjs make ../my-app --title "My App" --max 40      # a folder works too
node cli.mjs watch your-app                                # scrub through it in the browser
```

`make` is `capture` followed by `film`. Run them separately to re-render without capturing again:

```
node cli.mjs capture <repo> --name app      # slow: installs and runs each version
node cli.mjs film app --style studio        # fast: about a minute
```

Looks: `--style studio` (default: dark, commit graph, filmstrip, terminal), `git`, `devtools`, `terminal`, `editor`.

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
