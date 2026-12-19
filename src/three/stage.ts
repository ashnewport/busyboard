// The shared 3D stage: renderer, camera, lights, the wooden board, tilt controls and pointer handling.
// Boards add their parts to `root`, whose front face is z = 0, and register what can be tapped.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { mat } from './parts.ts';

export const BOARD_SIZE = 4.7;

export interface Handlers {
	tap: () => void;
	/** Also counts a drag in this direction as a tap. */
	drag?: 'x' | 'y' | 'any';
}

export interface Stage {
	root: THREE.Group;
	/** Makes `object` and everything in it respond to taps. */
	interactive(object: THREE.Object3D, handlers: Handlers): void;
	/** Runs `fn` every frame with the time step and elapsed time in seconds. */
	onFrame(fn: (dt: number, t: number) => void): void;
	dispose(): void;
}

const DRAG_PX = 30;
const TAP_PX = 10;

/** Builds the stage in `container`. Throws if WebGL is unavailable. */
export function createStage(container: HTMLElement): Stage {
	const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
	renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
	renderer.shadowMap.enabled = true;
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

	// The board, with a screw in each corner.
	const wood = new THREE.Mesh(new THREE.BoxGeometry(BOARD_SIZE, BOARD_SIZE, 0.3), mat('#e9b872'));
	wood.position.z = -0.15;
	wood.receiveShadow = true;
	scene.add(wood);
	for (const [x, y] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
		const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 16), mat('#b9843f'));
		screw.rotation.x = Math.PI / 2;
		screw.position.set((x * (BOARD_SIZE - 0.2)) / 2, (y * (BOARD_SIZE - 0.2)) / 2, 0.02);
		scene.add(screw);
	}

	const root = new THREE.Group();
	scene.add(root);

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
	// Aim a little below the centre, so the board sits clear of the board picker at the bottom.
	controls.target.set(0, -0.2, 0);

	function fit() {
		const { clientWidth: w, clientHeight: h } = container;
		renderer.setSize(w, h);
		camera.aspect = w / h;
		const fov = THREE.MathUtils.degToRad(camera.fov);
		// Leave room for the tilt on wide screens; portrait phones need every pixel.
		const margin = camera.aspect < 1 ? 1.04 : 1.15;
		const distance = ((BOARD_SIZE / 2) * margin) / Math.tan(fov / 2) / Math.min(1, camera.aspect);
		const offset = camera.position.clone().sub(controls.target).setLength(distance);
		camera.position.copy(controls.target).add(offset);
		camera.updateProjectionMatrix();
	}
	camera.position.set(0, -0.6, 1).normalize().add(controls.target);
	fit();
	const observer = new ResizeObserver(fit);
	observer.observe(container);

	// Pointer handling: a press on something interactive taps or drags it; anywhere else tilts the board.
	const targets: THREE.Object3D[] = [];
	const raycaster = new THREE.Raycaster();
	let gesture: { handlers: Handlers; x: number; y: number; done: boolean } | undefined;

	function handlersAt(e: PointerEvent): Handlers | undefined {
		const rect = canvas.getBoundingClientRect();
		const ndc = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
		raycaster.setFromCamera(ndc, camera);
		// The nearest hit may be any part of an object; walk up to the one with handlers.
		let object: THREE.Object3D | null = raycaster.intersectObjects(targets, true)[0]?.object ?? null;
		while (object && !object.userData.handlers) object = object.parent;
		return object?.userData.handlers;
	}

	function down(e: PointerEvent) {
		const handlers = handlersAt(e);
		if (!handlers) return;
		controls.enabled = false;
		gesture = { handlers, x: e.clientX, y: e.clientY, done: false };
		canvas.setPointerCapture(e.pointerId);
	}

	function move(e: PointerEvent) {
		if (!gesture || gesture.done) return;
		const axis = gesture.handlers.drag;
		const dx = Math.abs(e.clientX - gesture.x);
		const dy = Math.abs(e.clientY - gesture.y);
		const distance = axis === 'x' ? dx : axis === 'y' ? dy : Math.hypot(dx, dy);
		if (axis && distance > DRAG_PX) {
			gesture.done = true;
			gesture.handlers.tap();
		}
	}

	function up(e: PointerEvent) {
		if (gesture && !gesture.done && Math.hypot(e.clientX - gesture.x, e.clientY - gesture.y) < TAP_PX) gesture.handlers.tap();
		gesture = undefined;
		controls.enabled = true;
	}

	// Capture phase, so a press on something interactive turns the orbit controls off before they see it.
	canvas.addEventListener('pointerdown', down, { capture: true });
	canvas.addEventListener('pointermove', move);
	canvas.addEventListener('pointerup', up);
	canvas.addEventListener('pointercancel', up);

	const frames: ((dt: number, t: number) => void)[] = [];
	const timer = new THREE.Timer();
	renderer.setAnimationLoop(() => {
		timer.update();
		const dt = Math.min(timer.getDelta(), 0.1);
		for (const fn of frames) fn(dt, timer.getElapsed());
		controls.update();
		renderer.render(scene, camera);
	});

	return {
		root,
		interactive(object, handlers) {
			object.userData.handlers = handlers;
			targets.push(object);
		},
		onFrame: (fn) => frames.push(fn),
		dispose() {
			renderer.setAnimationLoop(null);
			observer.disconnect();
			controls.dispose();
			renderer.dispose();
			renderer.forceContextLoss();
			canvas.remove();
		}
	};
}

/** An invisible square lying on the board, so a whole area is easy to hit and lines up from every angle. */
export function pad(w: number, h: number): THREE.Mesh {
	const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ visible: false }));
	m.position.z = 0.005;
	return m;
}
