import { useTTS } from "../hooks/useTTS";

interface Props {
  text: string;
  step: number;
  totalSteps: number;
  onPrev: () => void;
  onNext: () => void;
  canPrev: boolean;
  canNext: boolean;
}

export default function NarrationBar({
  text,
  step,
  totalSteps,
  onPrev,
  onNext,
  canPrev,
  canNext,
}: Props) {
  const { speak, stop, loading, playing } = useTTS();

  return (
    <div className="narration-bar">
      <div className="narration-text">
        <span>{text}</span>
        <button
          className="tts-btn"
          onClick={() => (playing ? stop() : speak(text))}
          title="朗读"
        >
          {loading ? (
            <span className="tts-loading">⏳</span>
          ) : playing ? (
            "⏹️"
          ) : (
            "🔊"
          )}
        </button>
      </div>

      <div className="narration-controls">
        <button
          className="step-btn"
          onClick={onPrev}
          disabled={!canPrev}
        >
          ← 上一步
        </button>

        <div className="step-dots">
          {Array.from({ length: totalSteps }, (_, i) => (
            <span
              key={i}
              className={`step-dot ${i < step ? "completed" : ""} ${i === step ? "active" : ""}`}
            />
          ))}
        </div>

        <button
          className="step-btn"
          onClick={onNext}
          disabled={!canNext}
        >
          下一步 →
        </button>
      </div>
    </div>
  );
}
