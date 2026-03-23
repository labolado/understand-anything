// Metaphor.tsx - Metaphor Operator: abstract equations as touchable physical entities
// Drag entities onto each other to merge (add/multiply/chemical_bond)

import { useState, useCallback, useRef } from "react";

export interface MetaphorEntity {
  id: string;
  val: number;
  label?: string;
  color?: string;
}

export interface MetaphorProps {
  entities: Array<MetaphorEntity>;
  mergeRule: "add" | "multiply" | "chemical_bond";
  onEntityMerged?: (newEntity: { id: string; val: number }) => void;
  width?: number;
  height?: number;
}

interface EntityState extends MetaphorEntity {
  x: number;
  y: number;
  animating?: boolean;
}

const ENTITY_R = 36; // radius

function mergeValues(a: number, b: number, rule: MetaphorProps["mergeRule"]): number {
  if (rule === "add") return a + b;
  if (rule === "multiply") return a * b;
  if (rule === "chemical_bond") return parseFloat((a + b * 0.5).toFixed(2)); // simplified bond energy
  return a + b;
}

function mergeLabel(rule: MetaphorProps["mergeRule"]): string {
  if (rule === "add") return "+";
  if (rule === "multiply") return "×";
  if (rule === "chemical_bond") return "⚛";
  return "+";
}

function bboxOverlap(ax: number, ay: number, bx: number, by: number, r: number): boolean {
  const dx = ax - bx;
  const dy = ay - by;
  return Math.sqrt(dx * dx + dy * dy) < r * 1.8;
}

function initPositions(entities: MetaphorEntity[], w: number, h: number): EntityState[] {
  const gap = Math.min(w / (entities.length + 1), 140);
  return entities.map((e, i) => ({
    ...e,
    x: gap * (i + 1),
    y: h / 2,
  }));
}

export function Metaphor({
  entities: initialEntities,
  mergeRule,
  onEntityMerged,
  width = 700,
  height = 340,
}: MetaphorProps) {
  const [entityList, setEntityList] = useState<EntityState[]>(() =>
    initPositions(initialEntities, width, height)
  );
  const [mergeFlash, setMergeFlash] = useState<string | null>(null);
  const draggingRef = useRef<{ id: string; startX: number; startY: number } | null>(null);

  const handlePointerDown = useCallback((e: React.PointerEvent, id: string) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = { id, startX: e.clientX, startY: e.clientY };
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!draggingRef.current) return;
      const { id } = draggingRef.current;
      const dx = e.movementX;
      const dy = e.movementY;

      setEntityList((prev) =>
        prev.map((ent) => {
          if (ent.id !== id) return ent;
          return {
            ...ent,
            x: Math.max(ENTITY_R, Math.min(width - ENTITY_R, ent.x + dx)),
            y: Math.max(ENTITY_R, Math.min(height - ENTITY_R, ent.y + dy)),
          };
        })
      );
    },
    [width, height]
  );

  const handlePointerUp = useCallback(() => {
    if (!draggingRef.current) return;
    const dragId = draggingRef.current.id;
    draggingRef.current = null;

    // Collision detection: check if dragged entity overlaps any other
    setEntityList((prev) => {
      const dragged = prev.find((e) => e.id === dragId);
      if (!dragged) return prev;

      const target = prev.find(
        (e) => e.id !== dragId && bboxOverlap(dragged.x, dragged.y, e.x, e.y, ENTITY_R)
      );
      if (!target) return prev;

      const newVal = mergeValues(dragged.val, target.val, mergeRule);
      const newId = `merged-${dragId}-${target.id}-${Date.now()}`;
      const newEntity: EntityState = {
        id: newId,
        val: newVal,
        label: String(newVal),
        color: "#a29bfe",
        x: (dragged.x + target.x) / 2,
        y: (dragged.y + target.y) / 2,
        animating: true,
      };

      // Flash effect id
      setMergeFlash(newId);
      setTimeout(() => setMergeFlash(null), 600);

      if (onEntityMerged) {
        onEntityMerged({ id: newId, val: newVal });
      }

      // Remove merged pair, add new entity
      return [...prev.filter((e) => e.id !== dragId && e.id !== target.id), newEntity];
    });
  }, [mergeRule, onEntityMerged]);

  const handleReset = useCallback(() => {
    setEntityList(initPositions(initialEntities, width, height));
  }, [initialEntities, width, height]);

  const opLabel = mergeLabel(mergeRule);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "flex-start" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          width,
        }}
      >
        <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 12 }}>
          规则：{mergeRule} &nbsp;<span style={{ color: "#a29bfe" }}>{opLabel}</span>
        </span>
        <button
          onClick={handleReset}
          style={{
            background: "rgba(108,92,231,0.15)",
            border: "1px solid rgba(108,92,231,0.4)",
            color: "#a29bfe",
            padding: "3px 12px",
            borderRadius: 6,
            cursor: "pointer",
            fontSize: 11,
          }}
        >
          重置
        </button>
      </div>

      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: 16,
          background: "rgba(10,10,26,0.8)",
          display: "block",
          userSelect: "none",
          touchAction: "none",
          overflow: "hidden",
        }}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        {/* Grid lines for spatial reference */}
        {Array.from({ length: 5 }).map((_, i) => (
          <line
            key={`h${i}`}
            x1={0}
            y1={(height / 5) * (i + 1)}
            x2={width}
            y2={(height / 5) * (i + 1)}
            stroke="rgba(255,255,255,0.03)"
            strokeWidth={1}
          />
        ))}

        {/* Operation symbol in center */}
        <text
          x={width / 2}
          y={height / 2}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={40}
          fill="rgba(255,255,255,0.04)"
          fontWeight="bold"
        >
          {opLabel}
        </text>

        {entityList.map((ent) => {
          const isFlashing = mergeFlash === ent.id;
          const color = ent.color ?? "#6c5ce7";
          const displayLabel = ent.label ?? String(ent.val);

          return (
            <g
              key={ent.id}
              style={{
                cursor: "grab",
                filter: isFlashing
                  ? `drop-shadow(0 0 18px ${color})`
                  : `drop-shadow(0 0 6px ${color}88)`,
                transition: isFlashing ? "filter 0.15s" : "filter 0.3s",
                animation: isFlashing ? "scaleIn 0.3s var(--ease-physics-rebound)" : undefined,
              }}
              onPointerDown={(e) => handlePointerDown(e, ent.id)}
            >
              <circle
                cx={ent.x}
                cy={ent.y}
                r={ENTITY_R}
                fill={color}
                fillOpacity={0.18}
                stroke={color}
                strokeWidth={2}
              />
              <circle
                cx={ent.x}
                cy={ent.y}
                r={ENTITY_R - 3}
                fill={color}
                fillOpacity={0.08}
              />
              <text
                x={ent.x}
                y={ent.y - 6}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={22}
                fontWeight="bold"
                fill="white"
              >
                {ent.val}
              </text>
              <text
                x={ent.x}
                y={ent.y + 14}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={10}
                fill="rgba(255,255,255,0.5)"
              >
                {displayLabel !== String(ent.val) ? displayLabel : ""}
              </text>
            </g>
          );
        })}
      </svg>

      <p style={{ color: "rgba(255,255,255,0.3)", fontSize: 12 }}>
        拖动方块互相碰撞进行合并 · 合并规则：{mergeRule}
      </p>
    </div>
  );
}
