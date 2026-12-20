export type View = '2d' | '3d';

/** The look of the whole app: flat (the default), painted wood or faceted low-poly. */
export type Style = 'flat' | 'wooden' | 'lowpoly';
export const STYLES: Style[] = ['flat', 'wooden', 'lowpoly'];

export interface Settings {
	/** 0 to 1. */
	volume: number;
	muted: boolean;
	haptics: boolean;
	/** Keep the app full screen, hiding the phone's status bar and buttons where the browser allows. */
	fullscreen: boolean;
	style: Style;
	/** The 2D or 3D choice for each game that has both, by game id. */
	views: Record<string, View>;
}

export const DEFAULTS: Settings = { volume: 0.8, muted: false, haptics: true, fullscreen: false, style: 'flat', views: {} };

const KEY = 'busyboard.settings';

/** Reads settings, falling back to defaults for anything missing or invalid. */
export function loadSettings(storage: Pick<Storage, 'getItem'>): Settings {
	let raw: Partial<Settings> = {};
	try {
		raw = JSON.parse(storage.getItem(KEY) ?? '{}') ?? {};
	} catch {
		// Corrupt data: use defaults.
	}
	const views: Record<string, View> = {};
	if (raw.views && typeof raw.views === 'object') {
		for (const [game, view] of Object.entries(raw.views)) if (view === '2d' || view === '3d') views[game] = view;
	}
	return {
		volume: typeof raw.volume === 'number' ? Math.min(1, Math.max(0, raw.volume)) : DEFAULTS.volume,
		muted: typeof raw.muted === 'boolean' ? raw.muted : DEFAULTS.muted,
		haptics: typeof raw.haptics === 'boolean' ? raw.haptics : DEFAULTS.haptics,
		fullscreen: typeof raw.fullscreen === 'boolean' ? raw.fullscreen : DEFAULTS.fullscreen,
		style: STYLES.includes(raw.style as Style) ? (raw.style as Style) : DEFAULTS.style,
		views
	};
}

export function saveSettings(storage: Pick<Storage, 'setItem'>, settings: Settings): void {
	storage.setItem(KEY, JSON.stringify(settings));
}
