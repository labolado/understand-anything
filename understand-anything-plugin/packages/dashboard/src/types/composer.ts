import type { SRTCConfig } from "./srtc";

export interface CPANode {
  level: "Concrete" | "Pictorial" | "Abstract";
  objective: string;
  interactionHint: string;
  prerequisites: string[];
}

export interface LessonPlan {
  topic: string;
  gradeLevel: string;
  cpaTree: CPANode[];
  estimatedMinutes: number;
}

export type PatternName =
  | "sandbox"
  | "formula_linkage"
  | "step_gate"
  | "comparative"
  | "debugging"
  | "metaphor";

// Extended patterns: all SRTC-expressible patterns beyond the core 6
export type ExtendedPatternName = PatternName
  | "single_choice"
  | "fill_blanks"
  | "drag_sort"
  | "sequence_ordering"
  | "venn_drag"
  | "timeline_drag"
  | "anatomy_drag"
  | "matching"
  | "interactive_function"
  | "compare_slider"
  | "layered_diagram"
  | "step_reveal"
  | "3b1b_animation"
  | "physics_sim"
  | "heatmap"
  | "bar_model"
  | "balance_equation"
  | "multi_representation"
  | "equivalence_discovery"
  | "geometry_construction"
  | "interactive_proof"
  | "formula_viz";

// Pattern variant: same PatternName but different subject themes
export interface PatternVariant {
  baseName: ExtendedPatternName;
  variantId: string;
  topic: string;
  description: string;
}

export interface SceneDesign {
  pattern: ExtendedPatternName;
  rationale: string;
  stateSchema: Record<string, { type: string; initial: unknown; description: string }>;
  keyInteractions: string[];
}

export interface ComposerPipelineState {
  input: { topic: string; targetAge: number; difficulty: "easy" | "medium" | "hard" };
  plan?: LessonPlan;
  designs?: SceneDesign[];
  configs?: SRTCConfig[];
  status: "idle" | "planning" | "designing" | "executing" | "validating" | "ready" | "error";
  error?: string;
}
