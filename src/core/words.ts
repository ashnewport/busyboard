// Word cards: picture words in themes, to see and hear, and to spell letter by letter.

export interface Word {
	word: string;
	emoji: string;
}

export interface Theme {
	id: string;
	label: string;
	emoji: string;
	words: Word[];
}

const w = (list: string): Word[] =>
	list.split(' ').map((pair) => {
		const [word, emoji] = pair.split(':');
		return { word, emoji };
	});

export const THEMES: Theme[] = [
	{ id: 'animals', label: 'Animals', emoji: '🐶', words: w('cat:🐱 dog:🐶 cow:🐮 pig:🐷 duck:🦆 fish:🐟 frog:🐸 hen:🐔 bee:🐝 lion:🦁 owl:🦉 fox:🦊') },
	{ id: 'food', label: 'Food', emoji: '🍎', words: w('apple:🍎 egg:🥚 cake:🍰 milk:🥛 bread:🍞 pear:🍐 corn:🌽 grapes:🍇 cheese:🧀 rice:🍚 pie:🥧 nut:🥜') },
	{ id: 'colours', label: 'Colours', emoji: '🌈', words: w('red:🟥 blue:🟦 green:🟩 yellow:🟨 orange:🟧 purple:🟪 brown:🟫 black:⬛ white:⬜ pink:🌸') },
	{ id: 'vehicles', label: 'Things that go', emoji: '🚗', words: w('car:🚗 bus:🚌 van:🚐 bike:🚲 boat:⛵ train:🚂 plane:✈️ truck:🚚 taxi:🚕 ship:🚢 tram:🚋 rocket:🚀') },
	{ id: 'home', label: 'At home', emoji: '🏠', words: w('bed:🛏️ cup:☕ book:📖 key:🔑 door:🚪 lamp:💡 sock:🧦 hat:👒 bath:🛁 clock:⏰ ball:⚽ chair:🪑') }
];

/** The letters of a word in a shuffled order, never the word itself (unless it is one letter). */
export function jumble(word: string, rand: () => number = Math.random): string[] {
	const letters = [...word];
	for (let tries = 0; tries < 20; tries++) {
		for (let i = letters.length - 1; i > 0; i--) {
			const j = Math.floor(rand() * (i + 1));
			[letters[i], letters[j]] = [letters[j], letters[i]];
		}
		if (letters.join('') !== word || new Set(word).size === 1) break;
	}
	return letters;
}

/** Spelling: how many letters are in place after `letter` is tapped with `at` already placed. */
export function spellStep(word: string, at: number, letter: string): number {
	return word[at] === letter ? at + 1 : at;
}
