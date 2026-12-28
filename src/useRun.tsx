import { useEffect, useReducer, useState } from "react";
import type { Profile } from "./game/ascent";
import type { Scenario } from "./game/domain";
import { Flight } from "./game/flight";
import { setEngine, unlock } from "./sound";

/** Drives one flight in real time and redraws the readouts ten times a second. */
export function useRun(restored?: () => Flight | null) {
  const [flight, select] = useState<Flight | null>(restored ?? null);
  const [speed, rate] = useState(1);
  const [, refresh] = useReducer((n) => n + 1, 0);
  const running = flight?.status === "Running";
  const loud = running && !!flight?.burning;
  useEffect(() => {
    // Phones stop drawing hidden pages, so time stops too.
    function hide() {
      if (!document.hidden) return;
      flight?.pause();
      refresh();
    }
    document.addEventListener("visibilitychange", hide);
    return () => document.removeEventListener("visibilitychange", hide);
  }, [flight]);
  useEffect(() => {
    if (!loud) return;
    setEngine(true, flight?.snapshot.h);
    return () => setEngine(false);
  }, [loud, flight]);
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
        setEngine(
          flight!.status === "Running" && flight!.burning,
          flight!.snapshot.h,
        );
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
    toggle(scenario: Scenario, profile?: Profile) {
      unlock();
      const next = flight ?? new Flight(scenario, 120, profile);
      if (running) next.pause();
      else next.start();
      select(next);
      refresh();
    },
    pause() {
      flight?.pause();
      refresh();
    },
    /** Stops the engine now. Returns false when it was already off. */
    cut() {
      const done = !!flight?.cut();
      refresh();
      return done;
    },
    /** Runs the rest of the flight at once. */
    skip() {
      flight?.finish();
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
      {part !== undefined && (
        <>
          <i>.</i>
          {part}
        </>
      )}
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
      {[0.5, 1, 2, 5, 10].map((n) => (
        <option key={n} value={n}>
          {n}×
        </option>
      ))}
    </select>
  );
}
