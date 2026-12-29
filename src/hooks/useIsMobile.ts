import { useSyncExternalStore } from "react";

/** Mesmo corte do `md` do Tailwind. */
const QUERY = "(max-width: 767px)";

function subscribe(onChange: () => void) {
    const media = window.matchMedia(QUERY);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
}

export function useIsMobile(): boolean {
    return useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches);
}
