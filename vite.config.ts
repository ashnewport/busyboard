import { svelte } from '@sveltejs/vite-plugin-svelte';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';
import pkg from './package.json' with { type: 'json' };

export default defineConfig({
	base: './',
	define: { __APP_VERSION__: JSON.stringify(pkg.version) },
	plugins: [
		svelte(),
		VitePWA({
			registerType: 'autoUpdate',
			includeAssets: ['icons/*.png', 'icons/*.svg'],
			manifest: {
				name: 'Busyboard',
				short_name: 'Busyboard',
				description: 'A digital busy board and soundboard for small children.',
				start_url: './',
				scope: './',
				display: 'standalone',
				orientation: 'any',
				background_color: '#fbf5ec',
				theme_color: '#f7963f',
				icons: [
					{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
					{ src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
					{ src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
				]
			},
			workbox: {
				// Everything is precached so the app works offline after the first load.
				globPatterns: ['**/*.{js,css,html,svg,png,mp3,ogg,webp,woff2}']
			}
		})
	],
	test: {
		include: ['tests/*.test.ts'],
		environment: 'node'
	}
});
