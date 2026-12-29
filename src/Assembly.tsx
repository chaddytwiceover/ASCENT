import { useEffect, useRef, useState, type ReactNode } from "react";
import { Minus, Plus, Scan, X } from "lucide-react";
import { VehicleArt } from "./art";
import {
  assemble,
  catalog,
  slots,
  type Design,
  type Stack,
} from "./game/catalog";
import { num } from "./format";
import type { createHangar } from "./hangar";
import "./assembly.css";

function Viewer({ parts, rank }: { parts: Stack; rank: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const view = useRef<ReturnType<typeof createHangar> | null>(null);
  const [mode, show] = useState("Loading 3D…");
  useEffect(() => {
    const el = canvas.current!;
    let active = true;
    function fallback() {
      if (active) show("2D schematic");
    }
    el.addEventListener("webglcontextlost", fallback);
    import("./hangar")
      .then(({ createHangar }) => {
        if (!active) return;
        view.current = createHangar(el);
        show("3D inspection");
      })
      .catch(fallback);
    return () => {
      active = false;
      el.removeEventListener("webglcontextlost", fallback);
      view.current?.dispose();
      view.current = null;
    };
  }, []);
  useEffect(() => {
    if (mode === "3D inspection") view.current?.update(parts, rank);
  }, [parts, rank, mode]);
  const size = parts.reduce((n, p) => n + p.height * 100, 0);
  return (
    <div className="inspector">
      <canvas
        ref={canvas}
        tabIndex={0}
        aria-label="Assembled vehicle. Arrow keys pan, Shift and arrows orbit."
        hidden={mode !== "3D inspection"}
      />
      {mode === "2D schematic" && (
        <svg
          viewBox={`-150 -60 500 ${size + 120}`}
          role="img"
          aria-label="Drawing of the assembled vehicle"
        >
          <VehicleArt parts={parts} rank={rank} />
        </svg>
      )}
      <small>{mode}</small>
      {mode === "3D inspection" && (
        <div className="tools">
          <button aria-label="Zoom in" onClick={() => view.current?.zoom(0.8)}>
            <Plus />
          </button>
          <button
            aria-label="Zoom out"
            onClick={() => view.current?.zoom(1.25)}
          >
            <Minus />
          </button>
          <button aria-label="Reset view" onClick={() => view.current?.reset()}>
            <Scan />
          </button>
        </div>
      )}
    </div>
  );
}

export type Offer = {
  /** What pressing the tag does. */
  action: "Fit" | "Buy";
  /** Shown on the tag in place of the part class. */
  note?: string;
  blocked?: boolean;
  /** Extra control beneath the tag, such as a return button. */
  extra?: ReactNode;
};
/** Slots on the left, the vehicle in the middle, choices and figures on the right. */
export function Workbench({
  design,
  rank,
  offer = () => ({ action: "Fit" }),
  pick,
  children,
}: {
  design: Design;
  rank: number;
  offer?: (id: string) => Offer;
  pick: (design: Design, id: string) => void;
  children: ReactNode;
}) {
  const [slot, open] = useState<(typeof slots)[number]>("Engine");
  const { parts } = assemble(design);
  const heaviest = Math.max(...parts.map((p) => p.mass));
  return (
    <div className="bench">
      <div className="slots" role="group" aria-label="Slots">
        {parts.map((p, i) => (
          <button
            key={slots[i]}
            className="tag"
            aria-pressed={slot === slots[i]}
            aria-label={`${slots[i]}: ${p.name}`}
            onClick={() => open(slots[i])}
          >
            <span>{slots[i]}</span>
            <b>{p.name}</b>
            <em>{num(p.mass)} kg</em>
            <u style={{ width: (p.mass / heaviest) * 100 + "%" }} />
          </button>
        ))}
      </div>
      <Viewer parts={parts} rank={rank} />
      <div className="choices">
        <h2>{slot}</h2>
        <div className="tags" role="group" aria-label={slot + " parts"}>
          {catalog[slot].map((p) => {
            const { action, note, blocked, extra } = offer(p.id);
            const fitted = design[slot] === p.id;
            return (
              <div key={p.id}>
                <button
                  className="tag"
                  aria-pressed={fitted}
                  aria-label={`${action} ${p.name}`}
                  disabled={blocked}
                  onClick={() => pick({ ...design, [slot]: p.id }, p.id)}
                >
                  <span>
                    {note ?? (p.tag === "Universal" ? "Any frame" : p.tag)}
                  </span>
                  <b>{p.name}</b>
                  <em>{num(p.mass)} kg</em>
                  {p.thrust > 0 && <em>{p.thrust / 1000} kN</em>}
                  {p.propellant > 0 && <em>{num(p.propellant)} kg fuel</em>}
                  {p.burnRate > 0 && <em>{num(p.burnRate)} kg/s</em>}
                  {p.dragArea > 0 && <em>CdA {num(p.dragArea, 2)} m²</em>}
                </button>
                {extra}
              </div>
            );
          })}
        </div>
        {children}
      </div>
    </div>
  );
}
/** Thrust against weight on one shared scale. */
export function Lift({
  thrust,
  error = 0,
  source,
  mass,
}: {
  thrust: number;
  error?: number;
  source?: string;
  mass: number;
}) {
  const weight = mass * 9.81;
  const most = Math.max(thrust + error, weight);
  const sure = thrust - error > weight,
    never = thrust + error <= weight;
  return (
    <section className="lift">
      <h2>Will it lift?</h2>
      <div>
        <span>Thrust{source && `, ${source}`}</span>
        <b>
          {num(thrust)} N{error > 0 && ` ± ${num(error)}`}
        </b>
        <i style={{ width: (thrust / most) * 100 + "%" }} />
      </div>
      <div className="weight">
        <span>Weight</span>
        <b>{num(weight)} N</b>
        <i style={{ width: (weight / most) * 100 + "%" }} />
      </div>
      <p className={"st " + (sure ? "ok" : "wa")}>
        {sure
          ? "✓ Thrust beats weight"
          : never
            ? "▲ Too heavy, it stays on the pad"
            : "▲ Too close to call"}
      </p>
      <dl>
        <div>
          <dt>Total mass</dt>
          <dd>{num(mass)} kg</dd>
        </div>
        <div>
          <dt>Thrust / weight</dt>
          <dd>{(thrust / weight).toFixed(3)}</dd>
        </div>
      </dl>
    </section>
  );
}

/** Sandbox version: every part, applied only when the player says so. */
export function Assembly({
  design,
  close,
  apply,
}: {
  design: Design;
  close: () => void;
  apply: (d: Design) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, change] = useState(design);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  const { scenario, issue } = assemble(draft);
  return (
    <dialog
      className="assembly"
      ref={dialog}
      onClose={close}
      aria-labelledby="assemblyTitle"
    >
      <div className="bar">
        <h1 id="assemblyTitle">Vehicle assembly</h1>
        <button
          aria-label="Close assembly"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
      </div>
      <Workbench design={draft} rank={3} pick={change}>
        <Lift thrust={scenario.thrust} mass={scenario.mass} />
        {issue && (
          <p role="alert" className="st no">
            ✕ {issue}
          </p>
        )}
        <button className="go" disabled={!!issue} onClick={() => apply(draft)}>
          Use design
        </button>
      </Workbench>
    </dialog>
  );
}
