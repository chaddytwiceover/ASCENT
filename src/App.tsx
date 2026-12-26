import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { Headquarters } from "./Headquarters";
import { Lab, type Mission } from "./Lab";
import { Recruit } from "./Recruit";
import { contracts, isOpen, settle, type Career } from "./game/career";
import { load, save } from "./storage";
import "./career.css";

function watch(changed: () => void) {
  addEventListener("hashchange", changed);
  return () => removeEventListener("hashchange", changed);
}
export function App() {
  const route = useSyncExternalStore(watch, () => location.hash.slice(1));
  const [loaded] = useState(load);
  const [career, setCareer] = useState(loaded.career);
  const [notice, warn] = useState(loaded.notice);
  const update = useCallback((next: Career | null) => {
    setCareer(next);
    warn(save(next));
  }, []);
  const contract = contracts.find((c) => c.id === route);
  const mission = useMemo<Mission | null>(
    () =>
      career && contract && isOpen(career, contract.id)
        ? {
            career,
            contract,
            onDesign: (design) => update({ ...career, design }),
            onFinish: (flight, predicted) => {
              const result = settle(career, contract, flight, predicted);
              update(result.career);
              return result.report;
            },
          }
        : null,
    [career, contract, update],
  );
  return (
    <>
      {notice && (
        <p className="notice" role="alert">
          {notice}
        </p>
      )}
      {route === "sandbox" ? (
        <Lab key="sandbox" />
      ) : mission ? (
        <Lab key={mission.contract.id} mission={mission} />
      ) : career ? (
        <Headquarters career={career} update={update} />
      ) : (
        <Recruit start={update} />
      )}
    </>
  );
}
