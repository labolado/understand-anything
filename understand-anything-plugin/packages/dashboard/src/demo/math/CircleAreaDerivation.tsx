// 圆的面积推导 — 将圆切成扇形，展开拼成近似矩形
// 拖动滑块增加切割份数，观察极限趋近 πr²

import { useState } from "react";

const W = 800, H = 560;
const COLORS = {
  circle: "#6c5ce7",
  circleFill: "rgba(108,92,231,0.2)",
  top: "#e17055",
  bottom: "#00b894",
  gold: "#d4a574",
  bg: "#0a0a1a",
};

function sectorPath(cx: number, cy: number, r: number, startA: number, endA: number): string {
  const s = startA - Math.PI / 2;
  const e = endA - Math.PI / 2;
  const x1 = cx + r * Math.cos(s);
  const y1 = cy + r * Math.sin(s);
  const x2 = cx + r * Math.cos(e);
  const y2 = cy + r * Math.sin(e);
  const large = endA - startA > Math.PI ? 1 : 0;
  return `M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${large} 1 ${x2},${y2} Z`;
}

export default function CircleAreaDerivation() {
  const [slices, setSlices] = useState(8);
  const [spread, setSpread] = useState(0); // 0 = circle, 1 = fully spread

  const R = 80;
  const circleCX = 160, circleCY = 200;
  const step = (2 * Math.PI) / slices;

  // Spread layout: sectors interleaved up/down into rectangle of height=R, width=πR
  // Even sectors point UP, odd sectors point DOWN — they mesh together
  const sectorArcW = (2 * Math.PI * R) / slices; // arc length per sector
  const spreadStartX = 420;
  const spreadCY = 200;
  const topY = spreadCY - R / 2;
  const bottomY = spreadCY + R / 2;
  const rectW = Math.PI * R; // total width = πr

  const sectors = [];
  for (let i = 0; i < slices; i++) {
    const startA = i * step;
    const endA = (i + 1) * step;
    const isUp = i % 2 === 0;

    if (spread < 0.01) {
      // Circle mode
      sectors.push(
        <path key={i} d={sectorPath(circleCX, circleCY, R, startA, endA)}
          fill={isUp ? "rgba(225,112,85,0.4)" : "rgba(0,184,148,0.4)"}
          stroke={isUp ? COLORS.top : COLORS.bottom} strokeWidth={1.5} />
      );
    } else {
      const circleD = sectorPath(circleCX, circleCY, R, startA, endA);

      if (spread > 0.5) {
        // Triangle approximation — interleaved layout
        const t = (spread - 0.5) / 0.5; // 0→1 for second half of animation
        const leftX = spreadStartX + i * sectorArcW / 2;
        const centerX = leftX + sectorArcW / 2;
        const rightX = leftX + sectorArcW;

        const baseYi = isUp ? bottomY : topY;
        const tipYi = isUp ? topY : bottomY;

        // Interpolate y positions for smooth transition
        const actualBaseY = spreadCY + (baseYi - spreadCY) * t;
        const actualTipY = spreadCY + (tipYi - spreadCY) * t;

        const triPath = `M${leftX},${actualBaseY} L${centerX},${actualTipY} L${rightX},${actualBaseY} Z`;
        sectors.push(
          <path key={i} d={triPath}
            fill={isUp ? "rgba(225,112,85,0.35)" : "rgba(0,184,148,0.35)"}
            stroke={isUp ? COLORS.top : COLORS.bottom} strokeWidth={1} />
        );
      } else {
        // First half: circle sectors separate outward with offset
        const t = spread / 0.5; // 0→1 for first half
        const targetX = spreadStartX + i * sectorArcW / 2 + sectorArcW / 2;
        const offsetX = (targetX - circleCX) * t;
        const offsetY = (isUp ? -15 : 15) * t;
        sectors.push(
          <g key={i} transform={`translate(${offsetX},${offsetY})`} opacity={1 - t * 0.15}>
            <path d={circleD}
              fill={isUp ? "rgba(225,112,85,0.35)" : "rgba(0,184,148,0.35)"}
              stroke={isUp ? COLORS.top : COLORS.bottom} strokeWidth={1.5} />
          </g>
        );
      }
    }
  }

  // Area calculations
  const area = Math.PI * R * R;
  const rectArea = Math.PI * R * R; // πr × r = πr²

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}
        style={{ display: "block", borderRadius: 16, background: COLORS.bg }}>

        {/* Title */}
        <rect x={W / 2 - 200} y={8} width={400} height={38} rx={12}
          fill="rgba(0,0,0,0.6)" stroke="rgba(212,165,116,0.3)" strokeWidth={1} />
        <text x={W / 2} y={33} fill={COLORS.gold} fontSize={18} fontWeight={700}
          textAnchor="middle" fontFamily="DM Serif Display, serif">
          圆面积推导 · 扇形展开法
        </text>

        {/* Circle reference (always show faded) */}
        <circle cx={circleCX} cy={circleCY} r={R}
          fill="none" stroke="rgba(108,92,231,0.2)" strokeWidth={1} strokeDasharray="4 4" />
        <text x={circleCX} y={circleCY + R + 30} fill="rgba(255,255,255,0.4)" fontSize={13}
          textAnchor="middle">r = {R}px</text>

        {/* Sectors */}
        {sectors}

        {/* Rectangle outline when spread */}
        {spread > 0.6 && (
          <g opacity={(spread - 0.6) / 0.4}>
            <rect x={spreadStartX} y={topY}
              width={rectW} height={R}
              fill="none" stroke="rgba(212,165,116,0.4)" strokeWidth={2} strokeDasharray="6 4" />

            {/* Width label: πr */}
            <text x={spreadStartX + rectW / 2} y={topY - 10}
              fill={COLORS.gold} fontSize={14} fontWeight={600} textAnchor="middle" fontFamily="monospace">
              宽 = πr = {(Math.PI * R).toFixed(1)}
            </text>

            {/* Height label: r */}
            <text x={spreadStartX + rectW + 10} y={spreadCY + 4}
              fill={COLORS.gold} fontSize={14} fontWeight={600} fontFamily="monospace">
              高 = r = {R}
            </text>
          </g>
        )}

        {/* Explanation area */}
        <rect x={40} y={330} width={720} height={100} rx={12}
          fill="rgba(0,0,0,0.4)" stroke="rgba(255,255,255,0.08)" strokeWidth={1} />

        <text x={60} y={358} fill="rgba(255,255,255,0.6)" fontSize={14} fontFamily="monospace">
          切割数: {slices} 份
        </text>
        <text x={60} y={382} fill="rgba(255,255,255,0.6)" fontSize={14} fontFamily="monospace">
          圆面积 = πr² = π × {R}² = {area.toFixed(1)}
        </text>
        <text x={60} y={406} fill={COLORS.gold} fontSize={14} fontFamily="monospace">
          矩形面积 = πr × r = {rectArea.toFixed(1)} {slices >= 20 ? "≈ 圆面积 ✓" : `(切更多份更接近)`}
        </text>

        {/* Insight */}
        <rect x={40} y={445} width={720} height={60} rx={12}
          fill="rgba(108,92,231,0.08)" stroke="rgba(108,92,231,0.2)" strokeWidth={1} />
        <text x={W / 2} y={472} fill="rgba(255,255,255,0.8)" fontSize={15}
          textAnchor="middle" fontFamily="DM Serif Display, serif">
          {slices < 6
            ? "切割份数太少，展开后还不像矩形"
            : slices < 12
            ? "随着份数增加，展开后越来越像矩形 → 面积 = πr × r"
            : slices < 20
            ? "份数越多，扇形越接近三角形，拼合越接近矩形"
            : "∞ 份极限下，圆完美展开为矩形：面积 = πr × r = πr²"}
        </text>
        <text x={W / 2} y={495} fill="rgba(255,255,255,0.4)" fontSize={12}
          textAnchor="middle">
          上方红色扇形朝上 · 绿色扇形朝下 · 交替拼合
        </text>
      </svg>

      {/* Controls */}
      <div style={{
        display: "flex", gap: 24, alignItems: "center", padding: "10px 24px",
        background: "rgba(20,20,40,0.9)", borderRadius: 12,
        border: "1px solid rgba(108,92,231,0.3)",
      }}>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 13 }}>切割份数</span>
          <input type="range" min={4} max={32} step={2} value={slices}
            onChange={(e) => setSlices(Number(e.target.value))}
            style={{ width: 140, accentColor: COLORS.circle }} />
          <span style={{ color: COLORS.circle, fontFamily: "monospace", fontSize: 14, fontWeight: 700, minWidth: 30 }}>
            {slices}
          </span>
        </div>

        <div style={{ width: 1, height: 20, background: "rgba(255,255,255,0.15)" }} />

        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 13 }}>展开程度</span>
          <input type="range" min={0} max={100} value={spread * 100}
            onChange={(e) => setSpread(Number(e.target.value) / 100)}
            style={{ width: 140, accentColor: COLORS.gold }} />
          <span style={{ color: COLORS.gold, fontFamily: "monospace", fontSize: 14, fontWeight: 700, minWidth: 40 }}>
            {Math.round(spread * 100)}%
          </span>
        </div>
      </div>
    </div>
  );
}
