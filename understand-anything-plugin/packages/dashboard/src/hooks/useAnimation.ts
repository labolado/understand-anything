import { useRef, useEffect, useCallback } from "react";

/**
 * requestAnimationFrame loop hook.
 * callback receives elapsed ms since start.
 * Returns start/stop controls.
 */
export function useAnimation(
  callback: (elapsed: number) => void,
  active = true,
) {
  const rafId = useRef(0);
  const startTime = useRef(0);
  const cbRef = useRef(callback);
  cbRef.current = callback;

  const loop = useCallback((now: number) => {
    if (!startTime.current) startTime.current = now;
    cbRef.current(now - startTime.current);
    rafId.current = requestAnimationFrame(loop);
  }, []);

  useEffect(() => {
    if (active) {
      startTime.current = 0;
      rafId.current = requestAnimationFrame(loop);
    }
    return () => cancelAnimationFrame(rafId.current);
  }, [active, loop]);

  const stop = useCallback(() => cancelAnimationFrame(rafId.current), []);
  const start = useCallback(() => {
    cancelAnimationFrame(rafId.current);
    startTime.current = 0;
    rafId.current = requestAnimationFrame(loop);
  }, [loop]);

  return { start, stop };
}
