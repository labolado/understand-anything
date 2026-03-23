// SRTC v4 Type Definitions
// State / Render / Transition / Constraint

export type CognitiveLevel = "Concrete" | "Pictorial" | "Abstract";

export interface RenderNode {
  id: string;
  type: "circle" | "rect" | "path" | "text" | "foreignObject";
  props: Record<string, string | number>;
  bindings: Record<string, string>; // { "cx": "$state.obj_x + 10" }
  interactions?: Array<"draggable" | "clickable" | "pinchable">;
}

export interface Mutation {
  key: string;    // state key to update
  update: string; // "$state.obj_x = $event.x"
}

export interface Transition {
  event: "onDrag" | "onClick" | "onTimer";
  targetNode: string;
  mutations: Mutation[];
}

export interface Constraint {
  condition: string;  // "$state.temperature > 100"
  action: "prevent" | "rebound" | "trigger_animation";
  consequence_anim?: string; // "explosion"
  telemetry_tag?: string;
}

export interface SRTCConfig {
  version: "4.0";
  meta: {
    topic: string;
    cognitiveLevel: CognitiveLevel;
  };
  state: Record<string, number | boolean | string | unknown[]>;
  render_nodes: RenderNode[];
  transitions: Transition[];
  constraints: Constraint[];
}

export interface TelemetryEvent {
  ts: number;
  action: "drag_start" | "drag_end" | "idle" | "undo" | "click";
  targetId: string;
  context: { distance?: number; durationMs?: number; x?: number; y?: number };
}

export interface ZPDState {
  currentLevel: CognitiveLevel;
  errorStreak: number;
  strategyScore: number;
  activeScaffold: "none" | "wiggle" | "hint" | "worked_example";
}

export interface DragEvent {
  x: number;
  y: number;
  dx: number;
  dy: number;
}
