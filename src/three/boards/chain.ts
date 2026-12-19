// Chain reactions: a crank turns a train of gears that spins a wheel; a lever drops a ball down
// a ramp onto a bell; tipping the first domino knocks the whole row into a drum.
import { palette } from '../../core/palette.ts';
import gsap from 'gsap';
import * as THREE from 'three';
import { box, DARK, disc, gear, GREY, mat, mesh, pivot, Polyline, roll, sphere, track, WHITE } from '../parts.ts';
import { pad } from '../stage.ts';
import type { BoardContent, BoardContext } from './types.ts';

const SECTORS = [palette.coral, palette.sun, palette.mint, palette.ocean, palette.lilac, palette.tangerine];

export function build({ stage, sound, celebrate }: BoardContext): BoardContent {
	const root = stage.root;

	// Gears: each meshes with the next, so neighbours turn the opposite way, faster when smaller.
	const train: { x: number; r: number; teeth: number; color: string }[] = [
		{ x: -1.55, r: 0.34, teeth: 12, color: palette.tangerine },
		{ x: -0.9, r: 0.22, teeth: 8, color: palette.mint },
		{ x: -0.36, r: 0.24, teeth: 9, color: palette.ocean },
		{ x: 0.2, r: 0.24, teeth: 9, color: palette.lilac },
		{ x: 0.98, r: 0.46, teeth: 16, color: palette.sun }
	];
	const Y = 1.45;
	const gears = train.map(({ x, r, teeth, color }) => {
		const g = gear(r, teeth, color);
		g.position.set(x, Y, 0);
		root.add(g, disc(0.05, 0.16, GREY, x, Y, 0.08));
		return g;
	});
	// The crank's handle, and the wheel fixed to the last gear.
	gears[0].add(box(0.06, 0.3, 0.06, DARK, 0, 0.18, 0.13), disc(0.07, 0.22, palette.coral, 0, 0.3, 0.22));
	const wheel = pivot(gears[4], 0, 0, 0.14);
	SECTORS.forEach((color, i) => {
		const seg = mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.05, 8, 1, false, (i / 6) * Math.PI * 2, Math.PI / 3), mat(color));
		seg.rotation.x = Math.PI / 2;
		wheel.add(seg);
	});
	wheel.add(disc(0.07, 0.08, WHITE));
	const turn = { angle: 0 };
	const crankPad = pad(0.9, 0.9);
	crankPad.position.set(train[0].x, Y, 0.005);
	root.add(crankPad);
	stage.interactive(crankPad, {
		gesture: 'any',
		tap: () => {
			sound('ratchet');
			gsap.to(turn, { angle: turn.angle + Math.PI, duration: 1.2, ease: 'power2.out', overwrite: true, onComplete: () => sound('whirr') });
		}
	});
	stage.onFrame(() => {
		gears.forEach((g, i) => (g.rotation.z = (i % 2 ? 1 : -1) * turn.angle * (train[0].r / train[i].r)));
	});

	// Lever, ball, ramp and bell.
	const RADIUS = 0.09;
	const ramp: [number, number][] = [[-1.2, 0.55], [1.45, 0.15], [1.6, -0.05], [-1.4, -0.5]];
	root.add(track(ramp, RADIUS, '#9c6644'));
	const ball = sphere(RADIUS, palette.coral, ramp[0][0], ramp[0][1], 0.2);
	root.add(ball);
	const lever = pivot(root, -1.7, 0.45, 0.1);
	lever.add(box(0.5, 0.07, 0.07, palette.ocean, 0.2, 0, 0), sphere(0.08, palette.ocean, 0.45, 0, 0));
	root.add(disc(0.06, 0.12, GREY, -1.7, 0.45, 0.06));
	lever.rotation.z = 0.5;
	const bell = pivot(root, -1.55, -0.28, 0.16);
	bell.add(mesh(new THREE.ConeGeometry(0.17, 0.26, 24), mat(palette.sun), 0, -0.13, 0), sphere(0.05, palette.sun, 0, -0.28, 0));
	root.add(box(0.06, 0.14, 0.1, GREY, -1.55, -0.21, 0.1));
	let rolling = false;
	const leverPad = pad(1.1, 0.7);
	leverPad.position.set(-1.6, 0.45, 0.005);
	root.add(leverPad);
	stage.interactive(leverPad, {
		gesture: 'y',
		tap: () => {
			if (rolling) return;
			rolling = true;
			sound('latch');
			gsap.fromTo(lever.rotation, { z: -0.4 }, { z: 0.5, duration: 0.8, ease: 'elastic.out(1, 0.4)' });
			void roll(ball, new Polyline(ramp), { radius: RADIUS, speed: 1.8 }).then(() => {
				sound('ding-dong');
				gsap.fromTo(bell.rotation, { z: 0.6 }, { z: 0, duration: 1.6, ease: 'elastic.out(1.2, 0.15)' });
				celebrate('pop');
				// The ball pops back to the top.
				gsap.to(ball.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.25, delay: 0.3, onComplete: () => {
					ball.position.set(ramp[0][0], ramp[0][1], 0.2);
					gsap.to(ball.scale, { x: 1, y: 1, z: 1, duration: 0.4, ease: 'back.out(2)', onComplete: () => (rolling = false) });
				} });
			});
		}
	});

	// Dominoes and a drum.
	root.add(box(3.4, 0.08, 0.4, '#9c6644', -0.25, -1.62, 0.2));
	const dominoes = Array.from({ length: 8 }, (_, i) => {
		const hinge = pivot(root, -1.75 + i * 0.36, -1.58, 0.2);
		hinge.add(box(0.08, 0.42, 0.24, i % 2 ? WHITE : DARK, -0.04, 0.21, 0));
		return hinge;
	});
	const drum = pivot(root, 1.6, -1.35, 0.05);
	drum.add(disc(0.34, 0.3, palette.coral), disc(0.3, 0.32, WHITE, 0, 0, 0.17));
	let fallen = false;
	let busy = false;
	const dominoPad = pad(3.2, 0.9);
	dominoPad.position.set(-0.25, -1.35, 0.005);
	root.add(dominoPad);
	stage.interactive(dominoPad, {
		tap: () => {
			if (busy) return;
			busy = true;
			const tl = gsap.timeline({ onComplete: () => ((busy = false), (fallen = !fallen)) });
			if (!fallen) {
				dominoes.forEach((d, i) => tl.to(d.rotation, { z: -1.2, duration: 0.25, ease: 'power2.in', onComplete: () => sound('click') }, i * 0.14));
				tl.call(() => {
					sound('drum');
					celebrate('pop');
				});
				tl.fromTo(drum.scale, { x: 1.25, y: 0.8 }, { x: 1, y: 1, duration: 0.6, ease: 'elastic.out(1.2, 0.3)' }, '<');
			} else {
				sound('swoosh');
				dominoes.toReversed().forEach((d, i) => tl.to(d.rotation, { z: 0, duration: 0.3, ease: 'back.out(2)' }, i * 0.06));
			}
		}
	});

	return {};
}
