import { createRoot } from "react-dom/client";
import "@fontsource-variable/special-gothic/wght.css";
import "@fontsource-variable/atkinson-hyperlegible-next/wght.css";
import "@fontsource/b612-mono/latin-400.css";
import "@fontsource/b612-mono/latin-700.css";
import "./style.css";
import { App } from "./App";
import { applyTheme } from "./theme";
applyTheme();
createRoot(document.getElementById("root")!).render(<App />);
if (import.meta.env.PROD && "serviceWorker" in navigator)
  navigator.serviceWorker.register("/sw.js").catch(() => {
    // The game still works online.
  });
