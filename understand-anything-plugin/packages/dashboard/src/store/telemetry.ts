// Low-frequency store: interaction logs, debounced batch persistence
import { create } from "zustand";
import type { TelemetryEvent } from "../types/srtc";

const FLUSH_INTERVAL_MS = 5000;
const FLUSH_BATCH_SIZE = 50;

// Weights for strategy maturity formula
const W1 = 0.5;
const W2 = 0.3;
const W3 = 0.2;

// Threshold: low maturity for 60s triggers CPA downgrade callback
const LOW_MATURITY_THRESHOLD = 0.4;
const LOW_MATURITY_DURATION_MS = 60_000;

// Random clicking detection: >15 clicks in 10s
const RANDOM_CLICK_WINDOW_MS = 10_000;
const RANDOM_CLICK_COUNT = 15;

interface TelemetryStore {
  events: TelemetryEvent[];
  lastActionTime: number;
  // Covert assessment fields
  hesitationTime: number;
  trajectoryVariance: number;
  undoRate: number;
  strategyMaturity: number;
  // Internal: when we first dropped below LOW_MATURITY_THRESHOLD
  _lowMaturitySince: number | null;
  addEvent: (event: TelemetryEvent) => void;
  flush: () => TelemetryEvent[];
  // New covert assessment methods
  computeStrategyMaturity: () => number;
  detectRandomClicking: () => boolean;
  getHesitationTime: (targetId: string) => number;
}

let flushTimer: ReturnType<typeof setTimeout> | null = null;

export const useTelemetryStore = create<TelemetryStore>()((set, get) => ({
  events: [],
  lastActionTime: Date.now(),
  hesitationTime: 0,
  trajectoryVariance: 1,
  undoRate: 0,
  strategyMaturity: 1,
  _lowMaturitySince: null,

  addEvent: (event) => {
    set((s) => ({
      events: [...s.events, event],
      lastActionTime: event.ts,
    }));

    // Recompute maturity on each event
    const maturity = get().computeStrategyMaturity();
    const now = Date.now();

    set((s) => {
      let lowSince = s._lowMaturitySince;
      if (maturity < LOW_MATURITY_THRESHOLD) {
        if (lowSince === null) lowSince = now;
      } else {
        lowSince = null;
      }
      return { strategyMaturity: maturity, _lowMaturitySince: lowSince };
    });

    // Check if CPA downgrade should fire (>60s of low maturity)
    const { _lowMaturitySince } = get();
    if (_lowMaturitySince !== null && now - _lowMaturitySince >= LOW_MATURITY_DURATION_MS) {
      // Notify pedagogy store to downgrade CPA — import lazily to avoid circular dep
      import("./pedagogy").then(({ usePedagogyStore }) => {
        const { cpaStage } = usePedagogyStore.getState();
        if (cpaStage === "Abstract") {
          usePedagogyStore.getState().unlockCPA("Pictorial");
        } else if (cpaStage === "Pictorial") {
          usePedagogyStore.getState().unlockCPA("Concrete");
        }
      });
      // Reset timer so we don't fire repeatedly
      set({ _lowMaturitySince: now });
    }

    const { events, flush } = get();
    if (events.length >= FLUSH_BATCH_SIZE) {
      flush();
      return;
    }

    if (flushTimer) clearTimeout(flushTimer);
    flushTimer = setTimeout(() => {
      get().flush();
    }, FLUSH_INTERVAL_MS);
  },

  flush: () => {
    const { events } = get();
    if (events.length === 0) return [];
    // In production this would send to analytics; for now just clear
    set({ events: [] });
    return events;
  },

  computeStrategyMaturity: () => {
    const { events } = get();
    const now = Date.now();
    const window10s = now - 10_000;

    // Trajectory variance: ratio of straight-line distance to total path distance
    const dragEvents = events.filter((e) => e.action === "drag_end" && e.context.distance !== undefined);
    let trajectoryVariance = 1;
    if (dragEvents.length > 0) {
      // Simple proxy: average distance/durationMs ratio (higher = more direct)
      const ratios = dragEvents.map((e) => {
        const dist = e.context.distance ?? 0;
        const dur = e.context.durationMs ?? 1;
        return dur > 0 ? dist / dur : 1;
      });
      const avg = ratios.reduce((a, b) => a + b, 0) / ratios.length;
      // Normalize to 0-2 range, clamp to [0.01, 2]
      trajectoryVariance = Math.max(0.01, Math.min(2, avg / 5));
    }

    // Undo rate: undos in last 10s
    const recentUndos = events.filter((e) => e.action === "undo" && e.ts >= window10s).length;
    const undoRate = recentUndos / 10; // per second

    // Hesitation: average idle gap before drag_start
    const dragStarts = events.filter((e) => e.action === "drag_start");
    let hesitationPenalty = 0;
    if (dragStarts.length > 1) {
      const gaps: number[] = [];
      for (let i = 1; i < dragStarts.length; i++) {
        gaps.push((dragStarts[i].ts - dragStarts[i - 1].ts) / 1000);
      }
      const avgGap = gaps.reduce((a, b) => a + b, 0) / gaps.length;
      hesitationPenalty = Math.min(1, avgGap / 10);
    }

    const maturity = W1 * (1 / trajectoryVariance) - W2 * undoRate - W3 * hesitationPenalty;
    const clamped = Math.max(0, Math.min(1, maturity));

    set({ trajectoryVariance, undoRate, hesitationTime: hesitationPenalty * 10 });
    return clamped;
  },

  detectRandomClicking: () => {
    const { events } = get();
    const now = Date.now();
    const recentClicks = events.filter(
      (e) => e.action === "click" && e.ts >= now - RANDOM_CLICK_WINDOW_MS
    );
    return recentClicks.length > RANDOM_CLICK_COUNT;
  },

  getHesitationTime: (targetId: string) => {
    const { events } = get();
    // Find idle events pointing at targetId, return the most recent duration
    const idles = events.filter((e) => e.action === "idle" && e.targetId === targetId);
    if (idles.length === 0) return 0;
    const last = idles[idles.length - 1];
    return last.context.durationMs ?? 0;
  },
}));
