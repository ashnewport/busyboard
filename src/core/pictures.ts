// Colouring pictures. Each is a 400 × 400 drawing made of regions, painted in order, so later
// regions sit on top. A region is one SVG path.

import { palette } from './palette.ts';

export interface Region {
	id: string;
	d: string;
}

export interface Picture {
	id: string;
	label: string;
	emoji: string;
	regions: Region[];
	/** A finished colouring, used for the jigsaw. */
	colours: Record<string, string>;
}

const rect = (x: number, y: number, w: number, h: number, r = 0) =>
	r
		? `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`
		: `M${x} ${y}H${x + w}V${y + h}H${x}Z`;
const ellipse = (cx: number, cy: number, rx: number, ry: number) =>
	`M${cx - rx} ${cy}A${rx} ${ry} 0 1 0 ${cx + rx} ${cy}A${rx} ${ry} 0 1 0 ${cx - rx} ${cy}Z`;
const circle = (cx: number, cy: number, r: number) => ellipse(cx, cy, r, r);
const poly = (...points: [number, number][]) => `M${points.map(([x, y]) => `${x} ${y}`).join('L')}Z`;
const star = (cx: number, cy: number, r: number) =>
	poly(...Array.from({ length: 10 }, (_, i): [number, number] => {
		const a = (i / 10) * Math.PI * 2;
		const rr = i % 2 ? r * 0.45 : r;
		return [Math.round(cx + Math.sin(a) * rr), Math.round(cy - Math.cos(a) * rr)];
	}));

const petals = Array.from({ length: 6 }, (_, i): Region => {
	const a = (i / 6) * Math.PI * 2;
	return { id: `petal-${i + 1}`, d: circle(Math.round(200 + Math.cos(a) * 45), Math.round(140 + Math.sin(a) * 45), 32) };
});

export const pictures: Picture[] = [
	{
		id: 'house',
		label: 'House',
		emoji: '🏠',
		regions: [
			{ id: 'sky', d: rect(0, 0, 400, 400) },
			{ id: 'sun', d: circle(330, 70, 40) },
			{ id: 'ground', d: rect(0, 300, 400, 100) },
			{ id: 'chimney', d: rect(235, 85, 30, 60) },
			{ id: 'wall', d: rect(90, 170, 200, 150) },
			{ id: 'roof', d: poly([70, 175], [190, 70], [310, 175]) },
			{ id: 'door', d: rect(165, 240, 50, 80, 6) },
			{ id: 'window-left', d: rect(110, 200, 40, 40, 4) },
			{ id: 'window-right', d: rect(230, 200, 40, 40, 4) },
			{ id: 'trunk', d: rect(330, 230, 20, 80) },
			{ id: 'leaves', d: circle(340, 215, 38) }
		],
		colours: { sky: palette.sky, sun: palette.sun, ground: palette.mint, chimney: '#9c6644', wall: palette.blush, roof: palette.coral, door: '#9c6644', 'window-left': palette.sun, 'window-right': palette.sun, trunk: '#9c6644', leaves: palette.mint }
	},
	{
		id: 'fish',
		label: 'Fish',
		emoji: '🐟',
		regions: [
			{ id: 'water', d: rect(0, 0, 400, 400) },
			{ id: 'sand', d: 'M0 340Q100 320 200 340T400 340V400H0Z' },
			{ id: 'seaweed', d: 'M60 340Q40 300 60 270Q80 240 60 210L72 208Q92 240 72 270Q52 300 74 340Z' },
			{ id: 'tail', d: poly([100, 200], [35, 140], [35, 260]) },
			{ id: 'top-fin', d: 'M165 135Q200 70 255 135Z' },
			{ id: 'body', d: ellipse(200, 200, 120, 80) },
			{ id: 'stripe', d: 'M160 128Q140 200 160 272L185 276Q165 200 185 124Z' },
			{ id: 'side-fin', d: 'M195 215Q220 255 245 215Z' },
			{ id: 'eye', d: circle(270, 185, 16) },
			{ id: 'pupil', d: circle(274, 185, 7) },
			{ id: 'bubble-1', d: circle(335, 110, 14) },
			{ id: 'bubble-2', d: circle(355, 70, 10) },
			{ id: 'bubble-3', d: circle(330, 40, 8) }
		],
		colours: { water: palette.ocean, sand: palette.sun, seaweed: palette.mint, tail: palette.tangerine, 'top-fin': palette.tangerine, body: palette.sun, stripe: palette.coral, 'side-fin': palette.tangerine, eye: '#ffffff', pupil: palette.ink, 'bubble-1': palette.sky, 'bubble-2': palette.sky, 'bubble-3': palette.sky }
	},
	{
		id: 'flower',
		label: 'Flower',
		emoji: '🌸',
		regions: [
			{ id: 'background', d: rect(0, 0, 400, 400) },
			{ id: 'stem', d: rect(193, 170, 14, 120) },
			{ id: 'leaf-left', d: 'M200 250Q150 210 130 240Q160 270 200 255Z' },
			{ id: 'leaf-right', d: 'M200 230Q250 190 272 220Q240 250 200 235Z' },
			{ id: 'pot', d: poly([145, 300], [255, 300], [242, 385], [158, 385]) },
			{ id: 'rim', d: rect(130, 285, 140, 25, 6) },
			...petals,
			{ id: 'centre', d: circle(200, 140, 28) }
		],
		colours: { background: '#fff3b0', stem: palette.mint, 'leaf-left': palette.mint, 'leaf-right': palette.mint, pot: palette.tangerine, rim: '#9c6644', 'petal-1': palette.blush, 'petal-2': palette.lilac, 'petal-3': palette.blush, 'petal-4': palette.lilac, 'petal-5': palette.blush, 'petal-6': palette.lilac, centre: palette.sun }
	},
	{
		id: 'car',
		label: 'Car',
		emoji: '🚗',
		regions: [
			{ id: 'sky', d: rect(0, 0, 400, 400) },
			{ id: 'cloud', d: 'M70 120A25 25 0 0 1 100 85A32 32 0 0 1 160 95A22 22 0 0 1 165 140H75A20 20 0 0 1 70 120Z' },
			{ id: 'road', d: rect(0, 290, 400, 110) },
			{ id: 'lines', d: [rect(30, 350, 80, 12), rect(160, 350, 80, 12), rect(290, 350, 80, 12)].join('') },
			{ id: 'cabin', d: poly([120, 190], [160, 130], [260, 130], [300, 190]) },
			{ id: 'body', d: rect(60, 185, 280, 80, 24) },
			{ id: 'window-left', d: poly([145, 185], [168, 145], [205, 145], [205, 185]) },
			{ id: 'window-right', d: poly([215, 145], [252, 145], [276, 185], [215, 185]) },
			{ id: 'light', d: circle(322, 212, 10) },
			{ id: 'wheel-left', d: circle(125, 268, 34) },
			{ id: 'wheel-right', d: circle(275, 268, 34) },
			{ id: 'hub-left', d: circle(125, 268, 13) },
			{ id: 'hub-right', d: circle(275, 268, 13) }
		],
		colours: { sky: palette.sky, cloud: '#ffffff', road: '#495057', lines: palette.sun, cabin: palette.coral, body: palette.coral, 'window-left': '#cdeefd', 'window-right': '#cdeefd', light: palette.sun, 'wheel-left': palette.ink, 'wheel-right': palette.ink, 'hub-left': '#adb5bd', 'hub-right': '#adb5bd' }
	},
	{
		id: 'rocket',
		label: 'Rocket',
		emoji: '🚀',
		regions: [
			{ id: 'space', d: rect(0, 0, 400, 400) },
			{ id: 'star-1', d: star(70, 70, 22) },
			{ id: 'star-2', d: star(330, 90, 16) },
			{ id: 'star-3', d: star(80, 300, 18) },
			{ id: 'planet', d: circle(320, 320, 50) },
			{ id: 'ring', d: ellipse(320, 320, 82, 16) },
			{ id: 'flame', d: 'M172 290Q200 385 228 290Z' },
			{ id: 'fin-left', d: poly([162, 225], [118, 300], [164, 288]) },
			{ id: 'fin-right', d: poly([238, 225], [282, 300], [236, 288]) },
			{ id: 'body', d: rect(160, 150, 80, 145) },
			{ id: 'nose', d: 'M160 150Q200 40 240 150Z' },
			{ id: 'window', d: circle(200, 195, 22) }
		],
		colours: { space: palette.ink, 'star-1': palette.sun, 'star-2': palette.sun, 'star-3': palette.sun, planet: palette.lilac, ring: palette.blush, flame: palette.tangerine, 'fin-left': palette.coral, 'fin-right': palette.coral, body: '#ffffff', nose: palette.coral, window: palette.sky }
	},
	{
		id: 'dino',
		label: 'Dinosaur',
		emoji: '🦕',
		regions: [
			{ id: 'sky', d: rect(0, 0, 400, 400) },
			{ id: 'sun', d: circle(70, 70, 35) },
			{ id: 'ground', d: 'M0 320Q200 295 400 320V400H0Z' },
			{ id: 'trunk', d: rect(345, 230, 16, 95) },
			{ id: 'leaves', d: circle(353, 212, 34) },
			{ id: 'tail', d: 'M125 262Q45 275 18 228Q75 252 132 232Z' },
			{ id: 'back-leg', d: rect(140, 255, 34, 75, 10) },
			{ id: 'front-leg', d: rect(225, 255, 34, 75, 10) },
			{ id: 'body', d: ellipse(190, 240, 85, 55) },
			{ id: 'neck', d: 'M238 218Q268 150 268 110L300 110Q306 170 276 238Z' },
			{ id: 'head', d: ellipse(300, 100, 42, 28) },
			{ id: 'spots', d: circle(165, 222, 13) + circle(205, 255, 10) + circle(130, 250, 8) },
			{ id: 'eye', d: circle(314, 92, 7) }
		],
		colours: { sky: palette.sky, sun: palette.sun, ground: '#9c6644', trunk: '#9c6644', leaves: palette.mint, tail: palette.mint, 'back-leg': palette.mint, 'front-leg': palette.mint, body: palette.mint, neck: palette.mint, head: palette.mint, spots: palette.ocean, eye: palette.ink }
	},
	{
		id: 'cat',
		label: 'Cat',
		emoji: '🐱',
		regions: [
			{ id: 'background', d: rect(0, 0, 400, 400) },
			{ id: 'body', d: ellipse(200, 385, 150, 105) },
			{ id: 'ear-left', d: poly([110, 150], [125, 55], [185, 110]) },
			{ id: 'ear-right', d: poly([290, 150], [275, 55], [215, 110]) },
			{ id: 'inner-left', d: poly([130, 128], [135, 85], [163, 110]) },
			{ id: 'inner-right', d: poly([270, 128], [265, 85], [237, 110]) },
			{ id: 'head', d: ellipse(200, 190, 105, 90) },
			{ id: 'collar', d: rect(130, 266, 140, 22, 10) },
			{ id: 'bell', d: circle(200, 296, 14) },
			{ id: 'eye-left', d: ellipse(160, 175, 18, 22) },
			{ id: 'eye-right', d: ellipse(240, 175, 18, 22) },
			{ id: 'pupil-left', d: ellipse(162, 178, 7, 13) },
			{ id: 'pupil-right', d: ellipse(242, 178, 7, 13) },
			{ id: 'nose', d: poly([186, 210], [214, 210], [200, 226]) },
			{ id: 'cheek-left', d: circle(138, 226, 15) },
			{ id: 'cheek-right', d: circle(262, 226, 15) }
		],
		colours: { background: '#fff3b0', body: palette.tangerine, 'ear-left': palette.tangerine, 'ear-right': palette.tangerine, 'inner-left': palette.blush, 'inner-right': palette.blush, head: palette.tangerine, collar: palette.ocean, bell: palette.sun, 'eye-left': palette.mint, 'eye-right': palette.mint, 'pupil-left': palette.ink, 'pupil-right': palette.ink, nose: palette.blush, 'cheek-left': palette.blush, 'cheek-right': palette.blush }
	},
	{
		id: 'butterfly',
		label: 'Butterfly',
		emoji: '🦋',
		regions: [
			{ id: 'sky', d: rect(0, 0, 400, 400) },
			{ id: 'grass', d: 'M0 345Q100 325 200 345T400 345V400H0Z' },
			{ id: 'wing-top-left', d: 'M195 190Q120 55 58 100Q28 175 195 207Z' },
			{ id: 'wing-top-right', d: 'M205 190Q280 55 342 100Q372 175 205 207Z' },
			{ id: 'wing-bottom-left', d: 'M195 212Q88 220 100 292Q142 332 195 232Z' },
			{ id: 'wing-bottom-right', d: 'M205 212Q312 220 300 292Q258 332 205 232Z' },
			{ id: 'spot-top-left', d: circle(112, 130, 20) },
			{ id: 'spot-top-right', d: circle(288, 130, 20) },
			{ id: 'spot-bottom-left', d: circle(140, 272, 14) },
			{ id: 'spot-bottom-right', d: circle(260, 272, 14) },
			{ id: 'antenna-left', d: 'M193 124Q176 82 154 72L161 63Q188 76 201 121Z' },
			{ id: 'antenna-right', d: 'M207 124Q224 82 246 72L239 63Q212 76 199 121Z' },
			{ id: 'body', d: ellipse(200, 218, 13, 72) },
			{ id: 'head', d: circle(200, 135, 17) }
		],
		colours: { sky: palette.sky, grass: palette.mint, 'wing-top-left': palette.lilac, 'wing-top-right': palette.lilac, 'wing-bottom-left': palette.blush, 'wing-bottom-right': palette.blush, 'spot-top-left': palette.sun, 'spot-top-right': palette.sun, 'spot-bottom-left': palette.sun, 'spot-bottom-right': palette.sun, 'antenna-left': palette.ink, 'antenna-right': palette.ink, body: palette.ink, head: palette.ink }
	},
	{
		id: 'castle',
		label: 'Castle',
		emoji: '🏰',
		regions: [
			{ id: 'sky', d: rect(0, 0, 400, 400) },
			{ id: 'sun', d: circle(200, 70, 28) },
			{ id: 'hill', d: 'M0 330Q200 285 400 330V400H0Z' },
			{ id: 'battlements', d: rect(125, 170, 25, 30) + rect(165, 170, 25, 30) + rect(210, 170, 25, 30) + rect(250, 170, 25, 30) },
			{ id: 'tower-left', d: rect(60, 140, 80, 200) },
			{ id: 'tower-right', d: rect(260, 140, 80, 200) },
			{ id: 'wall', d: rect(140, 190, 120, 150) },
			{ id: 'flag-left', d: poly([100, 70], [100, 22], [134, 34], [104, 46]) },
			{ id: 'flag-right', d: poly([300, 70], [300, 22], [334, 34], [304, 46]) },
			{ id: 'roof-left', d: poly([48, 145], [100, 58], [152, 145]) },
			{ id: 'roof-right', d: poly([248, 145], [300, 58], [352, 145]) },
			{ id: 'door', d: 'M170 340V282Q200 245 230 282V340Z' },
			{ id: 'window-left', d: rect(88, 190, 24, 38, 10) },
			{ id: 'window-right', d: rect(288, 190, 24, 38, 10) }
		],
		colours: { sky: palette.sky, sun: palette.sun, hill: palette.mint, battlements: '#adb5bd', 'tower-left': '#adb5bd', 'tower-right': '#adb5bd', wall: '#ced4da', 'flag-left': palette.coral, 'flag-right': palette.coral, 'roof-left': palette.lilac, 'roof-right': palette.lilac, door: '#9c6644', 'window-left': palette.sun, 'window-right': palette.sun }
	},
	{
		id: 'train',
		label: 'Train',
		emoji: '🚂',
		regions: [
			{ id: 'sky', d: rect(0, 0, 400, 400) },
			{ id: 'hills', d: 'M0 262Q100 180 200 250Q300 190 400 250V400H0Z' },
			{ id: 'track', d: rect(0, 322, 400, 22) },
			{ id: 'smoke', d: circle(328, 112, 20) + circle(354, 80, 15) + circle(372, 50, 11) },
			{ id: 'coupling', d: rect(150, 265, 30, 14) },
			{ id: 'carriage', d: rect(40, 200, 115, 100, 10) },
			{ id: 'carriage-window', d: rect(62, 220, 70, 40, 6) },
			{ id: 'chimney', d: rect(296, 172, 26, 50) },
			{ id: 'chimney-top', d: rect(287, 158, 44, 18, 4) },
			{ id: 'boiler', d: rect(250, 215, 112, 85, 10) },
			{ id: 'cab', d: rect(172, 150, 80, 150, 8) },
			{ id: 'cab-roof', d: rect(160, 134, 104, 22, 6) },
			{ id: 'cab-window', d: rect(190, 172, 44, 40, 6) },
			{ id: 'light', d: circle(350, 240, 9) },
			{ id: 'wheel-1', d: circle(90, 306, 24) },
			{ id: 'wheel-2', d: circle(212, 300, 30) },
			{ id: 'wheel-3', d: circle(290, 306, 24) },
			{ id: 'wheel-4', d: circle(340, 308, 20) }
		],
		colours: { sky: palette.sky, hills: palette.mint, track: '#9c6644', smoke: '#ced4da', coupling: '#495057', carriage: palette.ocean, 'carriage-window': '#cdeefd', chimney: palette.ink, 'chimney-top': palette.ink, boiler: palette.coral, cab: palette.coral, 'cab-roof': palette.ink, 'cab-window': '#cdeefd', light: palette.sun, 'wheel-1': palette.ink, 'wheel-2': palette.ink, 'wheel-3': palette.ink, 'wheel-4': palette.ink }
	}
];

/** A plain page to draw on freely. It is not a jigsaw picture. */
export const blankPage: Picture = { id: 'blank', label: 'Blank page', emoji: '📄', regions: [{ id: 'paper', d: rect(0, 0, 400, 400) }], colours: { paper: '#ffffff' } };

/** Everything that can be coloured: the blank page first, then the pictures. */
export const colourables: Picture[] = [blankPage, ...pictures];

export const PALETTE = [palette.coral, palette.tangerine, palette.sun, palette.mint, palette.ocean, palette.sky, palette.lilac, palette.blush, '#9c6644', palette.ink];
export const BLANK = '#ffffff';
