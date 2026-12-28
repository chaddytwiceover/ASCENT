import { useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Boxes,
  Pause,
  Play,
  RotateCcw,
  Square,
  X,
} from "lucide-react";
import { Assembly } from "./Assembly";
import { FlightView } from "./FlightView";
import { initial, assemble } from "./game/catalog";
import { forces, validate } from "./game/domain";
import { SoundButton } from "./SoundButton";
import { Live, Speed, useRun } from "./useRun";

const presets = [
  ["Nominal launch", "20000", "300000"],
  ["Underpowered", "20000", "150000"],
  ["Balanced forces", "20000", "196200"],
];
const metrics = [
  ["h", "Altitude", "m"],
  ["v", "Velocity", "m/s"],
  ["a", "Acceleration", "m/s²"],
] as const;
function format(n: number) {
  return n.toLocaleString("en-US", { maximumFractionDigits: 2 });
}
/** The sandbox: every part, exact engines and no objectives. */
export function Lab() {
  const [inputs, set] = useState(presets[0].slice(1));
  const [editing, edit] = useState(false);
  const [design, save] = useState(initial);
  const [attached, link] = useState(false);
  const { flight, status: run, speed, rate, toggle, abort, reset } = useRun();
  const dialog = useRef<HTMLDialogElement>(null);
  // Manual scenarios have no assembled stack, so they show the default model.
  const parts = useMemo(
    () => assemble(attached ? design : initial).parts,
    [attached, design],
  );
  const running = run === "Running",
    paused = run === "Paused";
  let scenario, error;
  try {
    scenario = validate(Number(inputs[0] || NaN), Number(inputs[1] || NaN));
  } catch (e) {
    error = (e as Error).message;
  }
  const f = scenario && forces(scenario);
  const snap = flight?.snapshot;
  const preset = presets.findIndex(
    (p) => p[1] === inputs[0] && p[2] === inputs[1],
  );
  const status = run ?? (error ? "Invalid" : "Ready");
  return (
    <>
      <main className="page sandbox">
        <div className="title">
          <h1>Sandbox</h1>
          <button disabled={!!flight} onClick={() => edit(true)}>
            <Boxes />
            {attached ? "Edit design" : "Assemble vehicle"}
          </button>
          <button onClick={() => dialog.current?.showModal()}>
            <BookOpen />
            Model guide
          </button>
        </div>
        <div className="top">
          <section className="setup">
            <h2>Scenario setup</h2>
            <fieldset onChange={() => link(false)} disabled={!!flight}>
              <label>
                Preset
                <div>
                  <select
                    value={attached ? -2 : preset}
                    onChange={(e) => set(presets[+e.target.value].slice(1))}
                  >
                    {attached && (
                      <option value="-2" disabled>
                        Assembled vehicle
                      </option>
                    )}
                    <option value="-1" disabled>
                      Custom
                    </option>
                    {presets.map(([p], i) => (
                      <option key={p} value={i}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </label>
              {["Vehicle mass", "Engine thrust"].map((name, i) => (
                <label key={name}>
                  {name}
                  <div>
                    <input
                      aria-label={name}
                      type="number"
                      step="any"
                      value={inputs[i]}
                      onChange={(e) =>
                        set(
                          inputs.map((x, j) => (i === j ? e.target.value : x)),
                        )
                      }
                    />
                    <span>{i ? "N" : "kg"}</span>
                  </div>
                </label>
              ))}
            </fieldset>
            {error ? (
              <p role="alert">{error}</p>
            ) : (
              f && (
                <div className="summary">
                  <div>
                    Weight<b>{format(f.weight)} N</b>
                  </div>
                  <div>
                    Thrust-to-weight
                    <b className={f.a ? "" : "warn"}>{f.ratio.toFixed(3)}</b>
                  </div>
                  <small className={f.a ? "st ok" : "st wa"}>
                    {f.a ? "✓ Liftoff possible" : "▲ Ground supported"}
                  </small>
                </div>
              )
            )}
          </section>
          <section className="view">
            <div className="window">
              <FlightView
                flight={flight}
                status={status}
                parts={parts}
                rank={3}
              />
              <div className="hud plate" data-theme="dark">
                <b>
                  <Live value={"T+" + (snap?.t ?? 0).toFixed(1)} /> s
                </b>
                <b>
                  <Live value={(snap?.h ?? 0).toFixed(1)} /> m
                </b>
              </div>
              <small role="status" className="flag plate" data-theme="dark">
                {running && flight?.lag ? "Catching up" : status}
              </small>
            </div>
            <div className="controls">
              <button
                className="go"
                disabled={!scenario || (!!flight && !running && !paused)}
                onClick={() => toggle(scenario!)}
              >
                {running ? <Pause /> : <Play />}
                {running ? "Pause" : paused ? "Resume" : "Start simulation"}
              </button>
              <button disabled={!flight} onClick={reset}>
                <RotateCcw />
                Reset
              </button>
              <button disabled={!running && !paused} onClick={abort}>
                <Square />
                Abort
              </button>
              <Speed value={speed} change={rate} />
              <SoundButton />
            </div>
          </section>
        </div>
        <h2 className="tele">Flight telemetry</h2>
        <div className="plots">
          {metrics.map(([key, name, unit]) => {
            const max = Math.max(
              1,
              ...(flight?.history.map((s) => s[key]) ?? []),
            );
            const points = flight?.history
              .map((s) => [s.t * 30, 65 - (s[key] * 60) / max].join(","))
              .join(" ");
            return (
              <section key={key}>
                <h3>{name}</h3>
                <div className="value">
                  <Live value={snap ? snap[key].toFixed(2) : "0.00"} />{" "}
                  <small>{unit}</small>
                </div>
                <svg
                  className="chart"
                  viewBox="0 0 300 70"
                  preserveAspectRatio="none"
                  aria-label={name + " over time"}
                >
                  <path
                    d="M0 5H300M0 35H300M0 65H300M75 0V65M150 0V65M225 0V65"
                    stroke="var(--hairline)"
                    strokeDasharray="3 3"
                  />
                  <polyline
                    points={points || "0,65 300,65"}
                    stroke="var(--ink)"
                    strokeWidth="3"
                    fill="none"
                    opacity={points ? 1 : 0.55}
                  />
                </svg>
                <div className="axis">
                  <span>0 s</span>
                  <span>5 s</span>
                  <span>10 s</span>
                </div>
              </section>
            );
          })}
        </div>
      </main>
      {editing && (
        <Assembly
          design={design}
          close={() => edit(false)}
          apply={(d) => {
            const { scenario } = assemble(d);
            save(d);
            set([String(scenario.mass), String(scenario.thrust)]);
            link(true);
            edit(false);
          }}
        />
      )}
      <dialog ref={dialog}>
        <button aria-label="Close" onClick={() => dialog.current?.close()}>
          <X />
        </button>
        <h2>Model guide</h2>
        <p>
          Every run lasts 10 seconds from rest. In the sandbox, choose a preset
          or edit mass and thrust, and engines deliver exactly what their labels
          say. On a contract, each engine is up to 3% above or below its label.
        </p>
        <p>
          Weight = mass × 9.81 m/s². Thrust divided by weight is a unitless
          ratio. Above 1, acceleration equals thrust divided by mass minus
          gravity. Otherwise the pad supports the vehicle. From rest, speed is
          acceleration × time and altitude is ½ × acceleration × time².
        </p>
        <p>
          Mass and thrust stay constant. Air resistance and fuel use are
          excluded. The 3D view draws altitude to scale, 1 scene unit to 1
          metre, beside a ruler marked every 10 m up to 700 m. Vehicle shape,
          terrain and flame are illustrative and never affect results. The 2D
          schematic compresses altitude. Each plot scales independently from
          zero to its running maximum (minimum scale 1). Idle lines mark zero.
          Pause or abort holds the last state.
        </p>
      </dialog>
    </>
  );
}
