// Low-poly models of each busy board widget, built from primitives.
// Each widget sits in a 1 × 1 cell on the board's front face (z = 0) and sticks out towards +z.
import gsap from 'gsap';
import * as THREE from 'three';
import { ABACUS_BEADS, type WidgetDef } from '../core/board.ts';

export interface Model {
	group: THREE.Group;
	/** Called when the widget's state changes. */
	set(state: number): void;
	/** Called every frame with the time step and elapsed time in seconds. */
	update(dt: number, t: number): void;
}

/** A value that springs to each new target with a GSAP tween, so motion overshoots and settles. */
class Ease {
	cur: number;
	#target: number;
	ease: string;
	duration: number;
	constructor(cur = 0, ease = 'back.out(2.2)', duration = 0.55) {
		this.cur = this.#target = cur;
		this.ease = ease;
		this.duration = duration;
	}
	get target() {
		return this.#target;
	}
	set target(value: number) {
		this.#target = value;
		gsap.to(this, { cur: value, duration: this.duration, ease: this.ease, overwrite: true });
	}
	step(_dt: number) {
		return this.cur;
	}
}

const materials = new Map<string, THREE.MeshToonMaterial>();
export function mat(color: string): THREE.MeshToonMaterial {
	if (!materials.has(color)) materials.set(color, new THREE.MeshToonMaterial({ color }));
	return materials.get(color)!;
}

function mesh(geo: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
	const m = new THREE.Mesh(geo, material);
	m.position.set(x, y, z);
	m.castShadow = true;
	m.receiveShadow = true;
	return m;
}

const box = (w: number, h: number, d: number, color: string | THREE.Material, x = 0, y = 0, z = d / 2) =>
	mesh(new THREE.BoxGeometry(w, h, d), typeof color === 'string' ? mat(color) : color, x, y, z);

/** A cylinder facing the viewer (its axis along z). */
function disc(r: number, h: number, color: string | THREE.Material, x = 0, y = 0, z = h / 2, segments = 32) {
	const m = mesh(new THREE.CylinderGeometry(r, r, h, segments), typeof color === 'string' ? mat(color) : color, x, y, z);
	m.rotation.x = Math.PI / 2;
	return m;
}

const sphere = (r: number, color: string | THREE.Material, x = 0, y = 0, z = 0) =>
	mesh(new THREE.SphereGeometry(r, 24, 16), typeof color === 'string' ? mat(color) : color, x, y, z);

/** A group whose origin is at (x, y, z), for things that rotate around a hinge. */
function pivot(parent: THREE.Object3D, x: number, y: number, z = 0) {
	const g = new THREE.Group();
	g.position.set(x, y, z);
	parent.add(g);
	return g;
}

function glow(color: string) {
	return new THREE.MeshToonMaterial({ color, emissive: color, emissiveIntensity: 0 });
}

function emojiTexture(emoji: string) {
	const canvas = document.createElement('canvas');
	canvas.width = canvas.height = 256;
	const ctx = canvas.getContext('2d')!;
	ctx.font = '200px sans-serif';
	ctx.textAlign = 'center';
	ctx.textBaseline = 'middle';
	ctx.fillText(emoji, 128, 140);
	const texture = new THREE.CanvasTexture(canvas);
	texture.colorSpace = THREE.SRGBColorSpace;
	return texture;
}

function gear(r: number, teeth: number, color: string) {
	const g = new THREE.Group();
	g.add(disc(r, 0.1, color));
	g.add(disc(r * 0.35, 0.12, '#fff6e0'));
	for (let i = 0; i < teeth; i++) {
		const tooth = box(0.08, 0.1, 0.1, color);
		const a = (i / teeth) * Math.PI * 2;
		tooth.position.set(Math.sin(a) * (r + 0.04), Math.cos(a) * (r + 0.04), 0.05);
		tooth.rotation.z = -a;
		g.add(tooth);
	}
	return g;
}

const GREY = '#adb5bd';
const DARK = '#2b2140';
const WHITE = '#ffffff';

export function createModel(def: WidgetDef): Model {
	const group = new THREE.Group();
	const c = def.color;
	const nothing = () => {};

	switch (def.kind) {
		case 'switch': {
			const bulb = glow('#ffe066');
			group.add(sphere(0.17, bulb, 0, 0.27, 0.2), box(0.08, 0.08, 0.2, GREY, 0, 0.1, 0.1));
			group.add(box(0.36, 0.46, 0.06, WHITE, 0, -0.2));
			const rocker = pivot(group, 0, -0.2, 0.06);
			rocker.add(box(0.16, 0.28, 0.08, c, 0, 0, 0.04));
			const e = new Ease();
			return {
				group,
				set: (s) => (e.target = s),
				update: (dt) => {
					rocker.rotation.x = (e.step(dt) - 0.5) * 0.7;
					bulb.emissiveIntensity = e.cur * 0.8;
					bulb.color.set(e.cur > 0.5 ? '#ffe066' : '#dee2e6');
				}
			};
		}
		case 'button': {
			const dome = glow(c);
			group.add(disc(0.4, 0.08, DARK));
			const top = pivot(group, 0, 0, 0.08);
			top.add(disc(0.3, 0.18, dome));
			const dip = { cur: 0 };
			return {
				group,
				set: () => {
					gsap.fromTo(dip, { cur: -0.12 }, { cur: 0, duration: 0.7, ease: 'elastic.out(1.2, 0.3)', overwrite: true });
					dome.emissiveIntensity = 0.7;
				},
				update: (dt) => {
					top.position.z = 0.08 + dip.cur;
					dome.emissiveIntensity *= Math.exp(-4 * dt);
				}
			};
		}
		case 'doorbell': {
			group.add(box(0.34, 0.72, 0.06, WHITE));
			group.add(disc(0.12, 0.1, c, 0, -0.18, 0.08));
			const bell = pivot(group, 0, 0.3, 0.12);
			bell.add(mesh(new THREE.ConeGeometry(0.13, 0.2, 24), mat('#ffd166'), 0, -0.1, 0), sphere(0.04, '#ffd166', 0, -0.22, 0));
			let amp = 0;
			return {
				group,
				set: () => (amp = 0.5),
				update: (dt, t) => {
					amp *= Math.exp(-2.5 * dt);
					bell.rotation.z = amp * Math.sin(t * 25);
				}
			};
		}
		case 'toggle': {
			const led = glow('#ef476f');
			group.add(sphere(0.12, led, 0, 0.22, 0.08));
			const track = box(0.52, 0.22, 0.08, '#ced4da', 0, -0.18);
			group.add(track);
			const knob = sphere(0.12, WHITE, -0.15, -0.18, 0.12);
			group.add(knob);
			const e = new Ease();
			return {
				group,
				set: (s) => {
					e.target = s;
					const color = s ? '#06d6a0' : '#ef476f';
					led.color.set(color);
					led.emissive.set(color);
					track.material = mat(s ? c : '#ced4da');
				},
				update: (dt) => {
					knob.position.x = -0.15 + e.step(dt) * 0.3;
					led.emissiveIntensity = 0.6;
				}
			};
		}
		case 'bolt': {
			group.add(box(0.36, 0.24, 0.12, GREY, -0.22, 0), box(0.18, 0.24, 0.12, GREY, 0.34, 0));
			group.add(box(0.1, 0.12, 0.13, '#495057', 0.34, 0));
			const bar = pivot(group, 0, 0, 0.14);
			const rod = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.56, 16), mat('#dee2e6'), 0.06, 0, 0);
			rod.rotation.z = Math.PI / 2;
			bar.add(rod, mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.22, 16), mat(c), -0.05, 0.12, 0));
			const e = new Ease();
			return { group, set: (s) => (e.target = s), update: (dt) => (bar.position.x = -e.step(dt) * 0.16) };
		}
		case 'latch': {
			group.add(box(0.42, 0.9, 0.05, '#d4a05a', -0.24, 0), box(0.42, 0.9, 0.05, '#d4a05a', 0.24, 0));
			group.add(box(0.14, 0.14, 0.08, GREY, -0.22, 0, 0.09));
			const eye = mesh(new THREE.TorusGeometry(0.06, 0.02, 8, 24), mat('#495057'), 0.28, 0, 0.1);
			group.add(eye);
			const hook = pivot(group, -0.22, 0, 0.14);
			hook.add(box(0.5, 0.05, 0.05, c, 0.25, 0, 0), box(0.05, 0.1, 0.05, c, 0.48, 0.04, 0));
			const e = new Ease();
			return { group, set: (s) => (e.target = s), update: (dt) => (hook.rotation.z = e.step(dt) * 1.2) };
		}
		case 'padlock': {
			group.add(box(0.46, 0.38, 0.16, c, 0, -0.12, 0.08));
			group.add(disc(0.05, 0.02, DARK, 0, -0.1, 0.17));
			const shackle = pivot(group, 0, 0.07, 0.08);
			shackle.add(mesh(new THREE.TorusGeometry(0.14, 0.04, 12, 24, Math.PI), mat(GREY), 0, 0.06, 0));
			shackle.add(box(0.08, 0.12, 0.08, GREY, -0.14, 0, -0.04), box(0.08, 0.12, 0.08, GREY, 0.14, 0, -0.04));
			const e = new Ease();
			return { group, set: (s) => (e.target = s), update: (dt) => (shackle.position.y = 0.07 + e.step(dt) * 0.12) };
		}
		case 'door': {
			group.add(box(0.66, 0.86, 0.02, DARK));
			const animal = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.56), new THREE.MeshBasicMaterial({ map: emojiTexture(def.reveal?.emoji ?? ''), transparent: true }));
			animal.position.z = 0.03;
			group.add(animal);
			const hinge = pivot(group, -0.32, 0, 0.04);
			hinge.add(box(0.62, 0.82, 0.05, c, 0.31, 0, 0), sphere(0.04, '#ffd166', 0.54, 0, 0.06));
			const e = new Ease(0, 'elastic.out(1, 0.6)', 1);
			return { group, set: (s) => (e.target = s), update: (dt) => (hinge.rotation.y = -e.step(dt) * 1.9) };
		}
		case 'spinner': {
			const wheel = pivot(group, 0, -0.04, 0.02);
			const colors = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#9b5de5', '#ff8a3d'];
			colors.forEach((color, i) => {
				const seg = mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.06, 8, 1, false, (i / 6) * Math.PI * 2, Math.PI / 3), mat(color), 0, 0, 0.03);
				seg.rotation.x = Math.PI / 2;
				wheel.add(seg);
			});
			wheel.add(disc(0.08, 0.1, WHITE));
			const pointer = mesh(new THREE.ConeGeometry(0.07, 0.14, 3), mat(DARK), 0, 0.42, 0.08);
			pointer.rotation.z = Math.PI;
			group.add(pointer);
			let velocity = 0;
			return {
				group,
				set: () => (velocity += 14),
				update: (dt) => {
					wheel.rotation.z -= velocity * dt;
					velocity *= Math.exp(-1.6 * dt);
				}
			};
		}
		case 'gears': {
			const big = gear(0.24, 10, c);
			big.position.set(-0.12, -0.12, 0);
			const small = gear(0.15, 7, '#ef476f');
			small.position.set(0.24, 0.22, 0);
			group.add(big, small);
			const e = new Ease(0, 'elastic.out(1, 0.4)', 1);
			return {
				group,
				set: (s) => (e.target = (s * Math.PI) / 5),
				update: (dt) => {
					big.rotation.z = -e.step(dt);
					small.rotation.z = e.cur * (10 / 7) + 0.2;
				}
			};
		}
		case 'abacus': {
			const wood = '#9c6644';
			group.add(box(0.86, 0.06, 0.08, wood, 0, 0.36), box(0.86, 0.06, 0.08, wood, 0, -0.36));
			group.add(box(0.06, 0.78, 0.08, wood, -0.4, 0), box(0.06, 0.78, 0.08, wood, 0.4, 0));
			const beads: THREE.Mesh[][] = [];
			['#ef476f', '#118ab2', '#06d6a0'].forEach((color, row) => {
				const y = 0.2 - row * 0.2;
				const rod = mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.76, 8), mat(wood), 0, y, 0.06);
				rod.rotation.z = Math.PI / 2;
				group.add(rod);
				beads.push(
					Array.from({ length: ABACUS_BEADS }, (_, i) => {
						const bead = sphere(0.07, color, -0.31 + i * 0.1, y, 0.06);
						bead.scale.set(0.75, 1, 1);
						group.add(bead);
						return bead;
					})
				);
			});
			const offsets = Array.from({ length: ABACUS_BEADS }, () => new Ease());
			return {
				group,
				set: (s) => offsets.forEach((o, i) => (o.target = i >= ABACUS_BEADS - s ? 0.22 : 0)),
				update: (dt) =>
					offsets.forEach((o, i) => {
						o.step(dt);
						for (const row of beads) row[i].position.x = -0.31 + i * 0.1 + o.cur;
					})
			};
		}
		case 'zip': {
			group.add(box(0.7, 0.86, 0.04, c));
			group.add(box(0.06, 0.82, 0.05, '#ffffff'));
			const gapShape = new THREE.Shape([new THREE.Vector2(-0.18, 0), new THREE.Vector2(0.18, 0), new THREE.Vector2(0, -0.76)]);
			const gap = mesh(new THREE.ShapeGeometry(gapShape), mat(DARK), 0, 0.4, 0.056);
			group.add(gap);
			const pull = pivot(group, 0, 0.36, 0.07);
			pull.add(box(0.12, 0.1, 0.05, '#ced4da'), box(0.07, 0.12, 0.03, '#ced4da', 0, -0.1, 0.02));
			const e = new Ease();
			return {
				group,
				set: (s) => (e.target = s),
				update: (dt) => {
					e.step(dt);
					pull.position.y = 0.36 - e.cur * 0.66;
					gap.scale.y = Math.max(0.001, e.cur * 0.92);
				}
			};
		}
		case 'buckle': {
			group.add(box(0.36, 0.18, 0.04, c, -0.3, 0));
			group.add(box(0.22, 0.3, 0.08, DARK, -0.08, 0), box(0.14, 0.2, 0.09, '#495057', -0.08, 0));
			const tongue = pivot(group, 0, 0, 0.02);
			tongue.add(box(0.2, 0.14, 0.05, '#ced4da', 0, 0, 0.03), box(0.32, 0.18, 0.04, c, 0.26, 0, 0));
			const e = new Ease();
			return { group, set: (s) => (e.target = s), update: (dt) => (tongue.position.x = (1 - e.step(dt)) * 0.14) };
		}
		case 'velcro': {
			group.add(box(0.76, 0.24, 0.03, '#e9ecef', 0, -0.1));
			const strap = pivot(group, -0.38, -0.1, 0.04);
			strap.add(box(0.8, 0.24, 0.04, c, 0.4, 0, 0));
			const e = new Ease();
			return { group, set: (s) => (e.target = s), update: (dt) => (strap.rotation.z = e.step(dt) * 0.7) };
		}
		case 'laces': {
			const shoe = '#118ab2';
			group.add(box(0.7, 0.22, 0.24, shoe, 0, -0.22), sphere(0.2, shoe, 0.25, -0.18, 0.12), box(0.36, 0.3, 0.22, shoe, -0.16, 0.0));
			group.add(box(0.74, 0.06, 0.26, WHITE, 0, -0.34));
			const bow = pivot(group, -0.04, 0.12, 0.26);
			const loop = (x: number) => mesh(new THREE.TorusGeometry(0.07, 0.018, 8, 20), mat('#ffd166'), x, 0, 0);
			bow.add(loop(-0.08), loop(0.08));
			const loose = pivot(group, -0.04, 0.08, 0.26);
			const end = (x: number, r: number) => {
				const m = box(0.03, 0.26, 0.03, '#ffd166', x, -0.12, 0);
				m.rotation.z = r;
				return m;
			};
			loose.add(end(-0.06, -0.4), end(0.06, 0.4));
			const e = new Ease();
			return {
				group,
				set: (s) => (e.target = s),
				update: (dt) => {
					e.step(dt);
					bow.scale.setScalar(Math.max(0.001, e.cur));
					loose.scale.setScalar(Math.max(0.001, 1 - e.cur));
				}
			};
		}
	}
	return { group, set: nothing, update: nothing };
}
