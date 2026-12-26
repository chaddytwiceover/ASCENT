import { useEffect, useRef, useState } from "react";
import { Boxes, Minus, Plus, Scan, X } from "lucide-react";
import {
  assemble,
  catalog,
  slots,
  type Design,
  type Stack,
} from "./game/catalog";
import type { createHangar } from "./hangar";
import "./assembly.css";

function Viewer({ parts }: { parts: Stack }) {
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
    if (mode === "3D inspection") view.current?.update(parts);
  }, [parts, mode]);
  return (
    <div className="inspector">
      <small>{mode}</small>
      <canvas
        ref={canvas}
        tabIndex={0}
        aria-label="Assembled vehicle. Arrow keys pan, Shift and arrows orbit."
        hidden={mode !== "3D inspection"}
      />
      {mode === "2D schematic" && (
        <div className="schematic">
          {parts.map((p) => (
            <div
              key={p.id}
              style={{ height: p.height * 36, background: p.color }}
            />
          ))}
        </div>
      )}
      {mode === "3D inspection" && (
        <>
          <div className="tools">
            <button
              aria-label="Zoom in"
              onClick={() => view.current?.zoom(0.8)}
            >
              <Plus />
            </button>
            <button
              aria-label="Zoom out"
              onClick={() => view.current?.zoom(1.25)}
            >
              <Minus />
            </button>
            <button
              aria-label="Reset view"
              onClick={() => view.current?.reset()}
            >
              <Scan />
            </button>
          </div>
          <span>Drag to orbit · Shift-drag or use two fingers to pan</span>
        </>
      )}
    </div>
  );
}

export function Assembly({
  design,
  owned,
  close,
  apply,
}: {
  design: Design;
  /** Career mode: which parts can be fitted. Omitted when everything can. */
  owned?: (id: string) => boolean;
  close: () => void;
  apply: (d: Design) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, change] = useState(design);
  const [active, focus] = useState(0);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  const { parts, scenario, issue, cost, weight, ratio, a } = assemble(draft);
  const selected = parts[active];
  return (
    <dialog
      className="assembly"
      ref={dialog}
      onClose={close}
      aria-labelledby="assemblyTitle"
    >
      <div className="bar">
        <h2 id="assemblyTitle">
          <Boxes />
          Vehicle assembly
        </h2>
        <button
          aria-label="Close assembly"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
      </div>
      <div className="bench">
        <div className="catalog">
          {slots.map((slot, i) => (
            <label key={slot}>
              {slot}
              <select
                aria-label={slot}
                value={draft[slot]}
                onFocus={() => focus(i)}
                onChange={(e) => {
                  focus(i);
                  change({ ...draft, [slot]: e.target.value });
                }}
              >
                {catalog[slot].map((p) => (
                  <option
                    key={p.id}
                    value={p.id}
                    disabled={owned && !owned(p.id)}
                  >
                    {p.name} · {p.mass.toLocaleString("en-US")} kg
                    {owned && !owned(p.id) && " · Not owned"}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
        <Viewer parts={parts} />
        <div className="checks">
          <h3>Preflight checks</h3>
          <dl>
            {[
              ["Total mass", scenario.mass.toLocaleString("en-US") + " kg"],
              ["Weight", weight.toLocaleString("en-US") + " N"],
              ["Thrust", scenario.thrust.toLocaleString("en-US") + " N"],
              ["Thrust / weight", ratio.toFixed(3)],
              ...(owned ? [] : [["Research cost", cost + " pts"]]),
            ].map(([name, value]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p role="status" className={issue || !a ? "warn" : "online"}>
            {issue || (a ? "Liftoff possible" : "Compatible · Remains on pad")}
          </p>
          <button
            className="primary"
            disabled={!!issue}
            onClick={() => apply(draft)}
          >
            Use design
          </button>
          <aside>
            <strong>{selected.name}</strong>
            <p>{selected.lesson}</p>
            <small>
              {selected.tag} · {selected.cost} pts
            </small>
          </aside>
        </div>
      </div>
    </dialog>
  );
}
