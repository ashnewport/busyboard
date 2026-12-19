// Dino Jets rules that are not drawing: power-ups, and when the boss comes.

export type PowerUp = 'triple' | 'rapid' | 'shield' | 'heart';

export const POWER_UPS: Record<PowerUp, { emoji: string; label: string }> = {
	triple: { emoji: '🔱', label: 'Triple shot' },
	rapid: { emoji: '⚡', label: 'Rapid fire' },
	shield: { emoji: '🛡️', label: 'Shield' },
	heart: { emoji: '❤️', label: 'Extra heart' }
};

export const HEARTS = 3;
/** How long timed power-ups last, in seconds. */
export const POWER_TIME = 10;
/** The chance that a popped dinosaur drops a power-up. */
export const DROP_CHANCE = 0.15;
export const BOSS_EVERY = 30;
export const BOSS_HP = 30;

/**
 * What a popped dinosaur drops, if anything. `rand` gives two numbers in [0, 1): whether it drops,
 * then which. A heart is only offered when one is missing.
 */
export function drop(rand: () => number, hearts: number): PowerUp | undefined {
	if (rand() >= DROP_CHANCE) return undefined;
	const kinds: PowerUp[] = hearts < HEARTS ? ['triple', 'rapid', 'shield', 'heart'] : ['triple', 'rapid', 'shield'];
	return kinds[Math.min(kinds.length - 1, Math.floor(rand() * kinds.length))];
}

export interface Powers {
	hearts: number;
	triple: number;
	rapid: number;
	shield: boolean;
}

/** The jet's powers after picking `kind` up. Timed ones restart rather than stack. */
export function collect(p: Powers, kind: PowerUp): Powers {
	switch (kind) {
		case 'triple':
			return { ...p, triple: POWER_TIME };
		case 'rapid':
			return { ...p, rapid: POWER_TIME };
		case 'shield':
			return { ...p, shield: true };
		case 'heart':
			return { ...p, hearts: Math.min(HEARTS, p.hearts + 1) };
	}
}

/** The score at which the next boss comes, given the score when the last one was beaten. */
export const nextBoss = (score: number) => (Math.floor(score / BOSS_EVERY) + 1) * BOSS_EVERY;
