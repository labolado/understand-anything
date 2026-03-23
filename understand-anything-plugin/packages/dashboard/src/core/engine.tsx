// SRTC Engine - Universal renderer for AI-generated scene configs
// <SRTCEngine config={srtcConfig} />

import { useEffect, useRef, useCallback, useMemo } from "react";
import type { SRTCConfig, RenderNode } from "../types/srtc";
import { evaluateBinding, evaluateCondition, executeMutation } from "./evaluator";
import { useEngineStore } from "../store/engine";
import { useTelemetryStore } from "../store/telemetry";

interface SRTCEngineProps {
  config: SRTCConfig;
  width?: number;
  height?: number;
}

// Evaluate all bindings for a node against current state
function resolveProps(
  node: RenderNode,
  state: Record<string, unknown>
): Record<string, string | number | undefined> {
  const resolved: Record<string, string | number | undefined> = { ...node.props };
  for (const [prop, expr] of Object.entries(node.bindings)) {
    const val = evaluateBinding(expr, state);
    if (val !== undefined) {
      resolved[prop] = val as string | number;
    }
  }
  return resolved;
}



function SRTCNode({
  node,
  state,
  onDrag,
  onClick,
}: {
  node: RenderNode;
  state: Record<string, unknown>;
  onDrag: (nodeId: string, dx: number, dy: number, x: number, y: number) => void;
  onClick: (nodeId: string) => void;
}) {
  const props = useMemo(() => resolveProps(node, state), [node, state]);
  const dragRef = useRef<{ startX: number; startY: number } | null>(null);
  const isDraggable = node.interactions?.includes("draggable");
  const isClickable = node.interactions?.includes("clickable");

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (!isDraggable) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      dragRef.current = { startX: e.clientX, startY: e.clientY };
    },
    [isDraggable]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!dragRef.current) return;
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      onDrag(node.id, dx, dy, e.clientX, e.clientY);
      dragRef.current = { startX: e.clientX, startY: e.clientY };
    },
    [node.id, onDrag]
  );

  const handlePointerUp = useCallback(() => {
    dragRef.current = null;
  }, []);

  const handleClick = useCallback(() => {
    if (isClickable) onClick(node.id);
  }, [isClickable, node.id, onClick]);

  const eventProps = {
    onPointerDown: isDraggable ? handlePointerDown : undefined,
    onPointerMove: isDraggable ? handlePointerMove : undefined,
    onPointerUp: isDraggable ? handlePointerUp : undefined,
    onClick: isClickable ? handleClick : undefined,
    style: {
      cursor: isDraggable ? "grab" : isClickable ? "pointer" : "default",
      touchAction: "none",
    } as React.CSSProperties,
  };

  switch (node.type) {
    case "circle":
      return (
        <circle
          cx={props.cx}
          cy={props.cy}
          r={props.r}
          fill={props.fill as string}
          stroke={props.stroke as string}
          strokeWidth={props.strokeWidth}
          opacity={props.opacity}
          {...eventProps}
        />
      );
    case "rect":
      return (
        <rect
          x={props.x}
          y={props.y}
          width={props.width}
          height={props.height}
          fill={props.fill as string}
          stroke={props.stroke as string}
          strokeWidth={props.strokeWidth}
          rx={props.rx}
          opacity={props.opacity}
          {...eventProps}
        />
      );
    case "path":
      return (
        <path
          d={props.d as string}
          fill={props.fill as string}
          stroke={props.stroke as string}
          strokeWidth={props.strokeWidth}
          opacity={props.opacity}
          {...eventProps}
        />
      );
    case "text":
      return (
        <text
          x={props.x}
          y={props.y}
          fill={props.fill as string}
          fontSize={props.fontSize}
          textAnchor={props.textAnchor as string}
          fontFamily={props.fontFamily as string}
          opacity={props.opacity}
          {...eventProps}
        >
          {props.text as string}
        </text>
      );
    case "foreignObject":
      return (
        <foreignObject
          x={props.x}
          y={props.y}
          width={props.width}
          height={props.height}
          {...eventProps}
        >
          <div
            style={{ color: "white", padding: 8, fontSize: props.fontSize }}
          >
            {(props.html as string) ?? ""}
          </div>
        </foreignObject>
      );
    default:
      return null;
  }
}

export function SRTCEngine({ config, width = 800, height = 500 }: SRTCEngineProps) {
  const state = useEngineStore((s) => s.state);
  const updateState = useEngineStore((s) => s.updateState);
  const setState = useEngineStore((s) => s.setState);
  const addEvent = useTelemetryStore((s) => s.addEvent);

  // Initialize state from config
  useEffect(() => {
    setState(config.state as Record<string, unknown>);
  }, [config, setState]);

  // Node lookup for transitions
  const nodeMap = useMemo(
    () => new Map(config.render_nodes.map((n) => [n.id, n])),
    [config.render_nodes]
  );

  // Apply constraints to a candidate state, returns adjusted state
  const applyConstraints = useCallback(
    (candidateState: Record<string, unknown>): Record<string, unknown> => {
      let s = candidateState;
      for (const constraint of config.constraints) {
        if (evaluateCondition(constraint.condition, s)) {
          if (constraint.action === "prevent") {
            // Revert: don't apply the new state
            return state;
          }
          if (constraint.action === "rebound") {
            // Clamp by reverting to old values where violated
            return state;
          }
          if (constraint.action === "trigger_animation") {
            // In a real impl, fire animation; here we just log
            console.debug("[SRTC] trigger_animation:", constraint.consequence_anim);
          }
        }
      }
      return s;
    },
    [config.constraints, state]
  );

  const handleDrag = useCallback(
    (nodeId: string, dx: number, dy: number, x: number, y: number) => {
      const node = nodeMap.get(nodeId);
      if (!node) return;

      // Find transitions for this node's onDrag event
      const transitions = config.transitions.filter(
        (t) => t.event === "onDrag" && t.targetNode === nodeId
      );
      if (transitions.length === 0) return;

      addEvent({
        ts: Date.now(),
        action: "drag_start",
        targetId: nodeId,
        context: { x, y },
      });

      let nextState = { ...state };
      const eventCtx = { x, y, dx, dy };

      for (const transition of transitions) {
        for (const mutation of transition.mutations) {
          nextState = executeMutation(mutation.update, nextState, eventCtx) as Record<string, unknown>;
        }
      }

      const finalState = applyConstraints(nextState);
      updateState(finalState);
    },
    [nodeMap, config.transitions, state, addEvent, applyConstraints, updateState]
  );

  const handleClick = useCallback(
    (nodeId: string) => {
      const transitions = config.transitions.filter(
        (t) => t.event === "onClick" && t.targetNode === nodeId
      );

      addEvent({
        ts: Date.now(),
        action: "click",
        targetId: nodeId,
        context: {},
      });

      let nextState = { ...state };
      for (const transition of transitions) {
        for (const mutation of transition.mutations) {
          nextState = executeMutation(mutation.update, nextState) as Record<string, unknown>;
        }
      }

      const finalState = applyConstraints(nextState);
      updateState(finalState);
    },
    [config.transitions, state, addEvent, applyConstraints, updateState]
  );

  // Timer transitions
  useEffect(() => {
    const timerTransitions = config.transitions.filter((t) => t.event === "onTimer");
    if (timerTransitions.length === 0) return;

    const interval = setInterval(() => {
      useEngineStore.setState((s) => {
        let nextState = { ...s.state };
        for (const transition of timerTransitions) {
          for (const mutation of transition.mutations) {
            nextState = executeMutation(mutation.update, nextState) as Record<string, unknown>;
          }
        }
        // Apply constraints to timer mutations too
        let constrained = nextState;
        for (const constraint of config.constraints) {
          if (evaluateCondition(constraint.condition, constrained)) {
            if (constraint.action === "prevent" || constraint.action === "rebound") {
              return { state: s.state };
            }
          }
        }
        return { state: constrained };
      });
    }, 100);

    return () => clearInterval(interval);
  }, [config.transitions]);

  if (Object.keys(state).length === 0) return null;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ display: "block", userSelect: "none" }}
    >
      {config.render_nodes.map((node) => (
        <SRTCNode
          key={node.id}
          node={node}
          state={state}
          onDrag={handleDrag}
          onClick={handleClick}
        />
      ))}
    </svg>
  );
}
