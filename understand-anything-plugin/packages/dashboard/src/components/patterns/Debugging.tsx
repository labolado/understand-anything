// Debugging.tsx — Stepwise algorithm debugging with timeline and error injection
import { useState, useEffect, useRef, useCallback } from "react";
import type { RenderNode } from "../../types/srtc";
import { evaluateBinding } from "../../core/evaluator";

interface TimelineStep {
  label: string;
  state: Record<string, unknown>;
  renderNodes: RenderNode[];
}

interface DebuggingProps {
  timeline: TimelineStep[];
  errorInjectionIndex: number;
  onFixApplied?: (isCorrect: boolean) => void;
  width?: number;
  height?: number;
}

function resolveProps(
  node: RenderNode,
  state: Record<string, unknown>
): Record<string, string | number | undefined> {
  const resolved: Record<string, string | number | undefined> = { ...node.props };
  for (const [prop, expr] of Object.entries(node.bindings)) {
    const val = evaluateBinding(expr, state);
    if (val !== undefined) resolved[prop] = val as string | number;
  }
  return resolved;
}

function StepSVG({
  step,
  isError,
  width,
  height,
}: {
  step: TimelineStep;
  isError: boolean;
  width: number;
  height: number;
}) {
  const { state, renderNodes } = step;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{
        display: "block",
        userSelect: "none",
        borderRadius: 12,
        border: isError
          ? "2px solid rgba(255,80,80,0.8)"
          : "2px solid rgba(255,255,255,0.06)",
        boxShadow: isError ? "0 0 24px rgba(255,60,60,0.35)" : undefined,
        transition: "border-color 0.3s, box-shadow 0.3s",
      }}
    >
      {/* Error overlay */}
      {isError && (
        <rect
          x={0}
          y={0}
          width={width}
          height={height}
          fill="rgba(255,60,60,0.06)"
          rx={10}
        />
      )}
      {renderNodes.map((node) => {
        const props = resolveProps(node, state);
        switch (node.type) {
          case "circle":
            return (
              <circle
                key={node.id}
                cx={props.cx}
                cy={props.cy}
                r={props.r}
                fill={props.fill as string}
                stroke={props.stroke as string}
                strokeWidth={props.strokeWidth}
                opacity={props.opacity}
              />
            );
          case "rect":
            return (
              <rect
                key={node.id}
                x={props.x}
                y={props.y}
                width={props.width}
                height={props.height}
                fill={props.fill as string}
                stroke={props.stroke as string}
                strokeWidth={props.strokeWidth}
                rx={props.rx}
                opacity={props.opacity}
              />
            );
          case "text":
            return (
              <text
                key={node.id}
                x={props.x}
                y={props.y}
                fill={props.fill as string}
                fontSize={props.fontSize}
                textAnchor={props.textAnchor as string}
                fontFamily={props.fontFamily as string}
                opacity={props.opacity}
              >
                {props.text as string}
              </text>
            );
          case "path":
            return (
              <path
                key={node.id}
                d={props.d as string}
                fill={props.fill as string}
                stroke={props.stroke as string}
                strokeWidth={props.strokeWidth}
                opacity={props.opacity}
              />
            );
          default:
            return null;
        }
      })}
    </svg>
  );
}

export function Debugging({
  timeline,
  errorInjectionIndex,
  onFixApplied,
  width = 700,
  height = 380,
}: DebuggingProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [fixInput, setFixInput] = useState("");
  const [fixAttempted, setFixAttempted] = useState(false);
  const [fixCorrect, setFixCorrect] = useState<boolean | null>(null);
  const [showFixPanel, setShowFixPanel] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const isErrorStep = currentStep === errorInjectionIndex;
  const totalSteps = timeline.length;

  // Auto-play
  useEffect(() => {
    if (!isPlaying) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }
    intervalRef.current = setInterval(() => {
      setCurrentStep((s) => {
        if (s >= totalSteps - 1) {
          setIsPlaying(false);
          return s;
        }
        return s + 1;
      });
    }, 1500);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isPlaying, totalSteps]);

  const stepBack = useCallback(() => {
    setCurrentStep((s) => Math.max(0, s - 1));
    setIsPlaying(false);
  }, []);

  const stepForward = useCallback(() => {
    setCurrentStep((s) => Math.min(totalSteps - 1, s + 1));
    setIsPlaying(false);
  }, [totalSteps]);

  const togglePlay = useCallback(() => {
    if (currentStep >= totalSteps - 1) {
      setCurrentStep(0);
    }
    setIsPlaying((p) => !p);
  }, [currentStep, totalSteps]);

  const handleStepClick = useCallback(
    (idx: number) => {
      setCurrentStep(idx);
      setIsPlaying(false);
    },
    []
  );

  const handleFixSubmit = useCallback(() => {
    if (!fixInput.trim()) return;
    // Correctness: the fix must mention the error step index (1-based or 0-based)
    const input = fixInput.toLowerCase();
    const correct =
      input.includes(String(errorInjectionIndex)) ||
      input.includes(String(errorInjectionIndex + 1));
    setFixCorrect(correct);
    setFixAttempted(true);
    onFixApplied?.(correct);
  }, [fixInput, errorInjectionIndex, onFixApplied]);

  const step = timeline[currentStep];
  if (!step) return null;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 0,
        width,
        background: "#10101a",
        borderRadius: 16,
        overflow: "hidden",
        border: "1px solid rgba(255,255,255,0.06)",
      }}
    >
      {/* Step label */}
      <div
        style={{
          padding: "10px 16px",
          background: "rgba(0,0,0,0.4)",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        <span
          style={{
            fontSize: 12,
            color: "rgba(255,255,255,0.4)",
            fontWeight: 600,
            letterSpacing: "0.08em",
          }}
        >
          STEP {currentStep + 1} / {totalSteps}
        </span>
        <span
          style={{
            fontSize: 13,
            color: isErrorStep ? "#ff6b6b" : "rgba(255,255,255,0.8)",
            fontWeight: isErrorStep ? 700 : 400,
          }}
          className={isErrorStep ? "animate-glow" : undefined}
        >
          {step.label}
        </span>
        {isErrorStep && (
          <span
            style={{
              marginLeft: "auto",
              fontSize: 11,
              background: "rgba(255,80,80,0.15)",
              border: "1px solid rgba(255,80,80,0.4)",
              color: "#ff6b6b",
              padding: "2px 10px",
              borderRadius: 8,
              cursor: "pointer",
              fontWeight: 700,
            }}
            onClick={() => setShowFixPanel((v) => !v)}
          >
            ⚠ Error detected — click to fix
          </span>
        )}
      </div>

      {/* SVG viewport */}
      <div
        className={currentStep >= 0 ? "animate-fade-in" : undefined}
        key={currentStep}
        style={{ background: "#0a0a14" }}
      >
        <StepSVG
          step={step}
          isError={isErrorStep}
          width={width}
          height={height}
        />
      </div>

      {/* Fix panel */}
      {showFixPanel && isErrorStep && (
        <div
          className="animate-fade-in"
          style={{
            padding: "12px 16px",
            background: "rgba(255,60,60,0.06)",
            borderTop: "1px solid rgba(255,80,80,0.2)",
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          <p style={{ fontSize: 13, color: "rgba(255,255,255,0.75)" }}>
            你发现了什么错误？描述修正方案：
          </p>
          <div style={{ display: "flex", gap: 8 }}>
            <input
              value={fixInput}
              onChange={(e) => setFixInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleFixSubmit()}
              placeholder="例如：步骤 2 比较顺序有误，应该交换..."
              style={{
                flex: 1,
                background: "rgba(255,255,255,0.07)",
                border: "1px solid rgba(255,255,255,0.15)",
                borderRadius: 8,
                color: "white",
                padding: "6px 12px",
                fontSize: 13,
                outline: "none",
              }}
            />
            <button
              onClick={handleFixSubmit}
              style={{
                background: "linear-gradient(135deg, #6c5ce7, #a29bfe)",
                border: "none",
                color: "white",
                padding: "6px 16px",
                borderRadius: 8,
                cursor: "pointer",
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              提交
            </button>
          </div>
          {fixAttempted && fixCorrect !== null && (
            <div
              className="animate-scale-in"
              style={{
                fontSize: 13,
                color: fixCorrect ? "#00b894" : "#ff6b6b",
                fontWeight: 700,
              }}
            >
              {fixCorrect ? "✓ 正确！你找到了错误所在。" : "✗ 再想想，错误在哪里？"}
            </div>
          )}
        </div>
      )}

      {/* Timeline controls */}
      <div
        style={{
          padding: "10px 16px",
          background: "rgba(0,0,0,0.4)",
          borderTop: "1px solid rgba(255,255,255,0.06)",
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        {/* Step indicators */}
        <div style={{ display: "flex", gap: 6, alignItems: "center", justifyContent: "center" }}>
          {timeline.map((s, i) => (
            <button
              key={i}
              onClick={() => handleStepClick(i)}
              title={s.label}
              style={{
                width: i === currentStep ? 28 : 10,
                height: 10,
                borderRadius: 5,
                border: "none",
                cursor: "pointer",
                background:
                  i === errorInjectionIndex
                    ? i === currentStep
                      ? "#ff6b6b"
                      : "rgba(255,107,107,0.45)"
                    : i === currentStep
                    ? "#6c5ce7"
                    : i < currentStep
                    ? "#00b894"
                    : "rgba(255,255,255,0.15)",
                transition: "all 0.25s cubic-bezier(0.34,1.56,0.64,1)",
                padding: 0,
              }}
            />
          ))}
        </div>

        {/* Progress bar */}
        <div
          style={{
            height: 3,
            background: "rgba(255,255,255,0.08)",
            borderRadius: 2,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${((currentStep + 1) / totalSteps) * 100}%`,
              background: "linear-gradient(90deg, #6c5ce7, #a29bfe)",
              borderRadius: 2,
              transition: "width 0.3s ease",
            }}
          />
        </div>

        {/* Playback buttons */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12 }}>
          <button
            onClick={stepBack}
            disabled={currentStep === 0}
            className="step-btn"
          >
            ◀ 上一步
          </button>
          <button
            onClick={togglePlay}
            style={{
              background: isPlaying
                ? "rgba(255,255,255,0.1)"
                : "linear-gradient(135deg, #6c5ce7, #a29bfe)",
              border: "none",
              color: "white",
              padding: "6px 20px",
              borderRadius: 8,
              cursor: "pointer",
              fontSize: 13,
              fontWeight: 600,
              minWidth: 80,
            }}
          >
            {isPlaying ? "⏸ 暂停" : currentStep >= totalSteps - 1 ? "↺ 重播" : "▶ 播放"}
          </button>
          <button
            onClick={stepForward}
            disabled={currentStep >= totalSteps - 1}
            className="step-btn"
          >
            下一步 ▶
          </button>
        </div>
      </div>
    </div>
  );
}

export default Debugging;
