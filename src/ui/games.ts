import type { Component } from 'svelte';
import type { Toy } from '../core/palette.ts';
import PanArt from './art/PanArt.svelte';
import XyloArt from './art/XyloArt.svelte';

// Every game in one list. Home, the hubs and the router all read it, so a new game is one entry
// here and its own component. Each game's code loads when it is first opened.

export interface Game {
	/** The route: #/<id>, or #/<hub>/<id> for a game inside a hub. */
	id: string;
	label: string;
	/** Emoji art for its tile: the main emoji, then up to two smaller ones around it. */
	scene: string[];
	/** Drawn tile art in place of the emoji scene, where no emoji fits. */
	art?: Component;
	tone: Toy;
	load: () => Promise<{ default: Component }>;
	/** Games shown inside this one's hub page. */
	children?: Game[];
}

export const GAMES: Game[] = [
	{ id: 'board', label: 'Busy Board', scene: ['🧸', '🔔', '💡'], tone: 'tangerine', load: () => import('./Board.svelte') },
	{ id: 'sounds', label: 'Sounds', scene: ['🥁', '🎵', '🎺'], tone: 'mint', load: () => import('./Soundboard.svelte') },
	{ id: 'colour', label: 'Colouring', scene: ['🎨', '🖌️', '🌈'], tone: 'lilac', load: () => import('./Colouring.svelte') },
	{ id: 'jigsaw', label: 'Jigsaw', scene: ['🧩', '🚀', '⭐'], tone: 'sky', load: () => import('./Jigsaw.svelte') },
	{ id: 'sorter', label: 'Shapes', scene: ['🔷', '🔺', '🟡'], tone: 'coral', load: () => import('./Sorter.svelte') },
	{
		id: 'christmas',
		label: 'Christmas',
		scene: ['🎄', '🎁', '⛄'],
		tone: 'sun',
		load: () => import('./christmas/Christmas.svelte'),
		children: [
			{ id: 'tree', label: 'Decorate the tree', scene: ['🎄', '⭐', '🔔'], tone: 'mint', load: () => import('./christmas/Tree.svelte') },
			{ id: 'catch', label: 'Catch the presents', scene: ['🎁', '🎅', '❄️'], tone: 'coral', load: () => import('./christmas/Catch.svelte') },
			{ id: 'snowman', label: 'Build a snowman', scene: ['⛄', '🥕', '❄️'], tone: 'sky', load: () => import('./christmas/Snowman.svelte') }
		]
	},
	{
		id: 'xylophone',
		label: 'Xylophone',
		scene: ['🎶'],
		art: XyloArt,
		tone: 'ocean',
		load: () => import('./Xylophone.svelte')
	},
	{
		id: 'steelpan',
		label: 'Steel Drums',
		scene: ['🎶'],
		art: PanArt,
		tone: 'sky',
		load: () => import('./SteelPans.svelte')
	},
	{ id: 'words', label: 'Words', scene: ['🔤', '🐱', '🍎'], tone: 'mint', load: () => import('./Words.svelte') },
	{ id: 'stories', label: 'Stories', scene: ['📖', '🐷', '🌙'], tone: 'lilac', load: () => import('./Stories.svelte') },
	{ id: 'jets', label: 'Dino Jets', scene: ['✈️', '🦖', '💥'], tone: 'blush', load: () => import('./Jets.svelte') }
];

const loaded = new Map<Game, Promise<{ default: Component }>>();

/** The game's component, loaded once. */
export function load(game: Game) {
	if (!loaded.has(game)) loaded.set(game, game.load());
	return loaded.get(game)!;
}

/** The top-level game for a route path; a hub routes its own children. */
export const find = (path: string) => GAMES.find((g) => g.id === path.split('/')[0]);
