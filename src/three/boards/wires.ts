// Wires and lights: each switch sends a spark along its wire to something elsewhere on the board.
// Turn all four on for a party.
import { palette } from '../../core/palette.ts';
import gsap from 'gsap';
import * as THREE from 'three';
import { box, DARK, disc, glow, GREY, mesh, pivot, sphere, WHITE } from '../parts.ts';
import { pad } from '../stage.ts';
import type { BoardContent, BoardContext } from './types.ts';

interface Device {
	group: THREE.Group;
	on(): void;
	off(): void;
	update(dt: number): void;
}

function bulb(color: string): Device {
	const group = new THREE.Group();
	const glass = glow(color);
	group.add(box(0.2, 0.18, 0.2, GREY, 0, -0.26, 0.1), sphere(0.24, glass, 0, 0, 0.26));
	return {
		group,
		on: () => gsap.to(glass, { emissiveIntensity: 1.1, duration: 0.3 }),
		off: () => gsap.to(glass, { emissiveIntensity: 0, duration: 0.3 }),
		update: () => {}
	};
}

function star(color: string): Device {
	const group = new THREE.Group();
	const shape = new THREE.Shape();
	for (let i = 0; i < 10; i++) {
		const r = i % 2 ? 0.14 : 0.34;
		const a = (i / 10) * Math.PI * 2;
		if (i === 0) shape.moveTo(Math.sin(a) * r, Math.cos(a) * r);
		else shape.lineTo(Math.sin(a) * r, Math.cos(a) * r);
	}
	const material = glow(color);
	const s = mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.1, bevelEnabled: false }), material, 0, 0, 0.05);
	group.add(s);
	let lit = false;
	return {
		group,
		on: () => ((lit = true), gsap.to(material, { emissiveIntensity: 1, duration: 0.3 })),
		off: () => ((lit = false), gsap.to(material, { emissiveIntensity: 0, duration: 0.3 }), gsap.to(s.rotation, { z: 0, duration: 0.6, ease: 'back.out(2)' })),
		update: (dt) => {
			if (lit) s.rotation.z += dt * 1.5;
		}
	};
}

function fan(color: string): Device {
	const group = new THREE.Group();
	group.add(disc(0.42, 0.04, WHITE));
	const blades = pivot(group, 0, 0, 0.1);
	for (let i = 0; i < 4; i++) {
		const blade = box(0.12, 0.34, 0.03, color, 0, 0.2, 0);
		const arm = new THREE.Group();
		arm.rotation.z = (i * Math.PI) / 2;
		arm.add(blade);
		blades.add(arm);
	}
	blades.add(disc(0.08, 0.08, DARK));
	const spin = { speed: 0 };
	return {
		group,
		on: () => gsap.to(spin, { speed: 14, duration: 1, ease: 'power2.in' }),
		off: () => gsap.to(spin, { speed: 0, duration: 2, ease: 'power2.out' }),
		update: (dt) => (blades.rotation.z -= spin.speed * dt)
	};
}

function siren(color: string): Device {
	const group = new THREE.Group();
	group.add(box(0.5, 0.12, 0.2, GREY, 0, -0.2, 0.1));
	const dome = new THREE.MeshToonMaterial({ color, emissive: color, emissiveIntensity: 0, transparent: true, opacity: 0.75 });
	group.add(mesh(new THREE.SphereGeometry(0.24, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), dome, 0, -0.14, 0.12));
	const beam = pivot(group, 0, -0.04, 0.12);
	beam.add(box(0.36, 0.06, 0.06, WHITE));
	let lit = false;
	return {
		group,
		on: () => (lit = true),
		off: () => ((lit = false), (dome.emissiveIntensity = 0)),
		update: (dt) => {
			if (!lit) return;
			beam.rotation.y += dt * 9;
			dome.emissiveIntensity = 0.5 + 0.5 * Math.sin(beam.rotation.y * 2);
		}
	};
}

export function build({ stage, sound, celebrate }: BoardContext): BoardContent {
	const root = stage.root;
	const circuits = [
		{ color: palette.coral, y: 1.4, device: bulb(palette.sun), at: [1.35, 1.35], sound: 'click-high' },
		{ color: palette.sun, y: 0.47, device: star(palette.sun), at: [0.1, 0.75], sound: 'sparkle' },
		{ color: palette.ocean, y: -0.47, device: fan(palette.ocean), at: [1.35, -0.3], sound: 'whirr' },
		{ color: palette.mint, y: -1.4, device: siren(palette.coral), at: [0.3, -1.4], sound: 'slide-up' }
	];
	const on = circuits.map(() => false);

	circuits.forEach((c, i) => {
		const [dx, dy] = c.at;
		c.device.group.position.set(dx, dy, 0);
		root.add(c.device.group);

		// The switch: a plate and a rocker.
		const plate = new THREE.Group();
		plate.position.set(-1.75, c.y, 0);
		plate.add(box(0.42, 0.62, 0.06, WHITE));
		const rocker = pivot(plate, 0, 0, 0.06);
		rocker.add(box(0.2, 0.34, 0.1, c.color, 0, 0, 0.05));
		rocker.rotation.x = 0.35;
		root.add(plate);

		// The wire: a tube along a wiggly curve from the switch to the device.
		const curve = new THREE.CatmullRomCurve3([
			new THREE.Vector3(-1.5, c.y, 0.04),
			new THREE.Vector3(-0.9, c.y + 0.25, 0.04),
			new THREE.Vector3((dx - 1.5) / 2, (c.y + dy) / 2 - 0.2, 0.04),
			new THREE.Vector3(dx - 0.45, dy - 0.1, 0.04),
			new THREE.Vector3(dx - 0.3, dy, 0.04)
		]);
		const wire = new THREE.MeshToonMaterial({ color: c.color, emissive: c.color, emissiveIntensity: 0 });
		root.add(mesh(new THREE.TubeGeometry(curve, 64, 0.035, 8), wire));
		const spark = sphere(0.07, new THREE.MeshBasicMaterial({ color: '#fff6a0' }), 0, 0, 0.08);
		spark.visible = false;
		root.add(spark);

		const hit = pad(0.7, 0.85);
		hit.position.set(-1.75, c.y, 0.005);
		root.add(hit);
		stage.interactive(hit, {
			drag: 'y',
			tap: () => {
				on[i] = !on[i];
				sound('click');
				gsap.to(rocker.rotation, { x: on[i] ? -0.35 : 0.35, duration: 0.4, ease: 'back.out(3)' });
				if (!on[i]) {
					gsap.to(wire, { emissiveIntensity: 0, duration: 0.3 });
					c.device.off();
					return;
				}
				// A spark runs along the wire, then the device comes on.
				const run = { t: 0 };
				spark.visible = true;
				gsap.to(run, {
					t: 1,
					duration: 0.7,
					ease: 'power1.inOut',
					onUpdate: () => spark.position.copy(curve.getPointAt(run.t)).setZ(0.08),
					onComplete: () => {
						spark.visible = false;
						if (!on[i]) return;
						gsap.to(wire, { emissiveIntensity: 0.6, duration: 0.3 });
						c.device.on();
						sound(c.sound);
						if (on.every(Boolean)) {
							celebrate('party');
							setTimeout(() => sound('tada'), 300);
						}
					}
				});
			}
		});
		// Tapping the device works too.
		stage.interactive(c.device.group, { tap: hit.userData.handlers.tap });
	});

	stage.onFrame((dt) => circuits.forEach((c) => c.device.update(dt)));
	// The star, fan and siren keep moving while they are on.
	stage.keepAwake(() => on.some(Boolean));
	return {};
}

