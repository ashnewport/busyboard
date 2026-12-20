# Busyboard

A digital busy board and soundboard for small children. It is an installable PWA that works offline after the first load, hosted on GitHub Pages.

See [docs/SPEC.md](docs/SPEC.md) for the plan.

## Run it

```bash
pnpm install
pnpm dev
```

| Command         | What it does                                                    |
| --------------- | --------------------------------------------------------------- |
| `pnpm dev`      | Starts the app with hot reload. The service worker is off here  |
| `pnpm build`    | Builds the static site and service worker into `dist`           |
| `pnpm preview`  | Serves `dist`, to try the PWA and offline mode locally          |
| `pnpm test`     | Runs unit tests                                                 |
| `pnpm test:e2e` | Builds, then checks the manifest and offline reload in Chromium |
| `pnpm check`    | Type checks the project                                         |
| `pnpm icons`    | Renders `public/icons/icon.svg` to the PNG icons                |
| `pnpm thumbs`   | Renders each 3D board to `public/boards/` for the picker (build first) |
| `pnpm gh-pages` | Tests, builds and pushes `dist` to the `gh-pages` branch        |

`pnpm icons` and `pnpm test:e2e` use Playwright's Chromium. To use another Chromium, set `CHROME_PATH`.

## GitHub Pages

Run `pnpm gh-pages` once. Then, in the repository's **Settings → Pages**, set the source to **Deploy from a branch**, branch `gh-pages`, folder `/`. The site appears at https://ashnewport.com/busyboard/.

## Credits

The drum, clap, cymbal and bell recordings are CC0; sources are listed in [docs/CREDITS.md](docs/CREDITS.md).
