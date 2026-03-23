// 乘法面积模型 — 拖动宽和高，看网格面积变化
// 直观理解 width × height = area

import { useState, useCallback, useRef } from "react";

const W = 800, H = 520;
const COLORS = {
  width: "#e17055",
  height: "#6c5ce7",
  area: "#00b894",
  areaFill: "rgba(0,184,148,0.15)",
  grid: "rgba(255,255,255,0.06)",
  gold: "#d4a574",
  bg: "#0a0a1a",
};

const ORIGIN_X = 100, ORIGIN_Y = 420;
const CELL = 30; // pixels per unit
const MAX_W = 18, MAX_H = 11;

export default function MultiplicationArea() {
  const [mw, setMw] = useState(7);
  const [mh, setMh] = useState(5);
  const [dragging, setDragging] = useState<"w" | "h" | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const getSvgPoint = useCallback((e: React.PointerEvent) => {
    if (!svgRef.current) return { x: 0, y: 0 };
    const pt = svgRef.current.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    const svgPt = pt.matrixTransform(svgRef.current.getScreenCTM()!.inverse());
    return svgPt;
  }, []);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!dragging) return;
    const p = getSvgPoint(e);
    if (dragging === "w") {
      const newW = Math.round(Math.max(1, Math.min(MAX_W, (p.x - ORIGIN_X) / CELL)));
      setMw(newW);
    } else {
      const newH = Math.round(Math.max(1, Math.min(MAX_H, (ORIGIN_Y - p.y) / CELL)));
      setMh(newH);
    }
  }, [dragging, getSvgPoint]);

  const handlePointerUp = useCallback(() => setDragging(null), []);

  const area = mw * mh;
  const rectW = mw * CELL;
  const rectH = mh * CELL;

  // Grid cells
  const cells = [];
  for (let row = 0; row < mh; row++) {
    for (let col = 0; col < mw; col++) {
      cells.push(
        <rect key={`${row}-${col}`}
          x={ORIGIN_X + col * CELL + 1} y={ORIGIN_Y - (row + 1) * CELL + 1}
          width={CELL - 2} height={CELL - 2} rx={3}
          fill={COLORS.areaFill}
          stroke="rgba(0,184,148,0.15)" strokeWidth={0.5}
        />
      );
    }
  }

  // Row/col number labels
  const colLabels = [];
  for (let c = 0; c < mw; c++) {
    colLabels.push(
      <text key={c} x={ORIGIN_X + c * CELL + CELL / 2} y={ORIGIN_Y + 18}
        fill="rgba(255,255,255,0.3)" fontSize={10} textAnchor="middle" fontFamily="monospace">
        {c + 1}
      </text>
    );
  }
  const rowLabels = [];
  for (let r = 0; r < mh; r++) {
    rowLabels.push(
      <text key={r} x={ORIGIN_X - 14} y={ORIGIN_Y - r * CELL - CELL / 2 + 4}
        fill="rgba(255,255,255,0.3)" fontSize={10} textAnchor="end" fontFamily="monospace">
        {r + 1}
      </text>
    );
  }

  // Background grid
  const bgGrid = [];
  for (let x = 0; x <= MAX_W; x++) {
    bgGrid.push(`M${ORIGIN_X + x * CELL},${ORIGIN_Y} L${ORIGIN_X + x * CELL},${ORIGIN_Y - MAX_H * CELL}`);
  }
  for (let y = 0; y <= MAX_H; y++) {
    bgGrid.push(`M${ORIGIN_X},${ORIGIN_Y - y * CELL} L${ORIGIN_X + MAX_W * CELL},${ORIGIN_Y - y * CELL}`);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
      <svg ref={svgRef} width={W} height={H} viewBox={`0 0 ${W} ${H}`}
        style={{ display: "block", borderRadius: 16, background: COLORS.bg, userSelect: "none" }}
        onPointerMove={handlePointerMove} onPointerUp={handlePointerUp}>

        {/* Title */}
        <rect x={W / 2 - 180} y={8} width={360} height={38} rx={12}
          fill="rgba(0,0,0,0.6)" stroke="rgba(212,165,116,0.3)" strokeWidth={1} />
        <text x={W / 2} y={33} fill={COLORS.gold} fontSize={18} fontWeight={700}
          textAnchor="middle" fontFamily="DM Serif Display, serif">
          乘法 · 面积模型
        </text>

        {/* Background grid */}
        <path d={bgGrid.join(" ")} fill="none" stroke={COLORS.grid} strokeWidth={0.5} />

        {/* Axes */}
        <line x1={ORIGIN_X} y1={ORIGIN_Y} x2={ORIGIN_X + MAX_W * CELL + 20} y2={ORIGIN_Y}
          stroke="rgba(255,255,255,0.2)" strokeWidth={1.5} />
        <line x1={ORIGIN_X} y1={ORIGIN_Y} x2={ORIGIN_X} y2={ORIGIN_Y - MAX_H * CELL - 20}
          stroke="rgba(255,255,255,0.2)" strokeWidth={1.5} />

        {/* Area cells */}
        {cells}

        {/* Area outline */}
        <rect x={ORIGIN_X} y={ORIGIN_Y - rectH} width={rectW} height={rectH}
          fill="none" stroke={COLORS.area} strokeWidth={2} rx={2} />

        {/* Width dimension line (bottom) */}
        <line x1={ORIGIN_X} y1={ORIGIN_Y + 32} x2={ORIGIN_X + rectW} y2={ORIGIN_Y + 32}
          stroke={COLORS.width} strokeWidth={2} />
        <line x1={ORIGIN_X} y1={ORIGIN_Y + 26} x2={ORIGIN_X} y2={ORIGIN_Y + 38}
          stroke={COLORS.width} strokeWidth={2} />
        <line x1={ORIGIN_X + rectW} y1={ORIGIN_Y + 26} x2={ORIGIN_X + rectW} y2={ORIGIN_Y + 38}
          stroke={COLORS.width} strokeWidth={2} />
        <text x={ORIGIN_X + rectW / 2} y={ORIGIN_Y + 50}
          fill={COLORS.width} fontSize={16} fontWeight={700} textAnchor="middle" fontFamily="monospace">
          宽 = {mw}
        </text>

        {/* Height dimension line (right) */}
        <line x1={ORIGIN_X + rectW + 20} y1={ORIGIN_Y} x2={ORIGIN_X + rectW + 20} y2={ORIGIN_Y - rectH}
          stroke={COLORS.height} strokeWidth={2} />
        <line x1={ORIGIN_X + rectW + 14} y1={ORIGIN_Y} x2={ORIGIN_X + rectW + 26} y2={ORIGIN_Y}
          stroke={COLORS.height} strokeWidth={2} />
        <line x1={ORIGIN_X + rectW + 14} y1={ORIGIN_Y - rectH} x2={ORIGIN_X + rectW + 26} y2={ORIGIN_Y - rectH}
          stroke={COLORS.height} strokeWidth={2} />
        <text x={ORIGIN_X + rectW + 38} y={ORIGIN_Y - rectH / 2 + 5}
          fill={COLORS.height} fontSize={16} fontWeight={700} fontFamily="monospace">
          高 = {mh}
        </text>

        {/* Area count in center */}
        <text x={ORIGIN_X + rectW / 2} y={ORIGIN_Y - rectH / 2 + 8}
          fill={COLORS.area} fontSize={area > 99 ? 28 : 36} fontWeight={700}
          textAnchor="middle" fontFamily="DM Serif Display, serif"
          opacity={0.8}>
          {area}
        </text>

        {/* Column labels */}
        {colLabels}
        {rowLabels}

        {/* Draggable width handle */}
        <circle cx={ORIGIN_X + rectW} cy={ORIGIN_Y + 32} r={12}
          fill={COLORS.width} stroke="white" strokeWidth={2}
          style={{ cursor: "ew-resize", filter: "drop-shadow(0 0 6px rgba(225,112,85,0.4))" }}
          onPointerDown={(e) => { setDragging("w"); (e.target as Element).setPointerCapture(e.pointerId); }} />
        <text x={ORIGIN_X + rectW} y={ORIGIN_Y + 36} fill="white" fontSize={10}
          textAnchor="middle" fontFamily="monospace" pointerEvents="none">↔</text>

        {/* Draggable height handle */}
        <circle cx={ORIGIN_X + rectW + 20} cy={ORIGIN_Y - rectH} r={12}
          fill={COLORS.height} stroke="white" strokeWidth={2}
          style={{ cursor: "ns-resize", filter: "drop-shadow(0 0 6px rgba(108,92,231,0.4))" }}
          onPointerDown={(e) => { setDragging("h"); (e.target as Element).setPointerCapture(e.pointerId); }} />
        <text x={ORIGIN_X + rectW + 20} y={ORIGIN_Y - rectH + 4} fill="white" fontSize={10}
          textAnchor="middle" fontFamily="monospace" pointerEvents="none">↕</text>

        {/* Formula panel */}
        <rect x={W / 2 + 80} y={60} width={280} height={140} rx={16}
          fill="rgba(0,0,0,0.5)" stroke="rgba(212,165,116,0.2)" strokeWidth={1} />

        <text x={W / 2 + 220} y={92} fill={COLORS.gold} fontSize={16} fontWeight={700}
          textAnchor="middle" fontFamily="DM Serif Display, serif">
          面积公式
        </text>

        <text x={W / 2 + 220} y={128} fill="rgba(255,255,255,0.8)" fontSize={24}
          textAnchor="middle" fontFamily="DM Serif Display, serif">
          <tspan fill={COLORS.width}>{mw}</tspan>
          <tspan fill="rgba(255,255,255,0.4)"> × </tspan>
          <tspan fill={COLORS.height}>{mh}</tspan>
          <tspan fill="rgba(255,255,255,0.4)"> = </tspan>
          <tspan fill={COLORS.area}>{area}</tspan>
        </text>

        <text x={W / 2 + 220} y={158} fill="rgba(255,255,255,0.4)" fontSize={13}
          textAnchor="middle" fontFamily="monospace">
          面积 = 宽 × 高
        </text>

        <text x={W / 2 + 220} y={182} fill="rgba(255,255,255,0.3)" fontSize={12}
          textAnchor="middle">
          每个小格 = 1 个单位面积
        </text>

        {/* Instructions */}
        <text x={ORIGIN_X + MAX_W * CELL / 2} y={ORIGIN_Y + 78}
          fill="rgba(255,255,255,0.3)" fontSize={12} textAnchor="middle">
          拖动 ↔ 和 ↕ 手柄调整宽和高
        </text>
      </svg>
    </div>
  );
}
