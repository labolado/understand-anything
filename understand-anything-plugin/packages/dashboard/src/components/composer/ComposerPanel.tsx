import { useState } from "react";
import { useComposerStore } from "../../store/composer";
import { CPACascade } from "../pedagogy/CPACascade";
import type { ComposerPipelineState } from "../../types/composer";

const STEPS = [
  { key: "planning", label: "规划" },
  { key: "designing", label: "设计" },
  { key: "executing", label: "生成" },
  { key: "validating", label: "验证" },
  { key: "ready", label: "就绪" },
] as const;

const STATUS_ORDER: Record<string, number> = {
  idle: -1,
  planning: 0,
  designing: 1,
  executing: 2,
  validating: 3,
  ready: 4,
  error: -1,
};

function ProgressBar({ status }: { status: ComposerPipelineState["status"] }) {
  const currentIdx = STATUS_ORDER[status] ?? -1;

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 4, padding: "16px 0" }}>
      {STEPS.map((step, i) => {
        const done = currentIdx > i;
        const active = currentIdx === i;
        return (
          <div key={step.key} style={{ display: "flex", alignItems: "center", flex: 1 }}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 6,
                flex: 1,
              }}
            >
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 13,
                  fontWeight: 600,
                  background: done
                    ? "#00b894"
                    : active
                    ? "rgba(108,92,231,0.8)"
                    : "rgba(255,255,255,0.08)",
                  color: done || active ? "white" : "rgba(255,255,255,0.3)",
                  border: active
                    ? "2px solid #a29bfe"
                    : "2px solid transparent",
                  animation: active ? "pulse 1.5s ease-in-out infinite" : "none",
                }}
              >
                {done ? "✓" : i + 1}
              </div>
              <span
                style={{
                  fontSize: 12,
                  color: done
                    ? "#00b894"
                    : active
                    ? "#a29bfe"
                    : "rgba(255,255,255,0.3)",
                  fontWeight: active ? 600 : 400,
                }}
              >
                {step.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div
                style={{
                  height: 2,
                  flex: 1,
                  background: done
                    ? "#00b894"
                    : "rgba(255,255,255,0.08)",
                  borderRadius: 1,
                  marginBottom: 22,
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

const DIFFICULTIES = [
  { value: "easy" as const, label: "简单" },
  { value: "medium" as const, label: "中等" },
  { value: "hard" as const, label: "困难" },
];

export function ComposerPanel() {
  const pipeline = useComposerStore((s) => s.pipeline);
  const compose = useComposerStore((s) => s.compose);
  const reset = useComposerStore((s) => s.reset);

  const [topic, setTopic] = useState("");
  const [age, setAge] = useState(10);
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("medium");

  const isRunning = ["planning", "designing", "executing", "validating"].includes(pipeline.status);

  const handleGenerate = () => {
    if (!topic.trim() || isRunning) return;
    compose(topic.trim(), age, difficulty);
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 20,
        width: "100%",
        maxWidth: 800,
        alignItems: "stretch",
      }}
    >
      {/* Pulse animation */}
      <style>{`
        @keyframes pulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(108,92,231,0.4); }
          50% { box-shadow: 0 0 0 8px rgba(108,92,231,0); }
        }
      `}</style>

      {/* Input area */}
      <div
        style={{
          background: "rgba(20,20,40,0.95)",
          border: "1px solid rgba(212,165,116,0.2)",
          borderRadius: 16,
          padding: 20,
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        <div style={{ color: "#d4a574", fontSize: 15, fontWeight: 600 }}>
          AI 场景创作
        </div>

        {/* Topic input */}
        <input
          type="text"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="输入知识点，如：光的折射、分数加法..."
          onKeyDown={(e) => e.key === "Enter" && handleGenerate()}
          style={{
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: 10,
            padding: "12px 16px",
            color: "white",
            fontSize: 15,
            outline: "none",
            width: "100%",
            boxSizing: "border-box",
          }}
        />

        {/* Age + Difficulty + Button */}
        <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          {/* Age selector */}
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 13 }}>年龄</span>
            <select
              value={age}
              onChange={(e) => setAge(Number(e.target.value))}
              style={{
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.15)",
                borderRadius: 8,
                padding: "6px 10px",
                color: "white",
                fontSize: 13,
                outline: "none",
              }}
            >
              {Array.from({ length: 7 }, (_, i) => i + 8).map((a) => (
                <option key={a} value={a} style={{ background: "#1e1e2e" }}>
                  {a}岁
                </option>
              ))}
            </select>
          </div>

          {/* Difficulty */}
          <div style={{ display: "flex", gap: 4 }}>
            {DIFFICULTIES.map((d) => (
              <button
                key={d.value}
                onClick={() => setDifficulty(d.value)}
                style={{
                  padding: "5px 14px",
                  borderRadius: 8,
                  border: "1px solid",
                  borderColor:
                    difficulty === d.value
                      ? "#6c5ce7"
                      : "rgba(255,255,255,0.12)",
                  background:
                    difficulty === d.value
                      ? "rgba(108,92,231,0.2)"
                      : "transparent",
                  color:
                    difficulty === d.value
                      ? "#a29bfe"
                      : "rgba(255,255,255,0.5)",
                  cursor: "pointer",
                  fontSize: 13,
                }}
              >
                {d.label}
              </button>
            ))}
          </div>

          {/* Generate button */}
          <button
            onClick={handleGenerate}
            disabled={!topic.trim() || isRunning}
            style={{
              marginLeft: "auto",
              padding: "9px 24px",
              borderRadius: 10,
              border: "none",
              background:
                isRunning
                  ? "rgba(108,92,231,0.3)"
                  : "linear-gradient(135deg, #6c5ce7, #a29bfe)",
              color: "white",
              fontSize: 14,
              fontWeight: 600,
              cursor: isRunning ? "wait" : "pointer",
              opacity: !topic.trim() ? 0.4 : 1,
              transition: "all 0.2s",
            }}
          >
            {isRunning ? "生成中..." : "生成场景"}
          </button>
        </div>
      </div>

      {/* Progress bar (only show when running or done) */}
      {pipeline.status !== "idle" && (
        <div
          style={{
            background: "rgba(20,20,40,0.95)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 16,
            padding: "8px 20px",
          }}
        >
          <ProgressBar status={pipeline.status} />
        </div>
      )}

      {/* Error state */}
      {pipeline.status === "error" && (
        <div
          style={{
            background: "rgba(231,92,92,0.08)",
            border: "1px solid rgba(231,92,92,0.3)",
            borderRadius: 12,
            padding: 16,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span style={{ color: "#fe9b9b", fontSize: 13 }}>
            {pipeline.error || "生成失败"}
          </span>
          <button
            onClick={() => {
              reset();
              if (topic.trim()) compose(topic.trim(), age, difficulty);
            }}
            style={{
              padding: "6px 16px",
              borderRadius: 8,
              border: "1px solid rgba(231,92,92,0.4)",
              background: "rgba(231,92,92,0.15)",
              color: "#fe9b9b",
              cursor: "pointer",
              fontSize: 13,
            }}
          >
            重新生成
          </button>
        </div>
      )}

      {/* Result area - show CPACascade when ready */}
      {pipeline.status === "ready" && pipeline.configs && pipeline.configs.length >= 3 && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 12,
            alignItems: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
            }}
          >
            <span style={{ color: "#00b894", fontSize: 13, fontWeight: 600 }}>
              场景生成完成
            </span>
            <button
              onClick={reset}
              style={{
                padding: "5px 14px",
                borderRadius: 8,
                border: "1px solid rgba(255,255,255,0.12)",
                background: "transparent",
                color: "rgba(255,255,255,0.5)",
                cursor: "pointer",
                fontSize: 12,
              }}
            >
              重置
            </button>
          </div>

          <CPACascade
            concreteConfig={pipeline.configs[0]}
            pictorialConfig={pipeline.configs[1]}
            abstractConfig={pipeline.configs[2]}
            onStageComplete={(s) => console.log("[Composer] stage complete:", s)}
            width={760}
            height={420}
          />
        </div>
      )}
    </div>
  );
}
