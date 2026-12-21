# Busyboard spec

A digital busy board, a sounds board and a few simple games for small children. It is an offline PWA, live at https://ashnewport.com/busyboard/.

## Decisions

| Area | Decision |
| --- | --- |
| Stack | Svelte 5, Vite, TypeScript, Three.js, GSAP, pnpm, Vitest, Playwright |
| PWA | `vite-plugin-pwa` (Workbox) precaches everything, so the app works offline after the first load |
| Hosting | GitHub Pages through `scripts/gh-pages.sh` |
| Analytics | None. No cookies and no third-party requests |
| Devices | Phone, tablet and desktop, in either orientation |
| Audience | Every game is shown to everyone; there is no age setting |
| 2D and 3D | Games that have both show a 2D/3D button next to Home. The choice is remembered for each game |
| Style | Flat cartoon. Colours and shapes live in the components for now; a style switcher is deferred |
| Audio | Every sound is synthesized with Web Audio, through a compressor and a light reverb. Synthesis is limited to musical toys and silly sounds, because synthesized animals and vehicles were not convincing. A CC0 file named `src/assets/sounds/<id>.mp3` replaces a sound's synth once decoded (all are decoded on the first tap). Drum, clap, cymbal and bell are real recordings, credited in docs/CREDITS.md |
| Pictures | Emoji for now |
| Motion | GSAP for squash-and-stretch on taps, pop-in entrances and elastic 3D motion. Reduced-motion settings turn these and confetti off |
| Offline budget | 10 MB total precache |
| Language | English only. No recorded voices |

## Navigation

```
Home (big buttons, scrolls as the list grows)
 ├─ Busy Board     2D or 3D
 ├─ Sounds         one board of musical toys and silly sounds
 ├─ Colouring     ten pictures and a blank page; fill or brush
 ├─ Jigsaw
 ├─ Shapes         shape sorter, 2D or 3D
 ├─ Christmas      decorate the tree, catch the presents, build a snowman
 ├─ Xylophone      eight rainbow bars; slide for a glissando; play-along songs
 ├─ Steel Drums    two chromatic pans; slide across notes; calypso play-along songs
 ├─ Words          picture word cards read aloud; spell a word letter by letter
 ├─ Stories        picture stories read aloud, word by word
 ├─ Dino Jets      side-scrolling shooter
 └─ ⚙ Settings     volume, mute, vibration, reset
```

- Every page except Home has one large Home button in a fixed corner.
- There is no text that kids need to read. Every button is a picture, and the label is only for accessibility.

## Busy board

Sixteen widgets: light switch, big button, doorbell, toggle, sliding bolt, latch, padlock, two doors (a star and a balloon hide behind them), spinner, gears, abacus, zip, buckle, velcro and laces. Widget state and sounds live in `src/core/board.ts`, shared by the 2D (SVG) and 3D (Three.js) boards.

- **2D:** tap any widget.
- **3D:** tap any widget; drag the bolt, buckle, abacus, zip, velcro, spinner or gears; drag the board to tilt it. Three more connected boards sit beside it (see Phase B).
- **Surprises:** confetti when a door or the padlock opens or the abacus fills; a party with a fanfare when every on/off widget is on.

## Kid-safety and UX rules

- Child controls are 76 px (colour swatches shrink only as far as five across a phone allows); grown-up controls are 48 px.
- Leaving a game (Home or Back), Start again and opening Settings take a 0.6 s hold, with a ring that fills; a quick tap only wiggles the button. Keyboard activation still works at once. Back from a hub page to its menu is a tap.
- Grown-up controls (zoom, 2D/3D, piece count) sit together in one small white pill, top right, away from play.
- Nothing a child needs depends on reading: 2D/3D and piece counts are icons, and scores show a row of ten pictures that fills (the number stays beside it for grown-ups).
- No external links, ads, in-app purchases or data collection.
- `touch-action: manipulation` stops double-tap zoom; drag areas in 3D use `touch-action: none`. Long-press menus and text selection are off.
- Every sound is loudness-balanced.
- Sound starts after the first tap, because browsers block audio until then.
- iPhones mute web audio with the silent switch; Settings says so.

## Project layout

```
src/core     Board logic, sound catalog, settings. No DOM, unit tested
src/audio    Web Audio synth and sample player
src/two      2D renderer (SVG)
src/three    3D stage, shared parts, and one module per board in src/three/boards. Loaded on demand
src/ui       Svelte pages; src/ui/games.ts lists every game
src/ui/kit   Shared components (the design system)
src/styles   tokens.css: design tokens
src/assets/sounds  CC0 recordings named by sound id (MP3; credits in docs/CREDITS.md)
public/emoji Bundled emoji art (made by `pnpm emoji`)
public/boards Pictures of each 3D board for its picker (made by `pnpm build && pnpm thumbs`)
```

## Design system

Direction: "calm chrome, vivid toys". Pages, panels and buttons are warm paper and white trays with soft shadows; the things a child touches are bright toy colours, each with a darker lip for a moulded edge. See docs/REVIEW.md for the reasoning.

- **Tokens** live in `src/styles/tokens.css` (colour, lip, radius, spacing, shadow, hit size, type, motion) and, for canvas, SVG attributes and Three.js, in `src/core/palette.ts`. Component styles use tokens only; a unit test fails on raw hex colours in a `<style>` block.
- **Font:** Fredoka (variable, Latin, about 30 KB), bundled, with a size-matched fallback.
- **Art:** emoji are drawn from bundled Fluent Emoji Flat SVGs (MIT), never the device font: `<Emoji>` in HTML, `<SvgEmoji>` in SVG scenes, `emoji()` in canvas games, `emojiTexture()` in 3D. After adding an emoji, run `pnpm emoji`; a unit test fails until you do. Chrome icons are line icons in `kit/Icon.svelte`.
- **Components** (`src/ui/kit`): `Page` (menu pages), `Tile` and `TileGrid` (menus and choosers), `GameShell` (every game: top bar with the way out and parent controls, play area, optional side tray and bottom dock; `overlay` for full-screen canvas games), `IconButton` (round chrome button; optional `hold`), `Segmented` (pill of choices), `Button` (main action), `Hud` (status pill), `Overlay` (game over and round done), `Lazy` (loads a game on first open).
- **Hit sizes:** child controls 76 px (`--hit`), parent controls 48 px (`--hit-parent`).
- **Adding a game:** add an entry to `src/ui/games.ts` (id, label, emoji, tone, `load`), and wrap the game in `GameShell`. Home, the router and lazy loading follow from the entry.

## Milestones

1. ✅ Scaffold, PWA, deploy.
2. ✅ Home, sounds, settings.
3. ✅ 2D busy board.
4. ✅ 3D busy board.
5. ✅ Confetti and surprises.
6. ✅ **Phase A:** one Sounds board with better synthesis; age setting removed; 2D/3D button per game; 3D taps only affect the widget touched; GSAP motion.
7. ✅ **Phase B:** in 3D, a picker at the bottom flips between four boards: the classic board; chain reactions (crank → gears → wheel, lever → ball → bell, dominoes → drum); wires and lights (a spark runs to a bulb, star, fan or siren; all four on is a party); and a marble run (two gates pick one of three buckets; one route plays xylophone bars). The connected boards are 3D only.
8. ✅ **Phase C:** Colouring in: five pictures (house, fish, flower, car, rocket). Pick a colour, tap an area to fill it; each fill plays a rising xylophone note. A finished picture gets a party. Colours are saved per picture; 🔄 starts again. Tap only: painting on drag repainted too much by accident.
9. ✅ **Phase D:** Jigsaw (2D): drag pieces into place, with 4, 9 or 16 pieces.
10. ✅ **Colouring v2:** five more pictures (dinosaur, cat, butterfly, castle, train) and a blank page; a fill/brush toggle with three brush sizes, where a stroke stays inside the area it starts in; gold, silver and copper metallics, three glitters and rainbow. Strokes are saved per picture.
11. ✅ **Gestures:** the 3D camera is fixed (no rotation). Switches and the lever slide, the bolt and zip slide only, the crank turns with a drag round, and the doors and marble-run button take a long press. A keyboard click still works everything.
12. ✅ **Phase E:** Shape sorter (2D and 3D): drag six shapes into matching holes; a wrong hole bounces the shape back; all six is a party and a new shuffled round.
13. ✅ **Zoom and battery:** + / − buttons zoom every game (busy board 2D and 3D, colouring, jigsaw, shapes, and the tree and snowman scenes); once zoomed, arrows or a drag on anything not itself draggable move the view. The browser's own pinch and double-tap zoom are off. The 3D scene draws only while something moves; brush strokes are stored raw and drawn without redrawing older strokes; saves are batched; paint animations run only on the colouring page. Loose jigsaw pieces have a rim and shadow so a pile reads as many pieces.
14. ✅ **Christmas:** a menu of three games. Decorate the tree: drag baubles, fairy lights, a star (one, which snaps to the top), bells and presents onto a night-time tree with falling snow; 💡 lights it, so decorations twinkle, with a Jingle Bells chime and confetti. Catch the presents: move Santa's sack to catch falling presents (+1) and avoid coal (−1); every 10 is a party; best score kept. Build a snowman: stack three snowballs biggest first (a dashed ring shows where), then add a hat, nose, coal, scarf, twig arms, mittens and a robin. Tree and snowman are saved; drag a sticker off the picture to put it away.
15. ✅ **Dino Jets:** drag to fly a jet that fires by itself; pterodactyls fly, T-rexes run and big sauropods take three hits; hit dinosaurs pop into stars. Three hearts; a bump makes the jet blink and safe for a moment; game over shows the score, best score and Play again. The pace rises over two minutes. Popped dinosaurs sometimes drop a power-up bubble: 🔱 triple shot and ⚡ rapid fire for 10 seconds, 🛡️ a shield that takes one bump, ❤️ an extra heart. Every 30 points a crowned boss T-rex with a health bar throws slow rocks while other dinosaurs wait; beating it gives a party, +10 points and a heart.
16. ✅ **Foundation:** design tokens and palette; Fredoka bundled; bundled emoji art everywhere (HTML, SVG, canvas, 3D); one game registry with each game loaded on demand; shared kit components, with every screen moved onto `Page` or `GameShell` so chrome no longer covers play; line icons for chrome; a press state and focus ring on every button; unit tests guard the tokens and emoji art.
17. ✅ **UX safety:** hold-to-leave, hold-to-clear and hold-to-open Settings; the grown-up pill; star jars that fill as stars fly in, in Catch and Dino Jets (kit StarJar); bigger colour swatches.
18. ✅ **Motion and feedback:** screens fade in; chrome buttons tick and page changes whoosh; three reward tiers (a sparkle for a tap, a burst for a step, a party with a finish overlay offering pictorial Again and Next); an idle ghost hand shows how to drag or hold, after 5 s and then 20 s, until the child has done it.
19. ✅ **Per-screen polish:** emoji-scene tiles and a toy-letter wordmark on Home; sound families in colour; deeper wells on the 2D board; a warm light, contact shadow and picture picker on the 3D board; a tidy, sized jigsaw tray with a snap glint; moulded shapes with a near-hole glow; a snowy Christmas hub; bigger sticker trays.
20. ✅ **Xylophone:** eight rainbow bars from C to high C, the long low bar first (side by side in landscape, stacked in portrait). Tap a bar, or slide across for a glissando. Pick ⭐ Twinkle Twinkle, 🐑 Mary Had a Little Lamb, 🦈 Baby Shark, 🚌 The Wheels on the Bus or 🪜 up the scale and the next bar glows until it is played; the end brings the finish overlay with Again and Play freely.
21. ✅ **Settings and Dino Jets polish:** Settings has toy switches, a volume slider, a test-sound button, hold-to-reset and a version and privacy note. Dino Jets draws every dinosaur, the boss and the power-up bubbles by hand in one flat style, outlines its bullets, sends each popped dinosaur's stars flying into a jar that turns into a big star every 10, and ends with the shared finish overlay.

22. ✅ **Parent gate:** Settings opens behind a sum (two numbers from 3 to 9) with four big answer buttons; a wrong answer goes Home. It guards a typed or bookmarked #/settings too, and asks again on every visit.
23. ✅ **Steel drums:** two chrome pans, low (C4 to B4) and a smaller high one (C5 to B5), each with all twelve notes in a ring, C at the bottom rising clockwise; plain notes in colour, sharps in steel. Each note is a real recording of a hand-made Trinidad steel pan (public domain; see docs/CREDITS.md). Tap or slide. Play-along songs: 🐠 Under the Sea (chorus, included at the rights holder's request for their demo while approval is sought), and the traditional 🍌 Day-O, 🥭 Mango Walk and 💃 Brown Girl in the Ring, plus 🪜 up the scale.
24. ✅ **Kiosk mode:** a Full screen switch in Settings (where the browser supports it) hides the phone's status bar and buttons, and any tap puts full screen back if a swipe brought them out. Settings explains Android App pinning and iPhone Guided Access, which lock the app until a grown-up unlocks it.
25. ✅ **Words and stories:** read aloud by the device's own voice (offline on most phones; nothing is said where there is none). Words: picture cards in five themes (animals, food, colours, things that go, at home); a tap says the word and lights each letter in turn; in Spell it (grown-up pill), the child taps jumbled letters in order, each letter said as it is tapped, and the finished word is read out. Stories: three originals (Pip and the Red Hat, The Little Blue Bus, Where Is the Moon?) and three traditional tales retold (The Three Little Pigs, Goldilocks, The Gingerbread Man); each page is read as it opens with the word being said lit up, any word can be tapped to hear it, and the last page brings The end.
26. ✅ **Styles:** Settings has a Look choice with a small preview of each. Flat is the default. Wooden: wood-grain page and panels, toy colours softened like painted wood, deeper lips. Low-poly: sharper corners, light and shade facets on panels and toys, a faint triangle-mesh page. Each style is a set of design tokens (styles/tokens.css, keyed on data-style on <html>); the 3D board and sorter read the same choice, with wood-grain materials or few-segment, flat-shaded facets. Canvas games keep their own art.
27. ✅ **Back never leaves:** a guard history entry sits behind the first page, so Back on Home stays on Home instead of closing the app. A pinned app (App pinning, Guided Access) can't close, and used to stick on the splash screen.
28. ✅ **One way out:** every Home and Back button (games, hubs, pickers, Settings and its gate) leaves only on a hold, with the filling ring; a quick tap wiggles it. Menu pages used plain links, which a long press on a phone ignores. A test walks every screen's way out.
29. ✅ **Back stays, lighter screens:** the phone's Back never leaves a screen (in-app links replace history; Back lands on a guard that puts the page back and wiggles the Home button). Paint glitter twinkles only in the editor when a picture uses it, jigsaw pieces draw their shadow instead of a CSS filter, and the page background is a fixed layer, not a fixed background.
