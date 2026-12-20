import { settings } from '../ui/state.svelte.ts';

// Reading aloud with the device's own text-to-speech. Most phones and tablets have an offline
// English voice; where there is none, nothing is said and the words still show.

let voice: SpeechSynthesisVoice | undefined;

function pickVoice() {
	const voices = speechSynthesis.getVoices().filter((v) => v.lang.startsWith('en'));
	// A voice on the device first (it works offline), then British, then any English.
	const score = (v: SpeechSynthesisVoice) => (v.localService ? 2 : 0) + (v.lang === 'en-GB' ? 1 : 0);
	voice = voices.sort((a, b) => score(b) - score(a))[0];
}

if ('speechSynthesis' in globalThis) {
	pickVoice();
	speechSynthesis.addEventListener?.('voiceschanged', pickVoice);
}

export const canSpeak = 'speechSynthesis' in globalThis;

export interface SpeakOptions {
	/** Called as each word starts, with its character index in the text, where the voice reports it. */
	onword?: (charIndex: number) => void;
	onend?: () => void;
	/** Slower for single letters and new readers. */
	rate?: number;
}

/** Says `text`, cutting off anything already being said. */
export function speak(text: string, { onword, onend, rate = 0.85 }: SpeakOptions = {}) {
	if (!canSpeak) return void onend?.();
	speechSynthesis.cancel();
	const u = new SpeechSynthesisUtterance(text);
	if (voice) u.voice = voice;
	u.lang = voice?.lang ?? 'en-GB';
	u.rate = rate;
	u.pitch = 1.1;
	u.volume = settings.muted ? 0 : settings.volume;
	if (onword) u.onboundary = (e) => e.name === 'word' && onword(e.charIndex);
	u.onend = u.onerror = () => onend?.();
	speechSynthesis.speak(u);
}

export function hush() {
	if (canSpeak) speechSynthesis.cancel();
}
