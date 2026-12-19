// The 3D shape sorter: a box front with six holes cut in it, and six chunky shapes to pick up and
// post through the matching hole.
import { palette } from '../core/palette.ts';
import gsap from 'gsap';
import * as THREE from 'three';
import { holeAt, SHAPES, shuffle, type Shape } from '../core/sorter.ts';
import { DARK, mat, mesh } from './parts.ts';
import type { Stage } from './stage.ts';

const HOLE_R = 0.38;
const SHAPE_R = 0.32;
const PANEL = { x: 0, y: 0.95, w: 4.1, h: 2.0, depth: 0.4 };
const LIFT = PANEL.depth + 0.2;
const COLS = [-1.3, 0, 1.3];
const HOLE_ROWS = [1.42, 0.48];
const TRAY_ROWS = [-0.65, -1.6];

export interface SorterCallbacks {
	sound(id: string): void;
	celebrate(kind: 'pop'): void;
	/** Every shape is in; the page shows the finish overlay and starts a new round. */
	finish(): void;
	/** Reports each round's holes, left to right and top to bottom, for the page's buttons. */
	onRound?(order: Shape[]): void;
}

export interface Sorter3D {
	/** Posts a shape into its hole, as a drag would; for keyboards. */
	post(id: string): void;
}

const outline = (shape: Shape, r: number) => shape.points.map(([x, y]) => new THREE.Vector2(x * r, y * r));

export function buildSorter(stage: Stage, cb: SorterCallbacks): Sorter3D {
	const { root } = stage;

	// The dark inside of the box shows through the holes.
	const inside = mesh(new THREE.PlaneGeometry(PANEL.w - 0.1, PANEL.h - 0.1), mat(DARK), PANEL.x, PANEL.y, 0.004);
	root.add(inside);
	let panel: THREE.Mesh | undefined;
	let holes: { x: number; y: number; shape: Shape }[] = [];

	function cutPanel(order: Shape[]) {
		if (panel) {
			root.remove(panel);
			panel.geometry.dispose();
		}
		const front = new THREE.Shape();
		const { w, h } = PANEL;
		front.moveTo(-w / 2, -h / 2).lineTo(w / 2, -h / 2).lineTo(w / 2, h / 2).lineTo(-w / 2, h / 2).closePath();
		holes = order.map((shape, i) => ({ shape, x: COLS[i % 3], y: HOLE_ROWS[Math.floor(i / 3)] }));
		for (const hole of holes) {
			front.holes.push(new THREE.Path(outline(hole.shape, HOLE_R).map((p) => p.add(new THREE.Vector2(hole.x - PANEL.x, hole.y - PANEL.y)))));
		}
		const geo = new THREE.ExtrudeGeometry(front, { depth: PANEL.depth, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2, curveSegments: 4 });
		panel = mesh(geo, mat(palette.tangerine), PANEL.x, PANEL.y, 0);
		root.add(panel);
	}

	// The shapes, made once and moved home each round.
	const pieces = SHAPES.map((shape) => {
		const geo = new THREE.ExtrudeGeometry(new THREE.Shape(outline(shape, SHAPE_R)), { depth: 0.28, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.05, bevelSegments: 3 });
		const m = mesh(geo, mat(shape.color));
		root.add(m);
		const piece = { shape, mesh: m, home: new THREE.Vector2(), placed: false };
		stage.interactive(m, {
			tap: () => {},
			grab: {
				height: LIFT,
				start() {
					if (piece.placed) return;
					gsap.killTweensOf([m.position, m.scale]);
					gsap.to(m.position, { z: LIFT, duration: 0.2, ease: 'power2.out' });
					gsap.to(m.scale, { x: 1.12, y: 1.12, z: 1.12, duration: 0.2 });
					cb.sound('click-high');
				},
				move(x, y) {
					if (!piece.placed) m.position.set(x, y, m.position.z);
				},
				end(x, y) {
					if (piece.placed) return;
					gsap.to(m.scale, { x: 1, y: 1, z: 1, duration: 0.2 });
					const hole = holeAt(holes, x, y, HOLE_R * 1.3);
					if (hole?.shape === shape) post(piece);
					else {
						if (hole) {
							cb.sound('boing');
							gsap.fromTo(m.rotation, { z: 0.25 }, { z: 0, duration: 0.6, ease: 'elastic.out(1.5, 0.2)' });
						}
						gsap.to(m.position, { x: piece.home.x, y: piece.home.y, z: 0, duration: 0.6, ease: 'back.out(1.6)' });
					}
				}
			}
		});
		return piece;
	});

	function post(piece: (typeof pieces)[number]) {
		const hole = holes.find((h) => h.shape === piece.shape)!;
		piece.placed = true;
		const { position, scale } = piece.mesh;
		gsap.killTweensOf([position, scale]);
		gsap.timeline()
			.to(position, { x: hole.x, y: hole.y, z: LIFT, duration: 0.2, ease: 'power2.out' })
			.to(position, { z: -0.5, duration: 0.45, ease: 'power2.in' })
			.add(() => {
				piece.mesh.visible = false;
				cb.sound('pop');
				cb.celebrate('pop');
				if (pieces.every((p) => p.placed)) cb.finish();
			});
		cb.sound('xylophone');
	}

	function round() {
		const order = shuffle(SHAPES);
		cutPanel(order);
		cb.onRound?.(order);
		shuffle(pieces).forEach((piece, i) => {
			piece.placed = false;
			piece.home.set(COLS[i % 3], TRAY_ROWS[Math.floor(i / 3)]);
			const m = piece.mesh;
			m.visible = true;
			m.rotation.z = 0;
			m.position.set(piece.home.x, piece.home.y, 0);
			gsap.fromTo(m.scale, { x: 0.01, y: 0.01, z: 0.01 }, { x: 1, y: 1, z: 1, duration: 0.5, delay: i * 0.06, ease: 'back.out(2)' });
		});
	}
	round();

	return {
		post(id) {
			const piece = pieces.find((p) => p.shape.id === id && !p.placed);
			if (piece) post(piece);
		}
	};
}
