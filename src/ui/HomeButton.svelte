<script lang="ts">
	// Home, or back to a game's own menu when `href` says so.
	let { href = '#/' }: { href?: string } = $props();
</script>

<a {href} aria-label={href === '#/' ? 'Home' : 'Back'}>{href === '#/' ? '🏠' : '⬅️'}</a>

<style>
	a {
		position: fixed;
		top: max(12px, env(safe-area-inset-top));
		left: max(12px, env(safe-area-inset-left));
		z-index: 10;
		display: grid;
		place-items: center;
		width: 72px;
		height: 72px;
		border-radius: 50%;
		background: #fff;
		box-shadow: 0 4px 0 #0002;
		font-size: 40px;
		text-decoration: none;
	}

	a:active {
		transform: translateY(3px);
		box-shadow: 0 1px 0 #0002;
	}
</style>
