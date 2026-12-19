import type { Component } from 'svelte';
import type { Toy } from '../core/palette.ts';

// Every game in one list. Home, the hubs and the router all read it, so a new game is one entry
// here and its own component. Each game's code loads when it is first opened.

export interface Game {
	/** The route: #/<id>, or #/<hub>/<id> for a game inside a hub. */
	id: string;
	label: string;
	/** Emoji art for its tile. */
	icon: string;
	tone: Toy;
	load: () => Promise<{ default: Component }>;
	/** Games shown inside this one's hub page. */
	children?: Game[];
}

export const GAMES: Game[] = [
	{ id: 'board', label: 'Busy Board', icon: '🧸', tone: 'tangerine', load: () => import('./Board.svelte') },
	{ id: 'sounds', label: 'Sounds', icon: '🎵', tone: 'mint', load: () => import('./Soundboard.svelte') },
	{ id: 'colour', label: 'Colouring', icon: '🎨', tone: 'lilac', load: () => import('./Colouring.svelte') },
	{ id: 'jigsaw', label: 'Jigsaw', icon: '🧩', tone: 'sky', load: () => import('./Jigsaw.svelte') },
	{ id: 'sorter', label: 'Shapes', icon: '🔺', tone: 'coral', load: () => import('./Sorter.svelte') },
	{
		id: 'christmas',
		label: 'Christmas',
		icon: '🎄',
		tone: 'sun',
		load: () => import('./christmas/Christmas.svelte'),
		children: [
			{ id: 'tree', label: 'Decorate the tree', icon: '🎄', tone: 'mint', load: () => import('./christmas/Tree.svelte') },
			{ id: 'catch', label: 'Catch the presents', icon: '🎁', tone: 'coral', load: () => import('./christmas/Catch.svelte') },
			{ id: 'snowman', label: 'Build a snowman', icon: '⛄', tone: 'sky', load: () => import('./christmas/Snowman.svelte') }
		]
	},
	{ id: 'jets', label: 'Dino Jets', icon: '✈️', tone: 'blush', load: () => import('./Jets.svelte') }
];

const loaded = new Map<Game, Promise<{ default: Component }>>();

/** The game's component, loaded once. */
export function load(game: Game) {
	if (!loaded.has(game)) loaded.set(game, game.load());
	return loaded.get(game)!;
}

/** The top-level game for a route path; a hub routes its own children. */
export const find = (path: string) => GAMES.find((g) => g.id === path.split('/')[0]);
