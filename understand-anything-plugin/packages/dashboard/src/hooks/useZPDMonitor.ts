// useZPDMonitor — connects pedagogy + telemetry stores
// Ticks the ZPD state machine every second, monitors strategy maturity for CPA downgrade
import { useEffect } from "react";
import { usePedagogyStore } from "../store/pedagogy";
import { useTelemetryStore } from "../store/telemetry";
import type { ZPDPhase } from "../store/pedagogy";
import type { ZPDState, CognitiveLevel } from "../types/srtc";

export interface ZPDMonitorResult {
  phase: ZPDPhase;
  zpd: ZPDState;
  cpaStage: CognitiveLevel;
  cpaUnlocked: Record<CognitiveLevel, boolean>;
  probeMessage: string;
  scaffoldHint: string;
  strategyMaturity: number;
  isRandomClicking: boolean;
}

export function useZPDMonitor(): ZPDMonitorResult {
  const tick = usePedagogyStore((s) => s.tick);
  const transitionPhase = usePedagogyStore((s) => s.transitionPhase);
  const phase = usePedagogyStore((s) => s.phase);
  const zpd = usePedagogyStore((s) => s.zpd);
  const cpaStage = usePedagogyStore((s) => s.cpaStage);
  const cpaUnlocked = usePedagogyStore((s) => s.cpaUnlocked);
  const probeMessage = usePedagogyStore((s) => s.probeMessage);
  const scaffoldHint = usePedagogyStore((s) => s.scaffoldHint);

  const strategyMaturity = useTelemetryStore((s) => s.strategyMaturity);
  const detectRandomClicking = useTelemetryStore((s) => s.detectRandomClicking);
  const computeStrategyMaturity = useTelemetryStore((s) => s.computeStrategyMaturity);

  // Tick the ZPD state machine every second
  useEffect(() => {
    const timer = setInterval(() => {
      tick();
      computeStrategyMaturity();
    }, 1000);
    return () => clearInterval(timer);
  }, [tick, computeStrategyMaturity]);

  // Detect random clicking → force bailout
  useEffect(() => {
    const timer = setInterval(() => {
      if (detectRandomClicking() && phase !== "bailout") {
        transitionPhase("bailout");
      }
    }, 2000);
    return () => clearInterval(timer);
  }, [detectRandomClicking, transitionPhase, phase]);

  const isRandomClicking = detectRandomClicking();

  return {
    phase,
    zpd,
    cpaStage,
    cpaUnlocked,
    probeMessage,
    scaffoldHint,
    strategyMaturity,
    isRandomClicking,
  };
}
