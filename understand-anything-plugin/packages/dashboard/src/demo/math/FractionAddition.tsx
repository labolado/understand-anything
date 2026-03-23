// 分数加法可视化 — 披萨模型：拖动滑块选择分子，直观看到分数合并
// 1/4 + 2/4 = 3/4，扇形切片实时着色

import { useState, useCallback } from "react";

const W = 800, H = 520;
const COLORS = {
  a: "#e17055", aFill: "rgba(225,112,85,0.6)",
  b: "#6c5ce7", bFill: "rgba(108,92,231,0.6)",
  sum: "#00b894", sumFill: "rgba(0,184,148,0.5)",
  grid: "rgba(255,255,255,0.04)",
  text: "rgba(255,255,255,0.7)",
  gold: "#d4a574",
  bg: "#0a0a1a",
  slice: "rgba(255,255,255,0.08)",
  sliceStroke: "rgba(255,255,255,0.25)",
};

function arcPath(cx: number, cy: number, r: number, startAngle: number, endAngle: number): string {
  if (Math.abs(endAngle - startAngle) < 0.001) return "";
  const s = startAngle - Math.PI / 2;
  const e = endAngle - Math.PI / 2;
  const x1 = cx + r * Math.cos(s);
  const y1 = cy + r * Math.sin(s);
  const x2 = cx + r * Math.cos(e);
  const y2 = cy + r * Math.sin(e);
  const large = endAngle - startAngle > Math.PI ? 1 : 0;
  return `M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${large} 1 ${x2},${y2} Z`;
}

function PizzaCircle({ cx, cy, r, denominator, numerator, color, fillColor, label }: {
  cx: number; cy: number; r: number; denominator: number; numerator: number;
  color: string; fillColor: string; label: string;
}) {
  const slices = [];
  const step = (2 * Math.PI) / denominator;

  for (let i = 0; i < denominator; i++) {
    const startA = i * step;
    const endA = (i + 1) * step;
    const filled = i < numerator;
    slices.push(
      <path
        key={i}
        d={arcPath(cx, cy, r, startA, endA)}
        fill={filled ? fillColor : COLORS.slice}
        stroke={filled ? color : COLORS.sliceStroke}
        strokeWidth={filled ? 2 : 1}
      />
    );
  }

  // Dividing lines
  const lines = [];
  for (let i = 0; i < denominator; i++) {
    const angle = i * step - Math.PI / 2;
    lines.push(
      <line
        key={i}
        x1={cx} y1={cy}
        x2={cx + r * Math.cos(angle)}
        y2={cy + r * Math.sin(angle)}
        stroke="rgba(255,255,255,0.3)" strokeWidth={1}
      />
    );
  }

  return (
    <g>
      {slices}
      {lines}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth={1.5} />
      <text x={cx} y={cy + r + 30} fill={color} fontSize={20} fontWeight={700}
        textAnchor="middle" fontFamily="DM Serif Display, serif">
        {numerator}/{denominator}
      </text>
      <text x={cx} y={cy - r - 12} fill="rgba(255,255,255,0.5)" fontSize={13}
        textAnchor="middle" fontFamily="monospace">
        {label}
      </text>
    </g>
  );
}

export default function FractionAddition() {
  const [denominator, setDenominator] = useState(8);
  const [numA, setNumA] = useState(3);
  const [numB, setNumB] = useState(2);

  const handleDenomChange = useCallback((v: number) => {
    setDenominator(v);
    setNumA((a) => Math.min(a, v));
    setNumB((b) => Math.min(b, v));
  }, []);

  const sum = numA + numB;
  const overflow = sum > denominator;
  const displaySum = Math.min(sum, denominator);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}
        style={{ display: "block", borderRadius: 16, background: COLORS.bg }}>

        {/* Title */}
        <rect x={W / 2 - 180} y={8} width={360} height={38} rx={12}
          fill="rgba(0,0,0,0.6)" stroke="rgba(212,165,116,0.3)" strokeWidth={1} />
        <text x={W / 2} y={33} fill={COLORS.gold} fontSize={18} fontWeight={700}
          textAnchor="middle" fontFamily="DM Serif Display, serif">
          分数加法 · 披萨模型
        </text>

        {/* Pizza A */}
        <PizzaCircle cx={160} cy={230} r={100} denominator={denominator}
          numerator={numA} color={COLORS.a} fillColor={COLORS.aFill} label="分数 A" />

        {/* Plus sign */}
        <text x={310} y={238} fill="rgba(255,255,255,0.5)" fontSize={36}
          textAnchor="middle" fontFamily="DM Serif Display, serif">+</text>

        {/* Pizza B */}
        <PizzaCircle cx={450} cy={230} r={100} denominator={denominator}
          numerator={numB} color={COLORS.b} fillColor={COLORS.bFill} label="分数 B" />

        {/* Equals sign */}
        <text x={590} y={238} fill="rgba(255,255,255,0.5)" fontSize={36}
          textAnchor="middle" fontFamily="DM Serif Display, serif">=</text>

        {/* Result Pizza */}
        <PizzaCircle cx={700} cy={230} r={100} denominator={denominator}
          numerator={displaySum} color={overflow ? "#e17055" : COLORS.sum}
          fillColor={overflow ? "rgba(225,112,85,0.4)" : COLORS.sumFill} label="结果" />

        {/* Formula */}
        <text x={W / 2} y={390} fill="rgba(255,255,255,0.8)" fontSize={22}
          textAnchor="middle" fontFamily="DM Serif Display, serif">
          <tspan fill={COLORS.a}>{numA}</tspan>
          <tspan fill="rgba(255,255,255,0.4)">/{denominator}</tspan>
          <tspan fill="rgba(255,255,255,0.5)"> + </tspan>
          <tspan fill={COLORS.b}>{numB}</tspan>
          <tspan fill="rgba(255,255,255,0.4)">/{denominator}</tspan>
          <tspan fill="rgba(255,255,255,0.5)"> = </tspan>
          <tspan fill={overflow ? "#e17055" : COLORS.sum}>{sum}</tspan>
          <tspan fill="rgba(255,255,255,0.4)">/{denominator}</tspan>
        </text>

        {overflow && (
          <text x={W / 2} y={420} fill="#e17055" fontSize={14} textAnchor="middle">
            溢出! {sum}/{denominator} = {Math.floor(sum / denominator)} 又 {sum % denominator}/{denominator}
          </text>
        )}

        {/* Sliders */}
        {/* Denominator slider */}
        <text x={100} y={465} fill="rgba(255,255,255,0.5)" fontSize={12} textAnchor="end">
          分母 (等分数)
        </text>
        {[2, 3, 4, 5, 6, 8, 10, 12].map((v, i) => (
          <g key={v} onClick={() => handleDenomChange(v)} style={{ cursor: "pointer" }}>
            <rect x={115 + i * 42} y={452} width={36} height={24} rx={6}
              fill={denominator === v ? "rgba(212,165,116,0.25)" : "rgba(255,255,255,0.05)"}
              stroke={denominator === v ? "#d4a574" : "rgba(255,255,255,0.15)"} strokeWidth={1} />
            <text x={115 + i * 42 + 18} y={468} fill={denominator === v ? "#d4a574" : "rgba(255,255,255,0.5)"}
              fontSize={13} fontWeight={denominator === v ? 700 : 400} textAnchor="middle">
              {v}
            </text>
          </g>
        ))}

        {/* Numerator A slider */}
        <text x={100} y={502} fill={COLORS.a} fontSize={12} textAnchor="end">
          分子 A
        </text>
        {Array.from({ length: denominator + 1 }, (_, i) => i).map((v) => {
          const bw = Math.min(36, 340 / (denominator + 1));
          return (
            <g key={v} onClick={() => setNumA(v)} style={{ cursor: "pointer" }}>
              <rect x={115 + v * (bw + 4)} y={489} width={bw} height={22} rx={5}
                fill={numA === v ? "rgba(225,112,85,0.3)" : "rgba(255,255,255,0.04)"}
                stroke={numA === v ? COLORS.a : "rgba(255,255,255,0.1)"} strokeWidth={1} />
              <text x={115 + v * (bw + 4) + bw / 2} y={504}
                fill={numA === v ? COLORS.a : "rgba(255,255,255,0.4)"}
                fontSize={12} fontWeight={numA === v ? 700 : 400} textAnchor="middle">
                {v}
              </text>
            </g>
          );
        })}

        {/* Numerator B slider */}
        <text x={500} y={502} fill={COLORS.b} fontSize={12} textAnchor="end">
          分子 B
        </text>
        {Array.from({ length: denominator + 1 }, (_, i) => i).map((v) => {
          const bw = Math.min(36, 260 / (denominator + 1));
          return (
            <g key={v} onClick={() => setNumB(v)} style={{ cursor: "pointer" }}>
              <rect x={510 + v * (bw + 4)} y={489} width={bw} height={22} rx={5}
                fill={numB === v ? "rgba(108,92,231,0.3)" : "rgba(255,255,255,0.04)"}
                stroke={numB === v ? COLORS.b : "rgba(255,255,255,0.1)"} strokeWidth={1} />
              <text x={510 + v * (bw + 4) + bw / 2} y={504}
                fill={numB === v ? COLORS.b : "rgba(255,255,255,0.4)"}
                fontSize={12} fontWeight={numB === v ? 700 : 400} textAnchor="middle">
                {v}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
