import { type ReactNode } from "react";
import NarrationBar from "./NarrationBar";
import { useExploreStore } from "../store";

interface Props {
  children: ReactNode;
  narration: string;
  step: number;
  totalSteps: number;
  onStepChange: (step: number) => void;
}

export default function SceneContainer({
  children,
  narration,
  step,
  totalSteps,
  onStepChange,
}: Props) {
  const backToPicker = useExploreStore((s) => s.backToPicker);

  return (
    <div className="scene-container">
      {/* Back button */}
      <button className="back-btn" onClick={backToPicker}>
        ← 返回
      </button>

      {/* Scene area */}
      <div className="scene-viewport">{children}</div>

      {/* Bottom narration */}
      <NarrationBar
        text={narration}
        step={step}
        totalSteps={totalSteps}
        onPrev={() => onStepChange(Math.max(0, step - 1))}
        onNext={() => onStepChange(Math.min(totalSteps - 1, step + 1))}
        canPrev={step > 0}
        canNext={step < totalSteps - 1}
      />
    </div>
  );
}
