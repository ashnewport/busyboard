import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { board, type WidgetDef, type WidgetKind } from '../core/board.ts';
import { createModel, mat, type Model } from './widgets.ts';

const COLS = 4;
const CELL = 1.1;
const SIZE = COLS * CELL + 0.3;

/** Widgets that also respond to a drag, and in which direction. A tap works on all of them. */
const DRAG: Partial<Record<WidgetKind, 'x' | 'y' | 'any'>> = {
	bolt: 'x',
	buckle: 'x',
	abacus: 'x',
	zip: 'y',
	velcro: 'y',
	spinner: 'any',
	gears: 'any'
};
const DRAG_PX = 30;
const TAP_PX = 10;

export interface Board3D {
	set(id: string, state: number): void;
	dispose(): void;
}

/** Builds the 3D board in `container`. Throws if WebGL is unavailable. */
export function createBoard3D(
	container: HTMLElement,
	opts: { onPress: (def: WidgetDef) => void }
): Board3D {
	const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
	renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = THREE.PCFSoftShadowMap;
	const canvas = renderer.domElement;
	canvas.style.touchAction = 'none';
	container.append(canvas);

	const scene = new THREE.Scene();
	const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
	scene.add(new THREE.HemisphereLight('#ffffff', '#e9b872', 1.6));
	const sun = new THREE.DirectionalLight('#ffffff', 1.6);
	sun.position.set(-3, 5, 8);
	sun.castShadow = true;
	sun.shadow.mapSize.set(1024, 1024);
	Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 });
	scene.add(sun);

	// The board, with a frame and a screw in each corner.
	const wood = new THREE.Mesh(new THREE.BoxGeometry(SIZE, SIZE, 0.3), mat('#e9b872'));
	wood.position.z = -0.15;
	wood.receiveShadow = true;
	scene.add(wood);
	for (const [x, y] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
		const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 16), mat('#b9843f'));
		screw.rotation.x = Math.PI / 2;
		screw.position.set((x * (SIZE - 0.2)) / 2, (y * (SIZE - 0.2)) / 2, 0.02);
		scene.add(screw);
	}

	const models = new Map<string, Model>();
	const current = new Map(board.map((def) => [def.id, 0]));
	const hits: THREE.Object3D[] = [];
	board.forEach((def, i) => {
		const model = createModel(def);
		const col = i % COLS;
		const row = Math.floor(i / COLS);
		model.group.position.set((col - (COLS - 1) / 2) * CELL, ((COLS - 1) / 2 - row) * CELL, 0);
		model.group.userData.def = def;
		// An invisible square on the board's surface under each widget makes the whole cell easy to hit.
		// It sits flat on the board, so it lines up with its widget from every angle.
		const pad = new THREE.Mesh(new THREE.PlaneGeometry(CELL * 0.95, CELL * 0.95), new THREE.MeshBasicMaterial({ visible: false }));
		pad.position.z = 0.005;
		model.group.add(pad);
		hits.push(model.group);
		models.set(def.id, model);
		scene.add(model.group);
	});

	const controls = new OrbitControls(camera, canvas);
	Object.assign(controls, {
		enableZoom: false,
		enablePan: false,
		enableDamping: true,
		minAzimuthAngle: -0.5,
		maxAzimuthAngle: 0.5,
		minPolarAngle: Math.PI / 2 - 0.45,
		maxPolarAngle: Math.PI / 2 + 0.3
	});

	function fit() {
		const { clientWidth: w, clientHeight: h } = container;
		renderer.setSize(w, h);
		camera.aspect = w / h;
		const fov = THREE.MathUtils.degToRad(camera.fov);
		// Leave room for the tilt on wide screens; portrait phones need every pixel.
		const margin = camera.aspect < 1 ? 1.04 : 1.15;
		const distance = ((SIZE / 2) * margin) / Math.tan(fov / 2) / Math.min(1, camera.aspect);
		camera.position.setLength(distance);
		camera.updateProjectionMatrix();
	}
	camera.position.set(0, -0.6, 1).normalize();
	fit();
	const observer = new ResizeObserver(fit);
	observer.observe(container);

	// Pointer handling: a press on a widget taps or drags it; anywhere else tilts the board.
	const raycaster = new THREE.Raycaster();
	let gesture: { def: WidgetDef; x: number; y: number; done: boolean } | undefined;

	function widgetAt(e: PointerEvent): WidgetDef | undefined {
		const rect = canvas.getBoundingClientRect();
		const ndc = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
		raycaster.setFromCamera(ndc, camera);
		// The nearest hit is either a part of a widget or its pad; walk up to the widget it belongs to.
		let object: THREE.Object3D | null = raycaster.intersectObjects(hits, true)[0]?.object ?? null;
		while (object && !object.userData.def) object = object.parent;
		return object?.userData.def;
	}

	function down(e: PointerEvent) {
		const def = widgetAt(e);
		if (!def) return;
		controls.enabled = false;
		gesture = { def, x: e.clientX, y: e.clientY, done: false };
		canvas.setPointerCapture(e.pointerId);
	}

	function move(e: PointerEvent) {
		if (!gesture || gesture.done) return;
		const axis = DRAG[gesture.def.kind];
		const dx = Math.abs(e.clientX - gesture.x);
		const dy = Math.abs(e.clientY - gesture.y);
		const distance = axis === 'x' ? dx : axis === 'y' ? dy : Math.hypot(dx, dy);
		if (axis && distance > DRAG_PX) {
			gesture.done = true;
			opts.onPress(gesture.def);
		}
	}

	function up(e: PointerEvent) {
		if (gesture && !gesture.done && Math.hypot(e.clientX - gesture.x, e.clientY - gesture.y) < TAP_PX) {
			opts.onPress(gesture.def);
		}
		gesture = undefined;
		controls.enabled = true;
	}

	// Capture phase, so a press on a widget turns the orbit controls off before they see it.
	canvas.addEventListener('pointerdown', down, { capture: true });
	canvas.addEventListener('pointermove', move);
	canvas.addEventListener('pointerup', up);
	canvas.addEventListener('pointercancel', up);

	const clock = new THREE.Clock();
	renderer.setAnimationLoop(() => {
		const dt = Math.min(clock.getDelta(), 0.1);
		const t = clock.elapsedTime;
		for (const m of models.values()) m.update(dt, t);
		controls.update();
		renderer.render(scene, camera);
	});

	return {
		set(id, state) {
			// Only real changes reach a widget: some (the spinner, the bell) react to every update.
			if (current.get(id) === state) return;
			current.set(id, state);
			models.get(id)?.set(state);
		},
		dispose() {
			renderer.setAnimationLoop(null);
			observer.disconnect();
			controls.dispose();
			renderer.dispose();
			canvas.remove();
		}
	};
}
