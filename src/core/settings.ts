export type AgeMode = 'little' | 'big';

export interface Settings {
	age: AgeMode;
	/** 0 to 1. */
	volume: number;
	muted: boolean;
	haptics: boolean;
}

export const DEFAULTS: Settings = { age: 'little', volume: 0.8, muted: false, haptics: true };

const KEY = 'busyboard.settings';

/** Reads settings, falling back to defaults for anything missing or invalid. */
export function loadSettings(storage: Pick<Storage, 'getItem'>): Settings {
	let raw: Partial<Settings> = {};
	try {
		raw = JSON.parse(storage.getItem(KEY) ?? '{}') ?? {};
	} catch {
		// Corrupt data: use defaults.
	}
	return {
		age: raw.age === 'big' ? 'big' : 'little',
		volume: typeof raw.volume === 'number' ? Math.min(1, Math.max(0, raw.volume)) : DEFAULTS.volume,
		muted: typeof raw.muted === 'boolean' ? raw.muted : DEFAULTS.muted,
		haptics: typeof raw.haptics === 'boolean' ? raw.haptics : DEFAULTS.haptics
	};
}

export function saveSettings(storage: Pick<Storage, 'setItem'>, settings: Settings): void {
	storage.setItem(KEY, JSON.stringify(settings));
}
