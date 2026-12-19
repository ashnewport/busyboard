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
- [ ] Home: illustrated tiles, a wordmark, a balanced 3-column grid on tablet, Settings moved to a gated parent corner
- [ ] Sounds: one hue per sound family, a light-up and bounce state, custom icons
- [ ] Busy board 2D: higher-contrast cell wells, two-tone widget shading, no zoom pill over widgets on phone
- [ ] Busy board 3D: fit the camera to portrait height, soft shadows, warm key light, a contact shadow under the board, picker thumbnails
- [ ] Colouring: saved progress as chooser thumbnails, a centred canvas and palette group, a bottom-padded chooser
- [ ] Jigsaw: scatter pieces without overlap on phone, piece-count grid icons, snap glint
- [ ] Shapes 2D: inset holes and moulded pieces matching 3D, a near-target glow
- [ ] Christmas hub: illustrated scene cards and a snowy background
- [ ] Tree and Snowman: fit the scene to height (no cropping on tablet), a full-height tray with larger items
- [ ] Catch: a visual score (filling jar), a bouncing sack, coal fully drawn on entry, a parallax skyline
- [ ] Dino Jets: draw all dinosaurs and power-ups in one style, high-contrast bullets, a visual score, the shared game-over overlay
- [ ] Settings: custom switch and slider, a version and privacy note

## Later

- [ ] Parent gate in front of Settings
- [ ] Style switcher: flat, wooden and low-poly
- [ ] Real CC0 recordings to replace some synth sounds
- [ ] Zoom for the Christmas games' scenes, if wanted

## Done

- [x] Milestones 1–5 and phases A–E (see SPEC.md)
- [x] Colouring v2, gestures, zoom and battery work (see SPEC.md)
- [x] Christmas hub: decorate the tree, catch the presents, build a snowman
- [x] Dino Jets: side-scrolling shooter with three hearts and a best score
- [x] Dino Jets: power-ups (triple shot, rapid fire, shield, extra heart) and a boss T-rex every 30 points
