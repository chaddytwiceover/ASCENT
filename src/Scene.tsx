import { Plume, VehicleArt } from "./art";
import type { Stack } from "./game/catalog";

/** Flat launch site. Stands in for the 3D view and compresses altitude. */
export function Scene({
  height,
  lit,
  parts,
  rank,
  call,
}: {
  height: number;
  lit: boolean;
  parts: Stack;
  rank: number;
  call?: number;
}) {
  const size = parts.reduce((n, p) => n + p.height * 100, 0);
  const scale = 0.14;
  const rise = (h: number) =>
    Math.min(250, (h * 230) / Math.max(200, call ?? 0));
  const ground = 390;
  return (
    <svg
      className="scene"
      viewBox="0 0 1000 440"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden
    >
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="#4e9ba6" />
          <stop offset="1" stopColor="#d5e9df" />
        </linearGradient>
      </defs>
      <rect y="-1000" width="1000" height="1001" fill="#4e9ba6" />
      <rect width="1000" height="440" fill="url(#sky)" />
      <g fill="#fff" opacity=".6">
        <path d="M640 140q30 -22 80 -9q50 -22 100 0q50 0 50 13h-250q0 -4 20 -4z" />
        <path d="M120 200q30 -18 70 -7q50 -15 90 2q30 0 30 9h-200q0 -4 10 -4z" />
      </g>
      <path d="M0 330Q150 290 300 322T620 308T1000 296V440H0Z" fill="#93bfb0" />
      <path d="M0 362Q250 330 500 354T1000 338V440H0Z" fill="#639f8e" />
      <path d="M0 384H1000V440H0Z" fill="#3a7a6b" />
      <ellipse cx="500" cy="392" rx="120" ry="9" fill="#dde4e0" />
      <path
        d="M438 390V250H446V390ZM456 390V250H464V390ZM438 270H464V276H438ZM438 310H464V316H438ZM438 350H464V356H438Z"
        fill="#a84a2a"
      />
      {call !== undefined && (
        <>
          <path
            d={`M0 ${ground - rise(call) - 4}H1000`}
            stroke="#fff"
            strokeWidth="2"
          />
          <path
            d={`M0 ${ground - rise(call)}H1000`}
            stroke="#a0148c"
            strokeWidth="6"
          />
        </>
      )}
      <g
        className="vehicle"
        transform={`translate(500 ${ground - rise(height)})`}
      >
        <g
          transform={`translate(${-100 * scale} ${-size * scale}) scale(${scale})`}
        >
          {lit && <Plume y={size} />}
          <VehicleArt parts={parts} rank={rank} />
        </g>
      </g>
    </svg>
  );
}
