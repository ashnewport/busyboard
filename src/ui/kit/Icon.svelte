<script lang="ts" module>
	// Chrome icons: one rounded line style, drawn in the current text colour. Toys and content use
	// the bundled emoji art instead.
	const PATHS = {
		home: 'M4 11.5 12 4.5l8 7M6.5 9.5V19a1 1 0 0 0 1 1H10v-5h4v5h2.5a1 1 0 0 0 1-1V9.5',
		back: 'M14.5 5.5 8 12l6.5 6.5',
		restart: 'M5 12a7 7 0 1 0 2.05-4.95M5 4.5V8h3.5',
		plus: 'M12 5.5v13M5.5 12h13',
		minus: 'M5.5 12h13',
		up: 'M6 14.5 12 8.5l6 6',
		down: 'M6 9.5 12 15.5l6-6',
		left: 'M14.5 6 8.5 12l6 6',
		right: 'M9.5 6l6 6-6 6',
		settings:
			'M12 8.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4ZM10.4 3.5h3.2l.5 2.4 1.7 1 2.3-.8 1.6 2.8-1.8 1.6v2l1.8 1.6-1.6 2.8-2.3-.8-1.7 1-.5 2.4h-3.2l-.5-2.4-1.7-1-2.3.8-1.6-2.8L5.1 13v-2L3.3 9.4l1.6-2.8 2.3.8 1.7-1Z',
		flat: 'M5 5h14v14H5Z',
		cube: 'M12 3.5 19.5 7.5v9L12 20.5 4.5 16.5v-9ZM4.5 7.5 12 11.5l7.5-4M12 11.5v9',
		bulb: 'M9 17.5h6M10 20.5h4M12 3.5a5.5 5.5 0 0 0-3.3 9.9c.5.4.8 1 .8 1.6v.5h5v-.5c0-.6.3-1.2.8-1.6A5.5 5.5 0 0 0 12 3.5Z',
		close: 'M6.5 6.5l11 11M17.5 6.5l-11 11',
		speaker: 'M4.5 9.5h3l4-3.5v12l-4-3.5h-3ZM15 9a4 4 0 0 1 0 6M17.5 6.5a7.5 7.5 0 0 1 0 11'
	} as const;

	export type IconName = keyof typeof PATHS | `grid${2 | 3 | 4}`;
</script>

<script lang="ts">
	let { name, size = 32 }: { name: IconName; size?: number } = $props();

	// grid2..grid4: a picture cut into n × n pieces.
	const grid = $derived(name.startsWith('grid') ? Number(name.slice(4)) : 0);
	const cuts = $derived(
		Array.from({ length: grid - 1 }, (_, i) => {
			const at = 4.5 + ((i + 1) * 15) / grid;
			return `M${at} 4.5v15M4.5 ${at}h15`;
		}).join('')
	);
</script>

<svg class="icon" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
	{#if grid}
		<rect x="4.5" y="4.5" width="15" height="15" rx="2.5" />
		<path d={cuts} />
	{:else}
		<path d={PATHS[name as keyof typeof PATHS]} />
	{/if}
</svg>

<style>
	.icon {
		display: block;
		flex: none;
		fill: none;
		stroke: currentColor;
		stroke-width: 2.4;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
</style>
