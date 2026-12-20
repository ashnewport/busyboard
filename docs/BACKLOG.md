# Backlog

Newest requests at the top of "Next". Ticked items have shipped; see SPEC.md for what each does.

## Next

_Nothing queued: add the next ideas here._

## Next — polish and foundation

From the UX and visual review (see REVIEW.md). Foundation first; most per-screen polish then becomes small CSS changes.

**Foundation**
- [x] Add `src/styles/tokens.css` (colour, lip, radius, spacing, shadow, hit size, motion) and a matching `src/core/palette.ts` for canvas and Three.js
- [x] Replace hard-coded hex colours and `0 Npx 0 #000N` shadows in UI components with tokens
- [x] Bundle Fredoka variable (Latin WOFF2, about 30 KB) with a size-adjusted fallback (no preload: it is precached, and swap avoids blocking)
- [x] Single game registry (`games.ts`) used by Home, the Christmas hub and the router; lazy-load each game
- [x] `IconButton` component (round chrome button with an optional hold); replace HomeButton and the 🔄 / 💡 buttons (hold is supported but not yet used; see UX safety)
- [x] `Segmented` component; replace ViewToggle, jigsaw 4/9/16, colouring tools and the 3D board picker
- [x] `Tile` and `TileGrid` plus a shared page header; use on Home, the Christmas hub, the Colouring and Jigsaw choosers and Sounds
- [x] `GameShell` layout (top bar, bottom dock, side tray, content that the chrome never overlaps)
- [x] `Overlay` component for celebration, game over and round complete, with big pictorial buttons
- [x] Shared press state (scale and lip compress) and a `:focus-visible` ring on every button
- [x] SVG icon set for chrome (home, back, restart, zoom, 2D/3D, settings, bulb, piece counts)
- [x] Bundle the emoji the app uses as SVGs from an open set (Fluent Emoji Flat or Noto), and draw them in canvas via cached images
- [x] A unit test that fails on raw hex colours in component styles, and on emoji without bundled art

**UX safety**
- [x] Hold-to-exit on in-game Home buttons (0.6 s, with a fill ring); Sounds too; Settings is hold-to-open
- [x] Hold-to-clear for every restart button (colouring, shapes, tree, snowman)
- [x] Group parent controls (zoom, 2D/3D, piece count) into one smaller white pill, top right; Settings is a small hold-to-open gear on Home
- [x] Replace text and digits children must read: 2D/3D and 4/9/16 are icons; HUD scores add a 10-picture row beside the number (Christmas tile labels stay, under picture art, for grown-ups)
- [x] Raise child controls to 76 px: colour swatches (five across on phones), sticker tray items; brush sizes 64 px; zoom arrows are grown-up controls at 48 px

**Motion and feedback**
- [x] Route transition: fade in (reduced motion: none). Opacity only: a scale shifted pointer mapping in canvas games
- [x] Three reward tiers: tap sparkle, step burst, finish party overlay (`Celebrate`) with Again and Next buttons in Jigsaw, Colouring and Shapes
- [x] Idle ghost-hand hint (`GhostHand`) after 5 s, again after 20 s, until the child has done it: Jigsaw, Shapes 2D, Stickers, board hold widgets
- [x] Synth UI tick for chrome buttons and a soft whoosh on page change

**Per screen**
- [x] Home: emoji-scene tiles (`kit/Scene`), a toy-letter wordmark (`kit/Wordmark`), a grid that centres a short last row (4 + 3 on tablet, 2 across on phone), Settings in the top-right corner behind a hold
- [x] Sounds: one colour per family (instruments, silly, effects), a light-up glow plus the bounce on tap, a pictogram title. Bundled emoji stay as the icons for now
- [x] Busy board 2D: deeper, darker cell wells and a moulded lip under each widget. The zoom pill already sits above the board since the shell work
- [x] Busy board 3D: less tilt on tall screens, a warm key light, a soft contact shadow (a texture, not a shadow map), picture thumbnails in the picker (`pnpm thumbs`). A square board still can't fill a tall phone without cropping
- [x] Colouring: the chooser already shows saved progress; a four-column palette on wide screens so picture and paints sit together; room for the chosen swatch on phones
- [x] Jigsaw: loose pieces wait smaller in a tidy grid sized to the tray, full size when picked up; grid icons for piece counts; a glint on snap
- [x] Shapes 2D: holes cut into the lid, moulded pieces with a lip and shine, the right hole glows as its piece comes near
- [x] Christmas hub: emoji-scene cards, three across on tablet, over a wintry sky with falling snow
- [x] Tree and Snowman: the scene fits and keeps its rounded corners; bigger tray items in landscape
- [x] Catch: a visual score (filling jar), a bouncing sack, coal fully drawn on entry, a parallax skyline (shared StarJar kit component with Dino Jets; coal takes a star back out; outlined coal spawns fully above the top and emoji art preloads; two drifting skyline layers)
- [x] Dino Jets: draw all dinosaurs and power-ups in one style, high-contrast bullets, a visual score, the shared game-over overlay (hand-drawn T-rex, sauropod, crowned boss and power-up bubbles; sun bullets with an ink outline; stars fly into a jar that becomes a big star every 10; `Celebrate` with the scores)
- [x] Settings: custom switch and slider, a version and privacy note (plus a test-sound button and hold-to-reset)

## Later

- [x] Parent gate in front of Settings (after the hold on the gear, a sum of two numbers from 3 to 9 with four answers; a wrong one goes Home; also guards a typed #/settings, once per visit)
- [x] Style switcher: flat, wooden and low-poly (a Look choice in Settings with previews; painted wood grain or faceted panels and a triangle page, all from design tokens; the 3D board and shape sorter get wood-grain or flat-faceted materials)
- [x] Real CC0 recordings to replace some synth sounds (drum, clap, cymbal and bell, from Sonic Pi's samples and sfzinstruments body percussion; about 60 KB, credited in docs/CREDITS.md; the synth plays until a sample is decoded or if it fails)
- [x] Zoom for the Christmas games' scenes (tree and snowman use the shared zoom; stickers still drag under the finger, and a dragged sticker floats above the clipped scene)
- [x] Kiosk mode on Android: hide the top status bar and bottom navigation so a child can't close the app or press Back by accident (a Full screen switch in Settings, re-applied on the next tap if the bars come back; a how-to for Android App pinning and iPhone Guided Access, which truly lock the app; a web app cannot block Back itself)
- [x] Words and stories: hear a word read aloud (text-to-speech) while seeing it, plus a few short, simple stories (Words: 58 picture words in five themes, each letter lights up as it is read, and a Spell it mode; Stories: three originals and three traditional tales, read aloud with the word being said lit, tap a word to hear it)
- [x] Steel drums for older children: two pans for a calypso sound, with a few play-along songs (two chromatic pans, C4 to B5; Under the Sea for the rights holder's demo, plus traditional Day-O, Mango Walk and Brown Girl in the Ring)

## Done

- [x] Milestones 1–5 and phases A–E (see SPEC.md)
- [x] Colouring v2, gestures, zoom and battery work (see SPEC.md)
- [x] Christmas hub: decorate the tree, catch the presents, build a snowman
- [x] Dino Jets: side-scrolling shooter with three hearts and a best score
- [x] Dino Jets: power-ups (triple shot, rapid fire, shield, extra heart) and a boss T-rex every 30 points
