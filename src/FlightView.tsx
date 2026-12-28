import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Stack } from "./game/catalog";
import type { Flight } from "./game/flight";
import type { Camera, createLaunch } from "./launch";
import { Scene } from "./Scene";

type View = Camera | "schematic";
const views: [View, string][] = [
  ["pad", "Pad"],
  ["chase", "Chase"],
  ["onboard", "Onboard"],
  ["schematic", "2D"],
];
export function FlightView({
  flight,
  status,
  parts,
  rank,
  call,
  tools,
}: {
  flight: Flight | null;
  status: string;
  parts: Stack;
  rank: number;
  /** Called altitude, drawn as a line across the scene. */
  call?: number;
  /** Extra controls for the camera bar. */
  tools?: ReactNode;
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
    flight.currentThrust > 0 &&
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
    if (ready) launch.current?.setVehicle(parts, rank);
  }, [ready, parts, rank]);
  useEffect(() => {
    if (!ready || view === "schematic") return;
    const mode = view;
    let id = 0;
    function frame() {
      launch.current?.draw({
        height: flight?.renderHeight ?? 0,
        time: flight?.snapshot.t ?? 0,
        lit: !!flight?.currentThrust,
        mode,
        call,
      });
      if (flight?.status === "Running") id = requestAnimationFrame(frame);
    }
    frame();
    return () => cancelAnimationFrame(id);
  }, [ready, view, flight, status, lit, call]);

  return (
    <>
      {!(wanted && ready) && (
        <Scene
          height={flight?.snapshot.h ?? 0}
          lit={lit}
          parts={parts}
          rank={rank}
          call={call}
        />
      )}
      {wanted && (
        <canvas
          ref={canvas}
          hidden={!ready}
          role="img"
          aria-label="3D launch view. Altitude is shown in the readouts."
        />
      )}
      <div className="cam plate" data-theme="dark">
        <div role="group" aria-label="Camera">
          {views.map(([id, name]) => (
            <button
              key={id}
              type="button"
              aria-pressed={(failed ? "schematic" : view) === id}
              disabled={failed && id !== "schematic"}
              onClick={() => choose(id)}
            >
              {name}
            </button>
          ))}
        </div>
        {tools}
        {(failed || (wanted && !ready)) && (
          <span>{failed ? "3D unavailable" : "Loading 3D…"}</span>
        )}
      </div>
    </>
  );
}
