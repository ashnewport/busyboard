import type { WidgetDef } from '../../core/board.ts';
import type { Stage } from '../stage.ts';

export interface BoardContext {
	stage: Stage;
	/** Plays a sound and buzzes. */
	sound: (id: string) => void;
	celebrate: (kind: 'pop' | 'party') => void;
	/** The classic board's widgets report taps here, so 2D and 3D share state. */
	onPress: (def: WidgetDef) => void;
}

export interface BoardContent {
	/** The classic board's widget states, from the page. */
	set?(id: string, state: number): void;
}
