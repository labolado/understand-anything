// ZPDOverlay — visualizes ZPD phase state over the learning scene
import React from "react";
import type { CognitiveLevel } from "../../types/srtc";
import type { ZPDPhase } from "../../store/pedagogy";

interface ZPDOverlayProps {
  phase: ZPDPhase;
  probeMessage: string;
  scaffoldHint: string;
  cpaStage: CognitiveLevel;
  cpaUnlocked: Record<CognitiveLevel, boolean>;
}

const CPA_LEVELS: CognitiveLevel[] = ["Concrete", "Pictorial", "Abstract"];
const CPA_LABELS: Record<CognitiveLevel, string> = {
  Concrete: "C",
  Pictorial: "P",
  Abstract: "A",
};

function CPAIndicator({
  cpaStage,
  cpaUnlocked,
}: {
  cpaStage: CognitiveLevel;
  cpaUnlocked: Record<CognitiveLevel, boolean>;
}) {
  return (
    <div className="absolute top-3 left-3 flex gap-2 z-50">
      {CPA_LEVELS.map((level) => {
        const isActive = cpaStage === level;
        const isUnlocked = cpaUnlocked[level];
        return (
          <div
            key={level}
            title={level}
            className={[
              "w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all duration-300",
              isActive
                ? "bg-amber-500 border-amber-300 text-black scale-110"
                : isUnlocked
                ? "bg-amber-900/60 border-amber-700 text-amber-300"
                : "bg-neutral-800 border-neutral-700 text-neutral-600",
            ].join(" ")}
          >
            {CPA_LABELS[level]}
          </div>
        );
      })}
    </div>
  );
}

export function ZPDOverlay({
  phase,
  probeMessage,
  scaffoldHint,
  cpaStage,
  cpaUnlocked,
}: ZPDOverlayProps) {
  return (
    <>
      {/* CPA stage indicator — always shown */}
      <CPAIndicator cpaStage={cpaStage} cpaUnlocked={cpaUnlocked} />

      {/* observe: no prompt shown */}

      {/* probe: bottom bubble */}
      {phase === "probe" && probeMessage && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-bottom-4 duration-300">
          <div className="bg-neutral-900/95 border border-amber-700/60 text-amber-200 rounded-2xl px-5 py-3 shadow-xl max-w-sm text-sm text-center backdrop-blur">
            <span className="mr-2">🤔</span>
            {probeMessage}
          </div>
        </div>
      )}

      {/* scaffold: hint text + subtle highlight ring around scene */}
      {phase === "scaffold" && scaffoldHint && (
        <>
          <div className="absolute inset-0 pointer-events-none z-40 rounded-lg ring-2 ring-amber-500/40 ring-inset" />
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-bottom-4 duration-300">
            <div className="bg-amber-950/95 border border-amber-600/70 text-amber-100 rounded-2xl px-5 py-3 shadow-xl max-w-sm text-sm text-center backdrop-blur">
              <span className="mr-2">💡</span>
              {scaffoldHint}
            </div>
          </div>
        </>
      )}

      {/* bailout: full-screen overlay + worked example area */}
      {phase === "bailout" && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/75 backdrop-blur-sm animate-in fade-in duration-500">
          <div className="bg-neutral-900 border border-amber-700/50 rounded-2xl p-6 max-w-lg w-full mx-4 shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-2xl">📖</span>
              <h3 className="text-amber-300 font-semibold text-lg">示例解析</h3>
            </div>
            <div className="text-neutral-300 text-sm leading-relaxed space-y-2">
              <p>让我们一起看看这个步骤是如何完成的。</p>
              <div className="bg-neutral-800 rounded-lg p-4 border border-neutral-700 animate-in slide-in-from-bottom-2 duration-500 delay-200">
                <div className="flex gap-2 items-center text-amber-400 mb-2 text-xs font-mono uppercase tracking-wide">
                  <span>●</span> Worked Example
                </div>
                <ol className="list-decimal list-inside text-neutral-300 space-y-1 text-sm">
                  <li>观察红色阀门的当前位置</li>
                  <li>将阀门拖动到目标区域</li>
                  <li>观察系统状态的变化</li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
