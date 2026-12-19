// Small Web Audio building blocks. Each returns the time its sound ends.

export interface Out {
	ac: BaseAudioContext;
	out: AudioNode;
	t: number;
}

interface Filter {
	type: BiquadFilterType;
	f: number;
	to?: number;
	q?: number;
}

export interface ToneOpts {
	type?: OscillatorType;
	/** Frequency in Hz, or a list of frequencies ramped through evenly over the duration. */
	f: number | number[];
	at?: number;
	dur: number;
	vol?: number;
	attack?: number;
	vib?: { rate: number; depth: number };
	filter?: Filter;
}

export interface NoiseOpts {
	at?: number;
	dur: number;
	vol?: number;
	attack?: number;
	filter?: Filter;
}

function envelope(o: Out, start: number, dur: number, vol: number, attack: number): GainNode {
	const g = o.ac.createGain();
	g.gain.setValueAtTime(0, start);
	g.gain.linearRampToValueAtTime(vol, start + attack);
	g.gain.exponentialRampToValueAtTime(0.001, start + dur);
	g.connect(o.out);
	return g;
}

function withFilter(o: Out, start: number, dur: number, input: AudioNode, dest: AudioNode, f?: Filter) {
	if (!f) return input.connect(dest);
	const bq = o.ac.createBiquadFilter();
	bq.type = f.type;
	bq.frequency.setValueAtTime(f.f, start);
	if (f.to) bq.frequency.exponentialRampToValueAtTime(f.to, start + dur);
	if (f.q) bq.Q.value = f.q;
	input.connect(bq).connect(dest);
}

export function tone(o: Out, opts: ToneOpts): number {
	const { type = 'sine', at = 0, dur, vol = 0.4, attack = 0.01 } = opts;
	const start = o.t + at;
	const osc = o.ac.createOscillator();
	osc.type = type;
	const fs = Array.isArray(opts.f) ? opts.f : [opts.f];
	osc.frequency.setValueAtTime(fs[0], start);
	fs.slice(1).forEach((f, i) => osc.frequency.linearRampToValueAtTime(f, start + (dur * (i + 1)) / (fs.length - 1)));
	if (opts.vib) {
		const lfo = o.ac.createOscillator();
		const depth = o.ac.createGain();
		lfo.frequency.value = opts.vib.rate;
		depth.gain.value = opts.vib.depth;
		lfo.connect(depth).connect(osc.frequency);
		lfo.start(start);
		lfo.stop(start + dur);
	}
	withFilter(o, start, dur, osc, envelope(o, start, dur, vol, attack), opts.filter);
	osc.start(start);
	osc.stop(start + dur);
	return at + dur;
}

let noiseBuffer: AudioBuffer | undefined;

export function noise(o: Out, opts: NoiseOpts): number {
	const { at = 0, dur, vol = 0.4, attack = 0.005 } = opts;
	const start = o.t + at;
	if (!noiseBuffer || noiseBuffer.sampleRate !== o.ac.sampleRate) {
		noiseBuffer = o.ac.createBuffer(1, o.ac.sampleRate * 2, o.ac.sampleRate);
		const data = noiseBuffer.getChannelData(0);
		for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
	}
	const src = o.ac.createBufferSource();
	src.buffer = noiseBuffer;
	src.loop = true;
	withFilter(o, start, dur, src, envelope(o, start, dur, vol, attack), opts.filter);
	src.start(start);
	src.stop(start + dur);
	return at + dur;
}

/** Repeats a sound `times` times, `gap` seconds apart. */
export function repeat(times: number, gap: number, play: (at: number, i: number) => number): number {
	let end = 0;
	for (let i = 0; i < times; i++) end = Math.max(end, play(i * gap, i));
	return end;
}

const strings = new Map<string, AudioBuffer>();

/** A plucked string (Karplus-Strong), rendered once per pitch and cached. */
export function pluck(o: Out, opts: { f: number; at?: number; dur?: number; vol?: number }): number {
	const { f, at = 0, dur = 1.6, vol = 0.5 } = opts;
	const rate = o.ac.sampleRate;
	const key = `${f}|${rate}|${dur}`;
	if (!strings.has(key)) {
		const buffer = o.ac.createBuffer(1, Math.floor(rate * dur), rate);
		const d = buffer.getChannelData(0);
		const period = Math.round(rate / f);
		for (let i = 0; i < period; i++) d[i] = Math.random() * 2 - 1;
		for (let i = period; i < d.length; i++) d[i] = 0.497 * (d[i - period] + d[i - period + 1]);
		strings.set(key, buffer);
	}
	const src = o.ac.createBufferSource();
	src.buffer = strings.get(key)!;
	const g = o.ac.createGain();
	g.gain.value = vol;
	src.connect(g).connect(o.out);
	src.start(o.t + at);
	return at + dur;
}

/** A struck tone from several partials, each a multiple of `f` with its own level and decay. */
export function strike(o: Out, f: number, partials: [ratio: number, vol: number, dur: number][], at = 0): number {
	return Math.max(...partials.map(([ratio, vol, dur]) => tone(o, { f: f * ratio, at, dur, attack: 0.002, vol })));
}
