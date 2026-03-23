// High-frequency store: coordinates, real-time values
// Use selective subscriptions: useEngineStore(s => s.x) to avoid full re-renders

import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

interface EngineStore {
  // Runtime state for the active SRTC config
  state: Record<string, unknown>;
  draggingNodeId: string | null;

  setState: (state: Record<string, unknown>) => void;
  updateState: (patch: Record<string, unknown>) => void;
  setDragging: (id: string | null) => void;
}

export const useEngineStore = create<EngineStore>()(
  subscribeWithSelector((set) => ({
    state: {},
    draggingNodeId: null,

    setState: (state) => set({ state }),
    updateState: (patch) => set((s) => ({ state: { ...s.state, ...patch } })),
    setDragging: (id) => set({ draggingNodeId: id }),
  }))
);
