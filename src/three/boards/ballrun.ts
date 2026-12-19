// A marble run: the button drops a marble, two gates decide where it goes, and each of the three
// buckets makes its own sound. The right-hand route rolls over xylophone bars.
import { palette } from '../../core/palette.ts';
import gsap from 'gsap';
import * as THREE from 'three';
import { GATES, LEGS, nextLeg, type LegId } from '../../core/ballrun.ts';
import { box, disc, glow, GREY, mat, mesh, pivot, Polyline, roll, sphere, track } from '../parts.ts';
import { pad } from '../stage.ts';
import type { BoardContent, BoardContext } from './types.ts';

const RADIUS = 0.09;
const MARBLES = [palette.coral, palette.ocean, palette.mint, palette.lilac, palette.tangerine];
const BUCKETS = [
	{ color: palette.coral, sound: 'drum' },
	{ color: palette.mint, sound: 'bell' },
	{ color: palette.lilac, sound: 'tada' }
];
const BARS = [palette.coral, palette.tangerine, palette.sun, palette.mint, palette.ocean];
const MAX_MARBLES = 3;

export function build({ stage, sound, celebrate }: BoardContext): BoardContent {
	const root = stage.root;
	for (const leg of Object.values(LEGS)) root.add(track(leg.points, RADIUS, '#9c6644'));

	// Xylophone bars under the right-hand ramp, which light up and play as a marble passes.
	const xylo = new Polyline(LEGS.aRight.points.slice(0, 2));
	const barAngle = Math.atan2(xylo.points[1].y - xylo.points[0].y, xylo.points[1].x - xylo.points[0].x);
	const bars = BARS.map((color, i) => {
		const d = (xylo.length * (i + 1)) / (BARS.length + 1);
		const p = xylo.at(d);
		const material = glow(color);
		const bar = mesh(new THREE.BoxGeometry(0.1, 0.07, 0.3), material, p.x - Math.sin(barAngle) * -0.15, p.y + Math.cos(barAngle) * -0.15, 0.15);
		bar.rotation.z = barAngle;
		root.add(bar);
		return { d, material };
	});

	// Buckets.
	const buckets = BUCKETS.map((b, i) => {
		const [x] = LEGS[(['bLeft', 'bRight', 'aRight'] as const)[i]].points.at(-1)!;
		const g = pivot(root, x, -1.78, 0);
		g.add(box(0.5, 0.06, 0.3, b.color, 0, -0.12), box(0.06, 0.3, 0.3, b.color, -0.22, 0), box(0.06, 0.3, 0.3, b.color, 0.22, 0));
		return g;
	});

	// Gates: paddles that point the marble left or right.
	const gates = { a: 0, b: 0 };
	for (const id of ['a', 'b'] as const) {
		const [x, y] = GATES[id];
		const paddle = pivot(root, x, y - 0.02, 0.2);
		paddle.add(box(0.06, 0.34, 0.06, palette.sun, 0, -0.17, 0), disc(0.07, 0.08, GREY));
		paddle.rotation.z = -0.6;
		const hit = pad(0.7, 0.7);
		hit.position.set(x, y - 0.1, 0.005);
		root.add(hit);
		stage.interactive(hit, {
			drag: 'x',
			tap: () => {
				gates[id] = gates[id] ? 0 : 1;
				sound('click-high');
				gsap.to(paddle.rotation, { z: gates[id] ? 0.6 : -0.6, duration: 0.5, ease: 'back.out(3)' });
			}
		});
	}

	// The hopper and the drop button.
	const [sx, sy] = LEGS.start.points[0];
	const hopper = mesh(new THREE.CylinderGeometry(0.22, 0.08, 0.3, 24, 1, true), mat(GREY), sx, sy + 0.12, 0.2);
	root.add(hopper);
	const button = pivot(root, -1.75, 1.75, 0);
	button.add(disc(0.3, 0.08, palette.ink), disc(0.22, 0.18, palette.coral, 0, 0, 0.12));
	let rolling = 0;
	let next = 0;

	async function drop() {
		if (rolling >= MAX_MARBLES) return;
		rolling++;
		sound('pop');
		gsap.fromTo(button.position, { z: -0.08 }, { z: 0, duration: 0.6, ease: 'elastic.out(1.2, 0.3)' });
		const marble = sphere(RADIUS, MARBLES[next++ % MARBLES.length], sx, sy, 0.2);
		root.add(marble);
		gsap.from(marble.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.3, ease: 'back.out(2)' });
		let leg: LegId | undefined = 'start';
		let last: LegId = 'start';
		while (leg) {
			const cues: [number, () => void][] =
				leg === 'aRight'
					? bars.map((b) => [b.d, () => (sound('xylophone'), gsap.fromTo(b.material, { emissiveIntensity: 1 }, { emissiveIntensity: 0, duration: 0.5 }))])
					: [];
			if (leg !== 'start') sound('click');
			await roll(marble, new Polyline(LEGS[leg].points), { radius: RADIUS, speed: 1.7, cues });
			last = leg;
			leg = nextLeg(leg, gates);
		}
		const bucket = LEGS[last].bucket!;
		sound(BUCKETS[bucket].sound);
		celebrate('pop');
		gsap.fromTo(buckets[bucket].scale, { x: 1.3, y: 0.75 }, { x: 1, y: 1, duration: 0.7, ease: 'elastic.out(1.2, 0.3)' });
		gsap.to(marble.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.3, delay: 0.2, onComplete: () => {
			root.remove(marble);
			rolling--;
		} });
	}

	const hit = pad(0.8, 0.8);
	hit.position.set(-1.75, 1.75, 0.005);
	root.add(hit);
	stage.interactive(hit, { tap: () => void drop() });
	stage.interactive(hopper, { tap: () => void drop() });

	return {};
}

