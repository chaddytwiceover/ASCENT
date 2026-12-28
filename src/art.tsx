import type { ReactNode } from "react";
import { lookup, type Contract } from "./game/career";
import type { Stack } from "./game/catalog";
import { letters, place, viewBox } from "./wordmark";

const ink = "#14222b";
/** The tracking band: five split blocks with the player's place lit. */
export function bandCells(
  x: number,
  y: number,
  w: number,
  h: number,
  lit: number,
  colors: { dark: string; light: string; lit: string },
) {
  const step = h / 5;
  return Array.from({ length: 5 }, (_, i) => {
    const top = y + h - (i + 1) * step;
    if (i === lit)
      return (
        <rect key={i} x={x} y={top} width={w} height={step} fill={colors.lit} />
      );
    return [0, 1].map((k) => (
      <rect
        key={i + "-" + k}
        x={x + (k * w) / 2}
        y={top}
        width={w / 2}
        height={step}
        fill={(i + k) % 2 ? colors.light : colors.dark}
      />
    ));
  });
}
const themed = {
  dark: "var(--band-dark)",
  light: "var(--band-light)",
  lit: "var(--call)",
};
const livery = { dark: ink, light: "#ffffff", lit: "#a0148c" };
const edge = { fill: "none", stroke: "var(--band-edge)" };
export function RankBand({
  rank,
  width,
  height,
}: {
  rank: number;
  width: number;
  height: number;
}) {
  return (
    <svg
      className="band"
      width={width + 4}
      height={height + 4}
      viewBox={`-2 -2 ${width + 4} ${height + 4}`}
      role="img"
      aria-label={`Rank ${rank + 1} of 5`}
    >
      {bandCells(0, 0, width, height, rank, themed)}
      <rect width={width} height={height} style={edge} strokeWidth="2" />
    </svg>
  );
}
export function Logo({ height = 38 }: { height?: number }) {
  return (
    <svg
      className="logo"
      viewBox={viewBox}
      height={height}
      role="img"
      aria-label="ASCENT"
    >
      {bandCells(3, 3, 26, 74, 3, themed)}
      <rect x="3" y="3" width="26" height="74" style={edge} strokeWidth="3" />
      <g transform={place} fill="var(--ink)">
        {letters.map(([x, d]) => (
          <path key={x} transform={`translate(${x} 0)`} d={d} />
        ))}
      </g>
    </svg>
  );
}

const people: Record<
  string,
  { skin: string; shade: string; hair: string; style: ReactNode; top: string }
> = {
  "Mara Voss": {
    skin: "#e3b08f",
    shade: "#c98f6c",
    hair: "#b9b4ac",
    top: "#a84a2a",
    style: (
      <path d="M27 46C22 18 38 9 52 10C70 10 78 24 73 46L70 34C62 32 54 28 50 22C46 29 38 32 30 34ZM60 12C70 4 82 10 78 22Z" />
    ),
  },
  "Dr. Ilan Okoro": {
    skin: "#8e5a3e",
    shade: "#7a4b33",
    hair: "#23282b",
    top: ink,
    style: (
      <>
        <path d="M28 42C24 18 40 10 52 11C68 10 77 22 72 42C70 32 64 27 50 27C37 27 31 32 28 42Z" />
        <g fill="none" stroke="#f7faf8" strokeWidth="2.5">
          <circle cx="41" cy="45" r="7" />
          <circle cx="59" cy="45" r="7" />
          <path d="M48 45H52" />
        </g>
      </>
    ),
  },
  "Juno Reyes": {
    skin: "#c98a62",
    shade: "#ad714b",
    hair: "#3a2219",
    top: "#3a7a6b",
    style: (
      <>
        <path d="M26 66C20 30 30 10 50 10C70 10 80 30 74 66L68 60C72 42 68 30 56 26C46 34 36 34 31 36C30 46 31 54 33 62Z" />
        <path
          d="M27 44C26 10 74 10 73 44"
          fill="none"
          stroke={ink}
          strokeWidth="5"
        />
        <path d="M22 40h9v14h-9zM69 40h9v14h-9z" fill={ink} />
      </>
    ),
  },
  "Director Amara Lind": {
    skin: "#a87350",
    shade: "#8f5e3e",
    hair: "#e9e6df",
    top: "#3c5568",
    style: (
      <path d="M28 44C18 38 20 22 32 20C34 8 50 6 56 12C68 8 80 20 75 32C80 38 76 44 72 44C70 34 62 28 50 28C38 28 31 34 28 44Z" />
    ),
  },
};
export function Portrait({ from, size = 56 }: { from: string; size?: number }) {
  const [name, job] = from.split(", ");
  const p = people[name];
  return (
    <div className="who">
      {p && (
        <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden>
          <rect width="100" height="100" fill="var(--tint-3)" />
          <path d="M8 100C10 76 30 70 50 70C70 70 90 76 92 100Z" fill={p.top} />
          <path d="M39 60H61V76L50 84L39 76Z" fill={p.shade} />
          <path d="M37 73L50 86L63 73L69 79L52 98H48L31 79Z" fill="#f7faf8" />
          <ellipse cx="50" cy="44" rx="20" ry="24" fill={p.skin} />
          <path d="M50 20A20 24 0 0 1 50 68Z" fill={p.shade} opacity=".55" />
          <g fill={ink}>
            <circle cx="42" cy="45" r="2" />
            <circle cx="58" cy="45" r="2" />
          </g>
          <path
            d="M43 57Q50 62 57 57"
            stroke="#3b2015"
            strokeWidth="2.5"
            fill="none"
          />
          <g fill={p.hair}>{p.style}</g>
        </svg>
      )}
      <div>
        <b>{name}</b>
        {job && <span>{job}</span>}
      </div>
    </div>
  );
}

/** Flat drawing of a stack: 200 units wide, 100 units to the metre, nose at 0. */
export function VehicleArt({ parts, rank }: { parts: Stack; rank: number }) {
  let y = 0;
  return (
    <g>
      {parts.map((p, i) => {
        const h = p.height * 100;
        const top = y;
        y += h;
        const shape = [
          `M22 ${h}V${h * 0.75}C24 ${h * 0.38} 62 ${h * 0.08} 100 0C138 ${h * 0.08} 176 ${h * 0.38} 178 ${h * 0.75}V${h}Z`,
          `M22 0H178V${h}H22Z`,
          `M22 0H178V${h}H22Z`,
          `M22 0H178L170 ${h}H30Z`,
          `M56 0H144L152 ${h * 0.26}C158 ${h * 0.52} 166 ${h * 0.78} 176 ${h}H24C34 ${h * 0.78} 42 ${h * 0.52} 48 ${h * 0.26}Z`,
        ][i];
        const id = `cut-${p.id}`;
        return (
          <g key={p.id} transform={`translate(0 ${top})`}>
            <clipPath id={id}>
              <path d={shape} />
            </clipPath>
            <path d={shape} fill={p.color} />
            <g clipPath={`url(#${id})`}>
              {i === 1 && (
                <>
                  <rect
                    x="44"
                    y={h * 0.2}
                    width="112"
                    height={h * 0.6}
                    fill={ink}
                  />
                  <g fill="#bdd8cd" stroke="#fff" strokeWidth="5">
                    <circle cx="78" cy={h / 2} r={h * 0.18} />
                    {h > 100 && <circle cx="128" cy={h / 2} r={h * 0.12} />}
                  </g>
                </>
              )}
              {i === 2 && bandCells(22, h * 0.18, 156, h * 0.64, rank, livery)}
              {i === 3 && (
                <path
                  d={`M22 0L100 ${h}L178 0M100 0V${h}`}
                  stroke="#dfe9e6"
                  strokeWidth="7"
                  fill="none"
                />
              )}
              {i === 4 && (
                <path
                  d={`M20 ${h * 0.44}H180M20 ${h * 0.7}H180`}
                  stroke={ink}
                  strokeWidth="4"
                />
              )}
              <rect
                x="122"
                y="-5"
                width="80"
                height={h + 10}
                fill={ink}
                opacity=".22"
              />
              <rect
                x="24"
                y="-5"
                width="7"
                height={h + 10}
                fill="#fff"
                opacity=".5"
              />
            </g>
            <path d={shape} fill="none" stroke={ink} strokeWidth="3" />
          </g>
        );
      })}
    </g>
  );
}
export function Plume({ y }: { y: number }) {
  return (
    <g transform={`translate(0 ${y})`}>
      <path
        d="M34 0C10 90 48 260 100 420C152 260 190 90 166 0Z"
        fill="#f7b24a"
      />
      <path
        d="M52 0C40 70 70 180 100 280C130 180 160 70 148 0Z"
        fill="#fff3cf"
      />
    </g>
  );
}

/** What the client is asking for, drawn against the altitude goal. */
export function ContractPicture({
  contract,
  parts,
  rank,
}: {
  contract: Contract;
  parts: Stack;
  rank: number;
}) {
  const goal = contract.goals.find((g) => g.key === "h")?.min ?? 0;
  const cargo = contract.carry.map(lookup).find((x) => x.slot === "Payload");
  const size = parts.reduce((n, p) => n + p.height * 100, 0);
  const label = goal
    ? `${cargo ? cargo.part.name + " at" : "A rocket at"} ${goal} metres`
    : "The rocket held on the test stand, engine burning";
  return (
    <svg
      className="ask"
      viewBox="0 0 780 400"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={label}
    >
      {[1, 2, 3, 4].map((n, i) => (
        <rect
          key={n}
          y={i * 90}
          width="780"
          height="92"
          fill={`var(--tint-${n})`}
        />
      ))}
      {goal ? (
        <>
          <path
            d="M0 190C80 210 120 290 220 312S430 352 500 340S640 250 780 180V400H0Z"
            fill="#14222b"
          />
          <path
            d="M0 104H780"
            stroke="var(--ink)"
            strokeWidth="2"
            strokeDasharray="9 6"
          />
          {cargo ? (
            <>
              <path d="M370 104L214 312L520 336Z" fill="#fff" opacity=".42" />
              <rect
                x="334"
                y="84"
                width="72"
                height="40"
                fill={cargo.part.color}
                stroke={ink}
                strokeWidth="2"
              />
              <g fill="#bdd8cd" stroke="#fff" strokeWidth="3">
                <circle cx="358" cy="104" r="12" />
                {contract.carry.includes("p2") && (
                  <circle cx="386" cy="104" r="8" />
                )}
              </g>
            </>
          ) : (
            <g transform={`translate(346 ${104 - size * 0.24}) scale(.24)`}>
              <Plume y={size} />
              <VehicleArt parts={parts} rank={rank} />
            </g>
          )}
          <text x="16" y="94">
            {goal} m
          </text>
          {cargo && (
            <text x="420" y="94">
              {cargo.part.name}
            </text>
          )}
        </>
      ) : (
        <>
          <path d="M0 330H780V400H0Z" fill="#14222b" />
          <path
            d="M300 330V60H316V330ZM464 330V60H480V330ZM300 60H480V76H300ZM316 200H345V212H316ZM435 200H464V212H435Z"
            fill="#a84a2a"
          />
          <g transform={`translate(${390 - 26} 72) scale(.26)`}>
            <Plume y={size} />
            <VehicleArt parts={parts} rank={rank} />
          </g>
          <path
            d="M280 330H350L330 356H280ZM500 330H430L450 356H500Z"
            fill="#93bfb0"
          />
          <text x="16" y="318">
            0 m
          </text>
        </>
      )}
    </svg>
  );
}

/** Rounds a chart top so five equal blocks land on tidy numbers. */
export function blockStep(most: number) {
  return (
    [10, 20, 25, 40, 50, 80, 100, 120, 150, 200, 250, 400, 500, 1000].find(
      (s) => s * 5 >= most * 1.12,
    ) ?? Math.ceil(most / 4000) * 1000
  );
}
/** Altitude scale for flight. The magenta mark is the player's call. */
export function AltitudeBand({
  now,
  call,
  goal,
  limit,
}: {
  now: number;
  call: number;
  goal: number;
  /** A goal that is a ceiling. */
  limit?: boolean;
}) {
  const step = blockStep(Math.max(call, goal, 40));
  const top = step * 5;
  const H = 500;
  const y = (m: number) => H - 14 - (Math.min(m, top * 1.02) * (H - 28)) / top;
  const free = (m: number) =>
    [now, call, goal].every((x) => Math.abs(y(x) - y(m)) > 22);
  const apart = goal > 0 && Math.abs(y(goal) - y(call)) > 24;
  return (
    <svg
      className="altitude"
      viewBox={`-8 0 150 ${H}`}
      role="img"
      aria-label={`Altitude ${now.toFixed(0)} metres. You called ${call}${goal ? `, goal ${goal}` : ""}.`}
    >
      {bandCells(0, 14, 34, H - 28, -1, themed)}
      <rect
        x="0"
        y="14"
        width="34"
        height={H - 28}
        style={edge}
        strokeWidth="2"
      />
      {[0, 1, 2, 3, 4, 5].map(
        (i) =>
          free(i * step) && (
            <text key={i} x="46" y={y(i * step) + 6} className="dim">
              {i * step}
            </text>
          ),
      )}
      {goal > 0 && (
        <path
          d={`M0 ${y(goal)}H42`}
          stroke="var(--ink)"
          strokeWidth="3"
          strokeDasharray="6 3"
        />
      )}
      {apart && Math.abs(y(goal) - y(now)) > 22 && (
        <text x="46" y={y(goal) + 6}>
          {goal} {limit ? "limit" : "goal"}
        </text>
      )}
      <rect x="-8" y={y(call) - 4} width="150" height="8" fill="var(--call)" />
      <text x="46" y={y(call) + (y(call) < 34 ? 24 : -12)} className="yours">
        {+call.toFixed(1)} call
      </text>
      <path d={`M36 ${y(now)}l14 -9v18z`} fill="var(--ink)" />
      {Math.abs(y(now) - y(call) + 6) > 20 && (
        <text x="56" y={y(now) + 7} className="now">
          {now.toFixed(0)}
        </text>
      )}
    </svg>
  );
}
/** The debrief picture: what you called against what flew. */
export function CallChart({
  call,
  path,
  stop,
  goal,
  most,
}: {
  call: number;
  /** Altitude samples of the whole flight. */
  path: readonly { t: number; h: number }[];
  /** When the engine stopped, if it burned. */
  stop?: number;
  goal?: number;
  /** The goal is a ceiling, not a floor. */
  most?: boolean;
}) {
  const end = Math.max(1, path.at(-1)?.t ?? 1);
  const top = path.reduce((best, p) => (p.h > best.h ? p : best), {
    t: 0,
    h: 0,
  });
  const h = top.h;
  const step = blockStep(Math.max(call, h, goal ?? 0, 10));
  const W = 640,
    H = 440,
    L = 76,
    R = 16,
    T = 16,
    B = 42;
  const x = (s: number) => L + (s * (W - L - R)) / end;
  const y = (m: number) =>
    H - B - (Math.min(m, step * 5) * (H - T - B)) / (step * 5);
  // At most about 300 points, whatever the flight's length.
  const every = Math.max(1, Math.ceil(path.length / 300));
  const line = path
    .filter((_, i) => i % every === 0 || i === path.length - 1)
    .map((p) => `${x(p.t).toFixed(1)},${y(p.h).toFixed(1)}`)
    .join(" ");
  const ticks = [0, end / 2, end].map((s) => Math.round(s));
  // The peak label goes below the peak unless a line is in the way.
  const taken = [y(call), goal === undefined ? -99 : y(goal)];
  const below = taken.every((n) => Math.abs(n - (y(h) + 30)) > 26);
  const right = x(top.t) > W / 2;
  return (
    <svg
      className="call-chart"
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`Altitude over the whole flight. You called ${+call.toFixed(1)} metres and the rocket peaked at ${h.toFixed(1)} metres.`}
    >
      {[0, 1, 2, 3, 4].map((i) => (
        <rect
          key={i}
          x={L}
          y={y((i + 1) * step)}
          width={W - L - R}
          height={y(0) - y(step)}
          fill={`var(--tint-${Math.min(4, i + 1)})`}
          opacity=".3"
        />
      ))}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <text key={i} x={L - 8} y={y(i * step) + 6} textAnchor="end">
          {(i * step).toLocaleString("en")}
        </text>
      ))}
      {ticks.map((s, i) => (
        <text
          key={i}
          x={x(s)}
          y={H - 10}
          textAnchor={i === 2 ? "end" : i ? "middle" : "start"}
        >
          {s} s
        </text>
      ))}
      {stop !== undefined && stop > 0 && (
        <>
          <path
            d={`M${x(stop)} ${T}V${H - B}`}
            stroke="var(--muted)"
            strokeWidth="2"
            strokeDasharray="3 5"
          />
          <text
            className="dim"
            x={x(stop) + 8}
            y={T + 18}
            textAnchor={x(stop) > W - 160 ? "end" : "start"}
            dx={x(stop) > W - 160 ? -16 : 0}
          >
            Engine off {stop.toFixed(1)} s
          </text>
        </>
      )}
      {!!goal && (
        <>
          <path
            d={`M${L} ${y(goal)}H${W - R}`}
            stroke="var(--ink)"
            strokeWidth="2"
            strokeDasharray="8 6"
          />
          <text
            x={W - R - 10}
            y={y(goal) + (y(goal) < y(call) ? -8 : 20)}
            textAnchor="end"
          >
            {most ? "Limit" : "Goal"} {goal.toLocaleString("en")} m
          </text>
        </>
      )}
      <polyline points={line} fill="none" stroke="var(--ink)" strokeWidth="5" />
      <path
        d={`M${L} ${y(call)}H${W - R}`}
        stroke="var(--call)"
        strokeWidth="5"
      />
      <text
        className="yours"
        x={L + 10}
        y={
          y(call) + (y(call) < T + 24 || (goal && y(goal) < y(call)) ? 24 : -10)
        }
      >
        Your call {(+call.toFixed(1)).toLocaleString("en")} m
      </text>
      <circle
        cx={x(top.t)}
        cy={y(h)}
        r="8"
        fill="var(--ink)"
        stroke="var(--surface)"
        strokeWidth="3"
      />
      <text
        className="flown"
        x={right ? x(top.t) - 16 : Math.max(x(top.t) + 16, L + 250)}
        y={h > 0 ? y(h) + (below ? 34 : -16) : y(0) - 14}
        textAnchor={right ? "end" : "start"}
      >
        Peak {h.toFixed(1)} m
      </text>
    </svg>
  );
}
