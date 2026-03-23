import { useRef, useCallback, type PointerEvent } from "react";

interface DragState {
  x: number;
  y: number;
  isDragging: boolean;
}

interface UseDragOptions {
  onDragStart?: (x: number, y: number) => void;
  onDrag?: (x: number, y: number, dx: number, dy: number) => void;
  onDragEnd?: (x: number, y: number) => void;
}

export function useDrag(options: UseDragOptions = {}) {
  const state = useRef<DragState>({ x: 0, y: 0, isDragging: false });
  const origin = useRef({ x: 0, y: 0 });

  const onPointerDown = useCallback(
    (e: PointerEvent) => {
      e.preventDefault();
      (e.target as Element).setPointerCapture(e.pointerId);
      const rect = (
        e.currentTarget.closest("svg") ?? e.currentTarget
      ).getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      state.current = { x, y, isDragging: true };
      origin.current = { x: e.clientX, y: e.clientY };
      options.onDragStart?.(x, y);
    },
    [options],
  );

  const onPointerMove = useCallback(
    (e: PointerEvent) => {
      if (!state.current.isDragging) return;
      const rect = (
        e.currentTarget.closest("svg") ?? e.currentTarget
      ).getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const dx = e.clientX - origin.current.x;
      const dy = e.clientY - origin.current.y;
      state.current.x = x;
      state.current.y = y;
      options.onDrag?.(x, y, dx, dy);
    },
    [options],
  );

  const onPointerUp = useCallback(
    (e: PointerEvent) => {
      if (!state.current.isDragging) return;
      state.current.isDragging = false;
      const rect = (
        e.currentTarget.closest("svg") ?? e.currentTarget
      ).getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      options.onDragEnd?.(x, y);
    },
    [options],
  );

  return { onPointerDown, onPointerMove, onPointerUp };
}
