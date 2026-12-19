import { allSounds } from '../core/catalog.ts';

// A file in src/assets/sounds named after a sound id (cow.mp3, drum.ogg, ...) replaces its synth.
const sampleUrls: Record<string, string> = {};
for (const [path, url] of Object.entries(
	import.meta.glob<string>('../assets/sounds/*.{mp3,ogg}', { eager: true, import: 'default', query: '?url' })
)) {
	sampleUrls[path.split('/').pop()!.replace(/\.\w+$/, '')] = url;
}

const MAX_VOICES = 4;
const synths = new Map(allSounds.map((s) => [s.id, s.synth]));

interface Voice {
	id: string;
	gain: GainNode;
	timer: ReturnType<typeof setTimeout>;
}

let ac: AudioContext | undefined;
let master: GainNode;
const voices: Voice[] = [];
const buffers = new Map<string, Promise<AudioBuffer | undefined>>();

function context(): AudioContext {
	if (!ac) {
		ac = new AudioContext();
		master = ac.createGain();
		master.connect(ac.destination);
	}
	// Browsers start audio suspended until a user gesture.
	if (ac.state === 'suspended') void ac.resume();
	return ac;
}

function sample(id: string): Promise<AudioBuffer | undefined> | undefined {
	const url = sampleUrls[id];
	if (!url) return undefined;
	if (!buffers.has(id)) {
		buffers.set(
			id,
			fetch(url)
				.then((r) => r.arrayBuffer())
				.then((b) => context().decodeAudioData(b))
				.catch(() => undefined)
		);
	}
	return buffers.get(id);
}

function stop(voice: Voice) {
	clearTimeout(voice.timer);
	const t = context().currentTime;
	voice.gain.gain.cancelScheduledValues(t);
	voice.gain.gain.setTargetAtTime(0, t, 0.02);
	setTimeout(() => voice.gain.disconnect(), 150);
	voices.splice(voices.indexOf(voice), 1);
}

export function setVolume(volume: number, muted: boolean) {
	context();
	master.gain.value = muted ? 0 : volume;
}

/** Starts the audio context. Call from the first user gesture. */
export function unlock() {
	context();
}

/** Plays a sound. Tapping a sound again restarts it, and at most four play at once. */
export async function play(id: string) {
	const ctx = context();
	const buffer = await sample(id);
	const synth = synths.get(id);
	if (!buffer && !synth) return;

	voices.filter((v) => v.id === id).forEach(stop);
	while (voices.length >= MAX_VOICES) stop(voices[0]);

	const gain = ctx.createGain();
	gain.connect(master);
	let length: number;
	if (buffer) {
		const src = ctx.createBufferSource();
		src.buffer = buffer;
		src.connect(gain);
		src.start();
		length = buffer.duration;
	} else {
		length = synth!({ ac: ctx, out: gain, t: ctx.currentTime + 0.01 });
	}
	const voice: Voice = { id, gain, timer: setTimeout(() => stop(voice), (length + 0.1) * 1000) };
	voices.push(voice);
}
