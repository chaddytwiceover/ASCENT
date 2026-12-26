import type { ReactNode } from "react";
export function Header({ children }: { children: ReactNode }) {
  return (
    <header>
      <div className="wrap bar">
        <svg width="39" height="36" viewBox="0 0 40 36" aria-hidden>
          <path
            fill="#53def8"
            d="M0 33L19 2 24 10 10 33ZM14 33L26 14 38 33 21 25 16 33Z"
          />
        </svg>
        <strong>ASCENT</strong>
        <span className="agency">Meridian Flight Agency</span>
        <nav>{children}</nav>
      </div>
    </header>
  );
}
