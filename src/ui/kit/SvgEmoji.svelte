<script lang="ts">
	import { emojiUrl } from '../../core/emoji.ts';

	// Bundled emoji art inside an SVG scene, centred on (x, y) and `size` across.
	let { char, x = 0, y = 0, size }: { char: string; x?: number; y?: number; size: number } = $props();
</script>

<image href={emojiUrl(char)} x={x - size / 2} y={y - size / 2} width={size} height={size} />
