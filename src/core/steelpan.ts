// Steel drums: two chromatic pans, C4 to B4 on the left and C5 to B5 on the right, so 24 notes.
// A song is a list of note numbers (0 is C4, 12 is C5, 23 is B5).

const NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const IDS = ['c', 'c-sharp', 'd', 'd-sharp', 'e', 'f', 'f-sharp', 'g', 'g-sharp', 'a', 'a-sharp', 'b'];

export interface Note {
	/** 0 to 23. */
	i: number;
	name: string;
	sharp: boolean;
	hz: number;
	/** The note's sound id; ids name sample files, so they are letters and hyphens only. */
	sound: string;
}

export const NOTES: Note[] = Array.from({ length: 24 }, (_, i) => ({
	i,
	name: NAMES[i % 12],
	sharp: NAMES[i % 12].length > 1,
	hz: 261.63 * 2 ** (i / 12),
	sound: `pan-${i >= 12 ? 'high-' : ''}${IDS[i % 12]}`
}));

export interface PanSong {
	id: string;
	label: string;
	emoji: string;
	notes: number[];
}

export const PAN_SONGS: PanSong[] = [
	// The chorus's first lines, in B♭ as in the film: "Under the sea, under the sea, darling it's
	// better down where it's wetter, take it from me". Included for the rights holder's demo.
	{ id: 'sea', label: 'Under the Sea', emoji: '🐠', notes: [14, 12, 10, 7, 14, 12, 10, 12, 14, 12, 10, 7, 3, 14, 12, 10, 7, 5, 14, 12, 10, 14] },
	// Traditional Jamaican, in D: "Day-o, day-ay-ay-o, daylight come and me wan' go home", twice.
	{ id: 'dayo', label: 'Day-O', emoji: '🍌', notes: [14, 9, 13, 11, 9, 6, 2, 2, 6, 6, 2, 4, 4, 9, 14, 9, 13, 11, 9, 6, 2, 2, 6, 6, 2, 4, 4, 2] },
	// Traditional Jamaican, in G: a verse line, then the chorus.
	{ id: 'mango', label: 'Mango Walk', emoji: '🥭', notes: [14, 14, 16, 14, 12, 11, 12, 11, 9, 7, 11, 2, 7, 11, 9, 12, 2, 6, 9, 7, 7, 2, 2, 4, 6, 7, 11, 2, 7, 11, 9, 12, 2, 6, 9, 7, 7] },
	// Traditional Caribbean ring game, in F.
	{ id: 'ring', label: 'Brown Girl in the Ring', emoji: '💃', notes: [9, 9, 9, 7, 5, 9, 7, 9, 10, 12, 5, 5, 7, 7, 7, 5, 4, 12, 14, 12, 10, 9, 7, 9, 9, 9, 7, 5, 9, 7, 9, 10, 12, 12, 17, 12, 12, 9, 9, 7, 7, 5, 17, 17] },
	{ id: 'scale', label: 'Up the stairs', emoji: '🪜', notes: [0, 2, 4, 5, 7, 9, 11, 12] }
];

/** Where a play-along is after `note` is struck at position `at`: the next note if it was right. */
export function step(song: PanSong, at: number, note: number): number {
	return song.notes[at] === note ? at + 1 : at;
}
