// The ball run's track: legs of straight segments joined at two gates. Coordinates are board units,
// with (0, 0) at the centre of the board and y pointing up. A marble only ever rolls downhill.

export type LegId = 'start' | 'aLeft' | 'aRight' | 'bLeft' | 'bRight';
export type Point = [x: number, y: number];

export interface Leg {
	points: Point[];
	/** The gate at the end of this leg, if any. */
	then?: 'a' | 'b';
	/** The bucket at the end of this leg, if any: 0, 1 or 2 from left to right. */
	bucket?: number;
}

export const GATES: Record<'a' | 'b', Point> = { a: [0, 0.55], b: [-1.2, 0.05] };

export const LEGS: Record<LegId, Leg> = {
	start: { points: [[-1.1, 1.75], [1.6, 1.3], [1.75, 1.1], GATES.a], then: 'a' },
	aLeft: { points: [GATES.a, GATES.b], then: 'b' },
	aRight: { points: [GATES.a, [1.8, -0.4], [1.8, -1.5]], bucket: 2 },
	bLeft: { points: [GATES.b, [-1.85, -0.35], [-1.85, -1.5]], bucket: 0 },
	bRight: { points: [GATES.b, [-0.4, -0.45], [-0.4, -1.5]], bucket: 1 }
};

/** Gate states: 0 sends the marble left, 1 sends it right. */
export interface Gates {
	a: number;
	b: number;
}

/** The leg after `leg`, given how the gates are set when the marble reaches the end of it. */
export function nextLeg(leg: LegId, gates: Gates): LegId | undefined {
	const gate = LEGS[leg].then;
	if (gate === 'a') return gates.a ? 'aRight' : 'aLeft';
	if (gate === 'b') return gates.b ? 'bRight' : 'bLeft';
	return undefined;
}

/** The whole route for fixed gate settings, and the bucket it ends in. */
export function route(gates: Gates): { legs: LegId[]; bucket: number } {
	const legs: LegId[] = ['start'];
	for (let next = nextLeg('start', gates); next; next = nextLeg(next, gates)) legs.push(next);
	return { legs, bucket: LEGS[legs.at(-1)!].bucket! };
}
