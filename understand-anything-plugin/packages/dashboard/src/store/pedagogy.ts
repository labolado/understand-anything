// Medium-frequency store: ZPD state machine, CPA level, curriculum progress
import { create } from "zustand";
import type { ZPDState, CognitiveLevel } from "../types/srtc";

export type ZPDPhase = "observe" | "probe" | "scaffold" | "bailout";

interface PedagogyStore {
  zpd: ZPDState;
  // ZPD state machine
  phase: ZPDPhase;
  idleStartTime: number | null;
  probeMessage: string;
  scaffoldHint: string;
  cpaStage: CognitiveLevel;
  cpaUnlocked: Record<CognitiveLevel, boolean>;
  // Original actions
  setLevel: (level: CognitiveLevel) => void;
  recordError: () => void;
  recordSuccess: () => void;
  setScaffold: (s: ZPDState["activeScaffold"]) => void;
  updateStrategyScore: (score: number) => void;
  // New state machine actions
  tick: () => void;
  transitionPhase: (phase: ZPDPhase) => void;
  unlockCPA: (level: CognitiveLevel) => void;
  resetSession: () => void;
}

const IDLE_TO_PROBE_MS = 8000;

const DEFAULT_PROBE_MESSAGES: Record<ZPDPhase, string> = {
  observe: "",
  probe: "你观察到这里发生了什么变化？",
  scaffold: "试试把注意力集中在红色的阀门上。",
  bailout: "",
};

export const usePedagogyStore = create<PedagogyStore>()((set, get) => ({
  zpd: {
    currentLevel: "Concrete",
    errorStreak: 0,
    strategyScore: 1,
    activeScaffold: "none",
  },
  phase: "observe",
  idleStartTime: null,
  probeMessage: DEFAULT_PROBE_MESSAGES.probe,
  scaffoldHint: DEFAULT_PROBE_MESSAGES.scaffold,
  cpaStage: "Concrete",
  cpaUnlocked: { Concrete: true, Pictorial: false, Abstract: false },

  setLevel: (level) =>
    set((s) => ({ zpd: { ...s.zpd, currentLevel: level } })),

  recordError: () =>
    set((s) => {
      const streak = s.zpd.errorStreak + 1;
      let scaffold = s.zpd.activeScaffold;
      if (streak === 1) scaffold = "wiggle";
      if (streak === 2) scaffold = "hint";
      if (streak >= 3) scaffold = "worked_example";

      // Drive ZPD phase from error streak
      let phase = s.phase;
      if (streak === 1 && phase === "observe") phase = "probe";
      if (streak === 2 && phase === "probe") phase = "scaffold";
      if (streak >= 3 && phase !== "bailout") phase = "bailout";

      return { zpd: { ...s.zpd, errorStreak: streak, activeScaffold: scaffold }, phase };
    }),

  recordSuccess: () =>
    set((s) => ({
      zpd: { ...s.zpd, errorStreak: 0, activeScaffold: "none" },
      phase: "observe" as ZPDPhase,
      idleStartTime: null,
    })),

  setScaffold: (activeScaffold) =>
    set((s) => ({ zpd: { ...s.zpd, activeScaffold } })),

  updateStrategyScore: (score) =>
    set((s) => ({ zpd: { ...s.zpd, strategyScore: score } })),

  tick: () => {
    const { phase, idleStartTime } = get();
    if (phase === "bailout") return;

    const now = Date.now();
    if (idleStartTime === null) {
      set({ idleStartTime: now });
      return;
    }

    const idleMs = now - idleStartTime;
    if (idleMs >= IDLE_TO_PROBE_MS && phase === "observe") {
      set({ phase: "probe" });
    }
  },

  transitionPhase: (phase) => set({ phase }),

  unlockCPA: (level) =>
    set((s) => ({
      cpaUnlocked: { ...s.cpaUnlocked, [level]: true },
      cpaStage: level,
    })),

  resetSession: () =>
    set({
      zpd: { currentLevel: "Concrete", errorStreak: 0, strategyScore: 1, activeScaffold: "none" },
      phase: "observe",
      idleStartTime: null,
      probeMessage: DEFAULT_PROBE_MESSAGES.probe,
      scaffoldHint: DEFAULT_PROBE_MESSAGES.scaffold,
      cpaStage: "Concrete",
      cpaUnlocked: { Concrete: true, Pictorial: false, Abstract: false },
    }),
}));
