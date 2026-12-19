// Colouring pictures. Each is a 400 × 400 drawing made of regions, painted in order, so later
// regions sit on top. A region is one SVG path.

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
		colours: { sky: '#8ecae6', sun: '#ffd166', ground: '#06d6a0', chimney: '#9c6644', wall: '#ff8fab', roof: '#ef476f', door: '#9c6644', 'window-left': '#ffd166', 'window-right': '#ffd166', trunk: '#9c6644', leaves: '#06d6a0' }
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
		colours: { water: '#118ab2', sand: '#ffd166', seaweed: '#06d6a0', tail: '#ff8a3d', 'top-fin': '#ff8a3d', body: '#ffd166', stripe: '#ef476f', 'side-fin': '#ff8a3d', eye: '#ffffff', pupil: '#2b2140', 'bubble-1': '#8ecae6', 'bubble-2': '#8ecae6', 'bubble-3': '#8ecae6' }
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
		colours: { background: '#fff3b0', stem: '#06d6a0', 'leaf-left': '#06d6a0', 'leaf-right': '#06d6a0', pot: '#ff8a3d', rim: '#9c6644', 'petal-1': '#ff8fab', 'petal-2': '#9b5de5', 'petal-3': '#ff8fab', 'petal-4': '#9b5de5', 'petal-5': '#ff8fab', 'petal-6': '#9b5de5', centre: '#ffd166' }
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
		colours: { sky: '#8ecae6', cloud: '#ffffff', road: '#495057', lines: '#ffd166', cabin: '#ef476f', body: '#ef476f', 'window-left': '#cdeefd', 'window-right': '#cdeefd', light: '#ffd166', 'wheel-left': '#2b2140', 'wheel-right': '#2b2140', 'hub-left': '#adb5bd', 'hub-right': '#adb5bd' }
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
		colours: { space: '#2b2140', 'star-1': '#ffd166', 'star-2': '#ffd166', 'star-3': '#ffd166', planet: '#9b5de5', ring: '#ff8fab', flame: '#ff8a3d', 'fin-left': '#ef476f', 'fin-right': '#ef476f', body: '#ffffff', nose: '#ef476f', window: '#8ecae6' }
	}
];

export const PALETTE = ['#ef476f', '#ff8a3d', '#ffd166', '#06d6a0', '#118ab2', '#8ecae6', '#9b5de5', '#ff8fab', '#9c6644', '#2b2140'];
export const BLANK = '#ffffff';
