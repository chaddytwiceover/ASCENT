import { useSyncExternalStore } from "react";

let current = location.hash.slice(1);
let guard: (() => void) | null = null;
const watchers = new Set<() => void>();
addEventListener("hashchange", () => {
  const next = location.hash.slice(1);
  if (next === current) return;
  if (guard) {
    // Stay here, leaving the refused page one step back in the history.
    history.pushState(null, "", "#" + current);
    guard();
    return;
  }
  current = next;
  watchers.forEach((tell) => tell());
});
export const useRoute = () =>
  useSyncExternalStore(
    (tell) => {
      watchers.add(tell);
      return () => watchers.delete(tell);
    },
    () => current,
  );
/** Calls back instead of leaving the page. Returns a function that lets go. */
export function holdPage(asked: () => void) {
  guard = asked;
  return () => {
    if (guard === asked) guard = null;
  };
}
