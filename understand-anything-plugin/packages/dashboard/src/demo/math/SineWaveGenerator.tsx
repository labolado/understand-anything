// 正弦波发生器 — 单位圆与正弦函数的映射关系
// 拖动圆上动点或播放动画，观察 sinθ 如何从圆的Y轴投影变成波形

import { useState, useCallback, useRef, useEffect } from "react";

const W = 900, H = 460;
const COLORS = {
  bg: "#0a0a1a",
  grid: "rgba(255,255,255,0.04)",
  axis: "rgba(255,255,255,0.15)",
  text: "rgba(255,255,255,0.65)",
  textBright: "rgba(255,255,255,0.9)",
  circle: "#6c5ce7",
  circleFill: "rgba(108,92,231,0.08)",
  point: "#d4a574",
  pointGlow: "rgba(212,165,116,0.4)",
  sine: "#00b894",
  sineFaint: "rgba(0,184,148,0.35)",
  projection: "#e17055",
  bridge: "rgba(212,165,116,0.25)",
  btnBg: "rgba(108,92,231,0.15)",
  btnBorder: "rgba(108,92,231,0.4)",
};

// --- Layout constants ---
// Unit circle
const CX = 175, CY = 220, R = 130;
// Sine wave plot area
const PLOT_LEFT = 390, PLOT_RIGHT = 870, PLOT_CY = CY;
const PLOT_W = PLOT_RIGHT - PLOT_LEFT;
const AMP = R; // amplitude matches circle radius for visual correspondence
const WAVE_CYCLES = 2; // show 2 full cycles (4π)
const TOTAL_ANGLE = WAVE_CYCLES * 2 * Math.PI;

function normalizeAngle(a: number): number {
  return ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
}

function fmtAngle(rad: number): string {
  const deg = (rad * 180) / Math.PI;
  return `${deg.toFixed(0)}°`;
}

function fmtVal(v: number): string {
  return v.toFixed(3);
}

export default function SineWaveGenerator() {
  const [theta, setTheta] = useState(Math.PI / 4);
  const [isPlaying, setIsPlaying] = useState(false);
  const [trail, setTrail] = useState<number[]>([]);

  const dragging = useRef(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const animRef = useRef<number>(0);
  const lastTime = useRef<number>(0);
  const thetaRef = useRef(theta);
  thetaRef.current = theta;

  // --- Drag handlers ---
  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    dragging.current = true;
    (e.target as Element).setPointerCapture(e.pointerId);
    setIsPlaying(false); // pause on drag
  }, []);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!dragging.current || !svgRef.current) return;
    const pt = svgRef.current.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const svgPt = pt.matrixTransform(svgRef.current.getScreenCTM()!.inverse());
    // atan2 with Y flipped: SVG Y grows down, math Y grows up
    const dx = svgPt.x - CX;
    const dy = -(svgPt.y - CY); // flip Y for correct math angle
    const angle = normalizeAngle(Math.atan2(dy, dx));
    setTheta(angle);
    setTrail([]); // reset trail on manual drag
  }, []);

  const handlePointerUp = useCallback(() => {
    dragging.current = false;
  }, []);

  // --- Animation loop ---
  useEffect(() => {
    if (!isPlaying) {
      lastTime.current = 0;
      return;
    }
    const speed = 1.2; // radians per second
    const maxTrailLen = 600;

    const tick = (time: number) => {
      if (lastTime.current === 0) lastTime.current = time;
      const dt = Math.min((time - lastTime.current) / 1000, 0.05); // cap dt
      lastTime.current = time;

      const next = normalizeAngle(thetaRef.current + speed * dt);
      setTheta(next);
      setTrail((prev) => {
        const updated = [...prev, next];
        return updated.length > maxTrailLen ? updated.slice(updated.length - maxTrailLen) : updated;
      });
      animRef.current = requestAnimationFrame(tick);
    };
    animRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animRef.current);
  }, [isPlaying]);

  // --- Derived geometry ---
  // Point on circle (SVG coords — Y flipped)
  const px = CX + R * Math.cos(theta);
  const py = CY - R * Math.sin(theta); // minus for SVG Y-down
  const sinVal = Math.sin(theta);

  // Projection on Y-axis
  const projX = CX;
  const projY = py; // same Y as point

  // Current wave x-position (always at left edge of plot for "now")
  const waveX = PLOT_LEFT;
  const waveY = PLOT_CY - AMP * sinVal; // minus for SVG Y-down

  // Build sine wave path (static reference curve)
  const wavePath: string[] = [];
  const steps = 300;
  for (let i = 0; i <= steps; i++) {
    const frac = i / steps;
    const a = frac * TOTAL_ANGLE;
    const x = PLOT_LEFT + frac * PLOT_W;
    const y = PLOT_CY - AMP * Math.sin(a); // minus for SVG Y-down
    wavePath.push(i === 0 ? `M${x},${y}` : `L${x},${y}`);
  }

  // Build trail path (recorded during animation)
  let trailPath = "";
  if (trail.length > 1) {
    trailPath = trail
      .map((a, i) => {
        const frac = i / trail.length;
        const x = PLOT_LEFT + frac * PLOT_W;
        const y = PLOT_CY - AMP * Math.sin(a);
        return i === 0 ? `M${x},${y}` : `L${x},${y}`;
      })
      .join(" ");
  }

  // Current angle marker on plot
  const markerX = PLOT_LEFT;
  const markerY = waveY;

  // Grid
  const gridLines: string[] = [];
  for (let x = 0; x <= W; x += 40) gridLines.push(`M${x},0 L${x},${H}`);
  for (let y = 0; y <= H; y += 40) gridLines.push(`M0,${y} L${W},${y}`);

  // Axis tick marks for the wave plot
  const piMarks = [
    { angle: Math.PI / 2, label: "π/2" },
    { angle: Math.PI, label: "π" },
    { angle: (3 * Math.PI) / 2, label: "3π/2" },
    { angle: 2 * Math.PI, label: "2π" },
    { angle: (5 * Math.PI) / 2, label: "5π/2" },
    { angle: 3 * Math.PI, label: "3π" },
    { angle: (7 * Math.PI) / 2, label: "7π/2" },
    { angle: 4 * Math.PI, label: "4π" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        style={{ background: COLORS.bg, borderRadius: 12, maxWidth: 900 }}
      >
        <defs>
          <radialGradient id="pointGlow">
            <stop offset="0%" stopColor={COLORS.pointGlow} />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Background grid */}
        <path d={gridLines.join(" ")} stroke={COLORS.grid} strokeWidth={0.5} fill="none" />

        {/* ====== UNIT CIRCLE SECTION ====== */}

        {/* Axes */}
        <line x1={CX} y1={CY - R - 30} x2={CX} y2={CY + R + 30} stroke={COLORS.axis} strokeWidth={1} />
        <line x1={CX - R - 30} y1={CY} x2={CX + R + 30} y2={CY} stroke={COLORS.axis} strokeWidth={1} />

        {/* Unit circle */}
        <circle cx={CX} cy={CY} r={R} fill={COLORS.circleFill} stroke={COLORS.circle} strokeWidth={2} />

        {/* Angle arc */}
        {theta > 0.01 && (
          <path
            d={(() => {
              const arcR = 30;
              const endX = CX + arcR * Math.cos(theta);
              const endY = CY - arcR * Math.sin(theta); // flip Y
              const largeArc = theta > Math.PI ? 1 : 0;
              return `M${CX + arcR},${CY} A${arcR},${arcR} 0 ${largeArc} 0 ${endX},${endY}`;
            })()}
            fill="none"
            stroke={COLORS.point}
            strokeWidth={1.5}
            opacity={0.7}
          />
        )}

        {/* Radius line from center to point */}
        <line x1={CX} y1={CY} x2={px} y2={py} stroke={COLORS.textBright} strokeWidth={1.5} opacity={0.5} />

        {/* Projection line: point → Y-axis (horizontal dashed) */}
        <line
          x1={px} y1={py} x2={projX} y2={projY}
          stroke={COLORS.projection} strokeWidth={1.5} strokeDasharray="4 3" opacity={0.8}
        />

        {/* sinθ segment on Y-axis (vertical, highlighted) */}
        <line
          x1={CX} y1={CY} x2={CX} y2={projY}
          stroke={COLORS.sine} strokeWidth={3} opacity={0.9}
          strokeLinecap="round"
        />

        {/* sinθ label on Y-axis */}
        <text
          x={CX - 18} y={(CY + projY) / 2}
          fill={COLORS.sine} fontSize={12} fontWeight={700}
          textAnchor="end" dominantBaseline="middle"
        >
          sin θ
        </text>

        {/* Moving point on circle */}
        <circle cx={px} cy={py} r={18} fill="url(#pointGlow)" />
        <circle
          cx={px} cy={py} r={8}
          fill={COLORS.point} stroke="#fff" strokeWidth={2}
          style={{ cursor: "grab", filter: "url(#glow)" }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
        />

        {/* Center dot */}
        <circle cx={CX} cy={CY} r={3} fill={COLORS.textBright} />

        {/* Angle label */}
        <text
          x={CX + 40} y={CY - 8}
          fill={COLORS.point} fontSize={14} fontWeight={700}
          dominantBaseline="middle"
        >
          θ = {fmtAngle(theta)}
        </text>

        {/* Circle labels */}
        <text x={CX} y={CY - R - 38} fill={COLORS.text} fontSize={11} textAnchor="middle">单位圆</text>
        <text x={CX + R + 8} y={CY + 14} fill={COLORS.text} fontSize={10}>1</text>
        <text x={CX} y={CY + R + 22} fill={COLORS.text} fontSize={10} textAnchor="middle">-1</text>

        {/* ====== BRIDGE: connecting line from circle point to wave ====== */}
        <line
          x1={px} y1={py} x2={markerX} y2={markerY}
          stroke={COLORS.bridge} strokeWidth={1.5} strokeDasharray="6 4"
        />

        {/* ====== SINE WAVE SECTION ====== */}

        {/* Plot axes */}
        <line x1={PLOT_LEFT} y1={PLOT_CY} x2={PLOT_RIGHT + 10} y2={PLOT_CY} stroke={COLORS.axis} strokeWidth={1} />
        <line x1={PLOT_LEFT} y1={PLOT_CY - AMP - 20} x2={PLOT_LEFT} y2={PLOT_CY + AMP + 20} stroke={COLORS.axis} strokeWidth={1} />

        {/* Y-axis labels for wave plot */}
        <text x={PLOT_LEFT - 8} y={PLOT_CY - AMP} fill={COLORS.text} fontSize={10} textAnchor="end" dominantBaseline="middle">1</text>
        <text x={PLOT_LEFT - 8} y={PLOT_CY + AMP} fill={COLORS.text} fontSize={10} textAnchor="end" dominantBaseline="middle">-1</text>
        <text x={PLOT_LEFT - 8} y={PLOT_CY} fill={COLORS.text} fontSize={10} textAnchor="end" dominantBaseline="middle">0</text>

        {/* X-axis pi marks */}
        {piMarks.map(({ angle, label }) => {
          const x = PLOT_LEFT + (angle / TOTAL_ANGLE) * PLOT_W;
          return (
            <g key={label}>
              <line x1={x} y1={PLOT_CY - 4} x2={x} y2={PLOT_CY + 4} stroke={COLORS.axis} strokeWidth={1} />
              <text x={x} y={PLOT_CY + 18} fill={COLORS.text} fontSize={9} textAnchor="middle">{label}</text>
            </g>
          );
        })}

        {/* Reference sine curve (faint) */}
        <path d={wavePath.join(" ")} fill="none" stroke={COLORS.sineFaint} strokeWidth={1.5} />

        {/* Animated trail (bright) */}
        {trailPath && (
          <path d={trailPath} fill="none" stroke={COLORS.sine} strokeWidth={2.5} strokeLinecap="round" filter="url(#glow)" />
        )}

        {/* Current point on wave */}
        <circle cx={markerX} cy={markerY} r={5} fill={COLORS.sine} filter="url(#glow)" />

        {/* Horizontal reference line at current sinθ across wave plot */}
        <line
          x1={PLOT_LEFT} y1={markerY} x2={PLOT_RIGHT} y2={markerY}
          stroke={COLORS.sine} strokeWidth={0.5} strokeDasharray="3 5" opacity={0.3}
        />

        {/* ====== INFO PANEL ====== */}
        <rect x={20} y={H - 80} width={220} height={60} rx={8} fill="rgba(108,92,231,0.08)" stroke="rgba(108,92,231,0.2)" strokeWidth={1} />
        <text x={35} y={H - 56} fill={COLORS.text} fontSize={12}>
          θ = <tspan fill={COLORS.point} fontWeight={700}>{fmtAngle(theta)}</tspan>
          {" "}({(theta).toFixed(2)} rad)
        </text>
        <text x={35} y={H - 36} fill={COLORS.text} fontSize={12}>
          sin θ = <tspan fill={COLORS.sine} fontWeight={700}>{fmtVal(sinVal)}</tspan>
        </text>

        {/* Title */}
        <text x={W / 2} y={28} fill={COLORS.textBright} fontSize={16} fontWeight={700} textAnchor="middle" fontFamily="DM Serif Display, serif">
          正弦波发生器 — sinθ 是圆上动点的 Y 轴投影
        </text>

        {/* Plot title */}
        <text x={(PLOT_LEFT + PLOT_RIGHT) / 2} y={PLOT_CY - AMP - 30} fill={COLORS.text} fontSize={11} textAnchor="middle">
          y = sin(θ) 波形
        </text>
      </svg>

      {/* Controls */}
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <button
          onClick={() => {
            if (!isPlaying) setTrail([]);
            setIsPlaying(!isPlaying);
          }}
          style={{
            padding: "8px 24px",
            background: isPlaying ? "rgba(225,112,85,0.15)" : COLORS.btnBg,
            border: `1px solid ${isPlaying ? "rgba(225,112,85,0.4)" : COLORS.btnBorder}`,
            borderRadius: 8,
            color: isPlaying ? COLORS.projection : COLORS.circle,
            fontSize: 14,
            fontWeight: 600,
            cursor: "pointer",
            transition: "all 0.2s",
          }}
        >
          {isPlaying ? "⏸ 暂停" : "▶ 播放动画"}
        </button>
        <button
          onClick={() => { setTheta(0); setTrail([]); setIsPlaying(false); }}
          style={{
            padding: "8px 16px",
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.15)",
            borderRadius: 8,
            color: COLORS.text,
            fontSize: 13,
            cursor: "pointer",
          }}
        >
          重置
        </button>
        <span style={{ color: COLORS.text, fontSize: 12 }}>
          拖动圆上金色圆点 · 或点击播放观察波形生成
        </span>
      </div>
    </div>
  );
}
