import { useMemo } from "react";

/**
 * Deterministic pseudo-random so stars don't jump on re-render.
 * (Not cryptographic; just stable.)
 */
function seeded(seed) {
	let s = seed >>> 0;
	return () => {
		s = (s * 1664525 + 1013904223) >>> 0;
		return s / 0xffffffff;
	};
}

/**
 * Full-bleed space backdrop for the hero:
 *
 *   - ~140 distant stars (small, dim, slow twinkle)
 *   - ~40 nearer stars (slightly larger, brighter)
 *   - 6 "glowing" stars with a soft halo
 *   - 3 shooting stars on long, staggered delays
 *
 * Everything is decorative and aria-hidden. Motion is gated by
 * `motion-safe:` so reduced-motion users see a still starfield.
 */
export function SpaceBackdrop() {
	const layers = useMemo(() => {
		const rand = seeded(20261128);

		const distant = Array.from({ length: 140 }, () => ({
			x: rand() * 100,
			y: rand() * 100,
			r: 0.6 + rand() * 0.9,
			o: 0.25 + rand() * 0.45,
			d: 4 + rand() * 6,
			delay: rand() * 8,
		}));

		const near = Array.from({ length: 40 }, () => ({
			x: rand() * 100,
			y: rand() * 100,
			r: 1.1 + rand() * 1.1,
			o: 0.55 + rand() * 0.35,
			d: 3 + rand() * 4,
			delay: rand() * 8,
		}));

		const glowing = Array.from({ length: 6 }, () => ({
			x: 5 + rand() * 90,
			y: 5 + rand() * 90,
			r: 1.6 + rand() * 1.2,
			delay: rand() * 10,
			d: 6 + rand() * 4,
		}));

		return { distant, near, glowing };
	}, []);

	return (
		<div
			aria-hidden="true"
			className="pointer-events-none absolute inset-0 -z-20 overflow-hidden"
		>
			{/* Deep space tint — very faint, keeps the stars readable
			    against the page's background in both themes. */}
			<div className="absolute inset-0 bg-[radial-gradient(ellipse_at_60%_30%,color-mix(in_oklch,var(--foreground)_6%,transparent),transparent_70%)]" />

			<svg
				className="absolute inset-0 h-full w-full"
				viewBox="0 0 100 100"
				preserveAspectRatio="none"
			>
				{/* Distant layer */}
				{layers.distant.map((s, i) => (
					<circle
						key={`d-${i}`}
						cx={s.x}
						cy={s.y}
						r={s.r * 0.08}
						fill="currentColor"
						className="text-foreground motion-safe:animate-[twinkle_var(--d)_ease-in-out_infinite]"
						style={{
							"--d": `${s.d}s`,
							animationDelay: `${s.delay}s`,
							opacity: s.o,
						}}
					/>
				))}

				{/* Nearer layer */}
				{layers.near.map((s, i) => (
					<circle
						key={`n-${i}`}
						cx={s.x}
						cy={s.y}
						r={s.r * 0.1}
						fill="currentColor"
						className="text-foreground motion-safe:animate-[twinkle_var(--d)_ease-in-out_infinite]"
						style={{
							"--d": `${s.d}s`,
							animationDelay: `${s.delay}s`,
							opacity: s.o,
						}}
					/>
				))}
			</svg>

			{/* Glowing stars — soft halo via box-shadow, positioned
			    in CSS so they scale with the container. */}
			{layers.glowing.map((g, i) => (
				<span
					key={`g-${i}`}
					className="absolute rounded-full bg-primary motion-safe:animate-[glow_var(--d)_ease-in-out_infinite]"
					style={{
						left: `${g.x}%`,
						top: `${g.y}%`,
						width: `${g.r * 3}px`,
						height: `${g.r * 3}px`,
						"--d": `${g.d}s`,
						animationDelay: `${g.delay}s`,
					}}
				/>
			))}

			{/* Shooting stars — fixed tracks, staggered delays */}
			<ShootingStar top="18%" left="10%" delay="0s" duration="9s" />
			<ShootingStar top="42%" left="55%" delay="4s" duration="11s" />
			<ShootingStar top="8%" left="70%" delay="8s" duration="13s" />
		</div>
	);
}

/**
 * One shooting star. It's a thin rotated div with a bright head
 * and a gradient tail, animated across a fixed diagonal. The
 * keyframe handles the whole arc (fade-in, sweep, fade-out).
 */
function ShootingStar({ top, left, delay, duration }) {
	return (
		<span
			className="absolute h-px w-24 origin-left bg-linear-to-r from-transparent via-foreground/60 to-foreground opacity-0 motion-safe:animate-[shoot_var(--d)_linear_infinite]"
			style={{
				top,
				left,
				"--d": duration,
				animationDelay: delay,
				transform: "rotate(-18deg)",
			}}
		/>
	);
}
