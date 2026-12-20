// The parent gate in front of Settings: a sum a grown-up answers at a glance but a toddler can't
// read. A wrong pick closes the gate, so with four choices tapping at random gets in one time in four,
// and only after a hold on the gear.

export interface GateQuestion {
	a: number;
	b: number;
	answer: number;
	/** Four different numbers including the answer, smallest first so position gives nothing away. */
	choices: number[];
}

const MIN = 3;
const MAX = 9;

export function makeQuestion(rand: () => number = Math.random): GateQuestion {
	const pick = () => MIN + Math.floor(rand() * (MAX - MIN + 1));
	const a = pick();
	const b = pick();
	const answer = a + b;
	// Wrong choices sit close to the answer (within 3), so the biggest or middle number isn't a tell.
	const near = [-3, -2, -1, 1, 2, 3].map((d) => answer + d).filter((n) => n >= MIN * 2 && n <= MAX * 2);
	const choices = [answer];
	while (choices.length < 4) {
		const n = near.splice(Math.floor(rand() * near.length), 1)[0];
		choices.push(n);
	}
	return { a, b, answer, choices: choices.sort((x, y) => x - y) };
}
