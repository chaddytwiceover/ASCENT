import { Assembly } from "./Assembly";
import { Debrief } from "./Debrief";
import { Header } from "./Header";
import { MissionPanel } from "./MissionPanel";
import {
  blockers,
  owns,
  type Career,
  type Contract,
  type Report,
} from "./game/career";
import { initial, assemble, type Design } from "./game/catalog";
import { Boxes } from "lucide-react";
import { useState, useEffect, useMemo, useRef, useReducer } from "react";
import {
  Activity,
  ArrowUp,
  BookOpen,
  Building2,
  ChevronDown,
  Gauge,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Square,
  X,
  Zap,
} from "lucide-react";
import { forces, validate } from "./game/domain";
import { Flight } from "./game/flight";
import { FlightView } from "./FlightView";

const presets = [
  ["Nominal launch", "20000", "300000"],
  ["Underpowered", "20000", "150000"],
  ["Balanced forces", "20000", "196200"],
];
const metrics = [
  ["h", "Altitude", "m", "#4bdefa", ArrowUp],
  ["v", "Velocity", "m/s", "#a898ff", Gauge],
  ["a", "Acceleration", "m/s²", "#ffb05a", Zap],
] as const;
function format(n: number) {
  return n.toLocaleString("en-US", { maximumFractionDigits: 2 });
}
export type Mission = {
  career: Career;
  contract: Contract;
  onDesign: (design: Design) => void;
  onFinish: (flight: Flight, predicted: number) => Report;
};
/** The flight console. Free play by default, or flying a contract. */
export function Lab({ mission }: { mission?: Mission }) {
  const [inputs, set] = useState(presets[0].slice(1));
  const [editing, edit] = useState(false);
  const [sandboxDesign, save] = useState(initial);
  const [linked, link] = useState(false);
  const design = mission?.career.design ?? sandboxDesign;
  const attached = !!mission || linked;
  const [prediction, predict] = useState("");
  const [report, file] = useState<Report | null>(null);
  const [flight, select] = useState<Flight | null>(null);
  const [speed, rate] = useState(1);
  const [, refresh] = useReducer((n) => n + 1, 0);
  const dialog = useRef<HTMLDialogElement>(null);
  // Manual scenarios have no assembled stack, so they show the default model.
  const parts = useMemo(
    () => assemble(attached ? design : initial).parts,
    [attached, design],
  );
  const running = flight?.status === "Running",
    paused = flight?.status === "Paused";
  useEffect(() => {
    if (!running || !flight) return;
    let last = performance.now(),
      published = last,
      id = 0;
    function frame(now: number) {
      flight!.advance(Math.max(0, now - last) / 1000, speed);
      last = now;
      if (now - published >= 99 || flight!.status !== "Running") {
        refresh();
        published = now;
      }
      if (flight!.status === "Running") id = requestAnimationFrame(frame);
    }
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [running, flight, speed]);
  const ended =
    !!flight && ["Complete", "Aborted", "Fault"].includes(flight.status);
  const finish = mission?.onFinish;
  const settled = useRef<Flight | null>(null);
  useEffect(() => {
    if (!ended || !flight || !finish || settled.current === flight) return;
    settled.current = flight;
    file(finish(flight, Number(prediction)));
  }, [ended, flight, finish, prediction]);
  function reset() {
    select(null);
    rate(1);
    file(null);
    if (mission) predict("");
  }
  let scenario, error;
  try {
    scenario = mission
      ? assemble(design).scenario
      : validate(Number(inputs[0] || NaN), Number(inputs[1] || NaN));
  } catch (e) {
    error = (e as Error).message;
  }
  const problems = mission ? blockers(mission.career, mission.contract) : [];
  const predicted = prediction.trim() !== "" && Number(prediction) >= 0;
  const cleared = !!scenario && (!mission || (!problems.length && predicted));
  const f = scenario && forces(scenario);
  const snap = flight?.snapshot;
  const preset = presets.findIndex(
    (p) => p[1] === inputs[0] && p[2] === inputs[1],
  );
  const status = flight?.status ?? (error ? "Invalid" : "Ready");
  return (
    <>
      <Header>
        <a className="button" href="#">
          <Building2 />
          {mission ? "Headquarters" : "Career"}
        </a>
        <button onClick={() => dialog.current?.showModal()}>
          <BookOpen />
          Model guide
        </button>
      </Header>
      <main className="wrap">
        <div className="title">
          <h1>{mission ? mission.contract.title : "Sandbox"}</h1>
          <button disabled={!!flight} onClick={() => edit(true)}>
            <Boxes />
            {mission
              ? "Open hangar"
              : attached
                ? "Edit design"
                : "Assemble vehicle"}
          </button>
          <small>EARTH &nbsp; / &nbsp; 9.81 m/s²</small>
        </div>
        <div className="top">
          {mission ? (
            <MissionPanel
              contract={mission.contract}
              problems={problems}
              prediction={prediction}
              predict={predict}
              locked={!!flight}
              report={report}
            />
          ) : (
            <section className="setup">
              <h2>
                <SlidersHorizontal />
                Scenario setup
              </h2>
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
                    <ChevronDown />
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
                            inputs.map((x, j) =>
                              i === j ? e.target.value : x,
                            ),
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
                    <small className={f.a ? "online" : "online warn"}>
                      {f.a ? "Liftoff possible" : "Ground supported"}
                    </small>
                  </div>
                )
              )}
            </section>
          )}
          <section className="view">
            <div className="window">
              <FlightView
                flight={flight}
                status={status}
                parts={parts}
                assembled={attached}
              />
              <div className="hud">
                <small>SIMULATION TIME</small>
                <div>T+ {(snap?.t ?? 0).toFixed(2).padStart(5, "0")} s</div>
                <small className="strip">
                  ALT {(snap?.h ?? 0).toFixed(1)} m
                  {f && ` / MASS ${format(scenario!.mass)} kg`}
                </small>
              </div>
              <small role="status" className="badge online">
                {running && flight?.lag ? "Catching up" : status}
              </small>
            </div>
            <div className="controls">
              <button
                className="primary"
                disabled={!cleared || (!!flight && !running && !paused)}
                onClick={() => {
                  const next = flight ?? new Flight(scenario!);
                  if (running) next.pause();
                  else next.start();
                  select(next);
                  refresh();
                }}
              >
                {running ? <Pause /> : <Play />}
                {running
                  ? "Pause"
                  : paused
                    ? "Resume"
                    : mission
                      ? "Launch"
                      : "Start simulation"}
              </button>
              <button
                disabled={!flight || (!!mission && !ended)}
                onClick={reset}
              >
                <RotateCcw />
                Reset
              </button>
              <button
                disabled={!running && !paused}
                onClick={() => {
                  flight?.abort();
                  refresh();
                }}
              >
                <Square />
                Abort
              </button>
              <select
                aria-label="Simulation speed"
                value={speed}
                onChange={(e) => rate(+e.target.value)}
              >
                {[0.5, 1, 2, 5].map((n) => (
                  <option key={n} value={n}>
                    {n}×
                  </option>
                ))}
              </select>
            </div>
          </section>
        </div>
        <h2 className="tele">
          <Activity />
          Flight telemetry<small>10 Hz &nbsp; / &nbsp; 10 s RUN</small>
        </h2>
        <div className="plots">
          {metrics.map(([key, name, unit, color, Icon]) => {
            const max = Math.max(
              1,
              ...(flight?.history.map((s) => s[key]) ?? []),
            );
            const points = flight?.history
              .map((s) => [s.t * 30, 65 - (s[key] * 60) / max].join(","))
              .join(" ");
            return (
              <section key={key}>
                <h3>
                  <Icon color={color} />
                  {name}
                </h3>
                <div className="value" style={{ color }}>
                  {snap ? snap[key].toFixed(2) : "0.00"} <span>{unit}</span>
                </div>
                <svg
                  className="chart"
                  viewBox="0 0 300 70"
                  preserveAspectRatio="none"
                  aria-label={name + " over time"}
                >
                  <path
                    d="M0 5H300M0 35H300M0 65H300M75 0V65M150 0V65M225 0V65"
                    stroke="#2b3949"
                    strokeDasharray="3 3"
                  />
                  <polyline
                    points={points || "0,65 300,65"}
                    stroke={color}
                    strokeWidth="2"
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
          owned={mission && ((id) => owns(mission.career, id))}
          close={() => edit(false)}
          apply={(d) => {
            if (mission) {
              mission.onDesign(d);
              edit(false);
              return;
            }
            const { scenario } = assemble(d);
            save(d);
            set([String(scenario.mass), String(scenario.thrust)]);
            link(true);
            edit(false);
          }}
        />
      )}
      {mission && report && (
        <Debrief
          report={report}
          contract={mission.contract}
          career={mission.career}
          retry={reset}
        />
      )}
      <dialog ref={dialog}>
        <button aria-label="Close" onClick={() => dialog.current?.close()}>
          <X />
        </button>
        <h2>Model guide</h2>
        <p>
          Every run lasts 10 seconds from rest. In the sandbox, choose a preset
          or edit mass and thrust. On a contract, fit parts in the hangar and
          log a predicted altitude before launch.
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
          metre, beside a virtual ruler marked every 10 m up to 700 m. Vehicle
          shape, terrain and flame are illustrative and never affect results.
          The 2D schematic compresses altitude. Each plot scales independently
          from zero to its running maximum (minimum scale 1). Idle lines mark
          zero. Pause or abort holds the last state.
        </p>
      </dialog>
    </>
  );
}
