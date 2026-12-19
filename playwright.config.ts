import { defineConfig } from '@playwright/test';

export default defineConfig({
	testDir: 'tests/e2e',
	fullyParallel: false,
	workers: 1,
	reporter: 'line',
	use: {
		// Tests run against the production build, because the service worker only exists there.
		baseURL: 'http://localhost:4178',
		launchOptions: {
			executablePath: process.env.CHROME_PATH,
			// Software WebGL, so the 3D board renders on machines without a GPU.
			args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
		}
	},
	webServer: {
		command: 'pnpm build && pnpm exec vite preview --port 4178 --strictPort',
		url: 'http://localhost:4178',
		reuseExistingServer: true
	}
});
