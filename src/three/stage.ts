// The shared 3D stage: renderer, a fixed camera, lights, the wooden board and pointer handling.
// Boards add their parts to `root`, whose front face is z = 0, and register what can be tapped.
import * as THREE from 'three';
import { track, type GestureKind, type Tracker } from '../core/gesture.ts';
import { mat } from './parts.ts';

export const BOARD_SIZE = 4.7;

export interface Handlers {
	/** Called when the thing is worked. */
	tap: () => void;
	/** How it is worked: a tap (the default), a slide, a drag round or a long press. */
	gesture?: GestureKind;
	/** For a tap: a drag this way counts too. */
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

	// A fixed view from a little below, aimed under the centre so the board clears the picker.
	const target = new THREE.Vector3(0, -0.2, 0);
	const direction = new THREE.Vector3(0, -0.35, 1).normalize();

	function fit() {
		const { clientWidth: w, clientHeight: h } = container;
		renderer.setSize(w, h);
		camera.aspect = w / h;
		const fov = THREE.MathUtils.degToRad(camera.fov);
		const margin = camera.aspect < 1 ? 1.04 : 1.18;
		const distance = ((BOARD_SIZE / 2) * margin) / Math.tan(fov / 2) / Math.min(1, camera.aspect);
		camera.position.copy(direction).multiplyScalar(distance).add(target);
		camera.lookAt(target);
		camera.updateProjectionMatrix();
	}
	fit();
	const observer = new ResizeObserver(fit);
	observer.observe(container);

	// Pointer handling: a press on something interactive starts a gesture on it.
	const targets: THREE.Object3D[] = [];
	const raycaster = new THREE.Raycaster();
	let gesture: Tracker | undefined;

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
		if (!handlers || gesture) return;
		gesture = track(e.clientX, e.clientY, handlers.gesture ?? 'tap', handlers.tap, handlers.drag);
		canvas.setPointerCapture(e.pointerId);
	}

	function up(e: PointerEvent) {
		gesture?.up(e.clientX, e.clientY);
		gesture = undefined;
	}

	canvas.addEventListener('pointerdown', down);
	canvas.addEventListener('pointermove', (e) => gesture?.move(e.clientX, e.clientY));
	canvas.addEventListener('pointerup', up);
	canvas.addEventListener('pointercancel', () => (gesture?.cancel(), (gesture = undefined)));

	const frames: ((dt: number, t: number) => void)[] = [];
	const timer = new THREE.Timer();
	renderer.setAnimationLoop(() => {
		timer.update();
		const dt = Math.min(timer.getDelta(), 0.1);
		for (const fn of frames) fn(dt, timer.getElapsed());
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
