// The classic busy board: the sixteen widgets in a 4 × 4 grid, sharing state with the 2D board.
import { board } from '../../core/board.ts';
import { pad } from '../stage.ts';
import { createModel, type Model } from '../widgets.ts';
import type { BoardContent, BoardContext } from './types.ts';

const COLS = 4;
const CELL = 1.1;

export function build({ stage, onPress }: BoardContext): BoardContent {
	const models = new Map<string, Model>();
	const current = new Map(board.map((def) => [def.id, 0]));
	board.forEach((def, i) => {
		const model = createModel(def);
		const col = i % COLS;
		const row = Math.floor(i / COLS);
		model.group.position.set((col - (COLS - 1) / 2) * CELL, ((COLS - 1) / 2 - row) * CELL, 0);
		model.group.add(pad(CELL * 0.95, CELL * 0.95));
		stage.interactive(model.group, { tap: () => onPress(def), drag: DRAG[def.kind] });
		stage.root.add(model.group);
		models.set(def.id, model);
	});
	stage.onFrame((dt, t) => {
		for (const m of models.values()) m.update(dt, t);
	});
	return {
		set(id, state) {
			// Only real changes reach a widget: some (the spinner, the bell) react to every update.
			if (current.get(id) === state) return;
			current.set(id, state);
			models.get(id)?.set(state);
		}
	};
}

/** Widgets that also respond to a drag, and in which direction. */
const DRAG: Partial<Record<string, 'x' | 'y' | 'any'>> = {
	bolt: 'x',
	buckle: 'x',
	abacus: 'x',
	zip: 'y',
	velcro: 'y',
	spinner: 'any',
	gears: 'any'
};
