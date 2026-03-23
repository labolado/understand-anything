// FormulaLinkage — bidirectional formula-graph linkage component
// Parameter sliders sync to SVG plot via rAF for < 16ms latency

import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { evaluate } from "../../core/evaluator";

interface Parameter {
  name: string;
  min: number;
  max: number;
  initial: number;
  color: string;
}

export interface FormulaLinkageProps {
  formula: string;            // "a * x + b" — x is independent variable
  parameters: Parameter[];
  domain: [number, number];   // x axis range
  range?: [number, number];   // y axis range (auto-compute if omitted)
  width?: number;
  height?: number;
  onParameterChange?: (params: Record<string, number>) => void;
}

const SAMPLES = 200;
const PADDING = { top: 24, right: 24, bottom: 36, left: 48 };

function mathToSVG(
  mx: number,
  my: number,
  domain: [number, number],
  range: [number, number],
  w: number,
  h: number
): [number, number] {
  const px = PADDING.left + ((mx - domain[0]) / (domain[1] - domain[0])) * (w - PADDING.left - PADDING.right);
  const py = PADDING.top + ((range[1] - my) / (range[1] - range[0])) * (h - PADDING.top - PADDING.bottom);
  return [px, py];
}

function svgToMath(
  sx: number,
  sy: number,
  domain: [number, number],
  range: [number, number],
  w: number,
  h: number
): [number, number] {
  const mx = domain[0] + ((sx - PADDING.left) / (w - PADDING.left - PADDING.right)) * (domain[1] - domain[0]);
  const my = range[1] - ((sy - PADDING.top) / (h - PADDING.top - PADDING.bottom)) * (range[1] - range[0]);
  return [mx, my];
}

function samplePath(
  formula: string,
  params: Record<string, number>,
  domain: [number, number],
  range: [number, number],
  w: number,
  h: number
): string {
  const dx = (domain[1] - domain[0]) / SAMPLES;
  const points: string[] = [];

  for (let i = 0; i <= SAMPLES; i++) {
    const x = domain[0] + i * dx;
    const state = { ...params, x };
    const y = evaluate(formula, { $state: state });
    if (typeof y !== "number" || !isFinite(y)) continue;
    const [px, py] = mathToSVG(x, y, domain, range, w, h);
    points.push(i === 0 ? `M ${px} ${py}` : `L ${px} ${py}`);
  }

  return points.join(" ");
}

function computeAutoRange(
  formula: string,
  params: Record<string, number>,
  domain: [number, number]
): [number, number] {
  const dx = (domain[1] - domain[0]) / SAMPLES;
  let yMin = Infinity;
  let yMax = -Infinity;

  for (let i = 0; i <= SAMPLES; i++) {
    const x = domain[0] + i * dx;
    const state = { ...params, x };
    const y = evaluate(formula, { $state: state });
    if (typeof y !== "number" || !isFinite(y)) continue;
    if (y < yMin) yMin = y;
    if (y > yMax) yMax = y;
  }

  if (!isFinite(yMin) || !isFinite(yMax)) return [-10, 10];
  const pad = (yMax - yMin) * 0.15 || 1;
  return [yMin - pad, yMax + pad];
}

export default function FormulaLinkage({
  formula,
  parameters,
  domain,
  range: rangeProp,
  width = 600,
  height = 380,
  onParameterChange,
}: FormulaLinkageProps) {
  const initialParams = useMemo(
    () => Object.fromEntries(parameters.map((p) => [p.name, p.initial])),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const [params, setParams] = useState<Record<string, number>>(initialParams);
  const rafRef = useRef<number | null>(null);
  const pendingRef = useRef<Record<string, number> | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const range = useMemo<[number, number]>(() => {
    if (rangeProp) return rangeProp;
    return computeAutoRange(formula, params, domain);
  }, [formula, params, domain, rangeProp]);

  const pathData = useMemo(
    () => samplePath(formula, params, domain, range, width, height),
    [formula, params, domain, range, width, height]
  );

  // rAF-batched state update for < 16ms slider response
  const scheduleUpdate = useCallback(
    (newParams: Record<string, number>) => {
      pendingRef.current = newParams;
      if (rafRef.current !== null) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        if (!pendingRef.current) return;
        const p = pendingRef.current;
        pendingRef.current = null;
        setParams(p);
        onParameterChange?.(p);
      });
    },
    [onParameterChange]
  );

  useEffect(() => () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); }, []);

  const handleSlider = useCallback(
    (name: string, value: number) => {
      scheduleUpdate({ ...params, [name]: value });
    },
    [params, scheduleUpdate]
  );

  // Draggable control point — at x=midpoint of domain
  const cpX = (domain[0] + domain[1]) / 2;
  const cpY = (() => {
    const state = { ...params, x: cpX };
    const y = evaluate(formula, { $state: state });
    return typeof y === "number" && isFinite(y) ? y : 0;
  })();
  const [cpSVGX, cpSVGY] = mathToSVG(cpX, cpY, domain, range, width, height);

  const dragRef = useRef<{ startSVGX: number; startSVGY: number; startParams: Record<string, number> } | null>(null);

  const handleCPDown = useCallback(
    (e: React.PointerEvent) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      const svgEl = svgRef.current;
      if (!svgEl) return;
      const rect = svgEl.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      dragRef.current = { startSVGX: sx, startSVGY: sy, startParams: { ...params } };
    },
    [params]
  );

  const handleCPMove = useCallback(
    (e: React.PointerEvent) => {
      if (!dragRef.current) return;
      const svgEl = svgRef.current;
      if (!svgEl) return;
      const rect = svgEl.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      const [, my] = svgToMath(sx, sy, domain, range, width, height);

      // Find the first non-x parameter and use vertical drag to modify it
      const firstParam = parameters[0];
      if (!firstParam) return;
      const clamped = Math.max(firstParam.min, Math.min(firstParam.max, my));
      scheduleUpdate({ ...dragRef.current.startParams, [firstParam.name]: clamped });
    },
    [domain, range, width, height, parameters, scheduleUpdate]
  );

  const handleCPUp = useCallback(() => { dragRef.current = null; }, []);

  // Grid lines
  const xTicks = useMemo(() => {
    const steps = 5;
    return Array.from({ length: steps + 1 }, (_, i) =>
      domain[0] + (i / steps) * (domain[1] - domain[0])
    );
  }, [domain]);

  const yTicks = useMemo(() => {
    const steps = 5;
    return Array.from({ length: steps + 1 }, (_, i) =>
      range[0] + (i / steps) * (range[1] - range[0])
    );
  }, [range]);

  const [axisOriginX] = mathToSVG(0, 0, domain, range, width, height);
  const [, axisOriginY] = mathToSVG(0, 0, domain, range, width, height);
  const clampX = (v: number) => Math.max(PADDING.left, Math.min(width - PADDING.right, v));
  const clampY = (v: number) => Math.max(PADDING.top, Math.min(height - PADDING.bottom, v));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {/* SVG Plot */}
      <svg
        ref={svgRef}
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ display: "block", background: "rgba(10,10,26,0.9)", borderRadius: 12, border: "1px solid rgba(255,255,255,0.08)" }}
        onPointerMove={handleCPMove}
        onPointerUp={handleCPUp}
      >
        {/* Grid lines */}
        {xTicks.map((v) => {
          const [px] = mathToSVG(v, 0, domain, range, width, height);
          return (
            <g key={v}>
              <line x1={px} y1={PADDING.top} x2={px} y2={height - PADDING.bottom}
                stroke="rgba(255,255,255,0.06)" strokeWidth={1} />
              <text x={px} y={height - PADDING.bottom + 14} fill="rgba(255,255,255,0.35)"
                fontSize={10} textAnchor="middle">
                {v % 1 === 0 ? v : v.toFixed(1)}
              </text>
            </g>
          );
        })}
        {yTicks.map((v) => {
          const [, py] = mathToSVG(0, v, domain, range, width, height);
          return (
            <g key={v}>
              <line x1={PADDING.left} y1={py} x2={width - PADDING.right} y2={py}
                stroke="rgba(255,255,255,0.06)" strokeWidth={1} />
              <text x={PADDING.left - 6} y={py + 4} fill="rgba(255,255,255,0.35)"
                fontSize={10} textAnchor="end">
                {v % 1 === 0 ? v : v.toFixed(1)}
              </text>
            </g>
          );
        })}

        {/* Axes */}
        <line
          x1={clampX(axisOriginX)} y1={PADDING.top}
          x2={clampX(axisOriginX)} y2={height - PADDING.bottom}
          stroke="rgba(255,255,255,0.25)" strokeWidth={1.5}
        />
        <line
          x1={PADDING.left} y1={clampY(axisOriginY)}
          x2={width - PADDING.right} y2={clampY(axisOriginY)}
          stroke="rgba(255,255,255,0.25)" strokeWidth={1.5}
        />

        {/* Function curve */}
        <path d={pathData} fill="none" stroke="#6c5ce7" strokeWidth={2.5} strokeLinecap="round" />

        {/* Color-coded parameter markers on curve */}
        {parameters.map((p) => {
          const state = { ...params, x: cpX };
          const y = evaluate(formula, { $state: state });
          if (typeof y !== "number") return null;
          // Show a small label near the top of chart for each param
          const [lx] = mathToSVG(domain[0] + (parameters.indexOf(p) + 1) * (domain[1] - domain[0]) / (parameters.length + 1), 0, domain, range, width, height);
          return (
            <text key={p.name} x={lx} y={PADDING.top + 14}
              fill={p.color} fontSize={11} textAnchor="middle" fontWeight={600}>
              {p.name}={params[p.name].toFixed(2)}
            </text>
          );
        })}

        {/* Draggable control point */}
        <circle
          cx={cpSVGX} cy={cpSVGY} r={7}
          fill={parameters[0]?.color ?? "#a29bfe"}
          stroke="white" strokeWidth={2}
          style={{ cursor: "grab", touchAction: "none" }}
          onPointerDown={handleCPDown}
        />
      </svg>

      {/* Sliders */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10, padding: "12px 16px", background: "rgba(255,255,255,0.04)", borderRadius: 10, border: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", marginBottom: 2, fontFamily: "monospace" }}>
          y = {formula}
        </div>
        {parameters.map((p) => (
          <div key={p.name} style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ color: p.color, fontWeight: 700, fontSize: 13, width: 20, textAlign: "center", fontFamily: "monospace" }}>
              {p.name}
            </span>
            <input
              type="range"
              min={p.min}
              max={p.max}
              step={(p.max - p.min) / 200}
              value={params[p.name]}
              onChange={(e) => handleSlider(p.name, parseFloat(e.target.value))}
              style={{ flex: 1, accentColor: p.color }}
            />
            <span style={{ color: "rgba(255,255,255,0.6)", fontSize: 12, width: 42, textAlign: "right", fontFamily: "monospace" }}>
              {params[p.name].toFixed(2)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
