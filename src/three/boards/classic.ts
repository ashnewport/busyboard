// The classic busy board: the sixteen widgets in a 4 × 4 grid, sharing state with the 2D board.
import { ALSO_DRAG, board, GESTURE } from '../../core/board.ts';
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
		stage.interactive(model.group, { tap: () => onPress(def), gesture: GESTURE[def.kind], drag: ALSO_DRAG[def.kind] });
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
			stage.wake();
		}
	};
}
