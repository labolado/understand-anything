import { useEffect, useState } from "react";

interface Props {
  text: string;
  x: number;
  y: number;
  visible?: boolean;
  /** Auto-hide after ms (default 3000). 0 = never auto-hide. */
  autoHide?: number;
}

export default function InteractionHint({
  text,
  x,
  y,
  visible = true,
  autoHide = 3000,
}: Props) {
  const [show, setShow] = useState(visible);

  useEffect(() => {
    setShow(visible);
    if (visible && autoHide > 0) {
      const t = setTimeout(() => setShow(false), autoHide);
      return () => clearTimeout(t);
    }
  }, [visible, autoHide]);

  if (!show) return null;

  return (
    <g className="interaction-hint" style={{ pointerEvents: "none" }}>
      <rect
        x={x - 50}
        y={y - 14}
        width={100}
        height={28}
        rx={14}
        fill="rgba(0,0,0,0.7)"
        className="hint-bg"
      />
      <text
        x={x}
        y={y + 5}
        textAnchor="middle"
        fill="white"
        fontSize={13}
        fontWeight={500}
      >
        {text}
      </text>
    </g>
  );
}
