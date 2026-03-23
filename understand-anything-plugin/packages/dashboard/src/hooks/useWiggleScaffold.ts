// useWiggleScaffold — adds wiggle + glow CSS classes when idle too long
import { useEffect, RefObject } from "react";
import { useTelemetryStore } from "../store/telemetry";

export function useWiggleScaffold(
  elementRef: RefObject<HTMLElement | SVGElement | null>,
  idleThreshold = 5000
): void {
  const lastActionTime = useTelemetryStore((s) => s.lastActionTime);

  useEffect(() => {
    const el = elementRef.current;
    if (!el) return;

    const timer = setInterval(() => {
      const idleMs = Date.now() - lastActionTime;
      if (idleMs >= idleThreshold) {
        el.classList.add("animate-wiggle", "drop-shadow-glow");
      } else {
        el.classList.remove("animate-wiggle", "drop-shadow-glow");
      }
    }, 500);

    return () => {
      clearInterval(timer);
      el.classList.remove("animate-wiggle", "drop-shadow-glow");
    };
  }, [elementRef, lastActionTime, idleThreshold]);
}
