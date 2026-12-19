import { expect, test } from 'vitest';
import { BOSS_EVERY, collect, drop, HEARTS, nextBoss, POWER_TIME } from '../src/core/jets.ts';

const seq = (...values: number[]) => () => values.shift()!;

test('most popped dinosaurs drop nothing; a drop picks one of the power-ups', () => {
	expect(drop(seq(0.5), 3)).toBeUndefined();
	expect(drop(seq(0, 0), 3)).toBe('triple');
	expect(drop(seq(0, 0.99), 3)).toBe('shield');
});

test('an extra heart is only offered when a heart is missing', () => {
	for (let r = 0; r < 1; r += 0.05) expect(drop(seq(0, r), HEARTS)).not.toBe('heart');
	expect(drop(seq(0, 0.99), HEARTS - 1)).toBe('heart');
});

test('collecting power-ups', () => {
	const base = { hearts: 2, triple: 0, rapid: 3, shield: false };
	expect(collect(base, 'triple').triple).toBe(POWER_TIME);
	expect(collect(base, 'rapid').rapid).toBe(POWER_TIME);
	expect(collect(base, 'shield').shield).toBe(true);
	expect(collect(base, 'heart').hearts).toBe(3);
	expect(collect({ ...base, hearts: HEARTS }, 'heart').hearts).toBe(HEARTS);
});

test('the boss comes every 30 points', () => {
	expect(nextBoss(0)).toBe(BOSS_EVERY);
	expect(nextBoss(29)).toBe(30);
	expect(nextBoss(42)).toBe(60);
});
