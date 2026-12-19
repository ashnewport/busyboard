<script lang="ts">
	import { onMount } from 'svelte';
	import { play } from '../audio/engine.ts';
	import { best, canvasGame, emoji, type CanvasGame } from './canvasGame.ts';
	import { burst, party } from './confetti.ts';
	import HomeButton from './HomeButton.svelte';
	import { BOSS_HP, collect, drop, HEARTS, nextBoss, POWER_UPS, type PowerUp } from '../core/jets.ts';
	import { buzz } from './state.svelte.ts';

	// Dino Jets: a side-scrolling shooter. Drag to fly; the jet fires by itself. Dinosaurs come
	// from the right, on the ground and in the air, and pop into stars when hit. Three hearts.

	let canvas: HTMLCanvasElement;
	let score = $state(0);
	let hearts = $state(HEARTS);
	let over = $state(false);
	let top = $state(best('jets'));
	// Shown in the HUD, so these are reactive; they change only now and then. The power-up timers
	// tick every frame, so they are plain numbers, with on/off flags for the HUD.
	let shield = $state(false);
	let bossHp = $state(0);
	let tripleOn = $state(false);
	let rapidOn = $state(false);
	let triple = 0;
	let rapid = 0;

	type Kind = 'trex' | 'sauropod' | 'ptero';
	interface Dino {
		kind: Kind;
		x: number;
		y: number;
		vx: number;
		phase: number;
		hp: number;
		hit: number;
	}
	interface Shot {
		x: number;
		y: number;
		vy: number;
	}
	interface Bubble {
		kind: PowerUp;
		x: number;
		y: number;
		phase: number;
	}
	interface Boss {
		x: number;
		y: number;
		phase: number;
		throwIn: number;
		hit: number;
	}
	interface Rock {
		x: number;
		y: number;
		vx: number;
		vy: number;
		spin: number;
	}
	interface Spark {
		x: number;
		y: number;
		vx: number;
		vy: number;
		life: number;
	}

	// Per-frame state is plain data: no reactivity cost in the game loop.
	let jet = { x: 0, y: 0, tx: 0, ty: 0, hurt: 0 };
	let dinos: Dino[] = [];
	let shots: Shot[] = [];
	let sparks: Spark[] = [];
	let bubbles: Bubble[] = [];
	let rocks: Rock[] = [];
	let boss: Boss | undefined;
	let bossAt = nextBoss(0);
	let fireIn = 0;
	let spawnIn = 1;
	let elapsed = 0;
	let scroll = 0;
	const clouds = Array.from({ length: 6 }, (_, i) => ({ x: i / 6 + Math.random() * 0.1, y: 0.08 + Math.random() * 0.35, s: 0.6 + Math.random() * 0.6 }));

	function reset(g?: CanvasGame) {
		dinos = [];
		shots = [];
		sparks = [];
		bubbles = [];
		rocks = [];
		boss = undefined;
		bossHp = 0;
		bossAt = nextBoss(0);
		triple = rapid = 0;
		tripleOn = rapidOn = false;
		shield = false;
		score = 0;
		hearts = HEARTS;
		over = false;
		elapsed = 0;
		spawnIn = 1;
		if (g) {
			jet.x = jet.tx = g.width * 0.2;
			jet.y = jet.ty = g.height * 0.45;
		}
	}

	function poof(x: number, y: number, n = 10) {
		for (let i = 0; i < n; i++) {
			const a = Math.random() * Math.PI * 2;
			const v = 80 + Math.random() * 160;
			sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.6 + Math.random() * 0.3 });
		}
	}

	function step(dt: number, g: CanvasGame) {
		const { ctx, width: w, height: h } = g;
		const u = Math.max(28, Math.min(w, h) * 0.075); // one sprite size
		const ground = h - u * 1.2;
		if (!over) elapsed += dt;
		const pace = Math.min(1, elapsed / 120);
		scroll += dt * (60 + pace * 80);

		// The jet eases towards the finger.
		jet.x += (jet.tx - jet.x) * Math.min(1, dt * 10);
		jet.y += (jet.ty - jet.y) * Math.min(1, dt * 10);
		jet.x = Math.min(w * 0.7, Math.max(u, jet.x));
		jet.y = Math.min(ground - u * 0.5, Math.max(u * 1.6, jet.y));
		jet.hurt = Math.max(0, jet.hurt - dt);
		triple = Math.max(0, triple - dt);
		rapid = Math.max(0, rapid - dt);
		if (tripleOn !== triple > 0) tripleOn = triple > 0;
		if (rapidOn !== rapid > 0) rapidOn = rapid > 0;

		if (!over && dt > 0) {
			fireIn -= dt;
			if (fireIn <= 0) {
				fireIn = rapid ? 0.13 : 0.28;
				shots.push({ x: jet.x + u * 0.7, y: jet.y, vy: 0 });
				if (triple) shots.push({ x: jet.x + u * 0.6, y: jet.y, vy: -160 }, { x: jet.x + u * 0.6, y: jet.y, vy: 160 });
				void play('pew');
			}
			// The boss stomps in every 30 points; other dinosaurs wait while it is here.
			if (!boss && score >= bossAt && !dinos.length) {
				boss = { x: w + u * 2, y: ground - u * 1.6, phase: 0, throwIn: 2, hit: 0 };
				bossHp = BOSS_HP;
				void play('drum');
				buzz();
			}
			spawnIn -= dt;
			if (spawnIn <= 0 && !boss && score < bossAt) {
				spawnIn = 1.6 - pace * 0.9 + Math.random() * 0.5;
				const r = Math.random();
				const kind: Kind = r < 0.45 ? 'ptero' : r < 0.8 ? 'trex' : 'sauropod';
				const air = kind === 'ptero';
				dinos.push({
					kind,
					x: w + u,
					y: air ? u * 1.8 + Math.random() * (ground - u * 3.2) : ground - (kind === 'sauropod' ? u * 0.6 : u * 0.45),
					vx: (air ? 150 : 110) * (1 + pace * 0.8) * (w / 800 + 0.5),
					phase: Math.random() * 6,
					hp: kind === 'sauropod' ? 3 : 1,
					hit: 0
				});
			}
		}

		for (const s of shots) {
			s.x += 700 * dt;
			s.y += s.vy * dt;
		}
		shots = shots.filter((s) => s.x < w + 20 && s.y > -20 && s.y < h + 20);
		for (const b of bubbles) {
			b.x -= 90 * dt;
			b.phase += dt * 3;
		}
		for (const r of rocks) {
			r.x += r.vx * dt;
			r.y += r.vy * dt;
			r.spin += dt * 5;
		}
		rocks = rocks.filter((r) => r.x > -u && r.y < h + u && r.y > -u);
		if (boss) stepBoss(boss, dt, w, u, ground);
		for (const d of dinos) {
			d.x -= d.vx * dt;
			d.phase += dt * 6;
			d.hit = Math.max(0, d.hit - dt);
		}
		for (const p of sparks) {
			p.x += p.vx * dt;
			p.y += p.vy * dt;
			p.vy += 200 * dt;
			p.life -= dt;
		}
		sparks = sparks.filter((p) => p.life > 0);

		// Hits: shots on dinosaurs, dinosaurs on the jet.
		const size = (d: Dino) => (d.kind === 'sauropod' ? u * 1.4 : u);
		for (const d of dinos) {
			const dy = d.kind === 'ptero' ? Math.sin(d.phase) * u * 0.3 : 0;
			for (const s of shots) {
				if (s.x > 0 && Math.abs(s.x - d.x) < size(d) * 0.5 && Math.abs(s.y - (d.y + dy)) < size(d) * 0.5) {
					s.x = -999;
					d.hp--;
					d.hit = 0.15;
					if (d.hp <= 0) {
						score += d.kind === 'sauropod' ? 3 : 1;
						poof(d.x, d.y + dy);
						const kind = drop(Math.random, hearts);
						if (kind) bubbles.push({ kind, x: d.x, y: Math.min(d.y + dy, ground - u), phase: 0 });
						void play('pop');
						if (score % 25 === 0) party();
					}
				}
			}
			if (!over && jet.hurt === 0 && d.hp > 0 && Math.abs(d.x - jet.x) < (size(d) + u) * 0.4 && Math.abs(d.y + dy - jet.y) < (size(d) + u) * 0.35) {
				d.hp = 0;
				poof(d.x, d.y + dy, 6);
				bump();
			}
		}
		for (const r of rocks) {
			if (!over && jet.hurt === 0 && Math.hypot(r.x - jet.x, r.y - jet.y) < u * 0.6) {
				r.y = h + u * 2;
				bump();
			}
		}
		bubbles = bubbles.filter((b) => {
			if (!over && Math.hypot(b.x - jet.x, b.y + Math.sin(b.phase) * u * 0.2 - jet.y) < u * 0.8) {
				const p = collect({ hearts, triple, rapid, shield }, b.kind);
				({ hearts, triple, rapid, shield } = p);
				poof(b.x, b.y, 6);
				void play('sparkle');
				buzz();
				return false;
			}
			return b.x > -u;
		});
		shots = shots.filter((s) => s.x > 0);
		dinos = dinos.filter((d) => d.hp > 0 && d.x > -u * 2);

		draw(ctx, w, h, u, ground);
	}

	/** The jet is bumped: the shield takes it if there is one, otherwise a heart goes. */
	function bump() {
		jet.hurt = 1.5;
		buzz();
		if (shield) {
			shield = false;
			void play('pop');
			return;
		}
		hearts--;
		void play('boing');
		if (hearts <= 0) {
			over = true;
			top = best('jets', score);
			void play('slide-down');
		}
	}

	function stepBoss(b: Boss, dt: number, w: number, u: number, ground: number) {
		const home = w - u * 2.2;
		b.x += (home - b.x) * Math.min(1, dt * 1.2);
		b.phase += dt;
		b.y = ground - u * 1.6 - Math.abs(Math.sin(b.phase * 1.6)) * u * 2.2;
		b.hit = Math.max(0, b.hit - dt);
		if (over) return;
		// It throws a slow rock at the jet now and then.
		b.throwIn -= dt;
		if (b.throwIn <= 0 && b.x < home + u) {
			b.throwIn = 1.8 - Math.min(0.8, elapsed / 200);
			const dx = jet.x - b.x;
			const dy = jet.y - b.y;
			const d = Math.hypot(dx, dy) || 1;
			rocks.push({ x: b.x - u, y: b.y - u * 0.3, vx: (dx / d) * 240, vy: (dy / d) * 240, spin: 0 });
			void play('thud');
		}
		const R = u * 1.4;
		for (const s of shots) {
			if (s.x > 0 && Math.abs(s.x - b.x) < R && Math.abs(s.y - b.y) < R) {
				s.x = -999;
				b.hit = 0.1;
				bossHp--;
				if (bossHp <= 0) {
					beatBoss(b);
					return;
				}
			}
		}
		if (jet.hurt === 0 && Math.abs(jet.x - b.x) < R + u * 0.3 && Math.abs(jet.y - b.y) < R) bump();
	}

	function beatBoss(b: Boss) {
		for (let i = 0; i < 4; i++) poof(b.x + (i - 1.5) * 30, b.y, 12);
		boss = undefined;
		bossHp = 0;
		rocks = [];
		score += 10;
		hearts = Math.min(HEARTS, hearts + 1);
		bossAt = nextBoss(score);
		party();
		void play('tada');
		buzz();
	}

	function draw(ctx: CanvasRenderingContext2D, w: number, h: number, u: number, ground: number) {
		const sky = ctx.createLinearGradient(0, 0, 0, h);
		sky.addColorStop(0, '#6ec6ff');
		sky.addColorStop(1, '#d9f1ff');
		ctx.fillStyle = sky;
		ctx.fillRect(0, 0, w, h);

		// Clouds, far hills and near ground scroll at different speeds.
		ctx.fillStyle = '#ffffffdd';
		for (const c of clouds) {
			const x = ((((c.x * w - scroll * 0.2 * c.s) % (w + 200)) + w + 200) % (w + 200)) - 100;
			const r = u * 0.6 * c.s;
			ctx.beginPath();
			ctx.arc(x, c.y * h, r, 0, Math.PI * 2);
			ctx.arc(x + r, c.y * h - r * 0.4, r * 1.2, 0, Math.PI * 2);
			ctx.arc(x + r * 2.2, c.y * h, r * 0.9, 0, Math.PI * 2);
			ctx.fill();
		}
		ctx.fillStyle = '#7cc38a';
		ctx.beginPath();
		ctx.moveTo(0, ground);
		for (let x = 0; x <= w + 20; x += 20) ctx.lineTo(x, ground - u * 0.9 - Math.sin((x + scroll * 0.5) / (u * 3)) * u * 0.5);
		ctx.lineTo(w, ground);
		ctx.fill();
		ctx.fillStyle = '#c8a26b';
		ctx.fillRect(0, ground, w, h - ground);
		ctx.fillStyle = '#b08850';
		for (let x = -((scroll * 1.2) % 60); x < w; x += 60) ctx.fillRect(x, ground + u * 0.4, 24, 6);

		for (const b of bubbles) {
			const y = b.y + Math.sin(b.phase) * u * 0.2;
			ctx.fillStyle = '#ffffff99';
			ctx.strokeStyle = '#ffffff';
			ctx.lineWidth = 3;
			ctx.beginPath();
			ctx.arc(b.x, y, u * 0.5, 0, Math.PI * 2);
			ctx.fill();
			ctx.stroke();
			emoji(ctx, POWER_UPS[b.kind].emoji, b.x, y, u * 0.55);
		}

		if (boss) drawBoss(ctx, boss, u);
		for (const r of rocks) {
			ctx.save();
			ctx.translate(r.x, r.y);
			ctx.rotate(r.spin);
			ctx.fillStyle = '#7d6b5d';
			ctx.strokeStyle = '#4a3f37';
			ctx.lineWidth = 3;
			ctx.beginPath();
			for (let i = 0; i < 7; i++) {
				const a = (i / 7) * Math.PI * 2;
				const rr = u * (0.3 + ((i * 3) % 4) * 0.03);
				ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
			}
			ctx.closePath();
			ctx.fill();
			ctx.stroke();
			ctx.restore();
		}

		for (const s of shots) {
			ctx.fillStyle = '#ffd166';
			ctx.beginPath();
			ctx.ellipse(s.x, s.y, u * 0.22, u * 0.08, 0, 0, Math.PI * 2);
			ctx.fill();
		}

		for (const d of dinos) {
			const dy = d.kind === 'ptero' ? Math.sin(d.phase) * u * 0.3 : Math.abs(Math.sin(d.phase)) * -u * 0.08;
			ctx.save();
			ctx.translate(d.x, d.y + dy);
			if (d.hit) ctx.globalAlpha = 0.5;
			if (d.kind === 'ptero') drawPtero(ctx, u, d.phase);
			else emoji(ctx, d.kind === 'trex' ? '🦖' : '🦕', 0, 0, d.kind === 'sauropod' ? u * 1.4 : u * 1.1);
			ctx.restore();
		}

		for (const p of sparks) {
			ctx.globalAlpha = Math.min(1, p.life * 2);
			emoji(ctx, '⭐', p.x, p.y, u * 0.35);
		}
		ctx.globalAlpha = 1;

		// The jet, blinking while it recovers from a bump.
		if (!(jet.hurt > 0 && Math.floor(jet.hurt * 10) % 2)) drawJet(ctx, jet.x, jet.y, u);
		if (shield) {
			ctx.strokeStyle = '#8ecae6';
			ctx.fillStyle = '#8ecae633';
			ctx.lineWidth = 4;
			ctx.beginPath();
			ctx.arc(jet.x, jet.y, u * 0.85, 0, Math.PI * 2);
			ctx.fill();
			ctx.stroke();
		}
	}

	function drawBoss(ctx: CanvasRenderingContext2D, b: Boss, u: number) {
		ctx.save();
		ctx.translate(b.x, b.y);
		// A short blink on the first half of each hit, so steady fire flickers rather than fades it.
		if (b.hit > 0.05) ctx.globalAlpha = 0.7;
		// A crown, so it reads as the boss, over a giant T-rex.
		emoji(ctx, '🦖', 0, 0, u * 3);
		emoji(ctx, '👑', -u * 0.6, -u * 1.5, u * 0.9);
		ctx.restore();
	}

	function drawJet(ctx: CanvasRenderingContext2D, x: number, y: number, u: number) {
		ctx.save();
		ctx.translate(x, y);
		ctx.lineJoin = 'round';
		ctx.lineWidth = u * 0.06;
		ctx.strokeStyle = '#2b2140';
		// Flame
		ctx.fillStyle = '#ff8a3d';
		ctx.beginPath();
		ctx.moveTo(-u * 0.55, -u * 0.1);
		ctx.lineTo(-u * (0.8 + Math.random() * 0.15), 0);
		ctx.lineTo(-u * 0.55, u * 0.1);
		ctx.fill();
		// Wing and tail
		ctx.fillStyle = '#118ab2';
		ctx.beginPath();
		ctx.moveTo(-u * 0.1, 0);
		ctx.lineTo(-u * 0.35, u * 0.45);
		ctx.lineTo(u * 0.1, u * 0.05);
		ctx.closePath();
		ctx.moveTo(-u * 0.4, -u * 0.05);
		ctx.lineTo(-u * 0.55, -u * 0.35);
		ctx.lineTo(-u * 0.3, -u * 0.08);
		ctx.closePath();
		ctx.fill();
		ctx.stroke();
		// Body
		ctx.fillStyle = '#ef476f';
		ctx.beginPath();
		ctx.moveTo(-u * 0.55, -u * 0.12);
		ctx.quadraticCurveTo(u * 0.3, -u * 0.2, u * 0.6, 0);
		ctx.quadraticCurveTo(u * 0.3, u * 0.18, -u * 0.55, u * 0.12);
		ctx.closePath();
		ctx.fill();
		ctx.stroke();
		// Cockpit
		ctx.fillStyle = '#cdeefd';
		ctx.beginPath();
		ctx.ellipse(u * 0.2, -u * 0.08, u * 0.15, u * 0.07, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
		ctx.restore();
	}

	function drawPtero(ctx: CanvasRenderingContext2D, u: number, phase: number) {
		const flap = Math.sin(phase * 1.5) * u * 0.35;
		ctx.lineJoin = 'round';
		ctx.lineWidth = u * 0.05;
		ctx.strokeStyle = '#2b2140';
		ctx.fillStyle = '#9b5de5';
		ctx.beginPath();
		ctx.moveTo(-u * 0.1, 0);
		ctx.lineTo(-u * 0.1, -u * 0.1 - flap);
		ctx.lineTo(u * 0.55, -u * 0.05 - flap * 0.6);
		ctx.closePath();
		ctx.moveTo(u * 0.1, 0);
		ctx.lineTo(u * 0.1, -u * 0.1 - flap);
		ctx.lineTo(-u * 0.55, -u * 0.05 - flap * 0.6);
		ctx.closePath();
		ctx.fill();
		ctx.stroke();
		// Head with a crest and beak, facing left towards the jet.
		ctx.fillStyle = '#ff8fab';
		ctx.beginPath();
		ctx.ellipse(0, 0, u * 0.28, u * 0.12, 0, 0, Math.PI * 2);
		ctx.moveTo(-u * 0.25, -u * 0.05);
		ctx.lineTo(-u * 0.55, u * 0.02);
		ctx.lineTo(-u * 0.25, u * 0.05);
		ctx.moveTo(-u * 0.05, -u * 0.08);
		ctx.lineTo(u * 0.25, -u * 0.25);
		ctx.lineTo(u * 0.1, -u * 0.05);
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = '#2b2140';
		ctx.beginPath();
		ctx.arc(-u * 0.12, -u * 0.02, u * 0.03, 0, Math.PI * 2);
		ctx.fill();
	}

	let game: CanvasGame;
	onMount(() => {
		game = canvasGame(canvas, step, (g) => {
			if (!jet.x) reset(g);
		});
		game.start();
		return () => game.dispose();
	});

	// The jet flies a little ahead of the finger, so the finger never hides it.
	function aim(e: PointerEvent) {
		const r = canvas.getBoundingClientRect();
		jet.tx = e.clientX - r.left + (e.pointerType === 'touch' ? 40 : 0);
		jet.ty = e.clientY - r.top - (e.pointerType === 'touch' ? 50 : 0);
	}

	function key(e: KeyboardEvent) {
		const move = { ArrowUp: [0, -40], ArrowDown: [0, 40], ArrowLeft: [-40, 0], ArrowRight: [40, 0] }[e.key];
		if (move) {
			jet.tx = jet.x + move[0];
			jet.ty = jet.y + move[1];
		}
	}

	function again() {
		reset(game);
		buzz();
		void play('slide-up');
		burst(12);
	}
</script>

<svelte:window onkeydown={key} />
<HomeButton />
<div class="hud" aria-live="polite">
	<span class="hearts" aria-label="{hearts} hearts left">{'❤️'.repeat(Math.max(0, hearts))}{'🤍'.repeat(HEARTS - Math.max(0, hearts))}</span>
	{#if tripleOn}<span aria-label="Triple shot on">🔱</span>{/if}
	{#if rapidOn}<span aria-label="Rapid fire on">⚡</span>{/if}
	{#if shield}<span aria-label="Shield on">🛡️</span>{/if}
	<span>⭐ {score}</span>
</div>
{#if bossHp > 0}
	<div class="boss" role="meter" aria-label="Boss health" aria-valuemin="0" aria-valuemax={BOSS_HP} aria-valuenow={bossHp}>
		<span>👑🦖</span>
		<div class="bar"><div style:width="{(bossHp / BOSS_HP) * 100}%"></div></div>
	</div>
{/if}
<main class="game">
	<canvas bind:this={canvas} onpointerdown={aim} onpointermove={aim} aria-label="Dino Jets: drag to fly the jet; it fires by itself"></canvas>
	{#if over}
		<div class="over">
			<h2>Great flying!</h2>
			<p>⭐ {score} &nbsp; 🏆 {top}</p>
			<button onclick={again}>▶️ Play again</button>
		</div>
	{/if}
</main>

<style>
	.game {
		position: fixed;
		inset: 0;
	}

	canvas {
		display: block;
		width: 100%;
		height: 100%;
		touch-action: none;
	}

	.hud {
		position: fixed;
		top: max(12px, env(safe-area-inset-top));
		right: max(12px, env(safe-area-inset-right));
		z-index: 10;
		display: flex;
		gap: 16px;
		padding: 12px 20px;
		border-radius: 999px;
		background: #fff;
		box-shadow: 0 4px 0 #0002;
		font-size: 1.5rem;
		font-weight: 800;
	}

	.boss {
		position: fixed;
		top: calc(max(12px, env(safe-area-inset-top)) + 84px);
		left: 50%;
		z-index: 10;
		display: flex;
		align-items: center;
		gap: 10px;
		width: min(70vw, 420px);
		padding: 8px 16px;
		border-radius: 999px;
		background: #fff;
		box-shadow: 0 4px 0 #0002;
		font-size: 1.5rem;
		translate: -50% 0;
	}

	.bar {
		flex: 1;
		height: 16px;
		overflow: hidden;
		border-radius: 999px;
		background: #ffe3cf;
	}

	.bar div {
		height: 100%;
		border-radius: 999px;
		background: #ef476f;
		transition: width 0.15s;
	}

	.over {
		position: absolute;
		inset: 0;
		display: grid;
		place-content: center;
		justify-items: center;
		gap: 8px;
		background: #0005;
		color: #fff;
		text-align: center;
	}

	.over h2 {
		margin: 0;
		font-size: clamp(2rem, 7vw, 3.5rem);
	}

	.over p {
		margin: 0;
		font-size: 1.8rem;
		font-weight: 800;
	}

	.over button {
		margin-top: 12px;
		padding: 16px 32px;
		border: none;
		border-radius: 999px;
		background: var(--accent);
		box-shadow: 0 6px 0 #0003;
		color: #fff;
		font: inherit;
		font-size: 1.8rem;
		font-weight: 800;
		cursor: pointer;
	}
</style>
