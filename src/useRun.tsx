import { useEffect, useReducer, useState } from "react";
import type { Scenario } from "./game/domain";
import { Flight } from "./game/flight";

/** Drives one flight in real time and redraws the readouts ten times a second. */
export function useRun() {
  const [flight, select] = useState<Flight | null>(null);
  const [speed, rate] = useState(1);
  const [, refresh] = useReducer((n) => n + 1, 0);
  const running = flight?.status === "Running";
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
  return {
    flight,
    status: flight?.status,
    speed,
    rate,
    /** Starts a new flight, or pauses and resumes the current one. */
    toggle(scenario: Scenario) {
      const next = flight ?? new Flight(scenario);
      if (running) next.pause();
      else next.start();
      select(next);
      refresh();
    },
    abort() {
      flight?.abort();
      refresh();
    },
    reset() {
      select(null);
      rate(1);
    },
  };
}
/** A live reading. Pulls in the wide gap a monospaced decimal point leaves. */
export function Live({ value }: { value: string }) {
  const [whole, part] = value.split(".");
  return (
    <span className="live">
      {whole}
      <i>.</i>
      {part}
    </span>
  );
}
export function Speed({
  value,
  change,
}: {
  value: number;
  change: (speed: number) => void;
}) {
  return (
    <select
      aria-label="Simulation speed"
      value={value}
      onChange={(e) => change(+e.target.value)}
    >
      {[0.5, 1, 2, 5].map((n) => (
        <option key={n} value={n}>
          {n}×
        </option>
      ))}
    </select>
  );
}
