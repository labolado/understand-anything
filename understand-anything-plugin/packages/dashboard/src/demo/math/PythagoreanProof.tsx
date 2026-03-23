// 勾股定理视觉证明 — 拖动顶点C, 观察 a²+b²=c² 的面积关系
// 三个正方形分别画在三角形三条边上，面积实时计算

import { useState, useCallback, useRef } from "react";

const W = 800, H = 520;
const COLORS = {
  a: "#e17055",  aFill: "rgba(225,112,85,0.25)",
  b: "#6c5ce7",  bFill: "rgba(108,92,231,0.25)",
  c: "#00b894",  cFill: "rgba(0,184,148,0.20)",
  grid: "rgba(255,255,255,0.04)",
  axis: "rgba(255,255,255,0.12)",
  text: "rgba(255,255,255,0.7)",
  gold: "#d4a574",
  bg: "#0a0a1a",
};

function dist(x1: number, y1: number, x2: number, y2: number) {
  return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
}

// 在线段 AB 的某一侧画正方形，返回4个顶点
function squareOnSide(
  ax: number, ay: number, bx: number, by: number, side: 1 | -1
): [number, number, number, number, number, number, number, number] {
  const dx = bx - ax, dy = by - ay;
  const nx = -dy * side, ny = dx * side;
  return [ax, ay, bx, by, bx + nx, by + ny, ax + nx, ay + ny];
}

function squarePath(pts: number[]): string {
  return `M${pts[0]},${pts[1]} L${pts[2]},${pts[3]} L${pts[4]},${pts[5]} L${pts[6]},${pts[7]}Z`;
}

export default function PythagoreanProof() {
  // 直角三角形: A(固定左下), B(固定右下), C(可拖,在上方)
  const [A] = useState({ x: 180, y: 380 });
  const [B] = useState({ x: 520, y: 380 });
  const [C, setC] = useState({ x: 350, y: 120 });
  const dragging = useRef(false);
  const svgRef = useRef<SVGSVGElement>(null);

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    dragging.current = true;
    (e.target as Element).setPointerCapture(e.pointerId);
  }, []);
  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!dragging.current || !svgRef.current) return;
    const pt = svgRef.current.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    const svgPt = pt.matrixTransform(svgRef.current.getScreenCTM()!.inverse());
    setC({ x: Math.max(60, Math.min(W - 60, svgPt.x)), y: Math.max(60, Math.min(360, svgPt.y)) });
  }, []);
  const handlePointerUp = useCallback(() => { dragging.current = false; }, []);

  const a = dist(B.x, B.y, C.x, C.y); // BC
  const b = dist(A.x, A.y, C.x, C.y); // AC
  const c = dist(A.x, A.y, B.x, B.y); // AB (底边)

  const sqA = squareOnSide(B.x, B.y, C.x, C.y, 1);
  const sqB = squareOnSide(C.x, C.y, A.x, A.y, 1);
  const sqC = squareOnSide(A.x, A.y, B.x, B.y, 1);

  const areaA = a * a;
  const areaB = b * b;
  const areaC = c * c;
  const ratio = areaC > 0 ? (areaA + areaB) / areaC : 0;

  // 判断是否接近直角
  const cosAngle = (a * a + b * b - c * c) / (2 * a * b || 1);
  const isRightAngle = Math.abs(a * a + b * b - c * c) < 800;
  const angleC = Math.acos(Math.max(-1, Math.min(1, cosAngle))) * 180 / Math.PI;

  // 网格
  const gridLines: string[] = [];
  for (let x = 0; x <= W; x += 40) gridLines.push(`M${x},0 L${x},${H}`);
  for (let y = 0; y <= H; y += 40) gridLines.push(`M0,${y} L${W},${y}`);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
      <svg ref={svgRef} width={W} height={H} viewBox={`0 0 ${W} ${H}`}
        style={{ display: "block", userSelect: "none", borderRadius: 16, background: COLORS.bg }}>

        {/* Grid */}
        <path d={gridLines.join(" ")} fill="none" stroke={COLORS.grid} strokeWidth={1} />

        {/* Squares on sides */}
        <path d={squarePath([...sqA])} fill={COLORS.aFill} stroke={COLORS.a} strokeWidth={2} />
        <path d={squarePath([...sqB])} fill={COLORS.bFill} stroke={COLORS.b} strokeWidth={2} />
        <path d={squarePath([...sqC])} fill={COLORS.cFill} stroke={COLORS.c} strokeWidth={2} />

        {/* Square area labels */}
        <text x={(sqA[0]+sqA[2]+sqA[4]+sqA[6])/4} y={(sqA[1]+sqA[3]+sqA[5]+sqA[7])/4+6}
          fill={COLORS.a} fontSize={16} fontWeight={700} textAnchor="middle"
          fontFamily="DM Serif Display, serif">
          a² = {Math.round(areaA)}
        </text>
        <text x={(sqB[0]+sqB[2]+sqB[4]+sqB[6])/4} y={(sqB[1]+sqB[3]+sqB[5]+sqB[7])/4+6}
          fill={COLORS.b} fontSize={16} fontWeight={700} textAnchor="middle"
          fontFamily="DM Serif Display, serif">
          b² = {Math.round(areaB)}
        </text>
        <text x={(sqC[0]+sqC[2]+sqC[4]+sqC[6])/4} y={(sqC[1]+sqC[3]+sqC[5]+sqC[7])/4+6}
          fill={COLORS.c} fontSize={16} fontWeight={700} textAnchor="middle"
          fontFamily="DM Serif Display, serif">
          c² = {Math.round(areaC)}
        </text>

        {/* Triangle */}
        <path d={`M${A.x},${A.y} L${B.x},${B.y} L${C.x},${C.y}Z`}
          fill="rgba(255,255,255,0.03)" stroke="white" strokeWidth={2.5} />

        {/* Side length labels */}
        <text x={(B.x + C.x) / 2 + 15} y={(B.y + C.y) / 2}
          fill={COLORS.a} fontSize={15} fontWeight={600} fontFamily="monospace">
          a={Math.round(a)}
        </text>
        <text x={(A.x + C.x) / 2 - 50} y={(A.y + C.y) / 2}
          fill={COLORS.b} fontSize={15} fontWeight={600} fontFamily="monospace">
          b={Math.round(b)}
        </text>
        <text x={(A.x + B.x) / 2} y={A.y + 25}
          fill={COLORS.c} fontSize={15} fontWeight={600} textAnchor="middle" fontFamily="monospace">
          c={Math.round(c)}
        </text>

        {/* Vertices */}
        <circle cx={A.x} cy={A.y} r={6} fill="white" />
        <circle cx={B.x} cy={B.y} r={6} fill="white" />
        <text x={A.x - 18} y={A.y + 22} fill="white" fontSize={14} fontWeight={700}>A</text>
        <text x={B.x + 10} y={B.y + 22} fill="white" fontSize={14} fontWeight={700}>B</text>

        {/* Draggable vertex C */}
        <circle cx={C.x} cy={C.y} r={14} fill={isRightAngle ? "#00b894" : "#fdcb6e"}
          stroke="white" strokeWidth={2} style={{ cursor: "grab", filter: "drop-shadow(0 0 8px rgba(255,255,255,0.3))" }}
          onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={handlePointerUp} />
        <text x={C.x} y={C.y - 20} fill="white" fontSize={14} fontWeight={700} textAnchor="middle">C</text>

        {/* Right angle marker when close */}
        {isRightAngle && (
          <rect x={C.x + (A.x - C.x) * 0.08} y={C.y + (A.y - C.y) * 0.08 - 12}
            width={12} height={12} fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth={1.5} />
        )}

        {/* Formula display */}
        <rect x={W / 2 - 200} y={8} width={400} height={40} rx={12}
          fill="rgba(0,0,0,0.6)" stroke="rgba(212,165,116,0.3)" strokeWidth={1} />
        <text x={W / 2} y={34} fill={COLORS.gold} fontSize={20} fontWeight={700}
          textAnchor="middle" fontFamily="DM Serif Display, serif">
          a² + b² {isRightAngle ? "=" : (areaA + areaB > areaC ? ">" : "<")} c²
        </text>
      </svg>

      {/* Info bar */}
      <div style={{
        display: "flex", gap: 24, alignItems: "center", padding: "10px 24px",
        background: "rgba(20,20,40,0.9)", borderRadius: 12,
        border: `1px solid ${isRightAngle ? "rgba(0,184,148,0.4)" : "rgba(253,203,110,0.3)"}`,
      }}>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span style={{ color: COLORS.a, fontFamily: "monospace", fontSize: 14 }}>
            {Math.round(areaA)}
          </span>
          <span style={{ color: "rgba(255,255,255,0.3)", fontSize: 14 }}>+</span>
          <span style={{ color: COLORS.b, fontFamily: "monospace", fontSize: 14 }}>
            {Math.round(areaB)}
          </span>
          <span style={{ color: "rgba(255,255,255,0.3)", fontSize: 14 }}>=</span>
          <span style={{ color: "white", fontFamily: "monospace", fontSize: 14, fontWeight: 700 }}>
            {Math.round(areaA + areaB)}
          </span>
        </div>

        <div style={{ width: 1, height: 20, background: "rgba(255,255,255,0.15)" }} />

        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span style={{ color: COLORS.c, fontFamily: "monospace", fontSize: 14 }}>c² = {Math.round(areaC)}</span>
        </div>

        <div style={{ width: 1, height: 20, background: "rgba(255,255,255,0.15)" }} />

        <span style={{
          color: isRightAngle ? "#00b894" : "#fdcb6e",
          fontSize: 13, fontWeight: 600,
        }}>
          {isRightAngle
            ? "✓ 直角三角形! a²+b²=c²"
            : `∠C ≈ ${Math.round(angleC)}° · 比值 = ${ratio.toFixed(3)}`}
        </span>

        <div style={{ width: 1, height: 20, background: "rgba(255,255,255,0.15)" }} />

        <span style={{ color: "rgba(255,255,255,0.35)", fontSize: 12 }}>
          拖动 C 点探索
        </span>
      </div>
    </div>
  );
}
