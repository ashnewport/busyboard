// Shared building blocks for the 3D boards: toon materials, primitive shapes and tweened values.
import { palette } from '../core/palette.ts';
import gsap from 'gsap';
import * as THREE from 'three';
import { emojiUrl } from '../core/emoji.ts';

/** A value that springs to each new target with a GSAP tween, so motion overshoots and settles. */
export class Ease {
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

export function mesh(geo: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
	const m = new THREE.Mesh(geo, material);
	m.position.set(x, y, z);
	m.castShadow = true;
	m.receiveShadow = true;
	return m;
}

export const box = (w: number, h: number, d: number, color: string | THREE.Material, x = 0, y = 0, z = d / 2) =>
	mesh(new THREE.BoxGeometry(w, h, d), typeof color === 'string' ? mat(color) : color, x, y, z);

/** A cylinder facing the viewer (its axis along z). */
export function disc(r: number, h: number, color: string | THREE.Material, x = 0, y = 0, z = h / 2, segments = 32) {
	const m = mesh(new THREE.CylinderGeometry(r, r, h, segments), typeof color === 'string' ? mat(color) : color, x, y, z);
	m.rotation.x = Math.PI / 2;
	return m;
}

export const sphere = (r: number, color: string | THREE.Material, x = 0, y = 0, z = 0) =>
	mesh(new THREE.SphereGeometry(r, 24, 16), typeof color === 'string' ? mat(color) : color, x, y, z);

/** A group whose origin is at (x, y, z), for things that rotate around a hinge. */
export function pivot(parent: THREE.Object3D, x: number, y: number, z = 0) {
	const g = new THREE.Group();
	g.position.set(x, y, z);
	parent.add(g);
	return g;
}

export function glow(color: string) {
	return new THREE.MeshToonMaterial({ color, emissive: color, emissiveIntensity: 0 });
}

/** Bundled emoji art as a texture. It fills in once the art has loaded. */
export function emojiTexture(emoji: string) {
	const canvas = document.createElement('canvas');
	canvas.width = canvas.height = 256;
	const texture = new THREE.CanvasTexture(canvas);
	texture.colorSpace = THREE.SRGBColorSpace;
	const img = new Image();
	img.onload = () => {
		canvas.getContext('2d')!.drawImage(img, 16, 16, 224, 224);
		texture.needsUpdate = true;
	};
	img.src = emojiUrl(emoji);
	return texture;
}

export function gear(r: number, teeth: number, color: string) {
	const g = new THREE.Group();
	g.add(disc(r, 0.1, color));
	g.add(disc(r * 0.35, 0.12, palette.bg));
	for (let i = 0; i < teeth; i++) {
		const tooth = box(0.08, 0.1, 0.1, color);
		const a = (i / teeth) * Math.PI * 2;
		tooth.position.set(Math.sin(a) * (r + 0.04), Math.cos(a) * (r + 0.04), 0.05);
		tooth.rotation.z = -a;
		g.add(tooth);
	}
	return g;
}

export const GREY = '#adb5bd';
export const DARK = palette.ink;
export const WHITE = '#ffffff';


/** A path of straight segments that can be sampled by distance. */
export class Polyline {
	points: THREE.Vector2[];
	ends: number[] = [0];
	constructor(points: [number, number][]) {
		this.points = points.map(([x, y]) => new THREE.Vector2(x, y));
		for (let i = 1; i < this.points.length; i++) this.ends.push(this.ends[i - 1] + this.points[i].distanceTo(this.points[i - 1]));
	}
	get length() {
		return this.ends.at(-1)!;
	}
	at(d: number): THREE.Vector2 {
		const i = Math.max(1, this.ends.findIndex((end) => end >= d));
		const t = (d - this.ends[i - 1]) / (this.ends[i] - this.ends[i - 1] || 1);
		return this.points[i - 1].clone().lerp(this.points[i], Math.min(1, Math.max(0, t)));
	}
}

/**
 * Rolls `ball` along `path`, speeding up as it goes, calling each cue as it passes that distance.
 * Resolves when the ball reaches the end.
 */
export function roll(ball: THREE.Object3D, path: Polyline, opts: { speed?: number; radius: number; cues?: [number, () => void][] }): Promise<void> {
	const { speed = 1.6, radius, cues = [] } = opts;
	const pending = [...cues].sort((a, b) => a[0] - b[0]);
	const state = { d: 0 };
	let last = path.at(0);
	return new Promise((resolve) => {
		gsap.to(state, {
			d: path.length,
			duration: Math.max(0.3, path.length / speed),
			ease: 'power1.in',
			onUpdate: () => {
				const p = path.at(state.d);
				ball.position.x = p.x;
				ball.position.y = p.y;
				ball.rotation.z -= (p.x - last.x) / radius;
				last = p;
				while (pending.length && pending[0][0] <= state.d) pending.shift()![1]();
			},
			onComplete: () => resolve()
		});
	});
}

/** A flat track under a path: one plank per segment, sitting just below where a ball of `radius` rolls. */
export function track(path: [number, number][], radius: number, color: string): THREE.Group {
	const g = new THREE.Group();
	for (let i = 1; i < path.length; i++) {
		const [x1, y1] = path[i - 1];
		const [x2, y2] = path[i];
		const length = Math.hypot(x2 - x1, y2 - y1);
		const angle = Math.atan2(y2 - y1, x2 - x1);
		// Steep segments are chutes: walls on both sides instead of a floor.
		const steep = Math.abs(Math.sin(angle)) > 0.7;
		// The floor goes below the ball whichever way the segment runs, so use the upward normal.
		const up = Math.cos(angle) >= 0 ? 1 : -1;
		const offsets = steep ? [radius + 0.03, -(radius + 0.03)] : [-(radius + 0.03)];
		for (const offset of offsets) {
			const plank = box(length + 0.06, 0.05, 0.16, color);
			plank.position.set((x1 + x2) / 2 - Math.sin(angle) * offset * up, (y1 + y2) / 2 + Math.cos(angle) * offset * up, 0.08);
			plank.rotation.z = angle;
			g.add(plank);
		}
	}
	return g;
}
