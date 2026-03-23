// StepGate — step-by-step gated reveal component
// Steps unlock based on SRTC constraint expressions evaluated against state

import { useState, useEffect, useRef } from "react";
import type { RenderNode } from "../../types/srtc";
import { SRTCEngine } from "../../core/engine";
import type { SRTCConfig } from "../../types/srtc";
import { evaluateCondition } from "../../core/evaluator";

interface Step {
  id: string;
  title: string;
  unlockCondition: string;    // SRTC constraint expression
  content: RenderNode[];
}

export interface StepGateProps {
  steps: Step[];
  state: Record<string, unknown>;
  onStepUnlocked?: (stepId: string) => void;
  onStateChange?: (newState: Record<string, unknown>) => void;
  width?: number;
  height?: number;
}

function makeInlineSRTCConfig(nodes: RenderNode[], state: Record<string, unknown>): SRTCConfig {
  return {
    version: "4.0",
    meta: { topic: "step-content", cognitiveLevel: "Concrete" },
    state,
    render_nodes: nodes,
    transitions: [],
    constraints: [],
  };
}

export default function StepGate({
  steps,
  state,
  onStepUnlocked,
  width = 680,
  height = 420,
}: StepGateProps) {
  const [unlockedIds, setUnlockedIds] = useState<Set<string>>(() => {
    // Initially unlock steps whose condition is met
    const s = new Set<string>();
    for (const step of steps) {
      if (evaluateCondition(step.unlockCondition, state)) s.add(step.id);
    }
    return s;
  });
  const [activeStep, setActiveStep] = useState<string>(steps[0]?.id ?? "");
  const [animatingIds, setAnimatingIds] = useState<Set<string>>(new Set());
  const prevUnlockedRef = useRef<Set<string>>(new Set(unlockedIds));

  // Re-evaluate unlock conditions when state changes
  useEffect(() => {
    const newUnlocked = new Set<string>();
    for (const step of steps) {
      if (evaluateCondition(step.unlockCondition, state)) newUnlocked.add(step.id);
    }
    // Detect newly unlocked steps
    const prev = prevUnlockedRef.current;
    const justUnlocked: string[] = [];
    for (const id of newUnlocked) {
      if (!prev.has(id)) justUnlocked.push(id);
    }
    if (justUnlocked.length > 0) {
      setAnimatingIds((a) => {
        const next = new Set(a);
        for (const id of justUnlocked) next.add(id);
        return next;
      });
      for (const id of justUnlocked) {
        onStepUnlocked?.(id);
        setTimeout(() => {
          setAnimatingIds((a) => {
            const next = new Set(a);
            next.delete(id);
            return next;
          });
        }, 700);
      }
    }
    prevUnlockedRef.current = newUnlocked;
    setUnlockedIds(newUnlocked);
  }, [state, steps, onStepUnlocked]);

  const SIDEBAR_W = 180;
  const contentW = width - SIDEBAR_W - 1;
  const contentH = height;

  const activeStepObj = steps.find((s) => s.id === activeStep);
  const isActiveUnlocked = activeStep ? unlockedIds.has(activeStep) : false;

  return (
    <div
      style={{
        display: "flex",
        width,
        height,
        background: "rgba(10,10,26,0.95)",
        borderRadius: 14,
        border: "1px solid rgba(255,255,255,0.08)",
        overflow: "hidden",
      }}
    >
      {/* Left: step progress sidebar */}
      <div
        style={{
          width: SIDEBAR_W,
          borderRight: "1px solid rgba(255,255,255,0.08)",
          display: "flex",
          flexDirection: "column",
          padding: "16px 0",
          overflowY: "auto",
        }}
      >
        <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", padding: "0 16px 12px", fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase" }}>
          步骤
        </div>
        {steps.map((step, idx) => {
          const unlocked = unlockedIds.has(step.id);
          const isActive = step.id === activeStep;
          const isAnimating = animatingIds.has(step.id);
          return (
            <button
              key={step.id}
              onClick={() => unlocked && setActiveStep(step.id)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "10px 16px",
                background: isActive ? "rgba(108,92,231,0.15)" : "transparent",
                border: "none",
                borderLeft: isActive ? "2px solid #6c5ce7" : "2px solid transparent",
                color: unlocked ? (isActive ? "#a29bfe" : "rgba(255,255,255,0.75)") : "rgba(255,255,255,0.25)",
                cursor: unlocked ? "pointer" : "not-allowed",
                textAlign: "left",
                fontSize: 13,
                transition: "all 0.2s",
                width: "100%",
              }}
              className={isAnimating ? "animate-fade-in" : undefined}
            >
              <span style={{
                width: 22, height: 22, borderRadius: "50%",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 11, fontWeight: 700, flexShrink: 0,
                background: unlocked ? (isActive ? "#6c5ce7" : "rgba(108,92,231,0.3)") : "rgba(255,255,255,0.08)",
                color: unlocked ? "white" : "rgba(255,255,255,0.2)",
                border: unlocked ? "none" : "1px solid rgba(255,255,255,0.1)",
              }}>
                {unlocked ? idx + 1 : "🔒"}
              </span>
              <span style={{ lineHeight: 1.3, fontSize: 12 }}>{step.title}</span>
            </button>
          );
        })}
      </div>

      {/* Right: content area */}
      <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
        {!activeStepObj ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: "rgba(255,255,255,0.3)", fontSize: 14 }}>
            选择一个步骤
          </div>
        ) : (
          <div style={{ position: "relative", width: contentW, height: contentH }}>
            {/* Locked overlay */}
            {!isActiveUnlocked && (
              <div style={{
                position: "absolute", inset: 0, zIndex: 10,
                display: "flex", flexDirection: "column",
                alignItems: "center", justifyContent: "center",
                background: "rgba(10,10,26,0.7)",
                backdropFilter: "blur(8px)",
                gap: 12,
              }}>
                <span style={{ fontSize: 36 }}>🔒</span>
                <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 14 }}>解锁条件未满足</span>
                <code style={{ color: "rgba(108,92,231,0.8)", fontSize: 11, background: "rgba(108,92,231,0.1)", padding: "4px 10px", borderRadius: 6 }}>
                  {activeStepObj.unlockCondition}
                </code>
              </div>
            )}

            {/* Content — blurred when locked */}
            <div
              style={{
                filter: isActiveUnlocked ? "none" : "blur(6px)",
                opacity: isActiveUnlocked ? 1 : 0.4,
                transition: "filter 0.4s, opacity 0.4s",
                width: "100%",
                height: "100%",
              }}
              className={isActiveUnlocked && animatingIds.has(activeStep) ? "animate-scale-in" : undefined}
            >
              {activeStepObj.content.length > 0 ? (
                <SRTCEngine
                  config={makeInlineSRTCConfig(activeStepObj.content, state)}
                  width={contentW}
                  height={contentH}
                />
              ) : (
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: "rgba(255,255,255,0.4)", fontSize: 13, padding: 24, textAlign: "center" }}>
                  {activeStepObj.title}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
