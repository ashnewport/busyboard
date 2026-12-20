import { allSounds } from '../core/catalog.ts';

// A file in src/assets/sounds named after a sound id (drum.mp3, ...) replaces its synth once decoded.
// MP3, because older iOS Safari cannot decode Ogg. Sources and licences are in docs/CREDITS.md.
const sampleUrls: Record<string, string> = {};
for (const [path, url] of Object.entries(
	import.meta.glob<string>('../assets/sounds/*.mp3', { eager: true, import: 'default', query: '?url' })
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
// Decoded samples. An id is in here as soon as loading starts; undefined until it is ready (or if it failed).
const buffers = new Map<string, AudioBuffer | undefined>();

/** A room-like impulse response: stereo noise that dies away. */
function impulse(ctx: BaseAudioContext, seconds: number): AudioBuffer {
	const buffer = ctx.createBuffer(2, ctx.sampleRate * seconds, ctx.sampleRate);
	for (let c = 0; c < 2; c++) {
		const d = buffer.getChannelData(c);
		for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
	}
	return buffer;
}

function context(): AudioContext {
	if (!ac) {
		ac = new AudioContext();
		master = ac.createGain();
		// A gentle compressor keeps loud sounds in check; a little reverb makes synth sound less dry.
		const compressor = ac.createDynamicsCompressor();
		compressor.threshold.value = -18;
		compressor.ratio.value = 4;
		compressor.connect(ac.destination);
		const reverb = ac.createConvolver();
		reverb.buffer = impulse(ac, 1.4);
		const wet = ac.createGain();
		wet.gain.value = 0.18;
		master.connect(compressor);
		master.connect(reverb).connect(wet).connect(compressor);
	}
	// Browsers start audio suspended until a user gesture.
	if (ac.state === 'suspended') void ac.resume();
	return ac;
}

/** The decoded sample for a sound, if ready. Starts loading it otherwise, so a later tap gets it. */
function sample(id: string): AudioBuffer | undefined {
	const url = sampleUrls[id];
	if (!url || buffers.has(id)) return buffers.get(id);
	buffers.set(id, undefined);
	fetch(url)
		.then((r) => r.arrayBuffer())
		.then((b) => context().decodeAudioData(b))
		.then((buffer) => buffers.set(id, buffer))
		// The synth keeps playing if a sample cannot be loaded.
		.catch(() => {});
	return undefined;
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
	// Samples are small, so decode them all now and the first tap already sounds real.
	for (const id in sampleUrls) sample(id);
}

/** Plays a sound. Tapping a sound again restarts it, and at most four play at once. */
export function play(id: string) {
	const ctx = context();
	// Until its sample is decoded, a sound plays its synth.
	const buffer = sample(id);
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
