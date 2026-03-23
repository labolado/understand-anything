// Sandbox.tsx - Parameter Sandbox: free exploration of physics/ecosystem scenarios
// Uses SRTCEngine internally, adds slider controls for all number-type state keys

import { useCallback, useEffect, useRef } from "react";
import type { SRTCConfig } from "../../types/srtc";
import { SRTCEngine } from "../../core/engine";
import { useEngineStore } from "../../store/engine";
import { evaluateCondition } from "../../core/evaluator";

export interface SandboxProps {
  config: SRTCConfig;
  physicsEngine?: "matterjs" | "none";
  onBoundaryHit?: (constraintId: string) => void;
  width?: number;
  height?: number;
}

function SliderPanel({
  config,
  onBoundaryHit,
}: {
  config: SRTCConfig;
  onBoundaryHit?: (constraintId: string) => void;
}) {
  const state = useEngineStore((s) => s.state);
  const updateState = useEngineStore((s) => s.updateState);
  const setState = useEngineStore((s) => s.setState);
  const prevStateRef = useRef<Record<string, unknown>>({});

  // Check constraints and fire onBoundaryHit if needed
  useEffect(() => {
    for (const constraint of config.constraints) {
      const wasViolated = evaluateCondition(constraint.condition, prevStateRef.current);
      const isViolated = evaluateCondition(constraint.condition, state);
      if (!wasViolated && isViolated && onBoundaryHit) {
        const tag = constraint.telemetry_tag ?? constraint.condition;
        onBoundaryHit(tag);
      }
    }
    prevStateRef.current = state;
  }, [state, config.constraints, onBoundaryHit]);

  const numberKeys = Object.entries(config.state)
    .filter(([, v]) => typeof v === "number")
    .map(([k]) => k);

  const handleReset = useCallback(() => {
    setState(config.state as Record<string, unknown>);
  }, [config.state, setState]);

  if (numberKeys.length === 0) return null;

  return (
    <div
      style={{
        background: "rgba(0,0,0,0.6)",
        backdropFilter: "blur(12px)",
        border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: 12,
        padding: "14px 18px",
        minWidth: 220,
        display: "flex",
        flexDirection: "column",
        gap: 12,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 2,
        }}
      >
        <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 11, letterSpacing: "0.08em" }}>
          参数控制
        </span>
        <button
          onClick={handleReset}
          style={{
            background: "rgba(108,92,231,0.15)",
            border: "1px solid rgba(108,92,231,0.4)",
            color: "#a29bfe",
            padding: "3px 10px",
            borderRadius: 6,
            cursor: "pointer",
            fontSize: 11,
          }}
        >
          重置
        </button>
      </div>

      {numberKeys.map((key) => {
        const val = (state[key] as number) ?? (config.state[key] as number);
        const initVal = config.state[key] as number;
        // Determine slider range: ±3× initial or at least [-100, 100]
        const range = Math.max(Math.abs(initVal) * 3, 100);
        const min = -range;
        const max = range;

        return (
          <div key={key} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 12,
                color: "rgba(255,255,255,0.7)",
              }}
            >
              <span>{key}</span>
              <span style={{ color: "#a29bfe", fontVariantNumeric: "tabular-nums" }}>
                {typeof val === "number" ? val.toFixed(1) : String(val)}
              </span>
            </div>
            <input
              type="range"
              min={min}
              max={max}
              step={(max - min) / 200}
              value={typeof val === "number" ? val : initVal}
              onChange={(e) => updateState({ [key]: parseFloat(e.target.value) })}
              style={{ width: "100%", accentColor: "#6c5ce7" }}
            />
          </div>
        );
      })}
    </div>
  );
}

export function Sandbox({
  config,
  physicsEngine = "none",
  onBoundaryHit,
  width = 800,
  height = 500,
}: SandboxProps) {
  // physicsEngine="matterjs" is a placeholder — falls back to SRTC transitions (none logic)
  void physicsEngine;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 12,
        alignItems: "flex-start",
      }}
    >
      <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
        <div
          style={{
            borderRadius: 16,
            overflow: "hidden",
            boxShadow: "0 16px 60px rgba(0,0,0,0.5)",
            border: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <SRTCEngine config={config} width={width} height={height} />
        </div>
        <SliderPanel config={config} onBoundaryHit={onBoundaryHit} />
      </div>

      <p style={{ color: "rgba(255,255,255,0.3)", fontSize: 12 }}>
        拖动对象进行探索 · 左侧滑块调节参数 · 点击重置恢复初始状态
      </p>
    </div>
  );
}
