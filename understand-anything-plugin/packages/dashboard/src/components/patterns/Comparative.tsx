// Comparative.tsx — Side-by-side comparative exploration with clip-path divider
import { useState, useRef, useCallback, useEffect } from "react";
import type { SRTCConfig, RenderNode } from "../../types/srtc";
import { evaluateBinding, evaluateCondition, executeMutation } from "../../core/evaluator";
import { useTelemetryStore } from "../../store/telemetry";

interface ComparativeProps {
  leftConfig: SRTCConfig;
  rightConfig: SRTCConfig;
  syncScrubber?: boolean;
  diffHighlight?: boolean;
  width?: number;
  height?: number;
  onDiffDetected?: (keys: string[]) => void;
}

// Resolve all bindings for a node
function resolveProps(
  node: RenderNode,
  state: Record<string, unknown>
): Record<string, string | number | undefined> {
  const resolved: Record<string, string | number | undefined> = { ...node.props };
  for (const [prop, expr] of Object.entries(node.bindings)) {
    const val = evaluateBinding(expr, state);
    if (val !== undefined) resolved[prop] = val as string | number;
  }
  return resolved;
}

function applyConstraints(
  config: SRTCConfig,
  candidateState: Record<string, unknown>,
  currentState: Record<string, unknown>
): Record<string, unknown> {
  for (const c of config.constraints) {
    if (evaluateCondition(c.condition, candidateState)) {
      if (c.action === "prevent" || c.action === "rebound") return currentState;
    }
  }
  return candidateState;
}

// A standalone SVG renderer that manages its own state via useRef (no global store)
function SideSVG({
  config,
  width,
  height,
  clipId,
  clipX,
  errorHighlightKeys,
}: {
  config: SRTCConfig;
  width: number;
  height: number;
  clipId: string;
  clipX: number; // 0..width, right edge of clip rect
  errorHighlightKeys?: string[];
  onStateChange?: (state: Record<string, unknown>) => void;
}) {
  const stateRef = useRef<Record<string, unknown>>({ ...config.state });
  const addEvent = useTelemetryStore((s) => s.addEvent);
  const [, forceUpdate] = useState(0);
  // Stable drag refs for all nodes — persisted across renders
  const dragRefs = useRef<Map<string, { sx: number; sy: number } | null>>(new Map());

  // Re-init when config changes
  useEffect(() => {
    stateRef.current = { ...config.state };
    forceUpdate((n) => n + 1);
  }, [config]);

  const getState = () => stateRef.current;

  const handleDrag = useCallback(
    (nodeId: string, dx: number, dy: number, x: number, y: number) => {
      const transitions = config.transitions.filter(
        (t) => t.event === "onDrag" && t.targetNode === nodeId
      );
      if (!transitions.length) return;
      addEvent({ ts: Date.now(), action: "drag_start", targetId: nodeId, context: { x, y } });
      let next = { ...getState() };
      const eventCtx = { x, y, dx, dy };
      for (const t of transitions)
        for (const m of t.mutations)
          next = executeMutation(m.update, next, eventCtx) as Record<string, unknown>;
      stateRef.current = applyConstraints(config, next, getState());
      onStateChange?.(stateRef.current);
      forceUpdate((n) => n + 1);
    },
    [config, addEvent, onStateChange]
  );

  const handleClick = useCallback(
    (nodeId: string) => {
      const transitions = config.transitions.filter(
        (t) => t.event === "onClick" && t.targetNode === nodeId
      );
      addEvent({ ts: Date.now(), action: "click", targetId: nodeId, context: {} });
      let next = { ...getState() };
      for (const t of transitions)
        for (const m of t.mutations)
          next = executeMutation(m.update, next) as Record<string, unknown>;
      stateRef.current = applyConstraints(config, next, getState());
      onStateChange?.(stateRef.current);
      forceUpdate((n) => n + 1);
    },
    [config, addEvent, onStateChange]
  );

  const state = stateRef.current;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ display: "block", userSelect: "none", overflow: "hidden" }}
    >
      <defs>
        <clipPath id={clipId}>
          <rect x={0} y={0} width={clipX} height={height} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        {config.render_nodes.map((node) => {
          const props = resolveProps(node, state);
          const isDraggable = node.interactions?.includes("draggable");
          const isClickable = node.interactions?.includes("clickable");

          const onPointerDown = isDraggable
            ? (e: React.PointerEvent<SVGElement>) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                dragRefs.current.set(node.id, { sx: e.clientX, sy: e.clientY });
              }
            : undefined;
          const onPointerMove = isDraggable
            ? (e: React.PointerEvent<SVGElement>) => {
                const dr = dragRefs.current.get(node.id);
                if (!dr) return;
                const dx = e.clientX - dr.sx;
                const dy = e.clientY - dr.sy;
                handleDrag(node.id, dx, dy, e.clientX, e.clientY);
                dragRefs.current.set(node.id, { sx: e.clientX, sy: e.clientY });
              }
            : undefined;
          const onPointerUp = isDraggable ? () => { dragRefs.current.set(node.id, null); } : undefined;
          const onClick = isClickable ? () => handleClick(node.id) : undefined;

          const isHighlighted = errorHighlightKeys?.length
            ? Object.keys(node.bindings).some((k) => errorHighlightKeys.includes(k))
            : false;

          const nodeStyle: React.CSSProperties = {
            cursor: isDraggable ? "grab" : isClickable ? "pointer" : "default",
            touchAction: "none",
            filter: isHighlighted ? "drop-shadow(0 0 8px rgba(255,100,100,0.9))" : undefined,
          };

          const evProps = { onPointerDown, onPointerMove, onPointerUp, onClick, style: nodeStyle };

          switch (node.type) {
            case "circle":
              return <circle key={node.id} cx={props.cx} cy={props.cy} r={props.r} fill={props.fill as string} stroke={props.stroke as string} strokeWidth={props.strokeWidth} opacity={props.opacity} {...evProps} />;
            case "rect":
              return <rect key={node.id} x={props.x} y={props.y} width={props.width} height={props.height} fill={props.fill as string} stroke={props.stroke as string} strokeWidth={props.strokeWidth} rx={props.rx} opacity={props.opacity} {...evProps} />;
            case "path":
              return <path key={node.id} d={props.d as string} fill={props.fill as string} stroke={props.stroke as string} strokeWidth={props.strokeWidth} opacity={props.opacity} {...evProps} />;
            case "text":
              return <text key={node.id} x={props.x} y={props.y} fill={props.fill as string} fontSize={props.fontSize} textAnchor={props.textAnchor as string} fontFamily={props.fontFamily as string} opacity={props.opacity} {...evProps}>{props.text as string}</text>;
            default:
              return null;
          }
        })}
      </g>
    </svg>
  );
}

export function Comparative({
  leftConfig,
  rightConfig,
  syncScrubber = true,
  diffHighlight = true,
  width = 800,
  height = 500,
  onDiffDetected,
}: ComparativeProps) {
  const [dividerX, setDividerX] = useState(width / 2);
  const isDragging = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Track live states from SideSVG for real-time diff detection
  const leftStateRef = useRef<Record<string, unknown>>({ ...leftConfig.state });
  const rightStateRef = useRef<Record<string, unknown>>({ ...rightConfig.state });
  const [liveDiffKeys, setLiveDiffKeys] = useState<string[]>([]);

  // Recompute diff whenever either side's state changes
  const recomputeDiff = useCallback(() => {
    if (!diffHighlight) return;
    const keys: string[] = [];
    const allKeys = new Set([
      ...Object.keys(leftStateRef.current),
      ...Object.keys(rightStateRef.current),
    ]);
    for (const k of allKeys) {
      if (JSON.stringify(leftStateRef.current[k]) !== JSON.stringify(rightStateRef.current[k])) keys.push(k);
    }
    setLiveDiffKeys(keys);
    if (keys.length > 0) onDiffDetected?.(keys);
  }, [diffHighlight, onDiffDetected]);

  const handleLeftStateChange = useCallback((state: Record<string, unknown>) => {
    leftStateRef.current = state;
    recomputeDiff();
  }, [recomputeDiff]);

  const handleRightStateChange = useCallback((state: Record<string, unknown>) => {
    rightStateRef.current = state;
    recomputeDiff();
  }, [recomputeDiff]);

  // Initial diff on config change
  useEffect(() => {
    leftStateRef.current = { ...leftConfig.state };
    rightStateRef.current = { ...rightConfig.state };
    recomputeDiff();
  }, [leftConfig, rightConfig, recomputeDiff]);

  const handleDividerPointerDown = useCallback((e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    isDragging.current = true;
  }, []);

  const handleDividerPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!isDragging.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = Math.max(40, Math.min(width - 40, e.clientX - rect.left));
      setDividerX(x);
    },
    [width]
  );

  const handleDividerPointerUp = useCallback(() => {
    isDragging.current = false;
  }, []);

  const diffKeys = liveDiffKeys;

  const leftClipId = "comp-clip-left";
  const rightClipId = "comp-clip-right";

  return (
    <div
      ref={containerRef}
      style={{ position: "relative", width, height, overflow: "hidden", borderRadius: 12 }}
      onPointerMove={handleDividerPointerMove}
      onPointerUp={handleDividerPointerUp}
    >
      {/* LEFT side — clipped to [0, dividerX] */}
      <div style={{ position: "absolute", inset: 0 }}>
        <SideSVG
          config={leftConfig}
          width={width}
          height={height}
          clipId={leftClipId}
          clipX={dividerX}
          errorHighlightKeys={diffHighlight ? diffKeys : []}
          onStateChange={handleLeftStateChange}
        />
      </div>

      {/* RIGHT side — clipped to [dividerX, width] via mirrored clip */}
      <div style={{ position: "absolute", inset: 0 }}>
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          style={{ display: "block", userSelect: "none", overflow: "hidden" }}
        >
          <defs>
            <clipPath id={rightClipId}>
              <rect x={dividerX} y={0} width={width - dividerX} height={height} />
            </clipPath>
          </defs>
          <g clipPath={`url(#${rightClipId})`}>
            {/* Re-render right side nodes */}
            <foreignObject x={dividerX} y={0} width={width - dividerX} height={height}>
              <div style={{ width: width - dividerX, height, overflow: "hidden", position: "relative" }}>
                <div style={{ position: "absolute", right: 0, top: 0, width, height }}>
                  {/* placeholder — right side rendered below as absolute layer */}
                </div>
              </div>
            </foreignObject>
          </g>
        </svg>
      </div>

      {/* RIGHT side absolute layer with CSS clip */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          clipPath: `inset(0 0 0 ${dividerX}px)`,
          pointerEvents: syncScrubber ? "none" : "auto",
        }}
      >
        <SideSVG
          config={rightConfig}
          width={width}
          height={height}
          clipId="comp-clip-right-inner"
          clipX={width}
          errorHighlightKeys={diffHighlight ? diffKeys : []}
          onStateChange={handleRightStateChange}
        />
      </div>

      {/* Labels */}
      <div
        style={{
          position: "absolute",
          top: 8,
          left: 12,
          background: "rgba(0,0,0,0.65)",
          color: "#a29bfe",
          fontSize: 11,
          fontWeight: 700,
          padding: "3px 10px",
          borderRadius: 8,
          pointerEvents: "none",
          letterSpacing: "0.05em",
        }}
      >
        {leftConfig.meta.topic}
      </div>
      <div
        style={{
          position: "absolute",
          top: 8,
          right: 12,
          background: "rgba(0,0,0,0.65)",
          color: "#fd79a8",
          fontSize: 11,
          fontWeight: 700,
          padding: "3px 10px",
          borderRadius: 8,
          pointerEvents: "none",
          letterSpacing: "0.05em",
        }}
      >
        {rightConfig.meta.topic}
      </div>

      {/* Diff badge */}
      {diffHighlight && diffKeys.length > 0 && (
        <div
          style={{
            position: "absolute",
            top: 8,
            left: "50%",
            transform: "translateX(-50%)",
            background: "rgba(253,121,168,0.15)",
            border: "1px solid rgba(253,121,168,0.4)",
            color: "#fd79a8",
            fontSize: 11,
            padding: "3px 10px",
            borderRadius: 8,
            pointerEvents: "none",
          }}
        >
          Δ {diffKeys.join(", ")}
        </div>
      )}

      {/* Divider handle */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: dividerX - 1,
          width: 2,
          height: "100%",
          background: "rgba(255,255,255,0.5)",
          pointerEvents: "none",
        }}
      />
      <div
        onPointerDown={handleDividerPointerDown}
        style={{
          position: "absolute",
          top: "50%",
          left: dividerX - 18,
          transform: "translateY(-50%)",
          width: 36,
          height: 36,
          borderRadius: "50%",
          background: "rgba(255,255,255,0.12)",
          border: "2px solid rgba(255,255,255,0.4)",
          cursor: "col-resize",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 14,
          color: "white",
          userSelect: "none",
          zIndex: 10,
          backdropFilter: "blur(4px)",
        }}
      >
        ⟺
      </div>
    </div>
  );
}

export default Comparative;
