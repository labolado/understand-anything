import { useState, useCallback } from "react";

export interface TeachBackProps {
  topic: string;
  keyConceptNodes: string[];
  onComplete?: (coverage: number) => void;
  aiPersonality?: "confused_student" | "mistake_maker";
}

type DialogPhase = "intro" | "awaiting_input" | "follow_up" | "complete";

interface Round {
  studentInput: string;
  aiResponse: string;
  missingConcepts: string[];
}

function checkCoverage(input: string, concepts: string[]): { covered: string[]; missing: string[] } {
  const lower = input.toLowerCase();
  const covered = concepts.filter((c) => lower.includes(c.toLowerCase()));
  const missing = concepts.filter((c) => !lower.includes(c.toLowerCase()));
  return { covered, missing };
}

const CONFUSED_INTRO = "我不太明白这个概念，你能教教我吗？";
const MISTAKE_INTRO_FN = (topic: string) =>
  `我觉得 ${topic} 就是说顺序很重要，先加哪个数结果会不一样，对吗？`;

export function TeachBack({
  topic,
  keyConceptNodes,
  onComplete,
  aiPersonality = "confused_student",
}: TeachBackProps) {
  const [phase, setPhase] = useState<DialogPhase>("intro");
  const [rounds, setRounds] = useState<Round[]>([]);
  const [inputText, setInputText] = useState("");

  const maxRounds = 3;
  const roundCount = rounds.length;

  const introMessage =
    aiPersonality === "mistake_maker" ? MISTAKE_INTRO_FN(topic) : CONFUSED_INTRO;

  const handleSubmit = useCallback(() => {
    if (!inputText.trim()) return;
    const { covered, missing } = checkCoverage(inputText, keyConceptNodes);
    const coverage = covered.length / keyConceptNodes.length;

    let aiResponse = "";
    if (coverage >= 1) {
      aiResponse = "哦！我明白了！谢谢你！😊";
    } else if (missing.length > 0 && roundCount < maxRounds - 1) {
      aiResponse = `可是...「${missing[0]}」是怎么回事呢？`;
    } else {
      aiResponse = `谢谢你的解释！我大概明白了一些，不过关于「${missing.join("、")}」还有些疑惑。😅`;
    }

    const newRound: Round = {
      studentInput: inputText,
      aiResponse,
      missingConcepts: missing,
    };
    const newRounds = [...rounds, newRound];
    setRounds(newRounds);
    setInputText("");

    if (coverage >= 1 || newRounds.length >= maxRounds) {
      setPhase("complete");
      onComplete?.(coverage);
    } else {
      setPhase("follow_up");
    }
  }, [inputText, keyConceptNodes, rounds, roundCount, onComplete]);

  const handleRestart = () => {
    setPhase("intro");
    setRounds([]);
    setInputText("");
  };

  return (
    <div
      style={{
        background: "rgba(20, 20, 40, 0.95)",
        border: "1px solid rgba(108,92,231,0.3)",
        borderRadius: 16,
        padding: 24,
        maxWidth: 600,
        width: "100%",
        display: "flex",
        flexDirection: "column",
        gap: 16,
      }}
    >
      {/* AI Avatar + Intro */}
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: "50%",
            background: "rgba(108,92,231,0.2)",
            border: "2px solid rgba(108,92,231,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 24,
            flexShrink: 0,
          }}
        >
          {phase === "complete" && rounds[rounds.length - 1]?.missingConcepts.length === 0
            ? "😊"
            : "🤔"}
        </div>
        <div
          style={{
            background: "rgba(108,92,231,0.15)",
            border: "1px solid rgba(108,92,231,0.3)",
            borderRadius: "4px 16px 16px 16px",
            padding: "10px 14px",
            color: "rgba(255,255,255,0.9)",
            fontSize: 14,
            lineHeight: 1.6,
            flex: 1,
          }}
        >
          {rounds.length === 0 ? (
            <>
              <span style={{ color: "rgba(162,155,254,0.8)", fontSize: 12, display: "block", marginBottom: 4 }}>
                AI 同学
              </span>
              {introMessage}
            </>
          ) : (
            <>
              <span style={{ color: "rgba(162,155,254,0.8)", fontSize: 12, display: "block", marginBottom: 4 }}>
                AI 同学
              </span>
              {rounds[rounds.length - 1].aiResponse}
            </>
          )}
        </div>
      </div>

      {/* Dialog history */}
      {rounds.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {rounds.slice(0, -1).map((r, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {/* Student bubble */}
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <div
                  style={{
                    background: "rgba(100,200,100,0.15)",
                    border: "1px solid rgba(100,200,100,0.3)",
                    borderRadius: "16px 4px 16px 16px",
                    padding: "8px 12px",
                    color: "rgba(255,255,255,0.85)",
                    fontSize: 13,
                    maxWidth: "80%",
                  }}
                >
                  <span style={{ color: "rgba(100,200,100,0.7)", fontSize: 11, display: "block", marginBottom: 2 }}>
                    你
                  </span>
                  {r.studentInput}
                </div>
              </div>
              {/* AI follow-up */}
              <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                <div style={{ width: 32, height: 32, borderRadius: "50%", background: "rgba(108,92,231,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>
                  🤔
                </div>
                <div
                  style={{
                    background: "rgba(108,92,231,0.1)",
                    border: "1px solid rgba(108,92,231,0.2)",
                    borderRadius: "4px 12px 12px 12px",
                    padding: "8px 12px",
                    color: "rgba(255,255,255,0.8)",
                    fontSize: 13,
                  }}
                >
                  {r.aiResponse}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Latest student input (if any rounds) */}
      {rounds.length > 0 && (
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <div
            style={{
              background: "rgba(100,200,100,0.15)",
              border: "1px solid rgba(100,200,100,0.3)",
              borderRadius: "16px 4px 16px 16px",
              padding: "8px 12px",
              color: "rgba(255,255,255,0.85)",
              fontSize: 13,
              maxWidth: "80%",
            }}
          >
            <span style={{ color: "rgba(100,200,100,0.7)", fontSize: 11, display: "block", marginBottom: 2 }}>
              你
            </span>
            {rounds[rounds.length - 1].studentInput}
          </div>
        </div>
      )}

      {/* Progress indicator */}
      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
        <span style={{ color: "rgba(255,255,255,0.4)", fontSize: 12 }}>
          轮次 {roundCount}/{maxRounds}
        </span>
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: i < roundCount ? "rgba(108,92,231,0.8)" : "rgba(255,255,255,0.15)",
              transition: "background 0.3s",
            }}
          />
        ))}
        <span style={{ color: "rgba(255,255,255,0.3)", fontSize: 12, marginLeft: "auto" }}>
          关键概念: {keyConceptNodes.join(" · ")}
        </span>
      </div>

      {/* Input area */}
      {phase !== "complete" ? (
        <div style={{ display: "flex", gap: 10 }}>
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit();
              }
            }}
            placeholder={
              phase === "intro"
                ? `请向 AI 解释「${topic}」的概念...`
                : "继续解释..."
            }
            style={{
              flex: 1,
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.15)",
              borderRadius: 10,
              padding: "10px 14px",
              color: "white",
              fontSize: 14,
              resize: "none",
              height: 72,
              outline: "none",
              fontFamily: "inherit",
            }}
          />
          <button
            onClick={handleSubmit}
            disabled={!inputText.trim()}
            style={{
              padding: "0 18px",
              borderRadius: 10,
              border: "none",
              background: inputText.trim()
                ? "linear-gradient(135deg, #6c5ce7, #a29bfe)"
                : "rgba(255,255,255,0.08)",
              color: "white",
              cursor: inputText.trim() ? "pointer" : "not-allowed",
              fontSize: 13,
              fontWeight: 600,
              opacity: inputText.trim() ? 1 : 0.5,
              transition: "all 0.2s",
              alignSelf: "stretch",
            }}
          >
            提交 →
          </button>
        </div>
      ) : (
        <div
          style={{
            background: "rgba(100,200,100,0.1)",
            border: "1px solid rgba(100,200,100,0.3)",
            borderRadius: 12,
            padding: "14px 18px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div>
            <div style={{ color: "rgba(100,255,100,0.9)", fontSize: 14, fontWeight: 600 }}>
              Teach-Back 完成！
            </div>
            <div style={{ color: "rgba(255,255,255,0.5)", fontSize: 12, marginTop: 4 }}>
              概念覆盖率:{" "}
              {Math.round(
                (keyConceptNodes.filter((c) =>
                  rounds.some((r) => r.studentInput.toLowerCase().includes(c.toLowerCase()))
                ).length /
                  keyConceptNodes.length) *
                  100
              )}
              %
            </div>
          </div>
          <button
            onClick={handleRestart}
            style={{
              padding: "6px 14px",
              borderRadius: 8,
              border: "1px solid rgba(255,255,255,0.2)",
              background: "rgba(255,255,255,0.08)",
              color: "rgba(255,255,255,0.7)",
              cursor: "pointer",
              fontSize: 13,
            }}
          >
            再来一次
          </button>
        </div>
      )}
    </div>
  );
}
