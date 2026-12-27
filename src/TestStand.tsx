import { useEffect, useRef, useState } from "react";
import { Flame, X } from "lucide-react";
import { num } from "./format";
import {
  firingsLeft,
  knownThrust,
  lookup,
  test,
  type Career,
  type Contract,
} from "./game/career";
import { bench, burns, limits, type Firing } from "./game/stand";

const pace = 5;
const still = () =>
  !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

function HeatChart({
  firing,
  limit,
  burn,
  at,
}: {
  firing?: Firing;
  limit: number;
  burn: number;
  /** Seconds of the trace to show. */
  at: number;
}) {
  const W = 640,
    H = 330,
    L = 80,
    R = 14,
    T = 14,
    B = 36;
  const x = (t: number) => L + (t * (W - L - R)) / burn;
  const y = (heat: number) => T + ((106 - heat) * (H - T - B)) / 50;
  const seen = firing?.trace.filter((p) => p.t <= at + 1e-9) ?? [];
  const end = seen.at(-1);
  return (
    <svg
      className="heat"
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`Pump heat during the burn. Your limit is ${limit} percent. Damage starts at 100 percent.`}
    >
      {[60, 70, 80, 90].map((v, i) => (
        <rect
          key={v}
          x={L}
          y={y(v + 10)}
          width={W - L - R}
          height={y(0) - y(10)}
          fill={`var(--tint-${i + 1})`}
          opacity=".3"
        />
      ))}
      {[60, 70, 80, 90, 100].map((v) => (
        <text key={v} x={L - 8} y={y(v) + 6} textAnchor="end">
          {v}%
        </text>
      ))}
      {[0, burn / 2, burn].map((t) => (
        <text
          key={t}
          x={x(t)}
          y={H - 8}
          textAnchor={t === burn ? "end" : "middle"}
        >
          {t} s
        </text>
      ))}
      <path
        d={`M${L} ${y(100)}H${W - R}`}
        stroke="var(--failure)"
        strokeWidth="3"
        strokeDasharray="4 4"
      />
      <text x={W - R - 6} y={y(100) - 7} textAnchor="end" className="harm">
        ✕ Damage
      </text>
      {seen.length > 1 && (
        <polyline
          points={seen
            .map((p) => `${x(p.t).toFixed(1)},${y(p.heat).toFixed(1)}`)
            .join(" ")}
          fill="none"
          stroke="var(--ink)"
          strokeWidth="4"
          strokeLinejoin="round"
        />
      )}
      <path
        d={`M${L} ${y(limit)}H${W - R}`}
        stroke="var(--call)"
        strokeWidth="5"
      />
      <text x={L + 10} y={y(limit) + 22} className="yours">
        Your limit {limit}%
      </text>
      {end && (
        <circle
          cx={x(end.t)}
          cy={y(end.heat)}
          r="7"
          fill="var(--ink)"
          stroke="var(--surface)"
          strokeWidth="3"
        />
      )}
    </svg>
  );
}
function verdict(f: Firing) {
  if (f.result === "damaged")
    return `The pump burned through at ${num(f.seconds, 1)} s. Mara has bolted on a new unit, and the old readings left with the old engine.`;
  if (f.result === "full")
    return `Ran the full ${f.burn} s. ${f.samples.length} clean readings.`;
  return f.fault
    ? `Your limit stopped it at ${num(f.seconds, 1)} s. The pump was running away, so that saved the engine. ${f.samples.length} readings kept.`
    : `Your limit stopped it at ${num(f.seconds, 1)} s. The pump was only warm, so a looser limit would have given more readings. ${f.samples.length} kept.`;
}
export function TestStand({
  career,
  contract,
  update,
  close,
}: {
  career: Career;
  contract: Contract;
  update: (career: Career) => void;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [burn, plan] = useState(10);
  const [limit, set] = useState(90);
  const [clock, tick] = useState(-1);
  const [shown, show] = useState<Firing | null>(null);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  const firing = !!shown && clock < shown.seconds;
  useEffect(() => {
    if (!shown || !firing) return;
    const from = performance.now();
    let id = requestAnimationFrame(function step(now) {
      const t = Math.min(shown.seconds, ((now - from) / 1000) * pace);
      tick(t);
      if (t < shown.seconds) id = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(id);
  }, [shown]);
  const engine = career.design.Engine;
  const left = firingsLeft(career, contract);
  const known = knownThrust(career, contract);
  const seconds = Math.max(0, clock);
  const name = lookup(engine).part.name;
  return (
    <dialog
      className="stand"
      ref={dialog}
      onClose={close}
      aria-labelledby="standTitle"
    >
      <div className="bar">
        <h1 id="standTitle">Test stand</h1>
        <button
          aria-label="Leave the stand"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
      </div>
      <div className="stand-body">
        <div>
          <HeatChart
            firing={shown ?? undefined}
            limit={shown && firing ? shown.limit : limit}
            burn={shown && firing ? shown.burn : burn}
            at={shown && shown.burn === burn ? seconds : firing ? seconds : -1}
          />
          <p role="status" className="verdict">
            {firing
              ? `Burning, ${num(seconds, 1)} s`
              : shown
                ? verdict(shown)
                : `This ${name} is up to 3% stronger or weaker than its label. A test firing tells you which. Longer burns measure better, but the pump keeps heating up.`}
          </p>
        </div>
        <div>
          <fieldset disabled={firing || !left}>
            <legend>Burn time</legend>
            <div className="burns">
              {burns.map((b) => (
                <button
                  key={b}
                  type="button"
                  aria-pressed={burn === b}
                  onClick={() => plan(b)}
                >
                  {b} s
                </button>
              ))}
            </div>
          </fieldset>
          <label>
            Shutdown limit <b className="yours">{limit}%</b>
            <input
              type="range"
              aria-label="Shutdown limit"
              min={limits.min}
              max={limits.max}
              value={limit}
              disabled={firing || !left}
              onChange={(e) => set(+e.target.value)}
            />
          </label>
          <p className="note">
            Shutdown takes half a second. Too tight ends a healthy burn early.
            Too loose and a runaway pump wrecks the engine.
          </p>
          <button
            className="go"
            disabled={firing || !left}
            onClick={() => {
              const next = test(career, contract, burn, limit);
              const result = bench(
                next.seed,
                next.tests,
                contract.id,
                engine,
              ).firings.at(-1)!;
              // Saved before it plays, so leaving can't undo a bad burn.
              update(next);
              tick(still() ? result.seconds : 0);
              show(result);
            }}
          >
            <Flame />
            Fire engine
          </button>
          <p className="note">
            {left
              ? `${left} of 2 firings left for this contract.`
              : "No firings left for this contract."}
          </p>
          <div className="finding">
            <span>
              {firing || known.source === "label"
                ? `${name}, going by its label`
                : `${name}, measured`}
            </span>
            {firing ? (
              <b>Measuring…</b>
            ) : (
              <b>
                {num(known.thrust)} N
                {known.error > 0 && <small> ± {num(known.error)}</small>}
              </b>
            )}
          </div>
          {!firing && shown && (
            <button onClick={() => dialog.current?.close()}>
              Back to the pad
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}
