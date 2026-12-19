// The xylophone: eight bars, one major scale from C, lowest first, and simple songs to play along
// with. A song is a list of bar numbers (0 is low C, 7 is high C).

/** Bar pitches in Hz: C5 to C6, bright like a toy xylophone. */
export const BARS = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5];

/** Each bar's sound id. Ids name sample files, so they are letters only. */
export const BAR_SOUNDS = ['c', 'd', 'e', 'f', 'g', 'a', 'b', 'high-c'].map((note) => `xylo-${note}`);

export interface Song {
	id: string;
	label: string;
	emoji: string;
	notes: number[];
}

export const SONGS: Song[] = [
	{ id: 'twinkle', label: 'Twinkle Twinkle', emoji: '⭐', notes: [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0] },
	{ id: 'lamb', label: 'Mary Had a Little Lamb', emoji: '🐑', notes: [2, 1, 0, 1, 2, 2, 2, 1, 1, 1, 2, 4, 4, 2, 1, 0, 1, 2, 2, 2, 2, 1, 1, 2, 1, 0] },
	// "Baby shark, doo doo doo doo doo doo" three times, then "Baby shark!": G A C C C C C C C.
	{ id: 'shark', label: 'Baby Shark', emoji: '🦈', notes: [...[4, 5, 7, 7, 7, 7, 7, 7, 7], ...[4, 5, 7, 7, 7, 7, 7, 7, 7], ...[4, 5, 7, 7, 7, 7, 7, 7, 7], 4, 5, 7, 6] },
	// "The wheels on the bus go round and round, round and round, round and round...": in F, from low C.
	{ id: 'bus', label: 'The Wheels on the Bus', emoji: '🚌', notes: [0, 3, 3, 3, 3, 5, 7, 5, 3, 4, 2, 0, 7, 5, 3, 0, 3, 3, 3, 3, 5, 7, 5, 3, 4, 0, 0, 3] },
	{ id: 'scale', label: 'Up the stairs', emoji: '🪜', notes: [0, 1, 2, 3, 4, 5, 6, 7] }
];

/** Where a play-along is after `bar` is struck at position `at`: the next note if it was right. */
export function step(song: Song, at: number, bar: number): number {
	return song.notes[at] === bar ? at + 1 : at;
}
