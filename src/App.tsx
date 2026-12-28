import { useCallback, useEffect, useState } from "react";
import { Hangar } from "./Hangar";
import { Contracts, Hub, Log } from "./Hub";
import { Lab } from "./Lab";
import { Mission } from "./Mission";
import { Recruit } from "./Recruit";
import { Shell } from "./Shell";
import { contracts, isOpen, settle, type Career } from "./game/career";
import type { Flight } from "./game/flight";
import { useRoute } from "./route";
import { load, loadFlight, save, saveFlight } from "./storage";
import "./career.css";

export function App() {
  const route = useRoute();
  const [loaded] = useState(load);
  const [career, setCareer] = useState(loaded.career);
  const [notice, warn] = useState(loaded.notice);
  const [last, remember] = useState("");
  const update = useCallback((next: Career | null) => {
    setCareer(next);
    warn(save(next));
    if (!next) saveFlight(null);
  }, []);
  useEffect(() => {
    // Reopening the app goes straight back to an interrupted flight.
    const left = loadFlight();
    if (left && loaded.career && !location.hash) location.hash = left.contract;
  }, [loaded]);
  const contract =
    career && contracts.find((c) => c.id === route && isOpen(career, c.id));
  if (contract && last !== contract.id) remember(contract.id);
  // The hangar builds for the contract last visited, or else the next one due.
  const target =
    career &&
    (contracts.find((c) => c.id === last && isOpen(career, c.id)) ??
      contracts.find((c) => !career.completed.includes(c.id)) ??
      contracts.at(-1)!);
  const finish = useCallback(
    (flight: Flight, predicted: number, manual = false) => {
      const result = settle(career!, contract!, flight, predicted, manual);
      update(result.career);
      return result.report;
    },
    [career, contract, update],
  );
  const alert = notice && (
    <p className="notice" role="alert">
      {notice}
    </p>
  );
  if (career && contract)
    return (
      <>
        {alert}
        <Mission
          key={contract.id}
          career={career}
          contract={contract}
          update={update}
          finish={finish}
        />
      </>
    );
  const at =
    route === "sandbox"
      ? route
      : !career
        ? "recruit"
        : route === "contracts" || route === "hangar" || route === "log"
          ? route
          : "";
  return (
    <>
      {alert}
      <Shell at={at} career={!!career}>
        {at === "sandbox" ? (
          <Lab />
        ) : !career ? (
          <Recruit start={update} />
        ) : at === "contracts" ? (
          <Contracts career={career} />
        ) : at === "hangar" ? (
          <Hangar career={career} contract={target!} update={update} />
        ) : at === "log" ? (
          <Log career={career} update={update} />
        ) : (
          <Hub career={career} />
        )}
      </Shell>
    </>
  );
}
