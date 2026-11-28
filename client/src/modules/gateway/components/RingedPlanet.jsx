/**
 * Saturn, built in SVG.
 *
 * Back to front:
 *   1. Halo
 *   2. Back half of the rings (hidden behind the planet)
 *   3. Planet body: base colour, drifting cloud rows, ring shadow,
 *      limb darkening / terminator, atmospheric rim
 *   4. Front half of the rings (crosses in front of the planet)
 *
 * The ring plane is tilted once and never moves. The planet's
 * rotation is shown by cloud rows drifting at different speeds.
 */

const CX = 50;
const CY = 50;
const R = 22; // planet radius
const TILT = -22; // ring plane tilt (deg)
const OPENING = 0.36; // ry / rx, how open the rings look (~21° view)

// Ring bands as multiples of planet radius (real Saturn proportions).
// Gaps between entries are the Cassini division and Encke gap.
const BANDS = [
	// C ring, faint
	{ a: 1.24, b: 1.53, o: 0.16, c: "var(--foreground)" },
	// B ring, bright and dense
	{ a: 1.53, b: 1.68, o: 0.42, c: "var(--primary)" },
	{ a: 1.68, b: 1.82, o: 0.58, c: "var(--primary)" },
	{ a: 1.82, b: 1.95, o: 0.46, c: "var(--primary)" },
	// Cassini division (empty)
	// A ring, cooler
	{ a: 2.03, b: 2.19, o: 0.34, c: "var(--foreground)" },
	// Encke gap (empty)
	{ a: 2.22, b: 2.27, o: 0.26, c: "var(--foreground)" },
];

// Cloud rows on the planet: y offset from center, thickness, opacity,
// drift duration (equator fastest), and a dash pattern. Every pattern
// sums to PERIOD so the loop is seamless.
const PERIOD = 47;
const ROWS = [
	{ y: -17, h: 2.2, o: 0.1, d: 140, p: "10 4 6 8 14 5" },
	{ y: -12, h: 3.0, o: 0.16, d: 110, p: "14 5 8 6 9 5" },
	{ y: -6, h: 2.4, o: 0.12, d: 90, p: "8 6 12 4 11 6" },
	{ y: -1, h: 3.4, o: 0.18, d: 70, p: "12 4 9 7 10 5" },
	{ y: 5, h: 2.6, o: 0.13, d: 85, p: "9 5 13 5 8 7" },
	{ y: 11, h: 3.0, o: 0.15, d: 105, p: "11 6 7 8 12 3" },
	{ y: 16, h: 2.0, o: 0.1, d: 130, p: "13 4 10 6 9 5" },
];

/**
 * Filled half-ellipse band between radii a and b (in viewBox units).
 * "back" = top half (behind planet), "front" = bottom half.
 */
function bandPath(a, b, half) {
	const sweepOuter = half === "back" ? 1 : 0;
	const sweepInner = half === "back" ? 0 : 1;
	return [
		`M ${CX - b} ${CY}`,
		`A ${b} ${b * OPENING} 0 0 ${sweepOuter} ${CX + b} ${CY}`,
		`L ${CX + a} ${CY}`,
		`A ${a} ${a * OPENING} 0 0 ${sweepInner} ${CX - a} ${CY}`,
		"Z",
	].join(" ");
}

function Rings({ half }) {
	return (
		<g transform={`rotate(${TILT} ${CX} ${CY})`}>
			{BANDS.map((r, i) => (
				<path
					key={`${half}-${i}`}
					d={bandPath(r.a * R, r.b * R, half)}
					fill={r.c}
					fillOpacity={r.o}
				/>
			))}
		</g>
	);
}

export function RingedPlanet() {
	return (
		<div
			aria-hidden="true"
			className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
		>
			<div className="absolute top-[4%] right-[-16%] aspect-square w-[min(92vw,760px)]">
				{/* Outer halo */}
				<div className="absolute inset-[-16%] rounded-full bg-[radial-gradient(circle,color-mix(in_oklch,var(--primary)_14%,transparent)_0%,transparent_60%)] blur-3xl" />

				<svg
					viewBox="0 0 100 100"
					className="absolute inset-0 h-full w-full overflow-visible"
				>
					<defs>
						{/* Base colour of the sphere */}
						<radialGradient id="rp-body" cx="38%" cy="34%" r="75%">
							<stop
								offset="0%"
								style={{
									stopColor:
										"color-mix(in oklch, var(--primary) 55%, white)",
								}}
							/>
							<stop
								offset="55%"
								style={{
									stopColor:
										"color-mix(in oklch, var(--primary) 70%, black 8%)",
								}}
							/>
							<stop
								offset="100%"
								style={{
									stopColor:
										"color-mix(in oklch, var(--primary) 45%, black)",
								}}
							/>
						</radialGradient>

						{/* Limb darkening + night side (light from upper-left) */}
						<radialGradient id="rp-shade" cx="36%" cy="32%" r="78%">
							<stop
								offset="0%"
								stopColor="black"
								stopOpacity="0"
							/>
							<stop
								offset="55%"
								stopColor="black"
								stopOpacity="0.12"
							/>
							<stop
								offset="85%"
								stopColor="black"
								stopOpacity="0.55"
							/>
							<stop
								offset="100%"
								stopColor="black"
								stopOpacity="0.8"
							/>
						</radialGradient>

						{/* Thin bright atmosphere on the lit limb */}
						<radialGradient id="rp-rim" cx="32%" cy="28%" r="72%">
							<stop
								offset="0%"
								stopColor="white"
								stopOpacity="0.35"
							/>
							<stop
								offset="50%"
								stopColor="white"
								stopOpacity="0.04"
							/>
							<stop
								offset="100%"
								stopColor="white"
								stopOpacity="0"
							/>
						</radialGradient>

						<clipPath id="rp-clip">
							<circle cx={CX} cy={CY} r={R} />
						</clipPath>
					</defs>

					{/* 1. Back half of the rings */}
					<Rings half="back" />

					{/* 2. Planet body */}
					<circle cx={CX} cy={CY} r={R} fill="url(#rp-body)" />

					<g clipPath="url(#rp-clip)">
						{/* Drifting cloud rows: different speeds per latitude */}
						{ROWS.map((row, i) => (
							<line
								key={i}
								x1="20"
								x2="120"
								y1={CY + row.y}
								y2={CY + row.y}
								stroke="black"
								strokeOpacity={row.o}
								strokeWidth={row.h}
								strokeDasharray={row.p}
								className="motion-safe:animate-[cloud-drift_var(--d)_linear_infinite]"
								style={{ "--d": `${row.d}s` }}
							/>
						))}

						{/* Shadow cast by the rings onto the globe */}
						<g transform={`rotate(${TILT} ${CX} ${CY})`}>
							<ellipse
								cx={CX}
								cy={CY - 5}
								rx={R + 2}
								ry="2.4"
								fill="black"
								opacity="0.22"
							/>
						</g>

						{/* Limb darkening, terminator and rim */}
						<circle cx={CX} cy={CY} r={R} fill="url(#rp-shade)" />
						<circle cx={CX} cy={CY} r={R} fill="url(#rp-rim)" />
					</g>

					{/* 3. Front half of the rings */}
					<Rings half="front" />
				</svg>
			</div>
		</div>
	);
}
