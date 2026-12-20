// Short picture stories to read along with: one or two simple sentences a page.
// Traditional tales are retold in our own words.

export interface Page {
	/** One to three emoji, the page's picture. */
	picture: string;
	text: string;
}

export interface Story {
	id: string;
	title: string;
	emoji: string;
	pages: Page[];
}

export const STORIES: Story[] = [
	{
		id: 'pip',
		title: 'Pip and the Red Hat',
		emoji: '🐧',
		pages: [
			{ picture: '🐧❄️', text: 'Pip is a little penguin. Pip is cold.' },
			{ picture: '🐧🔎', text: 'Pip looks for a hat.' },
			{ picture: '🐟🎩', text: 'The fish has a hat. It is too big.' },
			{ picture: '🦭🧢', text: 'The seal has a hat. It is too wet.' },
			{ picture: '🐻‍❄️👑', text: 'The bear has a hat. It is too gold.' },
			{ picture: '👵🧶', text: 'Gran makes a hat. It is red and soft.' },
			{ picture: '🐧❤️', text: 'Pip is warm. Pip is happy. The end.' }
		]
	},
	{
		id: 'bus',
		title: 'The Little Blue Bus',
		emoji: '🚌',
		pages: [
			{ picture: '🚌☀️', text: 'The little blue bus wakes up. Beep beep!' },
			{ picture: '🚌🐶', text: 'A dog gets on the bus.' },
			{ picture: '🚌🐱', text: 'A cat gets on the bus.' },
			{ picture: '🚌🐘', text: 'An elephant gets on the bus. Squash!' },
			{ picture: '🚌🏖️', text: 'The bus goes to the sea.' },
			{ picture: '🐶🐱🐘', text: 'Everyone gets off and plays in the sand.' },
			{ picture: '🚌🌙', text: 'The little blue bus goes to sleep. The end.' }
		]
	},
	{
		id: 'moon',
		title: 'Where Is the Moon?',
		emoji: '🌙',
		pages: [
			{ picture: '🐰🌃', text: 'Bun the rabbit cannot see the moon.' },
			{ picture: '🐰🌳', text: 'Is the moon in the tree? No!' },
			{ picture: '🐰🪣', text: 'Is the moon in the bucket? No!' },
			{ picture: '🐰☁️', text: 'Is the moon behind the cloud?' },
			{ picture: '🐰🌕', text: 'Yes! There is the moon. Hello, moon!' },
			{ picture: '🐰💤', text: 'Good night, Bun. Good night, moon. The end.' }
		]
	},
	{
		id: 'pigs',
		title: 'The Three Little Pigs',
		emoji: '🐷',
		pages: [
			{ picture: '🐷🐷🐷', text: 'Three little pigs set off to build their homes.' },
			{ picture: '🐷🌾', text: 'The first pig builds a house of straw.' },
			{ picture: '🐷🪵', text: 'The second pig builds a house of sticks.' },
			{ picture: '🐷🧱', text: 'The third pig builds a house of bricks.' },
			{ picture: '🐺💨', text: 'The wolf huffs and puffs. Down go the straw and the sticks!' },
			{ picture: '🐺🧱', text: 'The wolf huffs and puffs at the bricks. The house stands still.' },
			{ picture: '🐷🐷🐷🏠', text: 'The three pigs are safe and snug inside. The end.' }
		]
	},
	{
		id: 'goldilocks',
		title: 'Goldilocks and the Three Bears',
		emoji: '🐻',
		pages: [
			{ picture: '🐻🐻🐻🏡', text: 'Three bears go for a walk while their porridge cools.' },
			{ picture: '👧🥣', text: 'Goldilocks tries the porridge. This one is just right!' },
			{ picture: '👧🪑', text: 'She tries the chairs. The little one breaks!' },
			{ picture: '👧🛏️', text: 'She tries the beds and falls fast asleep.' },
			{ picture: '🐻🐻🐻😮', text: 'The bears come home. Someone is in my bed!' },
			{ picture: '👧🏃', text: 'Goldilocks wakes up and runs all the way home. The end.' }
		]
	},
	{
		id: 'gingerbread',
		title: 'The Gingerbread Man',
		emoji: '🍪',
		pages: [
			{ picture: '👵🍪', text: 'A little old woman bakes a gingerbread man.' },
			{ picture: '🍪🏃', text: 'He jumps up and runs away. Run, run, as fast as you can!' },
			{ picture: '🐄🐎', text: 'The cow and the horse run after him.' },
			{ picture: '🍪🏞️', text: 'He comes to a river. He cannot swim.' },
			{ picture: '🦊🍪', text: 'A fox says, hop on my nose and I will take you across.' },
			{ picture: '🦊😋', text: 'Snap! That was the end of the gingerbread man. The end.' }
		]
	}
];

/** The words of a page and where each starts in its text, so a spoken word can be found by index. */
export function wordsOf(text: string): { word: string; start: number }[] {
	return [...text.matchAll(/\S+/g)].map((m) => ({ word: m[0], start: m.index! }));
}

/** The word under character index `charIndex`. */
export function wordAt(text: string, charIndex: number): number {
	const words = wordsOf(text);
	let i = 0;
	while (i + 1 < words.length && words[i + 1].start <= charIndex) i++;
	return i;
}
