// The shared 3D stage: renderer, a fixed camera, lights, the wooden board and pointer handling.
// Boards add their parts to `root`, whose front face is z = 0, and register what can be tapped.
import gsap from 'gsap';
import * as THREE from 'three';
import { track, type GestureKind, type Tracker } from '../core/gesture.ts';
import { palette } from '../core/palette.ts';
import { facet, mat, style } from './parts.ts';

export const BOARD_SIZE = 4.7;

export interface Handlers {
	/** Called when the thing is worked. */
	tap: () => void;
	/** How it is worked: a tap (the default), a slide, a drag round or a long press. */
	gesture?: GestureKind;
	/** For a tap: a drag this way counts too. */
	drag?: 'x' | 'y' | 'any';
	/** For things picked up and moved: called with points on a plane `height` in front of the board. */
	grab?: { height: number; start(): void; move(x: number, y: number): void; end(x: number, y: number): void };
}

export interface Stage {
	root: THREE.Group;
	/** Makes `object` and everything in it respond to taps. */
	interactive(object: THREE.Object3D, handlers: Handlers): void;
	/** Runs `fn` every frame with the time step and elapsed time in seconds. */
	onFrame(fn: (dt: number, t: number) => void): void;
	/** Keeps drawing while `fn` says something is still moving, such as a spinning fan. */
	keepAwake(fn: () => boolean): void;
	/** Starts drawing again for a few seconds; called for every touch, and when state changes. */
	wake(): void;
	/** Zoom level, 0 for the whole board. */
	readonly zoom: number;
	zoomBy(step: number): void;
	/** Moves the view by a fraction of what is on screen. */
	panBy(fx: number, fy: number): void;
	dispose(): void;
}

export const ZOOMS = [1, 1.5, 2.2];
const WAKE_MS = 4000;

/** Builds the stage in `container`. Throws if WebGL is unavailable. */
export function createStage(container: HTMLElement): Stage {
	const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
	// Sharp enough for a toy, and far cheaper than full resolution on 3× phone screens.
	renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
	renderer.shadowMap.enabled = true;
	const canvas = renderer.domElement;
	canvas.style.touchAction = 'none';
	container.append(canvas);

	const scene = new THREE.Scene();
	const lowpoly = style() === 'lowpoly';
	const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
	// A warm key light from the top left over a soft sky fill.
	scene.add(new THREE.HemisphereLight('#fff8ee', palette.wood, 1.5));
	const sun = new THREE.DirectionalLight('#ffeed6', 1.75);
	sun.position.set(-3, 5, 8);
	sun.castShadow = true;
	sun.shadow.mapSize.set(1024, 1024);
	Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 });
	scene.add(sun);

	// The board, with a screw in each corner.
	const wood = new THREE.Mesh(new THREE.BoxGeometry(BOARD_SIZE, BOARD_SIZE, 0.3), mat(palette.wood));
	wood.position.z = -0.15;
	wood.receiveShadow = true;
	scene.add(wood);
	for (const [x, y] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
		const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 16), mat(palette.woodLip));
		screw.rotation.x = Math.PI / 2;
		screw.position.set((x * (BOARD_SIZE - 0.2)) / 2, (y * (BOARD_SIZE - 0.2)) / 2, 0.02);
		scene.add(screw);
	}

	// A soft contact shadow behind the board, so it rests on the page instead of floating. It is a
	// blurred texture, not a shadow map, so it costs nothing per frame.
	const blur = document.createElement('canvas');
	blur.width = blur.height = 128;
	const g = blur.getContext('2d')!;
	// A radial fade that reaches fully clear well inside the edge, so no outline shows.
	const fade = g.createRadialGradient(64, 64, 0, 64, 64, 60);
	fade.addColorStop(0, 'rgb(46 42 59 / 0.45)');
	fade.addColorStop(0.5, 'rgb(46 42 59 / 0.3)');
	fade.addColorStop(0.85, 'rgb(46 42 59 / 0)');
	g.fillStyle = fade;
	g.fillRect(0, 0, 128, 128);
	// Premultiplied, or the clear edges draw as a pale box over the transparent page.
	const shadowMap = new THREE.CanvasTexture(blur);
	shadowMap.premultiplyAlpha = true;
	const contact = new THREE.Mesh(
		new THREE.PlaneGeometry(BOARD_SIZE * 1.4, BOARD_SIZE * 1.4),
		new THREE.MeshBasicMaterial({ map: shadowMap, transparent: true, premultipliedAlpha: true, depthWrite: false })
	);
	contact.position.set(0.1, -0.05, -0.6);
	scene.add(contact);

	const root = new THREE.Group();
	scene.add(root);

	// A fixed view from a little below, aimed under the centre so the board clears the picker.
	// Zooming moves the camera closer; panning slides where it looks, within the board.
	const home = new THREE.Vector3(0, -0.2, 0);
	const target = home.clone();
	// Less tilt on a tall screen, so the board stands taller in the space it has.
	const direction = new THREE.Vector3(0, -0.35, 1).normalize();
	const tallDirection = new THREE.Vector3(0, -0.18, 1).normalize();
	let view = direction;
	let zoom = 0;
	let distance = 10;

	function clampTarget() {
		const reach = (BOARD_SIZE / 2) * (1 - 1 / ZOOMS[zoom]);
		target.x = THREE.MathUtils.clamp(target.x, home.x - reach, home.x + reach);
		target.y = THREE.MathUtils.clamp(target.y, home.y - reach, home.y + reach);
	}

	function place() {
		clampTarget();
		camera.position.copy(view).multiplyScalar(distance / ZOOMS[zoom]).add(target);
		camera.lookAt(target);
		wake();
	}

	function fit() {
		const { clientWidth: w, clientHeight: h } = container;
		renderer.setSize(w, h);
		camera.aspect = w / h;
		view = camera.aspect < 0.8 ? tallDirection : direction;
		const fov = THREE.MathUtils.degToRad(camera.fov);
		const margin = camera.aspect < 1 ? 1.04 : 1.18;
		distance = ((BOARD_SIZE / 2) * margin) / Math.tan(fov / 2) / Math.min(1, camera.aspect);
		camera.updateProjectionMatrix();
		place();
	}

	/** World units per screen pixel at the board, for dragging the view. */
	function unitsPerPixel() {
		const fov = THREE.MathUtils.degToRad(camera.fov);
		return (2 * (distance / ZOOMS[zoom]) * Math.tan(fov / 2)) / container.clientHeight;
	}

	// Drawing only while something moves saves the battery: the loop stops when all is still.
	const frames: ((dt: number, t: number) => void)[] = [];
	const busy: (() => boolean)[] = [];
	const timer = new THREE.Timer();
	let awakeUntil = 0;
	let running = false;

	function wake() {
		awakeUntil = Math.max(awakeUntil, performance.now() + WAKE_MS);
		if (running) return;
		running = true;
		timer.update();
		renderer.setAnimationLoop(loop);
	}

	function loop() {
		timer.update();
		const dt = Math.min(timer.getDelta(), 0.1);
		for (const fn of frames) fn(dt, timer.getElapsed());
		// Low-poly: facet anything new before it is first drawn (boards add parts as they build).
		if (lowpoly) facet(scene);
		renderer.render(scene, camera);
		const now = performance.now();
		if (gsap.globalTimeline.getChildren(false).length || busy.some((fn) => fn())) awakeUntil = Math.max(awakeUntil, now + 500);
		if (now > awakeUntil) {
			running = false;
			renderer.setAnimationLoop(null);
		}
	}

	fit();
	const observer = new ResizeObserver(fit);
	observer.observe(container);

	// Pointer handling: a press on something interactive starts a gesture on it.
	const targets: THREE.Object3D[] = [];
	const raycaster = new THREE.Raycaster();
	let gesture: Tracker | undefined;
	let grabbing: Handlers['grab'];
	let panning: { x: number; y: number } | undefined;
	const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1));
	const hit = new THREE.Vector3();

	function aim(e: PointerEvent) {
		const rect = canvas.getBoundingClientRect();
		raycaster.setFromCamera(new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1), camera);
	}

	/** Where the pointer meets the plane `height` in front of the board. */
	function onPlane(e: PointerEvent, height: number): THREE.Vector3 {
		aim(e);
		plane.constant = -height;
		return raycaster.ray.intersectPlane(plane, hit) ?? hit;
	}

	function handlersAt(e: PointerEvent): Handlers | undefined {
		aim(e);
		// The nearest hit may be any part of an object; walk up to the one with handlers.
		let object: THREE.Object3D | null = raycaster.intersectObjects(targets, true)[0]?.object ?? null;
		while (object && !object.userData.handlers) object = object.parent;
		return object?.userData.handlers;
	}

	function down(e: PointerEvent) {
		wake();
		if (gesture || grabbing || panning) return;
		const handlers = handlersAt(e);
		canvas.setPointerCapture(e.pointerId);
		// A drag on bare board moves the view, once zoomed in.
		if (!handlers) {
			if (zoom) panning = { x: e.clientX, y: e.clientY };
			return;
		}
		if (handlers.grab) {
			grabbing = handlers.grab;
			grabbing.start();
			return;
		}
		gesture = track(e.clientX, e.clientY, handlers.gesture ?? 'tap', handlers.tap, handlers.drag);
	}

	function move(e: PointerEvent) {
		if (!gesture && !grabbing && !panning) return;
		wake();
		if (panning) {
			const k = unitsPerPixel();
			target.x -= (e.clientX - panning.x) * k;
			target.y += (e.clientY - panning.y) * k;
			panning = { x: e.clientX, y: e.clientY };
			place();
		}
		gesture?.move(e.clientX, e.clientY);
		if (grabbing) {
			const p = onPlane(e, grabbing.height);
			grabbing.move(p.x, p.y);
		}
	}

	function up(e: PointerEvent) {
		panning = undefined;
		gesture?.up(e.clientX, e.clientY);
		gesture = undefined;
		if (grabbing) {
			const p = onPlane(e, grabbing.height);
			grabbing.end(p.x, p.y);
			grabbing = undefined;
		}
	}

	canvas.addEventListener('pointerdown', down);
	canvas.addEventListener('pointermove', move);
	canvas.addEventListener('pointerup', up);
	canvas.addEventListener('pointercancel', up);

	return {
		root,
		interactive(object, handlers) {
			object.userData.handlers = handlers;
			targets.push(object);
		},
		onFrame: (fn) => {
			frames.push(fn);
			wake();
		},
		keepAwake: (fn) => busy.push(fn),
		wake,
		get zoom() {
			return zoom;
		},
		zoomBy(step) {
			zoom = THREE.MathUtils.clamp(zoom + step, 0, ZOOMS.length - 1);
			place();
		},
		panBy(fx, fy) {
			const k = unitsPerPixel();
			const from = { x: target.x, y: target.y };
			const to = { x: target.x + fx * container.clientWidth * k, y: target.y + fy * container.clientHeight * k };
			gsap.to(from, { ...to, duration: 0.35, ease: 'power2.out', onUpdate: () => (target.set(from.x, from.y, 0), place()) });
		},
		dispose() {
			running = false;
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
