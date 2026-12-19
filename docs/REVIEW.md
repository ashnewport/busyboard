# UX and visual review

December 2026. Reviewed from the built app (tablet landscape 1280×800 and phone portrait 390×844) and the source. Nothing in the app was changed.

## Executive summary

The games are good and the 3D boards already look like real toys. Most of the "cheap" feeling comes from four things around the games, not from the games themselves:

1. **Emoji as the art.** Every Home tile, every chrome button (🏠 ⬅️ 🔄 💡 ⚙️), the Sounds board, sticker trays, Catch and Jets use system emoji. They look different on iOS, Android and Windows, they don't match each other, and they don't match the hand-made SVG and 3D art beside them. A 🔄 button next to a hand-drawn colouring page reads as a prototype.
2. **A generic, fully saturated palette used for everything.** `#ef476f #ffd166 #06d6a0 #118ab2` is a well-known stock palette. It is copied into 17 files (about 230 hard-coded uses) and used at full strength for chrome, tiles, boards and toys alike, so nothing stands out as the thing to touch.
3. **Flat, hard "sticker" shadows** (`0 6px 0 #0003`) on every surface, a near-white page with no depth, and a font that changes with the device (`ui-rounded` on Apple; Roboto or Inter elsewhere, because Nunito is listed but not bundled).
4. **No shared design system.** Colours, radii, shadows, button sizes and page headers are rewritten in each component, so screens drift (three corner-button styles, four "segmented" pickers, three chooser grids) and every new game adds more drift.

There are also some real toddler UX problems: one-tap 🔄 wipes a child's picture, Settings and the corner Home button are easy for a child to hit, some controls are smaller than the guidance for young children (zoom arrows 40 px, colour swatches 56 px), and some layouts overlap or crop on common screen sizes.

**Recommendation:** go "soft and premium" as you lean, with one change: **calm chrome, vivid toys**. Make the page, panels and buttons warm, quiet and softly shadowed, and keep the toys bright. Young children respond to strong, warm colour and high contrast on the things they touch. A calm frame makes those things pop, and it is what Sago Mini and Khan Academy Kids do. A fully pastel app looks elegant to adults but gives toddlers weaker cues.

The order of work: tokens, a bundled font, a small icon set and five shared components first. After that, each screen's polish is mostly deleting CSS.

## Recommended visual direction: "soft toy box"

- **Canvas:** warm paper with a faint vignette or texture; panels are white "trays" with soft, layered shadows.
- **Toys:** bright but slightly deeper, warmer hues. Each has a darker "lip" shade, so buttons look like moulded plastic and not flat stickers.
- **Shapes:** generous radii, chunky outlines only on content art (colouring, stickers), never on chrome.
- **Motion:** quick press-down, springy release, gentle page fades. No idle animation in chrome.
- **Art:** one consistent illustrated set (custom SVG, or a bundled open emoji set as a bridge) in place of platform emoji.

### Tokens (put them in `src/styles/tokens.css`, and the same values in `src/core/palette.ts` for canvas and Three.js)

```css
:root {
  /* Surfaces and ink */
  --bg: #fbf5ec;          /* warm paper */
  --bg-deep: #f3e9da;     /* wells, trays, empty slots */
  --surface: #ffffff;
  --line: #eadfce;
  --ink: #2e2a3b;         /* text and outlines; 12.8:1 on --bg */
  --ink-soft: #6b6478;    /* secondary text; 5.2:1 on --bg */

  /* Toy colours: base / lip (pressed edge, 3D side) */
  --coral: #f2685c;     --coral-lip: #c9473d;
  --tangerine: #f7963f; --tangerine-lip: #cf7320;
  --sun: #f8c43a;       --sun-lip: #d49d12;
  --mint: #34c69c;      --mint-lip: #219a76;
  --sky: #5bb4e5;       --sky-lip: #3a8fbf;
  --ocean: #2f7fb8;     --ocean-lip: #1f5f8d;
  --lilac: #9a7de0;     --lilac-lip: #7558bd;
  --blush: #f497b6;     --blush-lip: #d06e90;
  --accent: var(--tangerine);   /* selection, focus ring, theme-color */

  /* Shape */
  --r-sm: 14px; --r-md: 22px; --r-lg: 32px; --r-pill: 999px;
  --space-1: 4px; --space-2: 8px; --space-3: 12px; --space-4: 16px;
  --space-5: 24px; --space-6: 32px; --space-7: 48px;

  /* Depth: soft ambient + key shadow, tinted with ink (never pure black) */
  --shadow-1: 0 1px 2px rgb(46 42 59 / .06), 0 4px 12px rgb(46 42 59 / .08);
  --shadow-2: 0 2px 4px rgb(46 42 59 / .06), 0 12px 28px rgb(46 42 59 / .12);
  --shadow-3: 0 4px 8px rgb(46 42 59 / .08), 0 24px 48px rgb(46 42 59 / .16); /* overlays, held pieces */
  --lip: inset 0 -5px 0 rgb(0 0 0 / .14);   /* moulded edge on coloured buttons */
  --lip-pressed: inset 0 -2px 0 rgb(0 0 0 / .14);

  /* Touch */
  --hit: 76px;        /* child controls, about 2 cm */
  --hit-parent: 48px; /* parent-only controls (Settings) */

  /* Type: Fredoka variable, bundled */
  --font: 'Fredoka', ui-rounded, system-ui, sans-serif;
  --fs-title: clamp(2rem, 6vw, 3.25rem);
  --fs-label: 1.6rem;
  --fs-body: 1.125rem;

  /* Motion */
  --ease-out: cubic-bezier(.2, .8, .2, 1);
  --dur-press: 90ms;
  --dur-ui: 220ms;
  --dur-page: 280ms;
}
```

- **Font: Fredoka variable**, Latin subset, from `@fontsource-variable/fredoka`, is 29.7 KB as WOFF2 (measured). It is round, chunky and friendly at display sizes, and its weights 500 to 700 cover titles and Settings. Nunito variable (39.1 KB) is the calmer alternative if you want something more neutral. Use one family only. Preload it, and use `font-display: swap` with a `size-adjust`ed fallback so nothing jumps.
- **Background:** `--bg` with a very subtle radial highlight (`radial-gradient(120% 80% at 50% 0%, #fffaf2, var(--bg))`). This is cheap and adds depth without an image.
- **Coloured button recipe:** `background: var(--c); box-shadow: var(--lip), var(--shadow-1); border-radius: var(--r-lg)`. When pressed: `--lip-pressed`, `translateY(3px)` and `scale(.97)`.
- **White chrome button recipe:** `--surface`, `--shadow-2`, with the icon in `--ink`. This replaces the hard `0 4px 0 #0002`.
- **3D:** match the toy palette with the `-lip` shades on the board edges. Use `PCFSoftShadowMap`, a slightly warm key light (`#fff3e2`) and a ground tint that matches `--bg`. Add a soft CSS `--shadow-3` "contact" ellipse under the canvas, so the board sits on the page and doesn't float. There is no extra render cost, because it is still on-demand.

## Findings per screen

| Screen | What's wrong | Why it matters | Fix |
| --- | --- | --- | --- |
| **Home** | Tiles in five unrelated saturated hues with dark text; emoji icons that change by platform; the title is plain text; ⚙️ at 60% opacity sits in reach of the child; one orphan tile in the last row on tablet. | The first screen sets the quality bar. Dark-on-saturated text looks dated, and the child can reach Settings. | Illustrated tile art (a small SVG scene per game) on a white tray with a coloured band, or a full-colour tile with white art and the lip shadow. Use a wordmark or logo for the title. Move Settings to a small parent corner with a hold-to-open gate. Use a 3-column grid on tablet so seven tiles balance (or a horizontal "shelf"). |
| **Sounds** | 20 emoji on a repeating six-colour grid; the colour has no meaning; the ⚡ and ⭐ tiles look like UI; every tile is the same. | It reads as a test page, not an instrument. | Group by family (instruments, animals and silly, effects) with one hue per family. On tap, play a "light up and bounce" state (glow ring plus squash). Use the custom icon set. Drop the "Sounds" heading, or make it a pictogram. |
| **Busy board 2D** | Beige cells on a beige board (low contrast); widgets are flat clip art next to the rich 3D version; on a phone the zoom pill covers widgets and the last row crops; the velcro and laces cells are hard to read. | The cells don't look touchable, and widgets hide under chrome. | Use a darker inset well per cell (`--bg-deep` plus an inner shadow), or drop the cells and let the board be the surface. Add simple gradients or highlights to the widgets (two-tone, like the 3D). Reserve a bottom safe area for the zoom control, or put zoom in the top bar. |
| **Busy board 3D** | Looks good. On a phone the board is small, with big empty bands above and below; the picker uses emoji (⚙️ 💡 🔴) that don't describe the boards; the picker and zoom stack up in the bottom-left. | This is the best screen, and the chrome lets it down. | Fit the camera to the available height on portrait. Use picker thumbnails rendered once from each board, or custom icons. Use the shared bottom dock layout (below). |
| **Colouring chooser** | White cards with thin outlines on cream, a hard shadow, and the last row cropped on tablet without a hint that it scrolls. ✏️ for the blank page. | Fine, but plain. | Show the child's saved progress as the thumbnail (it's already stored). Use a soft shadow, add bottom padding so the last row clears, and show a custom "blank page" icon. |
| **Colouring editor** | 🔄 wipes the picture with one tap; the brush-size dots are small and low contrast; swatches are 56 px (under 2 cm); the palette sits off to one side on tablet with dead space; a 🧽 eraser emoji in the palette. | Losing a picture is the worst moment for a child, and small swatches cause mis-taps. | Make 🔄 a hold-to-clear (the existing `pressable` 'hold' gesture) with a fill ring, or add an undo button. Swatches 72 to 76 px in a scrollable tray. Show brush sizes as a paint blob on a pill, at least 64 px. Centre the canvas and palette as one group. |
| **Jigsaw chooser** | Good art, best of the choosers. | | Add a small piece-count badge, or remember the last count. |
| **Jigsaw** | On a phone the four pieces start stacked on top of each other (one big blob); on tablet the zoom pill covers the board's corner; 4 / 9 / 16 are digits the child can't read; the ghost image is washed out. | A pile you can't read is frustrating, and the controls overlap the play area. | Scatter the pieces in a tray area with no overlap (or a fanned row). Show piece counts as a 2×2 / 3×3 / 4×4 grid icon. Keep the control layers off the board via the game shell. When placed, snap with a glint and a soft "click" sound. |
| **Shapes 2D** | Holes are flat black shapes on a flat orange box; shapes have dark outlines (it looks like clip art). | It doesn't feel like a toy. | Inset holes (inner shadow, `--tangerine-lip` rim) and pieces with a lip and highlight, the same look as 3D. Show a dashed target glow when a shape is dragged near the right hole. |
| **Shapes 3D** | Looks good; slight shadow aliasing; the board floats on the page. | | Soft shadows and a contact shadow (see 3D tokens). |
| **Christmas hub** | Uses the Home tile style with reading-only labels ("Decorate the tree"); lots of empty space on tablet. | A child can't read the labels, and the screen looks unfinished. | Three large illustrated cards (scene thumbnails) across the screen on tablet; a festive background (the snow component already exists). |
| **Tree / Snowman** | On tablet landscape the scene is taller than the viewport, so the bottom is cropped and loses its rounded corners; the sticker tray is pinned top-right with a large empty area; tray items are small (64 px tiles holding about 30 px emoji); the bulb and baubles are hard to tell apart in the tray. | Cropping looks broken, and small stickers are hard to drag. | Fit the scene to height. Make the tray a full-height side panel (landscape) or bottom drawer (portrait) with 76 px items and bigger art. Fill empty tray slots with `--bg-deep` wells, so the tray looks designed. |
| **Catch** | The sack is a brown bowl; the HUD shows "🎁 0 ⭐ 0" in small type; the coal is clipped at the top edge; plain gradient sky. | The HUD numbers mean nothing to a non-reader. | Use a filling jar or row of presents as the score (visual, not digits); give the sack a face or bounce on catch; draw the coal fully before it enters; add a parallax silhouette (houses, trees). |
| **Dino Jets** | Mixed art: a hand-drawn jet and pterodactyl beside emoji T-rex and 🔱 ⚡ 🛡️ power-ups; pale yellow bullets hard to see on the sky; the score is a digit. | Mixed art styles are the biggest "cheap" signal in the canvas games. | Draw all the dinosaurs in the same SVG/canvas style as the pterodactyl (Path2D sprites cached to offscreen canvases); use bright bullets with a dark outline; show score as stars that collect into a jar. Game over goes into the shared overlay component. |
| **Settings** | Raw browser checkbox and range controls; reachable by the child with one tap from Home. | It looks unfinished, and the child can mute the app or reset everything. | Use the custom switch and slider components (`--hit-parent`); put a parent gate in front (already in Later). Show the app version and a "Made offline, no tracking" note to build trust. |

## Cross-cutting UX

- **Accidental exits.** The Home and back buttons sit in the corner a child's palm rests on. Make leaving a game a **hold-to-exit** (fill ring, about 600 ms). The `pressable` action already supports `hold`, so this is a one-line change per button, and it uses no swipe. Keep tap for the Christmas sub-menu back button.
- **Destructive actions.** Restart and reset should always be hold-to-confirm, or offer undo.
- **Parent vs child controls.** Give a clear visual split: child controls are big, coloured and pictorial; parent controls (Settings, 2D/3D, zoom) are smaller, white and grouped in one place. Consider moving zoom and 2D/3D into a single "parent" pill.
- **Text that needs reading.** 2D/3D, 4/9/16, the Christmas labels and the HUD digits. Replace each with pictograms; keep text only as `aria-label`.
- **Feedback on every touch.** Most taps already squash. Add a shared press state (scale .96 plus the lip compressing) to *every* button. Chrome buttons currently only shift their shadow.
- **Rewards.** Confetti is used everywhere at the same strength, so it loses meaning. Use three tiers: small sparkle on a tap, burst on a step done, and a full "party" overlay (big star, chime) on a finished puzzle or picture. Give "Play again" and "Next picture" big pictorial buttons on that overlay.
- **Onboarding.** For drag or long-press items, a one-time ghost hand (an animated SVG finger) that shows the gesture after 5 s of no input is the toddler-friendly way to teach without words. The current wiggle hint is good; extend it to idle time.
- **Page transitions.** Routes swap instantly. A 220 to 280 ms cross-fade with a slight scale (Svelte `fade`, or the View Transitions API where supported) makes the app feel finished. Skip it under reduced motion.
- **Sound polish.** Add a soft UI "tick" for chrome buttons, separate from toy sounds, and a gentle whoosh on page change. Both can be synthesized, so they add no bytes.

## Foundation for scale

What exists: `motion.ts`, `pressable.ts`, `canvasGame.ts`, `HomeButton`, `ViewToggle`, `ZoomControls` and `Zoomable`. These are good, lean building blocks. What is missing:

1. **Tokens** (above). One `tokens.css` and one `palette.ts`, with every hard-coded hex replaced. Today the six main colours appear about 230 times in 17 files, and `0 4px 0 #0002`-style shadows appear in 29 places.
2. **One game registry.** `Home.svelte` lists games and `App.svelte` has a separate `if` chain, so adding a game means touching both (and the Christmas hub repeats the pattern). Use a single `games.ts`: `{ id, label, icon, colour, load: () => import('./X.svelte'), children? }`. Home, the hubs and the router all read it, and each game is lazy-loaded, so the initial JS shrinks as games grow.
3. **Five shared components** (each small, and each replaces existing duplicates):
   - `IconButton`: round chrome button (Home, back, restart, bulb, settings), with optional `hold`. Replaces `HomeButton`, the 🔄 buttons in Colouring, Sorter, Tree and Snowman, and 💡.
   - `Segmented`: pill of choices with the selected thumb. Replaces `ViewToggle`, jigsaw 4/9/16, colouring tools and the 3D board picker.
   - `Tile` and `TileGrid`: the menu card used by Home, the Christmas hub, the Colouring and Jigsaw choosers and Sounds. Also includes the shared page title and safe-area padding (`main { max-width …; padding: max(16px, env(safe-area-inset-top)) … }` is repeated in 7 files).
   - `GameShell`: fixed top bar (left: exit; right: parent controls), optional bottom dock and side tray, and a content area that the chrome never overlaps. This fixes the zoom-over-content and cropping bugs in one place.
   - `Overlay`: celebration, game over and round complete, with one look and one set of big pictorial buttons.
4. **Art pipeline.** Put icons in `src/assets/icons/*.svg`, imported as Svelte components or one sprite, used by the DOM *and* by canvas (cached `Image` or `Path2D`), so `emoji()` in `canvasGame.ts` can be swapped glyph by glyph. As a quick bridge before custom art, bundle the specific emoji used from an open set (Fluent Emoji Flat, MIT; or Noto Emoji, Apache-2.0) as SVGs. That makes the art identical on every device for roughly 2 to 5 KB a glyph (about 60 glyphs is 150 to 300 KB, well inside the 10 MB budget; current precache is 0.87 MB).
5. **Lint guard (optional, small):** a Stylelint rule or a test that fails on raw hex colours outside `tokens.css`, `palette.ts` and picture data, so the system doesn't drift again.

## Accessibility and performance notes

- Contrast (computed): `--ink` text is at least 4.5:1 on coral, tangerine, sun, mint, sky and blush. On `--ocean` (3.2:1) and `--lilac` (4.2:1) it fails AA for body text, and white text on `--ocean` is 4.3:1, which passes only for large bold text (3:1). So use `--ocean` and `--lilac` for toys and surfaces, not behind text labels. Labels are mostly `aria-label` only, so this matters mainly on Home and in Settings.
- Hit sizes: 76 px for child controls follows the NN/g figure of 2 cm × 2 cm. WCAG 2.2 AA asks for at least 24 px, and Apple HIG for 44 pt, both far below.
- Keep the existing `prefers-reduced-motion` handling for every new animation (page fades, idle hints, overlays), and route it through `motion.ts`.
- Focus: add a visible `:focus-visible` ring (`0 0 0 4px var(--accent)`) in the shared button styles; there is none today.
- Performance: layered `box-shadow` is cheap on static elements; avoid animating it (animate `transform` and the lip only). One 30 KB font is fine. Don't add backdrop-filter blur on toddler-target devices (cheap Android tablets). The 3D changes are lighting and material settings only, with no extra passes, so on-demand rendering is unchanged.

## Research notes

- NN/g, *Physical Development and UX for kids*: targets of at least 2 cm × 2 cm for young children (four times the adult size); large taps and simple gestures are easiest. <https://www.nngroup.com/articles/children-ux-physical-development/>
- NN/g, *Kids' cognition*: under-6s miss subtle cues, so feedback must be explicit (big visual change plus sound). <https://www.nngroup.com/articles/kids-cognition/>
- Google, *Designing engaging apps* (Building for Kids): avoid multi-finger, double-tap and pinch; keep gestures simple; give immediate feedback. <https://developers.google.com/building-for-kids/designing-engaging-apps>
- CHI PLAY 2018, *Toddler techie touch generation*: for 18 to 42-month-olds, dragging is harder than tapping but mostly doable, and pinch and rotate are hardest. This supports tap-first, forgiving drag, and no swipe. <https://unpaywall.org/10.1145%2F3242671.3242693>
- Anthony et al., IJHCS 2019: children's touch accuracy drops sharply with target size; generous hit areas help. <https://init.cise.ufl.edu/wp-content/uploads/sites/378/2019/03/anthony-et-al-IJHCS2019-MTAGIC-final-preprint.pdf>
- Smashing Magazine, *A practical guide to designing for children* (2024): about 75 px targets and feedback on every action. <https://www.smashingmagazine.com/2024/02/practical-guide-design-children/>
- web.dev, *Reduce web font size*: subset and use variable WOFF2. Fredoka at 29.7 KB and Nunito at 39.1 KB (Latin, variable weight) were measured from the `@fontsource-variable` packages. <https://web.dev/articles/reduce-webfont-size>
- Style references (no source fetched; from general knowledge of the apps): Sago Mini (calm warm backgrounds, vivid characters, wordless UI, hold-to-exit parent corners), Toca Boca (tactile objects, rich sound on every touch), Khan Academy Kids (soft shadows, one consistent illustrated set, a celebration overlay with a mascot).
