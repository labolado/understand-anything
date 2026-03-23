import { useState } from "react";
import type { SRTCConfig, CognitiveLevel } from "../../types/srtc";
import { SRTCEngine } from "../../core/engine";
import { usePedagogyStore } from "../../store/pedagogy";

export interface CPACascadeProps {
  concreteConfig: SRTCConfig;
  pictorialConfig: SRTCConfig;
  abstractConfig: SRTCConfig;
  onStageComplete?: (stage: CognitiveLevel) => void;
  width?: number;
  height?: number;
}

const STAGES: { id: CognitiveLevel; label: string; emoji: string }[] = [
  { id: "Concrete", label: "具象", emoji: "🧱" },
  { id: "Pictorial", label: "图示", emoji: "📊" },
  { id: "Abstract", label: "抽象", emoji: "∑" },
];

function isUnlocked(stage: CognitiveLevel, currentLevel: CognitiveLevel): boolean {
  const order: CognitiveLevel[] = ["Concrete", "Pictorial", "Abstract"];
  return order.indexOf(stage) <= order.indexOf(currentLevel);
}

export function CPACascade({
  concreteConfig,
  pictorialConfig,
  abstractConfig,
  onStageComplete,
  width = 720,
  height = 440,
}: CPACascadeProps) {
  const zpd = usePedagogyStore((s) => s.zpd);
  const setLevel = usePedagogyStore((s) => s.setLevel);
  const [activeStage, setActiveStage] = useState<CognitiveLevel>("Concrete");

  const configs: Record<CognitiveLevel, SRTCConfig> = {
    Concrete: concreteConfig,
    Pictorial: pictorialConfig,
    Abstract: abstractConfig,
  };

  // Filter Concrete stage: only show draggable nodes (no text type)
  const concreteFiltered: SRTCConfig = {
    ...concreteConfig,
    render_nodes: concreteConfig.render_nodes.filter(
      (n) => n.type !== "text" || n.interactions?.includes("draggable")
    ),
  };

  const activeConfig =
    activeStage === "Concrete"
      ? concreteFiltered
      : configs[activeStage];

  const handleTabClick = (stage: CognitiveLevel) => {
    if (!isUnlocked(stage, zpd.currentLevel)) return;
    setActiveStage(stage);
  };

  const handleComplete = () => {
    onStageComplete?.(activeStage);
    const order: CognitiveLevel[] = ["Concrete", "Pictorial", "Abstract"];
    const nextIdx = order.indexOf(activeStage) + 1;
    if (nextIdx < order.length) {
      const next = order[nextIdx];
      setLevel(next);
      setActiveStage(next);
    }
  };

  return (
    <div
      style={{
        background: "rgba(10, 10, 26, 0.97)",
        border: "1px solid rgba(212,165,116,0.2)",
        borderRadius: 16,
        overflow: "hidden",
        width,
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Stage tabs */}
      <div
        style={{
          display: "flex",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
          background: "rgba(0,0,0,0.3)",
        }}
      >
        {STAGES.map((stage) => {
          const unlocked = isUnlocked(stage.id, zpd.currentLevel);
          const active = activeStage === stage.id;
          return (
            <button
              key={stage.id}
              onClick={() => handleTabClick(stage.id)}
              style={{
                flex: 1,
                padding: "12px 0",
                border: "none",
                borderBottom: active
                  ? "2px solid #d4a574"
                  : "2px solid transparent",
                background: active
                  ? "rgba(212,165,116,0.1)"
                  : "transparent",
                color: active
                  ? "#d4a574"
                  : unlocked
                  ? "rgba(255,255,255,0.6)"
                  : "rgba(255,255,255,0.25)",
                cursor: unlocked ? "pointer" : "not-allowed",
                fontSize: 14,
                fontWeight: active ? 600 : 400,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                transition: "all 0.2s",
              }}
            >
              <span>{stage.emoji}</span>
              <span>{stage.label}</span>
              {!unlocked && (
                <span style={{ fontSize: 12, opacity: 0.6 }}>🔒</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Stage description */}
      <div
        style={{
          padding: "8px 16px",
          background: "rgba(0,0,0,0.2)",
          borderBottom: "1px solid rgba(255,255,255,0.05)",
        }}
      >
        <span style={{ color: "rgba(255,255,255,0.4)", fontSize: 12 }}>
          {activeStage === "Concrete" &&
            "具象阶段：拖动实物感知规律，文字说明已隐藏"}
          {activeStage === "Pictorial" &&
            "图示阶段：观察结构化图表，建立视觉模型"}
          {activeStage === "Abstract" &&
            "抽象阶段：用符号与公式表达概念"}
        </span>
      </div>

      {/* Engine area */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 16,
          minHeight: height,
        }}
      >
        {activeStage === "Abstract" ? (
          // Abstract: symbol-only input overlay
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 24,
              width: "100%",
            }}
          >
            <div
              style={{
                fontSize: 48,
                color: "#d4a574",
                fontFamily: "Georgia, serif",
                letterSpacing: 8,
              }}
            >
              a + b = b + a
            </div>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <input
                type="text"
                placeholder="输入公式..."
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(212,165,116,0.4)",
                  borderRadius: 10,
                  padding: "10px 16px",
                  color: "white",
                  fontSize: 16,
                  outline: "none",
                  width: 260,
                  textAlign: "center",
                  fontFamily: "monospace",
                }}
              />
              <button
                onClick={handleComplete}
                style={{
                  padding: "10px 20px",
                  borderRadius: 10,
                  border: "none",
                  background: "linear-gradient(135deg, #d4a574, #e8c99a)",
                  color: "#0a0a1a",
                  fontWeight: 700,
                  cursor: "pointer",
                  fontSize: 14,
                }}
              >
                完成 ✓
              </button>
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12, alignItems: "center" }}>
            <SRTCEngine config={activeConfig} width={width - 32} height={height - 32} />
            <button
              onClick={handleComplete}
              style={{
                padding: "8px 20px",
                borderRadius: 10,
                border: "1px solid rgba(212,165,116,0.4)",
                background: "rgba(212,165,116,0.1)",
                color: "#d4a574",
                cursor: "pointer",
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              {activeStage === "Concrete" ? "解锁图示阶段 →" : "解锁抽象阶段 →"}
            </button>
          </div>
        )}
      </div>

      {/* Level indicator */}
      <div
        style={{
          padding: "8px 16px",
          borderTop: "1px solid rgba(255,255,255,0.05)",
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <span style={{ color: "rgba(255,255,255,0.3)", fontSize: 11 }}>当前解锁:</span>
        {STAGES.map((s) => (
          <span
            key={s.id}
            style={{
              fontSize: 11,
              color: isUnlocked(s.id, zpd.currentLevel)
                ? "rgba(212,165,116,0.8)"
                : "rgba(255,255,255,0.2)",
              fontWeight: s.id === activeStage ? 700 : 400,
            }}
          >
            {s.label}
          </span>
        ))}
      </div>
    </div>
  );
}
