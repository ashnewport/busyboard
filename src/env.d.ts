declare module '*.svelte' {
	import type { Component } from 'svelte';
	const component: Component;
	export default component;
}

/** The app's version, from package.json. */
declare const __APP_VERSION__: string;
