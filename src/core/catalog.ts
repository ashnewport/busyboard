import { noise, pluck, repeat, strike, tone, type Out } from '../audio/synth.ts';
import { NOTES } from './steelpan.ts';
import { BAR_SOUNDS, BARS } from './xylophone.ts';

export interface Sound {
	id: string;
	label: string;
	emoji: string;
	/** Plays the synthesized version and returns its length in seconds. */
	synth: (o: Out) => number;
}

// Instruments that step through a scale on each tap, so repeated taps make a tune.
const PENTATONIC = [523, 587, 659, 784, 880, 1047, 1175, 1319];
const MAJOR = [262, 294, 330, 349, 392, 440, 494, 523];
const CHORD = [196, 247, 294, 392, 294, 247];
function stepper(notes: number[], play: (o: Out, f: number) => number) {
	let i = 0;
	return (o: Out) => play(o, notes[i++ % notes.length]);
}

const piano = (o: Out, f: number) =>
	Math.max(
		strike(o, f, [[1, 0.35, 1.6], [2, 0.12, 1], [3, 0.06, 0.6], [4, 0.03, 0.4]]),
		noise(o, { dur: 0.03, vol: 0.08, filter: { type: 'lowpass', f: 2000 } })
	);
const bell = (o: Out, f: number, at = 0) => strike(o, f, [[1, 0.25, 1.8], [2.76, 0.12, 1.2], [5.4, 0.06, 0.6], [8.9, 0.03, 0.3]], at);

/** The sounds board: musical toys and silly sounds. */
export const sounds: Sound[] = [
	{ id: 'drum', label: 'Drum', emoji: '🥁', synth: (o) => Math.max(tone(o, { f: [180, 45], dur: 0.5, attack: 0.002, vol: 0.55 }), noise(o, { dur: 0.04, vol: 0.25, filter: { type: 'lowpass', f: 3000 } })) },
	{ id: 'clap', label: 'Clap', emoji: '👏', synth: (o) => repeat(3, 0.012, (at, i) => noise(o, { at, dur: i === 2 ? 0.2 : 0.02, attack: 0.001, vol: 1.5, filter: { type: 'bandpass', f: 1200, q: 1.5 } })) },
	{ id: 'cymbal', label: 'Cymbal', emoji: '💥', synth: (o) => Math.max(noise(o, { dur: 1.4, attack: 0.002, vol: 0.3, filter: { type: 'highpass', f: 6000 } }), strike(o, 420, [[1, 0.03, 0.8], [2.3, 0.03, 0.8], [3.7, 0.03, 0.8]])) },
	{ id: 'piano', label: 'Piano', emoji: '🎹', synth: stepper(MAJOR, piano) },
	{ id: 'xylophone', label: 'Xylophone', emoji: '🎶', synth: stepper(PENTATONIC, (o, f) => strike(o, f, [[1, 0.45, 0.6], [3, 0.12, 0.15], [6.3, 0.04, 0.05]])) },
	{ id: 'guitar', label: 'Guitar', emoji: '🎸', synth: stepper(CHORD, (o, f) => pluck(o, { f, vol: 0.7 })) },
	{ id: 'bell', label: 'Bell', emoji: '🔔', synth: (o) => bell(o, 880) },
	{ id: 'music-box', label: 'Music box', emoji: '🎠', synth: stepper([[784, 659, 523], [880, 784, 659], [1047, 880, 784]].flat(), (o, f) => strike(o, f * 2, [[1, 0.3, 0.9], [4.2, 0.05, 0.2]])) },
	{ id: 'trumpet', label: 'Trumpet', emoji: '🎺', synth: stepper([392, 523, 659, 784], (o, f) => tone(o, { type: 'sawtooth', f, dur: 0.6, attack: 0.03, vol: 0.35, vib: { rate: 5.5, depth: 4 }, filter: { type: 'lowpass', f: 3500, to: 900, q: 2 } })) },
	{ id: 'shaker', label: 'Shaker', emoji: '🪇', synth: (o) => repeat(4, 0.1, (at) => noise(o, { at, dur: 0.07, attack: 0.02, vol: 0.35, filter: { type: 'highpass', f: 5000 } })) },
	{ id: 'boing', label: 'Boing', emoji: '🦘', synth: (o) => tone(o, { f: [110, 420, 160], dur: 0.7, attack: 0.005, vol: 0.5, vib: { rate: 14, depth: 30 } }) },
	{ id: 'pop', label: 'Pop', emoji: '🎈', synth: (o) => Math.max(tone(o, { f: [1200, 300], dur: 0.08, attack: 0.001, vol: 0.6 }), noise(o, { dur: 0.04, vol: 0.4, filter: { type: 'bandpass', f: 1500, q: 2 } })) },
	{ id: 'slide-up', label: 'Slide whistle up', emoji: '🚀', synth: (o) => tone(o, { f: [400, 1600], dur: 0.7, attack: 0.04, vol: 0.35, vib: { rate: 6, depth: 12 } }) },
	{ id: 'slide-down', label: 'Slide whistle down', emoji: '🪂', synth: (o) => tone(o, { f: [1600, 400], dur: 0.7, attack: 0.04, vol: 0.35, vib: { rate: 6, depth: 12 } }) },
	{ id: 'bubbles', label: 'Bubbles', emoji: '🫧', synth: (o) => repeat(6, 0.09, (at, i) => tone(o, { f: [300 + ((i * 7) % 5) * 120, 900 + ((i * 3) % 4) * 200], at, dur: 0.07, attack: 0.002, vol: 0.4 })) },
	{ id: 'zap', label: 'Zap', emoji: '⚡', synth: (o) => tone(o, { type: 'square', f: [2000, 90], dur: 0.3, attack: 0.002, vol: 0.18 }) },
	{ id: 'coin', label: 'Star', emoji: '⭐', synth: (o) => Math.max(tone(o, { type: 'square', f: 988, dur: 0.08, attack: 0.002, vol: 0.2 }), tone(o, { type: 'square', f: 1319, at: 0.08, dur: 0.4, attack: 0.002, vol: 0.2 })) },
	{ id: 'clown-horn', label: 'Clown horn', emoji: '🤡', synth: (o) => repeat(2, 0.25, (at) => tone(o, { type: 'sawtooth', f: [340, 300], at, dur: 0.2, vol: 0.9, filter: { type: 'bandpass', f: 900, q: 2 } })) },
	{ id: 'wobble', label: 'Wobble', emoji: '🍮', synth: (o) => tone(o, { type: 'triangle', f: 220, dur: 1, attack: 0.02, vol: 0.45, vib: { rate: 8, depth: 80 } }) },
	{ id: 'tada', label: 'Ta-da', emoji: '🎉', synth: (o) => [523, 659, 784, 1047].reduce((end, f, i) => Math.max(end, tone(o, { type: 'sawtooth', f, at: i * 0.1, dur: i === 3 ? 0.9 : 0.12, attack: 0.01, vol: 0.32, vib: i === 3 ? { rate: 5, depth: 6 } : undefined, filter: { type: 'lowpass', f: 3000 } })), 0) }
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
	{ id: 'sparkle', label: 'Sparkle', emoji: '✨', synth: (o) => [1047, 1319, 1568, 2093].reduce((end, f, i) => Math.max(end, bell(o, f, i * 0.07)), 0) },
	// The opening of Jingle Bells (public domain), on bells.
	{ id: 'jingle', label: 'Jingle', emoji: '🔔', synth: (o) => {
		const tune: [number, number][] = [[659, 1], [659, 1], [659, 2], [659, 1], [659, 1], [659, 2], [659, 1], [784, 1], [523, 1.5], [587, 0.5], [659, 4]];
		let at = 0;
		let end = 0;
		for (const [f, beats] of tune) {
			end = Math.max(end, bell(o, f, at));
			at += beats * 0.2;
		}
		return end;
	} },
	{ id: 'sleigh', label: 'Sleigh bells', emoji: '🛷', synth: (o) => repeat(6, 0.06, (at) => noise(o, { at, dur: 0.08, vol: 0.5, filter: { type: 'bandpass', f: 7000, q: 3 } })) },
	{ id: 'thud', label: 'Thud', emoji: '🪨', synth: (o) => Math.max(tone(o, { f: [160, 60], dur: 0.2, attack: 0.002, vol: 0.6 }), noise(o, { dur: 0.08, vol: 0.4, filter: { type: 'lowpass', f: 400 } })) },
	{ id: 'pew', label: 'Pew', emoji: '✨', synth: (o) => tone(o, { type: 'triangle', f: [1400, 700], dur: 0.08, attack: 0.001, vol: 0.18 }) },
	{ id: 'brush', label: 'Brush', emoji: '🖌️', synth: (o) => noise(o, { dur: 0.14, attack: 0.03, vol: 0.6, filter: { type: 'bandpass', f: 1800, to: 1200, q: 1.5 } }) },
	{ id: 'swoosh', label: 'Swoosh', emoji: '👟', synth: (o) => noise(o, { dur: 0.35, attack: 0.1, vol: 1.2, filter: { type: 'bandpass', f: 500, to: 2500, q: 2 } }) },
	// Interface sounds, kept soft so the toys stay the loudest thing.
	{ id: 'tick', label: 'Tick', emoji: '👆', synth: (o) => tone(o, { type: 'triangle', f: [1300, 900], dur: 0.035, attack: 0.001, vol: 0.14 }) },
	{ id: 'whoosh', label: 'Whoosh', emoji: '💨', synth: (o) => noise(o, { dur: 0.28, attack: 0.08, vol: 0.35, filter: { type: 'bandpass', f: 1400, to: 500, q: 1.2 } }) }
];

/** One sound per xylophone bar: a bright struck note with a short wooden overtone. */
export const xyloSounds: Sound[] = BARS.map((f, i) => ({
	id: BAR_SOUNDS[i],
	label: 'Xylophone note',
	emoji: '🎶',
	synth: (o) => strike(o, f, [[1, 0.5, 0.7], [3, 0.12, 0.12], [6.3, 0.05, 0.05]])
}));

/** One sound per steel pan note: a bright fundamental with a strong octave, ringing a little. */
export const panSounds: Sound[] = NOTES.map((n) => ({
	id: n.sound,
	label: 'Steel drum note',
	emoji: '🎶',
	synth: (o) => strike(o, n.hz, [[1, 0.4, 1.3], [2.005, 0.22, 0.9], [3, 0.07, 0.4], [4.02, 0.04, 0.25]])
}));

export const allSounds = [...sounds, ...boardSounds, ...xyloSounds, ...panSounds];

