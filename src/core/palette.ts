// The toy colours for canvas, SVG attributes and Three.js. The same values are CSS variables in
// styles/tokens.css; keep the two in step.

export const palette = {
	bg: '#fbf5ec',
	bgDeep: '#f3e9da',
	surface: '#ffffff',
	line: '#eadfce',
	ink: '#2e2a3b',
	inkSoft: '#6b6478',
	coral: '#f2685c',
	coralLip: '#c9473d',
	tangerine: '#f7963f',
	tangerineLip: '#cf7320',
	sun: '#f8c43a',
	sunLip: '#d49d12',
	mint: '#34c69c',
	mintLip: '#219a76',
	sky: '#5bb4e5',
	skyLip: '#3a8fbf',
	ocean: '#2f7fb8',
	oceanLip: '#1f5f8d',
	lilac: '#9a7de0',
	lilacLip: '#7558bd',
	blush: '#f497b6',
	blushLip: '#d06e90',
	wood: '#e9b872',
	woodRim: '#d4a05a',
	woodLip: '#b9843f'
} as const;

export type Toy = 'coral' | 'tangerine' | 'sun' | 'mint' | 'sky' | 'ocean' | 'lilac' | 'blush';
export const TOYS: Toy[] = ['coral', 'tangerine', 'sun', 'mint', 'sky', 'ocean', 'lilac', 'blush'];
