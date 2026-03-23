import type { SceneDesign, CPANode, PatternName, ExtendedPatternName } from "../types/composer";
import type { SRTCConfig, RenderNode, Transition, Constraint } from "../types/srtc";
import { evaluateBinding } from "../core/evaluator";
import { MATH_TEMPLATE_BUILDERS } from "./math-templates";
import type { TemplateResult } from "./math-templates";

export const EXECUTOR_PROMPT = `严格遵循 SRTC Schema 生成 JSON。version 必须为 "4.0"。
render_nodes 的 bindings 引用 $state.xxx，transitions 的 mutations 使用 "$state.key = expr" 格式。
constraints 的 condition 使用 "$state.xxx > 100" 格式的微表达式。
支持扩展模式（ExtendedPatternName），未实现的扩展模式自动 fallback 到最接近的核心模式。`;

export interface ExecutorAgent {
  execute(design: SceneDesign, cpaNode: CPANode): Promise<SRTCConfig>;
  validate(config: SRTCConfig): { valid: boolean; errors: string[] };
}

export type { TemplateResult };

function buildSandbox(design: SceneDesign): TemplateResult {
  const s = design.stateSchema;
  const state: Record<string, number | boolean | string> = {};
  for (const [k, v] of Object.entries(s)) state[k] = v.initial as number | boolean | string;

  return {
    state,
    render_nodes: [
      {
        id: "ground",
        type: "rect",
        props: { x: 0, height: 4, fill: "rgba(212,165,116,0.4)", stroke: "none", width: 800 },
        bindings: { y: "$state.floor_y" },
      },
      {
        id: "ball",
        type: "circle",
        props: { r: 28, fill: "#6c5ce7", stroke: "#a29bfe", strokeWidth: 2 },
        bindings: { cx: "$state.obj_x", cy: "$state.obj_y" },
        interactions: ["draggable"],
      },
      {
        id: "ball_label",
        type: "text",
        props: { text: "拖我", fill: "white", fontSize: 13, textAnchor: "middle" },
        bindings: { x: "$state.obj_x", y: "$state.obj_y + 5" },
      },
    ],
    transitions: [
      {
        event: "onDrag",
        targetNode: "ball",
        mutations: [
          { key: "obj_x", update: "$state.obj_x + $event.dx" },
          { key: "obj_y", update: "$state.obj_y + $event.dy" },
        ],
      },
      {
        event: "onTimer",
        targetNode: "ball",
        mutations: [
          { key: "obj_vy", update: "$state.obj_vy + $state.gravity" },
          { key: "obj_y", update: "$state.obj_y + $state.obj_vy" },
        ],
      },
    ],
    constraints: [
      {
        condition: "$state.obj_y > $state.floor_y",
        action: "rebound",
        telemetry_tag: "ground_collision",
      },
    ],
  };
}

function buildMetaphor(design: SceneDesign): TemplateResult {
  const s = design.stateSchema;
  const state: Record<string, number | boolean | string> = {};
  for (const [k, v] of Object.entries(s)) state[k] = v.initial as number | boolean | string;

  return {
    state,
    render_nodes: [
      {
        id: "entity_a",
        type: "circle",
        props: { r: 36, fill: "#e17055", stroke: "#fab1a0", strokeWidth: 2 },
        bindings: { cx: "$state.entity_a_x", cy: "$state.entity_a_y" },
        interactions: ["draggable"],
      },
      {
        id: "entity_b",
        type: "circle",
        props: { r: 36, fill: "#00b894", stroke: "#55efc4", strokeWidth: 2 },
        bindings: { cx: "$state.entity_b_x", cy: "$state.entity_b_y" },
        interactions: ["draggable"],
      },
      {
        id: "label_a",
        type: "text",
        props: { text: "A", fill: "white", fontSize: 20, textAnchor: "middle" },
        bindings: { x: "$state.entity_a_x", y: "$state.entity_a_y + 7" },
      },
      {
        id: "label_b",
        type: "text",
        props: { text: "B", fill: "white", fontSize: 20, textAnchor: "middle" },
        bindings: { x: "$state.entity_b_x", y: "$state.entity_b_y + 7" },
      },
    ],
    transitions: [
      {
        event: "onDrag",
        targetNode: "entity_a",
        mutations: [
          { key: "entity_a_x", update: "$state.entity_a_x + $event.dx" },
          { key: "entity_a_y", update: "$state.entity_a_y + $event.dy" },
        ],
      },
      {
        event: "onDrag",
        targetNode: "entity_b",
        mutations: [
          { key: "entity_b_x", update: "$state.entity_b_x + $event.dx" },
          { key: "entity_b_y", update: "$state.entity_b_y + $event.dy" },
        ],
      },
    ],
    constraints: [
      {
        condition: "($state.entity_a_x - $state.entity_b_x) * ($state.entity_a_x - $state.entity_b_x) + ($state.entity_a_y - $state.entity_b_y) * ($state.entity_a_y - $state.entity_b_y) < 2500",
        action: "trigger_animation",
        consequence_anim: "merge_flash",
        telemetry_tag: "entity_collision",
      },
    ],
  };
}

function buildFormulaLinkage(design: SceneDesign): TemplateResult {
  const s = design.stateSchema;
  const state: Record<string, number | boolean | string> = {};
  for (const [k, v] of Object.entries(s)) state[k] = v.initial as number | boolean | string;

  return {
    state,
    render_nodes: [
      {
        id: "axis_x",
        type: "path",
        props: { d: "M 80 350 L 700 350", fill: "none", stroke: "rgba(255,255,255,0.3)", strokeWidth: 1 },
        bindings: {},
      },
      {
        id: "axis_y",
        type: "path",
        props: { d: "M 80 50 L 80 350", fill: "none", stroke: "rgba(255,255,255,0.3)", strokeWidth: 1 },
        bindings: {},
      },
      {
        id: "curve",
        type: "path",
        props: { fill: "none", stroke: "#6c5ce7", strokeWidth: 2 },
        bindings: { d: "'M 80 350 L 700 ' + (350 - $state.param_a * 300 - $state.param_b * 30)" },
      },
      {
        id: "slider_control",
        type: "foreignObject",
        props: { x: 100, y: 380, width: 500, height: 60, fontSize: 14 },
        bindings: { html: "'<div>a = ' + $state.param_a + ' | b = ' + $state.param_b + '</div>'" },
      },
      {
        id: "result_label",
        type: "text",
        props: { fill: "#d4a574", fontSize: 16, textAnchor: "middle" },
        bindings: { x: "400", y: "30", text: "'y = ' + $state.param_a + 'x + ' + $state.param_b" },
      },
    ],
    transitions: [
      {
        event: "onClick",
        targetNode: "curve",
        mutations: [
          { key: "param_a", update: "$state.param_a + 0.5" },
        ],
      },
    ],
    constraints: [
      {
        condition: "$state.param_a > 5",
        action: "prevent",
        telemetry_tag: "param_a_max",
      },
    ],
  };
}

function buildStepGate(design: SceneDesign): TemplateResult {
  const s = design.stateSchema;
  const state: Record<string, number | boolean | string> = {};
  for (const [k, v] of Object.entries(s)) state[k] = v.initial as number | boolean | string;

  return {
    state,
    render_nodes: [
      {
        id: "step1_block",
        type: "rect",
        props: { x: 50, y: 80, width: 200, height: 120, fill: "#2d3436", stroke: "#6c5ce7", strokeWidth: 2, rx: 12 },
        bindings: { opacity: "$state.step >= 1" },
        interactions: ["clickable"],
      },
      {
        id: "step1_label",
        type: "text",
        props: { text: "步骤 1", fill: "#a29bfe", fontSize: 16, textAnchor: "middle" },
        bindings: { x: "150", y: "145" },
      },
      {
        id: "step2_block",
        type: "rect",
        props: { x: 300, y: 80, width: 200, height: 120, fill: "#2d3436", stroke: "#fdcb6e", strokeWidth: 2, rx: 12 },
        bindings: { opacity: "$state.step >= 2" },
        interactions: ["clickable"],
      },
      {
        id: "step2_label",
        type: "text",
        props: { text: "步骤 2", fill: "#fdcb6e", fontSize: 16, textAnchor: "middle" },
        bindings: { x: "400", y: "145" },
      },
      {
        id: "step3_block",
        type: "rect",
        props: { x: 550, y: 80, width: 200, height: 120, fill: "#2d3436", stroke: "#00b894", strokeWidth: 2, rx: 12 },
        bindings: { opacity: "$state.step >= 3" },
        interactions: ["clickable"],
      },
      {
        id: "step3_label",
        type: "text",
        props: { text: "步骤 3", fill: "#00b894", fontSize: 16, textAnchor: "middle" },
        bindings: { x: "650", y: "145" },
      },
      {
        id: "progress_text",
        type: "text",
        props: { fill: "rgba(255,255,255,0.5)", fontSize: 14, textAnchor: "middle" },
        bindings: { x: "400", y: "280", text: "'进度: ' + $state.step + ' / ' + $state.total_steps" },
      },
    ],
    transitions: [
      {
        event: "onClick",
        targetNode: "step1_block",
        mutations: [{ key: "step", update: "2" }],
      },
      {
        event: "onClick",
        targetNode: "step2_block",
        mutations: [{ key: "step", update: "3" }],
      },
      {
        event: "onClick",
        targetNode: "step3_block",
        mutations: [{ key: "completed", update: "true" }],
      },
    ],
    constraints: [
      {
        condition: "$state.completed == true",
        action: "trigger_animation",
        consequence_anim: "completion_confetti",
        telemetry_tag: "all_steps_done",
      },
    ],
  };
}

function buildComparative(design: SceneDesign): TemplateResult {
  const s = design.stateSchema;
  const state: Record<string, number | boolean | string> = {};
  for (const [k, v] of Object.entries(s)) state[k] = v.initial as number | boolean | string;

  return {
    state,
    render_nodes: [
      // Left group
      {
        id: "left_bar",
        type: "rect",
        props: { x: 60, y: 100, width: 160, fill: "#e17055", stroke: "none", rx: 8 },
        bindings: { height: "$state.left_val * 2" },
      },
      {
        id: "left_label",
        type: "text",
        props: { fill: "#fab1a0", fontSize: 14, textAnchor: "middle" },
        bindings: { x: "140", y: "80", text: "'左: ' + $state.left_val" },
      },
      // Right group
      {
        id: "right_bar",
        type: "rect",
        props: { x: 500, y: 100, width: 160, fill: "#00b894", stroke: "none", rx: 8 },
        bindings: { height: "$state.right_val * 2" },
      },
      {
        id: "right_label",
        type: "text",
        props: { fill: "#55efc4", fontSize: 14, textAnchor: "middle" },
        bindings: { x: "580", y: "80", text: "'右: ' + $state.right_val" },
      },
      // Divider / scrubber
      {
        id: "divider",
        type: "rect",
        props: { width: 4, height: 300, fill: "#d4a574", rx: 2, y: 60 },
        bindings: { x: "$state.scrubber * 700 + 50" },
        interactions: ["draggable"],
      },
    ],
    transitions: [
      {
        event: "onDrag",
        targetNode: "divider",
        mutations: [
          { key: "scrubber", update: "$state.scrubber + $event.dx / 700" },
        ],
      },
      {
        event: "onClick",
        targetNode: "left_bar",
        mutations: [{ key: "left_val", update: "$state.left_val + 10" }],
      },
      {
        event: "onClick",
        targetNode: "right_bar",
        mutations: [{ key: "right_val", update: "$state.right_val + 10" }],
      },
    ],
    constraints: [
      {
        condition: "$state.scrubber < 0",
        action: "prevent",
        telemetry_tag: "scrubber_min",
      },
      {
        condition: "$state.scrubber > 1",
        action: "prevent",
        telemetry_tag: "scrubber_max",
      },
    ],
  };
}

function buildDebugging(design: SceneDesign): TemplateResult {
  const s = design.stateSchema;
  const state: Record<string, number | boolean | string> = {};
  for (const [k, v] of Object.entries(s)) state[k] = v.initial as number | boolean | string;

  return {
    state,
    render_nodes: [
      {
        id: "step_indicator",
        type: "text",
        props: { fill: "#d4a574", fontSize: 18, textAnchor: "middle" },
        bindings: { x: "400", y: "40", text: "'调试步骤: ' + $state.step" },
      },
      {
        id: "code_block",
        type: "rect",
        props: { x: 100, y: 60, width: 600, height: 200, fill: "#1e1e2e", stroke: "rgba(255,255,255,0.1)", strokeWidth: 1, rx: 12 },
        bindings: {},
      },
      {
        id: "error_marker",
        type: "circle",
        props: { r: 8, fill: "#e17055", stroke: "#fab1a0", strokeWidth: 2 },
        bindings: {
          cx: "130",
          cy: "$state.step * 40 + 100",
          opacity: "$state.has_error",
        },
      },
      {
        id: "fix_btn",
        type: "rect",
        props: { x: 330, y: 300, width: 140, height: 44, fill: "#00b894", stroke: "none", rx: 10 },
        bindings: { opacity: "$state.has_error" },
        interactions: ["clickable"],
      },
      {
        id: "fix_label",
        type: "text",
        props: { text: "修复错误", fill: "white", fontSize: 14, textAnchor: "middle" },
        bindings: { x: "400", y: "327", opacity: "$state.has_error" },
      },
      {
        id: "next_btn",
        type: "rect",
        props: { x: 330, y: 360, width: 140, height: 44, fill: "#6c5ce7", stroke: "none", rx: 10 },
        bindings: {},
        interactions: ["clickable"],
      },
      {
        id: "next_label",
        type: "text",
        props: { text: "下一步 →", fill: "white", fontSize: 14, textAnchor: "middle" },
        bindings: { x: "400", y: "387" },
      },
    ],
    transitions: [
      {
        event: "onClick",
        targetNode: "next_btn",
        mutations: [
          { key: "step", update: "$state.step + 1" },
          { key: "has_error", update: "$state.step == 2" },
        ],
      },
      {
        event: "onClick",
        targetNode: "fix_btn",
        mutations: [
          { key: "has_error", update: "false" },
          { key: "fixed", update: "true" },
        ],
      },
    ],
    constraints: [
      {
        condition: "$state.step > 4",
        action: "prevent",
        telemetry_tag: "max_step",
      },
    ],
  };
}

const CORE_TEMPLATE_BUILDERS: Record<PatternName, (design: SceneDesign) => TemplateResult> = {
  sandbox: buildSandbox,
  metaphor: buildMetaphor,
  formula_linkage: buildFormulaLinkage,
  step_gate: buildStepGate,
  comparative: buildComparative,
  debugging: buildDebugging,
};

// Fallback mapping: extended patterns → closest core pattern
const EXTENDED_FALLBACK: Record<string, PatternName> = {
  single_choice: "step_gate",
  fill_blanks: "step_gate",
  drag_sort: "sandbox",
  sequence_ordering: "step_gate",
  venn_drag: "sandbox",
  timeline_drag: "step_gate",
  anatomy_drag: "sandbox",
  matching: "comparative",
  layered_diagram: "step_gate",
  physics_sim: "sandbox",
  heatmap: "comparative",
};

export class MockExecutorAgent implements ExecutorAgent {
  async execute(design: SceneDesign, cpaNode: CPANode): Promise<SRTCConfig> {
    let template: TemplateResult;

    const pattern = design.pattern as ExtendedPatternName;

    // 1. Try core template builders
    if (pattern in CORE_TEMPLATE_BUILDERS) {
      const builder = CORE_TEMPLATE_BUILDERS[pattern as PatternName];
      template = builder(design);
    }
    // 2. Try math template builders
    else if (pattern in MATH_TEMPLATE_BUILDERS) {
      const builder = MATH_TEMPLATE_BUILDERS[pattern];
      template = builder(cpaNode.objective, {});
    }
    // 3. Fallback to closest core pattern
    else {
      const fallbackPattern = EXTENDED_FALLBACK[pattern] ?? "sandbox";
      const builder = CORE_TEMPLATE_BUILDERS[fallbackPattern];
      template = builder(design);
    }

    return {
      version: "4.0",
      meta: {
        topic: cpaNode.objective,
        cognitiveLevel: cpaNode.level,
      },
      state: template.state,
      render_nodes: template.render_nodes,
      transitions: template.transitions,
      constraints: template.constraints,
    };
  }

  validate(config: SRTCConfig): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Check version
    if (config.version !== "4.0") {
      errors.push(`version must be "4.0", got "${config.version}"`);
    }

    const stateKeys = new Set(Object.keys(config.state));
    const nodeIds = new Set(config.render_nodes.map((n) => n.id));

    // Check bindings reference valid state keys
    for (const node of config.render_nodes) {
      for (const [prop, expr] of Object.entries(node.bindings)) {
        const refs = expr.match(/\$state\.(\w+)/g);
        if (refs) {
          for (const ref of refs) {
            const key = ref.slice("$state.".length);
            if (!stateKeys.has(key)) {
              errors.push(`render_node "${node.id}" binding "${prop}" references unknown state key "$state.${key}"`);
            }
          }
        }
        // Try evaluating the binding
        try {
          evaluateBinding(expr, config.state as Record<string, unknown>);
        } catch {
          errors.push(`render_node "${node.id}" binding "${prop}" expression failed to evaluate: "${expr}"`);
        }
      }
    }

    // Check transitions reference valid node ids
    for (const transition of config.transitions) {
      if (!nodeIds.has(transition.targetNode)) {
        errors.push(`transition targetNode "${transition.targetNode}" not found in render_nodes`);
      }
      // Check mutation state keys
      for (const mutation of transition.mutations) {
        const lhsMatch = mutation.update.match(/^\$state\.(\w+)\s*=/);
        if (lhsMatch && !stateKeys.has(lhsMatch[1])) {
          // Mutations can create new keys, so this is a warning not error
        }
      }
    }

    // Check constraints conditions can be parsed
    for (const constraint of config.constraints) {
      try {
        evaluateBinding(constraint.condition, config.state as Record<string, unknown>);
      } catch {
        errors.push(`constraint condition failed to evaluate: "${constraint.condition}"`);
      }
    }

    return { valid: errors.length === 0, errors };
  }
}
