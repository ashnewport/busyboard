import { mount } from 'svelte';
import { registerSW } from 'virtual:pwa-register';
import './app.css';
import App from './ui/App.svelte';

registerSW({ immediate: true });

// Older iOS ignores the viewport's no-zoom setting; its own pinch events can still be stopped.
for (const type of ['gesturestart', 'gesturechange']) document.addEventListener(type, (e) => e.preventDefault(), { passive: false });

mount(App, { target: document.getElementById('app')! });
