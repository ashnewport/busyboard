import gsap from 'gsap';

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A quick squash and stretch, for anything that is tapped. */
export function squash(el: Element) {
	if (reduced()) return;
	gsap.fromTo(el, { scaleX: 1.12, scaleY: 0.88 }, { scaleX: 1, scaleY: 1, duration: 0.6, ease: 'elastic.out(1.1, 0.35)', overwrite: true });
}

/** Svelte action: children pop in one after another when the element mounts. */
export function popIn(el: HTMLElement) {
	if (reduced()) return;
	gsap.from(el.children, { scale: 0.6, opacity: 0, y: 30, duration: 0.5, ease: 'back.out(1.8)', stagger: 0.04, clearProps: 'transform,opacity' });
}
