import { useState, type ReactNode } from "react";
import {
  FileText,
  FlaskConical,
  House,
  List,
  Moon,
  Sun,
  Warehouse,
} from "lucide-react";
import { Logo } from "./art";
import { isNight, setNight } from "./theme";

const links = [
  ["", "Hub", House],
  ["contracts", "Contracts", FileText],
  ["hangar", "Hangar", Warehouse],
  ["log", "Log", List],
] as const;
export type Place = (typeof links)[number][0] | "sandbox" | "recruit";
/** Navigation frame for every ground screen: a rail on wide screens, tabs on phones. */
export function Shell({
  at,
  career,
  children,
}: {
  at: Place;
  /** Career screens exist only once a career does. */
  career: boolean;
  children: ReactNode;
}) {
  const [night, turn] = useState(isNight);
  const Icon = night ? Sun : Moon;
  return (
    <div className="shell">
      <header className="rail">
        <a href="#" className="home" aria-label="ASCENT">
          <Logo />
        </a>
        <nav aria-label="Main">
          {(career ? links : links.slice(0, 1)).map(([to, name, Icon]) => (
            <a
              key={to}
              href={"#" + to}
              aria-current={
                at === to || (at === "recruit" && !to) ? "page" : undefined
              }
            >
              <Icon />
              <span>{name}</span>
            </a>
          ))}
        </nav>
        <div className="extra">
          <a
            href="#sandbox"
            aria-current={at === "sandbox" ? "page" : undefined}
          >
            <FlaskConical />
            <span>Sandbox</span>
          </a>
          <button
            aria-label={night ? "Switch to day" : "Switch to night"}
            onClick={() => {
              setNight(!night);
              turn(!night);
            }}
          >
            <Icon />
            <span>{night ? "Day" : "Night"}</span>
          </button>
        </div>
      </header>
      {children}
    </div>
  );
}
