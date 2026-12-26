import { useEffect, useRef, useState } from "react";
import type { Stack } from "./game/catalog";
import type { Flight } from "./game/flight";
import type { Camera, createLaunch } from "./launch";
import { Scene } from "./Scene";

type View = Camera | "schematic";
const views: [View, string][] = [
  ["pad", "Pad camera"],
  ["chase", "Chase camera"],
  ["onboard", "Onboard camera"],
  ["schematic", "2D schematic"],
];
export function FlightView({
  flight,
  status,
  parts,
  assembled,
}: {
  flight: Flight | null;
  status: string;
  parts: Stack;
  assembled: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const launch = useRef<ReturnType<typeof createLaunch> | null>(null);
  // Reduced motion starts on the still schematic. 3D remains an explicit choice.
  const [view, choose] = useState<View>(() =>
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
      ? "schematic"
      : "pad",
  );
  const [ready, setReady] = useState(false);
  const [failed, fail] = useState(false);
  const wanted = view !== "schematic" && !failed;
  const lit =
    !!flight &&
    flight.scenario.thrust > 0 &&
    status !== "Aborted" &&
    status !== "Fault";

  useEffect(() => {
    if (!wanted) return;
    const el = canvas.current!;
    let active = true;
    function fallback() {
      if (active) fail(true);
    }
    el.addEventListener("webglcontextlost", fallback);
    import("./launch")
      .then(({ createLaunch }) => {
        if (!active) return;
        launch.current = createLaunch(el);
        setReady(true);
      })
      .catch(fallback);
    return () => {
      active = false;
      el.removeEventListener("webglcontextlost", fallback);
      launch.current?.dispose();
      launch.current = null;
      setReady(false);
    };
  }, [wanted]);
  useEffect(() => {
    if (ready) launch.current?.setVehicle(parts);
  }, [ready, parts]);
  useEffect(() => {
    if (!ready || view === "schematic") return;
    const mode = view;
    let id = 0;
    function frame() {
      launch.current?.draw({
        height: flight?.renderHeight ?? 0,
        time: flight?.snapshot.t ?? 0,
        lit,
        mode,
      });
      if (flight?.status === "Running") id = requestAnimationFrame(frame);
    }
    frame();
    return () => cancelAnimationFrame(id);
  }, [ready, view, flight, status, lit]);

  return (
    <>
      {!(wanted && ready) && (
        <Scene height={flight?.snapshot.h ?? 0} lit={lit} />
      )}
      {wanted && (
        <canvas
          ref={canvas}
          hidden={!ready}
          role="img"
          aria-label="3D launch view. Altitude is shown in the telemetry below."
        />
      )}
      <div className="cam">
        <select
          aria-label="Camera"
          value={failed ? "schematic" : view}
          onChange={(e) => choose(e.target.value as View)}
        >
          {views.map(([id, name]) => (
            <option key={id} value={id} disabled={failed && id !== "schematic"}>
              {name}
            </option>
          ))}
        </select>
        <span>
          {failed
            ? "3D unavailable"
            : !wanted
              ? "Generic drawing"
              : !ready
                ? "Loading 3D…"
                : assembled
                  ? "Assembled vehicle"
                  : "Default vehicle"}
        </span>
      </div>
    </>
  );
}
