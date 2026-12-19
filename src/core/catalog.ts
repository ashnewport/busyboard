import { noise, repeat, tone, type Out } from '../audio/synth.ts';

export interface Sound {
	id: string;
	label: string;
	emoji: string;
	/** Plays the synthesized version and returns its length in seconds. */
	synth: (o: Out) => number;
}

export interface Category {
	id: string;
	label: string;
	emoji: string;
	color: string;
	sounds: Sound[];
}

// Instruments that step through a scale on each tap, so repeated taps make a tune.
const PENTATONIC = [523, 587, 659, 784, 880, 1047, 1175, 1319];
const MAJOR = [262, 294, 330, 349, 392, 440, 494, 523];
function stepper(notes: number[], play: (o: Out, f: number) => number) {
	let i = 0;
	return (o: Out) => play(o, notes[i++ % notes.length]);
}

export const categories: Category[] = [
	{
		id: 'animals',
		label: 'Animals',
		emoji: '🐮',
		color: '#06d6a0',
		sounds: [
			{ id: 'cow', label: 'Cow', emoji: '🐮', synth: (o) => tone(o, { type: 'sawtooth', f: [150, 165, 110], dur: 1.2, attack: 0.15, vol: 0.35, filter: { type: 'lowpass', f: 700 }, vib: { rate: 5, depth: 3 } }) },
			{ id: 'dog', label: 'Dog', emoji: '🐶', synth: (o) => repeat(2, 0.28, (at) => tone(o, { type: 'sawtooth', f: [420, 300], at, dur: 0.16, vol: 0.7, filter: { type: 'bandpass', f: 900, q: 1.5 } })) },
			{ id: 'cat', label: 'Cat', emoji: '🐱', synth: (o) => tone(o, { type: 'triangle', f: [550, 900, 820, 500], dur: 0.8, attack: 0.08, vol: 0.45, vib: { rate: 7, depth: 12 } }) },
			{ id: 'duck', label: 'Duck', emoji: '🦆', synth: (o) => repeat(3, 0.22, (at) => tone(o, { type: 'square', f: [520, 420], at, dur: 0.14, vol: 1, filter: { type: 'bandpass', f: 1200, q: 4 } })) },
			{ id: 'sheep', label: 'Sheep', emoji: '🐑', synth: (o) => tone(o, { type: 'sawtooth', f: [380, 360, 330], dur: 0.9, attack: 0.05, vol: 0.3, vib: { rate: 22, depth: 25 }, filter: { type: 'lowpass', f: 1800 } }) },
			{ id: 'pig', label: 'Pig', emoji: '🐷', synth: (o) => repeat(2, 0.25, (at) => tone(o, { type: 'square', f: [180, 260, 200], at, dur: 0.18, vol: 0.9, filter: { type: 'bandpass', f: 700, q: 3 } })) },
			{ id: 'lion', label: 'Lion', emoji: '🦁', synth: (o) => Math.max(tone(o, { type: 'sawtooth', f: [90, 120, 70], dur: 1.3, attack: 0.2, vol: 0.4, vib: { rate: 30, depth: 15 }, filter: { type: 'lowpass', f: 600 } }), noise(o, { dur: 1.3, attack: 0.2, vol: 0.25, filter: { type: 'lowpass', f: 500 } })) },
			{ id: 'owl', label: 'Owl', emoji: '🦉', synth: (o) => repeat(2, 0.45, (at) => tone(o, { f: [420, 400], at, dur: 0.35, attack: 0.08, vol: 0.35 })) },
			{ id: 'bird', label: 'Bird', emoji: '🐦', synth: (o) => repeat(3, 0.14, (at) => tone(o, { f: [2200, 3200, 2600], at, dur: 0.1, vol: 0.3 })) },
			{ id: 'horse', label: 'Horse', emoji: '🐴', synth: (o) => tone(o, { type: 'sawtooth', f: [900, 1100, 700, 400], dur: 1, attack: 0.05, vol: 0.25, vib: { rate: 18, depth: 60 }, filter: { type: 'lowpass', f: 2500 } }) }
		]
	},
	{
		id: 'vehicles',
		label: 'Vehicles',
		emoji: '🚒',
		color: '#ef476f',
		sounds: [
			{ id: 'car', label: 'Car horn', emoji: '🚗', synth: (o) => repeat(2, 0.3, (at) => Math.max(tone(o, { type: 'square', f: 400, at, dur: 0.22, vol: 0.15 }), tone(o, { type: 'square', f: 500, at, dur: 0.22, vol: 0.15 }))) },
			{ id: 'train', label: 'Train', emoji: '🚂', synth: (o) => Math.max(...[587, 740, 880].map((f) => tone(o, { f, dur: 1.2, attack: 0.05, vol: 0.18 })), repeat(4, 0.3, (at) => noise(o, { at: 1.2 + at, dur: 0.2, vol: 0.3, filter: { type: 'lowpass', f: 1200 } }))) },
			{ id: 'fire-engine', label: 'Fire engine', emoji: '🚒', synth: (o) => tone(o, { type: 'sawtooth', f: [600, 1000, 600, 1000, 600], dur: 2, vol: 0.3, filter: { type: 'lowpass', f: 2500 } }) },
			{ id: 'ambulance', label: 'Ambulance', emoji: '🚑', synth: (o) => repeat(4, 0.4, (at, i) => tone(o, { type: 'triangle', f: i % 2 ? 950 : 700, at, dur: 0.4, vol: 0.35 })) },
			{ id: 'police', label: 'Police car', emoji: '🚓', synth: (o) => tone(o, { type: 'square', f: [700, 1400, 700, 1400], dur: 1.6, vol: 0.18, filter: { type: 'lowpass', f: 3000 } }) },
			{ id: 'plane', label: 'Plane', emoji: '✈️', synth: (o) => noise(o, { dur: 2, attack: 0.8, vol: 0.9, filter: { type: 'bandpass', f: 300, to: 1500, q: 1 } }) },
			{ id: 'boat', label: 'Boat', emoji: '🚢', synth: (o) => Math.max(tone(o, { type: 'sawtooth', f: 110, dur: 1.8, attack: 0.1, vol: 0.3, filter: { type: 'lowpass', f: 500 } }), tone(o, { type: 'sawtooth', f: 165, dur: 1.8, attack: 0.1, vol: 0.2, filter: { type: 'lowpass', f: 500 } })) },
			{ id: 'bike', label: 'Bike bell', emoji: '🚲', synth: (o) => repeat(2, 0.18, (at) => Math.max(tone(o, { f: 2600, at, dur: 0.6, attack: 0.002, vol: 0.25 }), tone(o, { f: 3900, at, dur: 0.4, attack: 0.002, vol: 0.12 }))) },
			{ id: 'truck', label: 'Truck reversing', emoji: '🚚', synth: (o) => repeat(3, 0.5, (at) => tone(o, { type: 'square', f: 1000, at, dur: 0.3, attack: 0.005, vol: 0.2 })) },
			{ id: 'rocket', label: 'Rocket', emoji: '🚀', synth: (o) => noise(o, { dur: 2, attack: 0.3, vol: 1.5, filter: { type: 'lowpass', f: 200, to: 4000 } }) }
		]
	},
	{
		id: 'instruments',
		label: 'Instruments',
		emoji: '🥁',
		color: '#118ab2',
		sounds: [
			{ id: 'drum', label: 'Drum', emoji: '🥁', synth: (o) => tone(o, { f: [160, 50], dur: 0.45, attack: 0.002, vol: 0.5 }) },
			{ id: 'piano', label: 'Piano', emoji: '🎹', synth: stepper(MAJOR, (o, f) => Math.max(tone(o, { type: 'triangle', f, dur: 1, attack: 0.005, vol: 0.4 }), tone(o, { f: f * 2, dur: 0.6, attack: 0.005, vol: 0.1 }))) },
			{ id: 'xylophone', label: 'Xylophone', emoji: '🎶', synth: stepper(PENTATONIC, (o, f) => tone(o, { f, dur: 0.5, attack: 0.002, vol: 0.5 })) },
			{ id: 'guitar', label: 'Guitar', emoji: '🎸', synth: stepper([196, 247, 294, 392, 330, 294], (o, f) => tone(o, { type: 'sawtooth', f, dur: 1.2, attack: 0.003, vol: 0.3, filter: { type: 'lowpass', f: 3000, to: 400 } })) },
			{ id: 'trumpet', label: 'Trumpet', emoji: '🎺', synth: (o) => tone(o, { type: 'sawtooth', f: 466, dur: 0.8, attack: 0.04, vol: 0.25, vib: { rate: 6, depth: 4 }, filter: { type: 'lowpass', f: 2000 } }) },
			{ id: 'violin', label: 'Violin', emoji: '🎻', synth: stepper([440, 494, 523, 587], (o, f) => tone(o, { type: 'sawtooth', f, dur: 1, attack: 0.15, vol: 0.2, vib: { rate: 6, depth: 6 }, filter: { type: 'lowpass', f: 3500 } })) },
			{ id: 'bell', label: 'Bell', emoji: '🔔', synth: (o) => Math.max(...[880, 2200, 3500].map((f, i) => tone(o, { f, dur: 1.5 - i * 0.4, attack: 0.002, vol: 0.25 / (i + 1) }))) },
			{ id: 'cymbal', label: 'Cymbal', emoji: '💥', synth: (o) => noise(o, { dur: 1.2, attack: 0.002, vol: 0.35, filter: { type: 'highpass', f: 5000 } }) },
			{ id: 'shaker', label: 'Shaker', emoji: '🪇', synth: (o) => repeat(3, 0.12, (at) => noise(o, { at, dur: 0.08, vol: 0.3, filter: { type: 'highpass', f: 6000 } })) },
			{ id: 'fanfare', label: 'Fanfare', emoji: '📯', synth: (o) => [392, 523, 659, 784].reduce((end, f, i) => Math.max(end, tone(o, { type: 'sawtooth', f, at: i * 0.15, dur: i === 3 ? 0.7 : 0.14, vol: 0.3, filter: { type: 'lowpass', f: 2200 } })), 0) }
		]
	},
	{
		id: 'silly',
		label: 'Silly',
		emoji: '🤪',
		color: '#ffd166',
		sounds: [
			{ id: 'boing', label: 'Boing', emoji: '🦘', synth: (o) => tone(o, { f: [120, 400, 180], dur: 0.7, attack: 0.005, vol: 0.5, vib: { rate: 12, depth: 40 } }) },
			{ id: 'pop', label: 'Pop', emoji: '🎈', synth: (o) => tone(o, { f: [900, 150], dur: 0.12, attack: 0.002, vol: 0.6 }) },
			{ id: 'slide-up', label: 'Slide up', emoji: '⬆️', synth: (o) => tone(o, { f: [300, 1500], dur: 0.8, attack: 0.03, vol: 0.35, vib: { rate: 6, depth: 10 } }) },
			{ id: 'slide-down', label: 'Slide down', emoji: '⬇️', synth: (o) => tone(o, { f: [1500, 300], dur: 0.8, attack: 0.03, vol: 0.35, vib: { rate: 6, depth: 10 } }) },
			{ id: 'giggle', label: 'Giggle', emoji: '😆', synth: (o) => repeat(5, 0.13, (at) => tone(o, { type: 'triangle', f: [900 - at * 300, 700 - at * 300], at, dur: 0.09, vol: 0.35 })) },
			{ id: 'raspberry', label: 'Raspberry', emoji: '😛', synth: (o) => tone(o, { type: 'sawtooth', f: [90, 80], dur: 0.8, attack: 0.02, vol: 0.4, vib: { rate: 35, depth: 30 }, filter: { type: 'lowpass', f: 900 } }) },
			{ id: 'zap', label: 'Zap', emoji: '⚡', synth: (o) => tone(o, { type: 'square', f: [1800, 80], dur: 0.35, attack: 0.002, vol: 0.2 }) },
			{ id: 'clown-horn', label: 'Clown horn', emoji: '🤡', synth: (o) => repeat(2, 0.25, (at) => tone(o, { type: 'square', f: [330, 300], at, dur: 0.2, vol: 0.6, filter: { type: 'bandpass', f: 800, q: 2 } })) },
			{ id: 'wobble', label: 'Wobble', emoji: '🍮', synth: (o) => tone(o, { type: 'triangle', f: 220, dur: 1, attack: 0.02, vol: 0.45, vib: { rate: 8, depth: 80 } }) },
			{ id: 'splash', label: 'Splash', emoji: '💦', synth: (o) => noise(o, { dur: 0.6, attack: 0.005, vol: 0.75, filter: { type: 'bandpass', f: 2500, to: 400, q: 0.8 } }) }
		]
	}
];

const click = (o: Out, f: number, at = 0) => Math.max(tone(o, { type: 'square', f, at, dur: 0.04, attack: 0.001, vol: 0.2 }), noise(o, { at, dur: 0.03, vol: 0.3, filter: { type: 'highpass', f: 3000 } }));
const clack = (o: Out, at = 0) => Math.max(noise(o, { at, dur: 0.06, vol: 0.6, filter: { type: 'bandpass', f: 1500, q: 2 } }), tone(o, { f: [400, 200], at, dur: 0.08, attack: 0.001, vol: 0.4 }));

/** Sounds the busy board's widgets make. They are not shown on a soundboard. */
export const boardSounds: Sound[] = [
	{ id: 'click', label: 'Click', emoji: '💡', synth: (o) => click(o, 1800) },
	{ id: 'click-high', label: 'Click', emoji: '🔘', synth: (o) => click(o, 2600) },
	{ id: 'beep', label: 'Beep', emoji: '🔴', synth: stepper(PENTATONIC, (o, f) => tone(o, { type: 'square', f: [f, f * 1.5], dur: 0.2, attack: 0.005, vol: 0.15 })) },
	{ id: 'ding-dong', label: 'Ding dong', emoji: '🔔', synth: (o) => Math.max(tone(o, { f: 659, dur: 0.9, attack: 0.002, vol: 0.45 }), tone(o, { f: 523, at: 0.45, dur: 1.2, attack: 0.002, vol: 0.45 })) },
	{ id: 'bolt', label: 'Bolt', emoji: '🔩', synth: (o) => Math.max(noise(o, { dur: 0.25, vol: 0.4, filter: { type: 'bandpass', f: 800, to: 2000, q: 3 } }), clack(o, 0.22)) },
	{ id: 'latch', label: 'Latch', emoji: '🪝', synth: (o) => clack(o) },
	{ id: 'unlock', label: 'Unlock', emoji: '🔓', synth: (o) => repeat(2, 0.12, (at) => clack(o, at)) },
	{ id: 'lock', label: 'Lock', emoji: '🔒', synth: (o) => clack(o) },
	{ id: 'door-close', label: 'Door closing', emoji: '🚪', synth: (o) => Math.max(tone(o, { f: [120, 60], dur: 0.25, attack: 0.002, vol: 0.45 }), noise(o, { dur: 0.1, vol: 0.3, filter: { type: 'lowpass', f: 600 } })) },
	{ id: 'whirr', label: 'Whirr', emoji: '🎡', synth: (o) => Math.max(repeat(12, 0.1, (at, i) => click(o, 1500 - i * 60, at + i * i * 0.004)), noise(o, { dur: 1.4, vol: 0.3, filter: { type: 'bandpass', f: 2500, to: 300, q: 2 } })) },
	{ id: 'ratchet', label: 'Ratchet', emoji: '⚙️', synth: (o) => repeat(4, 0.07, (at) => clack(o, at)) },
	{ id: 'bead', label: 'Bead', emoji: '🧮', synth: stepper(MAJOR.slice(0, 5).map((f) => f * 3), (o, f) => tone(o, { f, dur: 0.12, attack: 0.001, vol: 0.5 })) },
	{ id: 'beads-reset', label: 'Beads reset', emoji: '🧮', synth: (o) => repeat(5, 0.04, (at, i) => tone(o, { f: 1500 - i * 150, at, dur: 0.08, attack: 0.001, vol: 0.35 })) },
	{ id: 'zip-down', label: 'Zip down', emoji: '🤐', synth: (o) => noise(o, { dur: 0.45, vol: 1, filter: { type: 'bandpass', f: 4000, to: 1200, q: 4 } }) },
	{ id: 'zip-up', label: 'Zip up', emoji: '🤐', synth: (o) => noise(o, { dur: 0.45, vol: 1.5, filter: { type: 'bandpass', f: 1200, to: 4000, q: 4 } }) },
	{ id: 'snap', label: 'Snap', emoji: '🔗', synth: (o) => Math.max(noise(o, { dur: 0.05, vol: 0.45, filter: { type: 'highpass', f: 2000 } }), tone(o, { f: 1400, dur: 0.06, attack: 0.001, vol: 0.3 })) },
	{ id: 'rip', label: 'Velcro rip', emoji: '🩹', synth: (o) => noise(o, { dur: 0.5, vol: 0.5, filter: { type: 'bandpass', f: 2500, q: 0.7 } }) },
	{ id: 'pat', label: 'Pat', emoji: '🩹', synth: (o) => noise(o, { dur: 0.1, vol: 1.4, filter: { type: 'lowpass', f: 500 } }) },
	{ id: 'swoosh', label: 'Swoosh', emoji: '👟', synth: (o) => noise(o, { dur: 0.35, attack: 0.1, vol: 1.2, filter: { type: 'bandpass', f: 500, to: 2500, q: 2 } }) }
];

export const allSounds = [...categories.flatMap((c) => c.sounds), ...boardSounds];

export function findCategory(id: string): Category | undefined {
	return categories.find((c) => c.id === id);
}
