window.__ModuleLoader__.load({
	id: 'dsh-particles-starfield',
	factory(require) {
		const React = require('react');
		const h = React.createElement;

		// Particles & Starfield UI beautification plugin for DeepSeek Harness (DSH):
		//   1. Upward-floating three-layer starfield particles (light & dark themes),
		//      rendered via pre-baked seamless repeating bitmap tiles + native CSS
		//      compositor `transform: translate3d` (0% main-thread rAF loop, full
		//      native display refresh smoothness, compact GPU layer footprint, zero
		//      ResizeObserver JS overhead).
		//   2. Dark-theme night sky (`body[data-ds-dark-theme]`):
		//      pure-alpha four-point twinkling stars (served as a single cached SVG
		//      image without duplicate gradient IDs) and crisp diagonal meteors.
		//   3. Zero parent `opacity` RenderSurface FBO, leak-free timer cleanup,
		//      and complete pause (particles + galaxy timers) when hidden.
		const FIELD = 2560;
		const LAYERS = [
			{ size: 1, count: 1000, duration: 50, delay: 0, tile: 512, seed: 0x5f3759df },
			{ size: 1.5, count: 500, duration: 100, delay: -37, tile: 640, seed: 0x2c1b3c6d },
			{ size: 2, count: 250, duration: 150, delay: -89, tile: 768, seed: 0x9e3779b1 },
		];

		// Cached pure-alpha four-point star SVG (149x149 viewBox).
		const STAR_DATA_URI = `data:image/svg+xml,${encodeURIComponent(
			'<svg xmlns="http://www.w3.org/2000/svg" width="149" height="149" viewBox="0 0 149 149" fill="none">' +
			'<rect y="141.421" width="200" height="10" transform="rotate(-45 0 141.421)" fill="url(#g1)"/>' +
			'<rect x="7.07107" width="200" height="10" transform="rotate(45 7.07107 0)" fill="url(#g2)"/>' +
			'<circle cx="74" cy="74" r="11" fill="#fff"/>' +
			'<defs>' +
			'<linearGradient id="g1" x1="0" y1="146.421" x2="200" y2="146.421" gradientUnits="userSpaceOnUse">' +
			'<stop stop-color="#fff" stop-opacity="0"/>' +
			'<stop offset="0.445" stop-color="#fff"/>' +
			'<stop offset="0.58721" stop-color="#fff"/>' +
			'<stop offset="1" stop-color="#fff" stop-opacity="0"/>' +
			'</linearGradient>' +
			'<linearGradient id="g2" x1="7.07107" y1="5" x2="207.071" y2="5" gradientUnits="userSpaceOnUse">' +
			'<stop stop-color="#fff" stop-opacity="0"/>' +
			'<stop offset="0.42" stop-color="#fff"/>' +
			'<stop offset="0.555" stop-color="#fff"/>' +
			'<stop offset="1" stop-color="#fff" stop-opacity="0"/>' +
			'</linearGradient>' +
			'</defs></svg>'
		)}`;

		const STYLE_TAG_ID = 'dsh-particles-starfield/overlay.css';
		const CSS = [
			...LAYERS.map((layer, i) => [
				`@keyframes dsh-starfield-drift-${i} {`,
				`  from { transform: translate3d(0, 0, 0); }`,
				`  to { transform: translate3d(0, -${layer.tile}px, 0); }`,
				`}`,
			].join('\n')),
			`@keyframes dsh-starfield-twinkle {`,
			`  0% { opacity: 0; transform: rotate(0deg); }`,
			`  50% { opacity: 0.5; transform: rotate(180deg); }`,
			`  100% { opacity: 0; transform: rotate(360deg); }`,
			`}`,
			`@keyframes dsh-starfield-meteor {`,
			`  0% { opacity: 0; transform: translate3d(0, 200%, 0); }`,
			`  50% { opacity: 0.5; }`,
			`  100% { opacity: 0; transform: translate3d(0, 0, 0); }`,
			`}`,
			// Keep opacity out of the parent container (baked into tiles and leaf
			// keyframes) so Chromium avoids allocating an extra offscreen FBO.
			`.dsh-starfield {`,
			`  position: absolute;`,
			`  inset: 0;`,
			`  overflow: hidden;`,
			`  pointer-events: none !important;`,
			`  color: var(--dsw-alias-label-secondary, #8c959f);`,
			`  contain: strict;`,
			`}`,
			`.dsh-starfield__layer {`,
			`  position: absolute;`,
			`  top: 0;`,
			`  left: 0;`,
			`  right: 0;`,
			`  background-repeat: repeat;`,
			`  pointer-events: none;`,
			`  will-change: transform;`,
			`}`,
			`.dsh-starfield[data-paused="true"] .dsh-starfield__layer,`,
			`.dsh-starfield[data-paused="true"] .dsh-starfield-galaxy__twinkle,`,
			`.dsh-starfield[data-paused="true"] .dsh-starfield-galaxy__meteor {`,
			`  animation-play-state: paused;`,
			`}`,
			`.dsh-starfield-galaxy {`,
			`  position: absolute;`,
			`  inset: 0;`,
			`  overflow: hidden;`,
			`  pointer-events: none;`,
			`  display: none;`,
			`  contain: strict;`,
			`}`,
			`body[data-ds-dark-theme] .dsh-starfield-galaxy {`,
			`  display: block;`,
			`}`,
			`.dsh-starfield-galaxy__twinkle {`,
			`  position: absolute;`,
			`  pointer-events: none;`,
			`  animation: dsh-starfield-twinkle 2s ease-in-out forwards;`,
			`  will-change: transform, opacity;`,
			`}`,
			`.dsh-starfield-galaxy__shower {`,
			`  position: absolute;`,
			`  top: 0;`,
			`  left: 50%;`,
			`  width: 100vw;`,
			`  aspect-ratio: 1 / 1;`,
			`  pointer-events: none;`,
			`}`,
			`.dsh-starfield-galaxy__shower--ur { transform: translateX(-50%) rotate(45deg); }`,
			`.dsh-starfield-galaxy__shower--dr { transform: translateX(-50%) rotate(135deg); }`,
			`.dsh-starfield-galaxy__shower--dl { transform: translateX(-50%) rotate(225deg); }`,
			`.dsh-starfield-galaxy__shower--ul { transform: translateX(-50%) rotate(315deg); }`,
			`.dsh-starfield-galaxy__meteor {`,
			`  position: absolute;`,
			`  width: 1px;`,
			`  height: 75vh;`,
			`  pointer-events: none;`,
			`  background: linear-gradient(to bottom, #fff, transparent);`,
			`  animation: dsh-starfield-meteor 3s ease-in-out forwards;`,
			`  will-change: transform, opacity;`,
			`}`,
			`@media (prefers-reduced-motion: reduce) {`,
			`  .dsh-starfield__layer,`,
			`  .dsh-starfield-galaxy__twinkle,`,
			`  .dsh-starfield-galaxy__meteor { animation: none !important; }`,
			`}`,
		].join('\n');

		function ensureStyleTag() {
			if (typeof document === 'undefined') return;
			const existing = document.querySelector(`style[data-plugin-css="${STYLE_TAG_ID}"]`);
			if (existing) {
				if (existing.textContent !== CSS) existing.textContent = CSS;
				return;
			}
			const tag = document.createElement('style');
			tag.dataset.plugin = 'dsh-particles-starfield';
			tag.dataset.pluginCss = STYLE_TAG_ID;
			tag.textContent = CSS;
			document.head.appendChild(tag);
		}

		function createRandom(seed) {
			let state = seed >>> 0;
			return () => {
				state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
				return state / 4294967296;
			};
		}

		// Bake a seamless repeating star tile once per color (cached by CSS color string).
		const tileCache = new Map();
		function getTilesForColor(color) {
			const cached = tileCache.get(color);
			if (cached) return cached;
			const urls = LAYERS.map((layer) => {
				const c = document.createElement('canvas');
				c.width = layer.tile;
				c.height = layer.tile;
				const g = c.getContext('2d');
				if (!g) return '';
				const rng = createRandom(layer.seed);
				const n = Math.max(8, Math.round(layer.count * (layer.tile / FIELD) * (layer.tile / FIELD)));
				// Stratified jittered grid avoids visible clumping across tile seams.
				const cols = Math.ceil(Math.sqrt(n));
				const cell = layer.tile / cols;
				const r = layer.size * 0.5;
				g.fillStyle = color;
				for (let i = 0; i < n; i++) {
					const gx = i % cols;
					const gy = Math.floor(i / cols);
					const x = (gx + 0.1 + rng() * 0.8) * cell;
					const y = (gy + 0.1 + rng() * 0.8) * cell;
					g.globalAlpha = 0.36 + rng() * 0.28;
					g.beginPath();
					g.arc(x, y, r, 0, Math.PI * 2);
					g.fill();
				}
				return `url("${c.toDataURL('image/png')}")`;
			});
			if (tileCache.size > 6) tileCache.clear();
			tileCache.set(color, urls);
			return urls;
		}

		function Galaxy() {
			const containerRef = React.useRef(null);
			React.useEffect(() => {
				const container = containerRef.current;
				if (!container) return undefined;
				const pending = new Set();
				const scheduleRemoval = (node, ms) => {
					const id = window.setTimeout(() => {
						pending.delete(id);
						node.remove();
					}, ms);
					pending.add(id);
				};
				const isDark = () => document.body.hasAttribute('data-ds-dark-theme');
				const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
				let reduced = reducedMq.matches;
				const onReducedChange = (e) => { reduced = e.matches; };
				if (reducedMq.addEventListener) reducedMq.addEventListener('change', onReducedChange);
				else if (reducedMq.addListener) reducedMq.addListener(onReducedChange);

				const showers = container.querySelectorAll('.dsh-starfield-galaxy__shower');

				const twinkleTimer = window.setInterval(() => {
					if (document.hidden || reduced || !isDark()) return;
					const star = document.createElement('img');
					star.src = STAR_DATA_URI;
					star.alt = '';
					star.decoding = 'async';
					star.className = 'dsh-starfield-galaxy__twinkle';
					star.style.left = `${Math.floor(Math.random() * window.innerWidth)}px`;
					star.style.top = `${Math.floor(Math.random() * (window.innerHeight / 3))}px`;
					const small = window.innerWidth < 768;
					const min = small ? 7.5 : 15;
					const max = small ? 15 : 30;
					const size = `${Math.floor(Math.random() * (max - min + 1) + min)}px`;
					star.style.width = size;
					star.style.height = size;
					container.appendChild(star);
					scheduleRemoval(star, 2200);
				}, 5000);

				const meteorTimer = window.setInterval(() => {
					if (document.hidden || reduced || !isDark() || showers.length === 0) return;
					const shower = showers[Math.floor(Math.random() * showers.length)];
					const meteor = document.createElement('div');
					meteor.className = 'dsh-starfield-galaxy__meteor';
					meteor.style.left = `${Math.round(Math.random() * window.innerWidth)}px`;
					meteor.style.top = `${Math.round(Math.random() * window.innerHeight)}px`;
					shower.appendChild(meteor);
					scheduleRemoval(meteor, 3200);
				}, 1500);

				return () => {
					window.clearInterval(twinkleTimer);
					window.clearInterval(meteorTimer);
					for (const id of pending) window.clearTimeout(id);
					pending.clear();
					if (reducedMq.removeEventListener) reducedMq.removeEventListener('change', onReducedChange);
					else if (reducedMq.removeListener) reducedMq.removeListener(onReducedChange);
				};
			}, []);

			return h('div', { ref: containerRef, className: 'dsh-starfield-galaxy', 'aria-hidden': 'true' },
				h('div', { className: 'dsh-starfield-galaxy__shower dsh-starfield-galaxy__shower--ur' }),
				h('div', { className: 'dsh-starfield-galaxy__shower dsh-starfield-galaxy__shower--dr' }),
				h('div', { className: 'dsh-starfield-galaxy__shower dsh-starfield-galaxy__shower--dl' }),
				h('div', { className: 'dsh-starfield-galaxy__shower dsh-starfield-galaxy__shower--ul' }),
			);
		}

		function useDocumentHidden() {
			const [hidden, setHidden] = React.useState(() => document.hidden);
			React.useEffect(() => {
				const onChange = () => setHidden(document.hidden);
				document.addEventListener('visibilitychange', onChange);
				return () => document.removeEventListener('visibilitychange', onChange);
			}, []);
			return hidden;
		}

		function ParticleField() {
			const containerRef = React.useRef(null);
			const layerRefs = React.useRef([]);
			const hidden = useDocumentHidden();

			React.useEffect(() => {
				ensureStyleTag();
				const container = containerRef.current;
				if (!container) return undefined;

				let lastColor = '';
				const syncTiles = () => {
					const color = window.getComputedStyle(container).color || '#8c959f';
					if (color === lastColor) return;
					lastColor = color;
					const urls = getTilesForColor(color);
					for (let i = 0; i < LAYERS.length; i++) {
						const el = layerRefs.current[i];
						if (el) el.style.backgroundImage = urls[i];
					}
				};

				syncTiles();
				const themeObserver = new MutationObserver(syncTiles);
				themeObserver.observe(document.body, {
					attributes: true,
					attributeFilter: ['data-ds-dark-theme', 'class', 'style'],
				});
				themeObserver.observe(document.documentElement, {
					attributes: true,
					attributeFilter: ['data-ds-dark-theme', 'data-theme', 'class', 'style'],
				});
				return () => themeObserver.disconnect();
			}, []);

			return h('div', {
				ref: containerRef,
				className: 'dsh-starfield',
				style: { pointerEvents: 'none' },
				'aria-hidden': 'true',
				'data-paused': hidden ? 'true' : undefined,
			},
				LAYERS.map((layer, i) => {
					const tileDuration = (layer.duration * layer.tile) / FIELD;
					const tileDelay = -(((Math.abs(layer.delay) % tileDuration) + tileDuration) % tileDuration);
					return h('div', {
						key: i,
						ref: (el) => { layerRefs.current[i] = el; },
						className: 'dsh-starfield__layer',
						style: {
							bottom: `-${layer.tile}px`,
							animation: `dsh-starfield-drift-${i} ${tileDuration}s linear ${tileDelay}s infinite`,
						},
					});
				}),
				h(Galaxy),
			);
		}

		return {
			inject: ['slots'],
			apply(ctx) {
				// shell.overlay is the shell's frame-wide additive layer; order -100
				// paints beneath other overlay entries while remaining click-through.
				ctx.slots.inject('shell.overlay', () => ctx.slots.register(
					{ name: 'shell.overlay', id: 'particles-starfield', order: -100, label: 'Particles & Starfield' },
					ParticleField,
				));
			},
		};
	},
});
