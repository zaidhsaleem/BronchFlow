import { useSyncExternalStore } from "react";
const query = "(prefers-reduced-motion: reduce)";
function listen(update: () => void) {
  const media = matchMedia(query);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}
export function useReducedMotion() {
  return useSyncExternalStore(
    listen,
    () => matchMedia(query).matches,
    () => false,
  );
}
