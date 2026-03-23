import { useState } from "react";
import { TeachBack } from "../components/pedagogy/TeachBack";

const TOPIC = "加法交换律";
const KEY_CONCEPTS = ["交换律", "加法", "顺序不影响结果"];

export default function DemoTeachBack() {
  const [mode, setMode] = useState<"confused_student" | "mistake_maker">("confused_student");
  const [coverage, setCoverage] = useState<number | null>(null);
  const [key, setKey] = useState(0);

  const handleComplete = (c: number) => setCoverage(c);

  const switchMode = (m: "confused_student" | "mistake_maker") => {
    setMode(m);
    setCoverage(null);
    setKey((k) => k + 1);
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 20,
        padding: 24,
        minHeight: "100%",
      }}
    >
      <div style={{ display: "flex", gap: 8, marginBottom: 4 }}>
        <button
          onClick={() => switchMode("confused_student")}
          style={{
            padding: "6px 16px",
            borderRadius: 8,
            border: "1px solid",
            borderColor:
              mode === "confused_student"
                ? "rgba(108,92,231,0.7)"
                : "rgba(255,255,255,0.15)",
            background:
              mode === "confused_student"
                ? "rgba(108,92,231,0.2)"
                : "transparent",
            color:
              mode === "confused_student" ? "#a29bfe" : "rgba(255,255,255,0.5)",
            cursor: "pointer",
            fontSize: 13,
          }}
        >
          🤔 困惑学生
        </button>
        <button
          onClick={() => switchMode("mistake_maker")}
          style={{
            padding: "6px 16px",
            borderRadius: 8,
            border: "1px solid",
            borderColor:
              mode === "mistake_maker"
                ? "rgba(231,92,92,0.7)"
                : "rgba(255,255,255,0.15)",
            background:
              mode === "mistake_maker"
                ? "rgba(231,92,92,0.2)"
                : "transparent",
            color:
              mode === "mistake_maker" ? "#fe9b9b" : "rgba(255,255,255,0.5)",
            cursor: "pointer",
            fontSize: 13,
          }}
        >
          ❌ 故意犯错
        </button>
      </div>

      <div
        style={{
          color: "rgba(255,255,255,0.4)",
          fontSize: 12,
          textAlign: "center",
        }}
      >
        主题: {TOPIC} · 关键概念: {KEY_CONCEPTS.join("、")}
      </div>

      <TeachBack
        key={key}
        topic={TOPIC}
        keyConceptNodes={KEY_CONCEPTS}
        aiPersonality={mode}
        onComplete={handleComplete}
      />

      {coverage !== null && (
        <div
          style={{
            padding: "10px 20px",
            background: "rgba(100,200,100,0.1)",
            border: "1px solid rgba(100,200,100,0.3)",
            borderRadius: 10,
            color: "rgba(255,255,255,0.7)",
            fontSize: 13,
          }}
        >
          onComplete 回调触发 — 覆盖率: {Math.round(coverage * 100)}%
        </div>
      )}
    </div>
  );
}
