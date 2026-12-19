# Busyboard spec (v1)

A digital version of a wooden busy board, plus a soundboard. Kids open it, tap a big button, and play. It works offline once installed.

## Decisions

| Area | Decision |
| --- | --- |
| Stack | Same as cutaway: Svelte 5, Vite, TypeScript, Three.js, pnpm, Vitest, Playwright |
| PWA | `vite-plugin-pwa` (Workbox). Precaches the app shell and every sound at install, so the app works fully offline after the first load |
| Hosting | GitHub Pages through `scripts/gh-pages.sh`, copied from cutaway. `base: './'` |
| Analytics | None. No cookies and no third-party requests |
| Devices | Phone, tablet and desktop, in either orientation. No primary target |
| Age modes | **Little (1 to 3):** a 2D board with big tap targets, no camera and simple gestures. **Big (3 to 6):** a 3D board you can rotate, with the full set of widgets |
| Boards | One hand-designed board for each age mode |
| Style | Flat cartoon to start, because it is quickest to build. Colours and shapes live in a single `theme.ts`, so other styles (wooden toy, low-poly) can be added later as a setting |
| Parent gate | A simple sum (for example "tap 7 + 5") protects settings |
| Audio | A Web Audio synth for clicks, beeps and switches. Short CC0 samples for animals, vehicles and silly sounds. Credits go in `public/sounds/CREDITS.md` |
| Feedback | Sound, haptics (`navigator.vibrate`, which works on Android but not on iOS), confetti, and hidden surprises behind doors |

## Navigation

```
Home (big buttons, scrolls as the list grows)
 ├─ Busy Board   → 2D or 3D board, depending on the age mode in settings
 ├─ Animals      ┐
 ├─ Vehicles     │ Soundboard pages: a grid of big picture buttons
 ├─ Instruments  │
 ├─ Silly        ┘
 └─ ⚙ (math gate) → Settings
```

- Every page except Home has one large Home button in a fixed corner.
- Kids never choose between 2D and 3D. A parent sets the age mode once in Settings.
- There is no text that kids need to read. Every button is a picture, and the label is only for accessibility.

## Busy board widgets

| Group | Widgets | Little (2D) | Big (3D) |
| --- | --- | --- | --- |
| Switches and buttons | Light switch with a bulb, push button, doorbell, toggle with an LED | Tap | Tap and flick |
| Latches and locks | Sliding bolt, door latch, padlock and key, small doors | Tap to open | Drag the bolt, turn the key |
| Spinners and gears | Spinning wheel, meshing gears, abacus | Tap to spin | Drag to spin, slide the beads |
| Zip, buckle, lace | Zip, buckle, velcro strap, laces | Tap to toggle | Drag along a path |

Doors and locks reveal an animal, which plays its sound.

Every widget follows one interface, so 2D and 3D share the logic and differ only in how they draw:

```ts
interface Widget {
  id: string;
  state: unknown;            // for example { on: boolean } or { angle: number }
  interact(input): void;     // tap, or drag delta
  sound(state): SoundId;
}
```

## Soundboard

Four pages, each with about 8 to 12 big picture buttons:

- **Animals:** cow, dog, cat, duck, lion, sheep and others.
- **Vehicles:** car horn, train, fire engine, plane and others.
- **Instruments:** drum, piano keys, xylophone, bells. Synthesized where possible.
- **Silly:** boing, pop, giggle, slide whistle and others.

Each tap restarts its sound, and the soundboard plays at most 4 sounds at once.

## Settings (behind the gate)

- Age mode: Little or Big
- Volume and mute
- Haptics on or off
- Reset

Settings are saved in `localStorage`.

## Kid-safety and UX rules

- Tap targets are at least 64 px, with generous spacing.
- There are no external links, ads or in-app purchases, and there is no data collection.
- `touch-action: none` on the board stops zooming and scrolling by accident. Long-press menus and text selection are turned off.
- Nothing scary or loud: every sample is normalized to the same loudness.
- Respect `prefers-reduced-motion` by turning confetti down.
- Sound starts after the first tap, because browsers block audio until then. Home is the first tap.
- On iOS, the ring/silent switch can mute web audio. Test this on a real device and add a tip in Settings if it does.

## Project layout

```
src/core     Widget state and logic, sound catalog, settings. No DOM, unit tested
src/audio    Web Audio synth and sample player
src/two      2D renderer (SVG or Canvas)
src/three    3D renderer (Three.js)
src/ui       Svelte pages: Home, Board, Soundboard, Settings, Gate
public/sounds  CC0 samples (.mp3 or .ogg) and CREDITS.md
```

## Milestones

1. Scaffold the project, PWA manifest and icons, deploy to Pages, and confirm it works offline.
2. Home page and soundboard pages, including audio and the math gate.
3. Little-mode 2D board.
4. Big-mode 3D board.
5. Polish: confetti, haptics, surprises, and Playwright smoke tests.

## Open questions

1. **App name and icon:** keep "Busyboard"? The URL will be `ashnewport.github.io/busyboard`.
2. **Download budget:** how large can the offline install be? 5 MB is suggested, which allows about 40 short samples.
3. **Languages:** English only, or should animal names be spoken in more than one language?
4. **Recorded voice:** do you want a voice to say the name of each animal or vehicle?
5. **Style examples:** add a hidden theme switcher in Settings later, to compare flat, wooden and low-poly styles?
