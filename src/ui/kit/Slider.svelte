<script lang="ts">
	// A chunky slider for grown-up settings. A real range input underneath, so keyboards and screen
	// readers work as usual; only its look is custom.
	let {
		label,
		value,
		oninput,
		min = 0,
		max = 1,
		step = 0.05,
		disabled = false
	}: { label: string; value: number; oninput: (v: number) => void; min?: number; max?: number; step?: number; disabled?: boolean } = $props();
</script>

<input
	type="range"
	aria-label={label}
	{min}
	{max}
	{step}
	{value}
	{disabled}
	style:--fill="{((value - min) / (max - min)) * 100}%"
	oninput={(e) => oninput(e.currentTarget.valueAsNumber)}
/>

<style>
	input {
		width: 100%;
		height: var(--hit-parent);
		margin: 0;
		background: none;
		appearance: none;
		cursor: pointer;
	}

	input:disabled {
		opacity: 0.4;
	}

	input::-webkit-slider-runnable-track {
		height: 14px;
		border-radius: var(--r-pill);
		background: linear-gradient(to right, var(--accent) var(--fill), var(--bg-deep) var(--fill));
		box-shadow: var(--well);
	}

	input::-moz-range-track {
		height: 14px;
		border-radius: var(--r-pill);
		background: linear-gradient(to right, var(--accent) var(--fill), var(--bg-deep) var(--fill));
		box-shadow: var(--well);
	}

	input::-webkit-slider-thumb {
		width: 34px;
		height: 34px;
		margin-top: -10px;
		border: 4px solid var(--surface);
		border-radius: 50%;
		background: var(--accent);
		box-shadow: var(--shadow-2);
		appearance: none;
	}

	input::-moz-range-thumb {
		width: 26px;
		height: 26px;
		border: 4px solid var(--surface);
		border-radius: 50%;
		background: var(--accent);
		box-shadow: var(--shadow-2);
	}
</style>
