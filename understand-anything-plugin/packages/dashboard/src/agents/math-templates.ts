// Math-specific SRTC template builders for 15 high-priority patterns
// Each generates 8-15 render_nodes with Chinese pedagogical annotations

import type { RenderNode, Transition, Constraint } from "../types/srtc";

export type TemplateResult = {
  state: Record<string, number | boolean | string>;
  render_nodes: RenderNode[];
  transitions: Transition[];
  constraints: Constraint[];
};

// ── 1. Interactive Function Graph (#55 viz) ──

export function buildInteractiveFunction(topic: string, params: Record<string, unknown>): TemplateResult {
  const a = (params.a as number) ?? 1;
  const b = (params.b as number) ?? 0;
  const c = (params.c as number) ?? 0;
  void topic;
  return {
    state: { param_a: a, param_b: b, param_c: c, ctrl_x: 400, ctrl_y: 250, show_tangent: false },
    render_nodes: [
      { id: "bg", type: "rect", props: { x: 0, y: 0, width: 800, height: 500, fill: "#0a0a0a", stroke: "none" }, bindings: {} },
      { id: "axis_x", type: "path", props: { d: "M 60 400 L 740 400", fill: "none", stroke: "rgba(255,255,255,0.2)", strokeWidth: 1 }, bindings: {} },
      { id: "axis_y", type: "path", props: { d: "M 100 40 L 100 460", fill: "none", stroke: "rgba(255,255,255,0.2)", strokeWidth: 1 }, bindings: {} },
      { id: "origin_label", type: "text", props: { text: "O", fill: "rgba(255,255,255,0.4)", fontSize: 12 }, bindings: { x: "88", y: "415" } },
      { id: "curve", type: "path", props: { fill: "none", stroke: "#6c5ce7", strokeWidth: 3 }, bindings: { d: "'M 100 ' + (400 - $state.param_a * 0 - $state.param_b * 0 - $state.param_c) + ' Q 400 ' + (400 - $state.param_a * 90000 / 1000 - $state.param_b * 300 - $state.param_c) + ' 700 ' + (400 - $state.param_a * 360000 / 1000 - $state.param_b * 600 - $state.param_c)" } },
      { id: "ctrl_point", type: "circle", props: { r: 10, fill: "#d4a574", stroke: "#f0d9b5", strokeWidth: 2 }, bindings: { cx: "$state.ctrl_x", cy: "$state.ctrl_y" }, interactions: ["draggable"] },
      { id: "formula_label", type: "text", props: { fill: "#d4a574", fontSize: 18, textAnchor: "middle", fontFamily: "DM Serif Display" }, bindings: { x: "400", y: "35", text: "'y = ' + $state.param_a + 'x² + ' + $state.param_b + 'x + ' + $state.param_c" } },
      { id: "a_label", type: "text", props: { fill: "#6c5ce7", fontSize: 14 }, bindings: { x: "120", y: "475", text: "'a = ' + $state.param_a" } },
      { id: "b_label", type: "text", props: { fill: "#00b894", fontSize: 14 }, bindings: { x: "280", y: "475", text: "'b = ' + $state.param_b" } },
      { id: "c_label", type: "text", props: { fill: "#e17055", fontSize: 14 }, bindings: { x: "440", y: "475", text: "'c = ' + $state.param_c" } },
      { id: "hint", type: "text", props: { text: "拖动金色控制点改变曲线", fill: "rgba(255,255,255,0.3)", fontSize: 12, textAnchor: "middle" }, bindings: { x: "400", y: "490" } },
    ],
    transitions: [
      { event: "onDrag", targetNode: "ctrl_point", mutations: [
        { key: "ctrl_x", update: "$state.ctrl_x + $event.dx" },
        { key: "ctrl_y", update: "$state.ctrl_y + $event.dy" },
        { key: "param_a", update: "(400 - $state.ctrl_y) / 40000" },
      ] },
    ],
    constraints: [
      { condition: "$state.ctrl_x < 100", action: "prevent", telemetry_tag: "ctrl_x_min" },
      { condition: "$state.ctrl_x > 700", action: "prevent", telemetry_tag: "ctrl_x_max" },
      { condition: "$state.ctrl_y < 40", action: "prevent", telemetry_tag: "ctrl_y_min" },
      { condition: "$state.ctrl_y > 460", action: "prevent", telemetry_tag: "ctrl_y_max" },
    ],
  };
}

// ── 2. Parameter Sandbox - Math Variant (#56) ──

export function buildMathSandbox(topic: string, params: Record<string, unknown>): TemplateResult {
  void params;
  void topic;
  return {
    state: { amplitude: 50, frequency: 1, phase: 0, offset_y: 250 },
    render_nodes: [
      { id: "bg", type: "rect", props: { x: 0, y: 0, width: 800, height: 500, fill: "#0a0a0a" }, bindings: {} },
      { id: "grid_h1", type: "path", props: { d: "M 0 250 L 800 250", fill: "none", stroke: "rgba(255,255,255,0.1)", strokeWidth: 1 }, bindings: {} },
      { id: "grid_h2", type: "path", props: { d: "M 0 125 L 800 125", fill: "none", stroke: "rgba(255,255,255,0.05)", strokeWidth: 1 }, bindings: {} },
      { id: "grid_h3", type: "path", props: { d: "M 0 375 L 800 375", fill: "none", stroke: "rgba(255,255,255,0.05)", strokeWidth: 1 }, bindings: {} },
      { id: "wave_path", type: "path", props: { fill: "none", stroke: "#a29bfe", strokeWidth: 2.5 }, bindings: { d: "'M 0 ' + (250 - $state.amplitude) + ' Q 200 ' + (250 + $state.amplitude) + ' 400 250 Q 600 ' + (250 - $state.amplitude) + ' 800 ' + (250 + $state.amplitude)" } },
      { id: "amp_handle", type: "circle", props: { r: 12, fill: "#e17055", stroke: "#fab1a0", strokeWidth: 2 }, bindings: { cx: "100", cy: "$state.offset_y - $state.amplitude" }, interactions: ["draggable"] },
      { id: "freq_handle", type: "circle", props: { r: 12, fill: "#00b894", stroke: "#55efc4", strokeWidth: 2 }, bindings: { cx: "400", cy: "$state.offset_y" }, interactions: ["draggable"] },
      { id: "title", type: "text", props: { fill: "#d4a574", fontSize: 18, textAnchor: "middle", fontFamily: "DM Serif Display" }, bindings: { x: "400", y: "30", text: "'y = ' + $state.amplitude + ' sin(' + $state.frequency + 'x + ' + $state.phase + ')'" } },
      { id: "amp_text", type: "text", props: { fill: "#e17055", fontSize: 13 }, bindings: { x: "50", y: "480", text: "'振幅 A = ' + $state.amplitude" } },
      { id: "freq_text", type: "text", props: { fill: "#00b894", fontSize: 13 }, bindings: { x: "300", y: "480", text: "'频率 ω = ' + $state.frequency" } },
      { id: "phase_text", type: "text", props: { fill: "#fdcb6e", fontSize: 13 }, bindings: { x: "550", y: "480", text: "'相位 φ = ' + $state.phase" } },
    ],
    transitions: [
      { event: "onDrag", targetNode: "amp_handle", mutations: [
        { key: "amplitude", update: "250 - ($state.offset_y - $state.amplitude + $event.dy)" },
      ] },
      { event: "onDrag", targetNode: "freq_handle", mutations: [
        { key: "frequency", update: "$state.frequency + $event.dx / 200" },
      ] },
    ],
    constraints: [
      { condition: "$state.amplitude < 10", action: "prevent", telemetry_tag: "amp_min" },
      { condition: "$state.amplitude > 200", action: "prevent", telemetry_tag: "amp_max" },
      { condition: "$state.frequency < 0.1", action: "prevent", telemetry_tag: "freq_min" },
      { condition: "$state.frequency > 5", action: "prevent", telemetry_tag: "freq_max" },
    ],
  };
}

// ── 3. Geometry Construction (#61) ──

export function buildGeometryConstruction(topic: string, params: Record<string, unknown>): TemplateResult {
  void params;
  void topic;
  return {
    state: { ax: 200, ay: 380, bx: 600, by: 380, cx: 400, cy: 100, show_labels: true, angle_a: 0, angle_b: 0, angle_c: 0 },
    render_nodes: [
      { id: "bg", type: "rect", props: { x: 0, y: 0, width: 800, height: 500, fill: "#0a0a0a" }, bindings: {} },
      { id: "side_ab", type: "path", props: { fill: "none", stroke: "#6c5ce7", strokeWidth: 2.5 }, bindings: { d: "'M ' + $state.ax + ' ' + $state.ay + ' L ' + $state.bx + ' ' + $state.by" } },
      { id: "side_bc", type: "path", props: { fill: "none", stroke: "#00b894", strokeWidth: 2.5 }, bindings: { d: "'M ' + $state.bx + ' ' + $state.by + ' L ' + $state.cx + ' ' + $state.cy" } },
      { id: "side_ca", type: "path", props: { fill: "none", stroke: "#e17055", strokeWidth: 2.5 }, bindings: { d: "'M ' + $state.cx + ' ' + $state.cy + ' L ' + $state.ax + ' ' + $state.ay" } },
      { id: "vertex_a", type: "circle", props: { r: 10, fill: "#6c5ce7", stroke: "#a29bfe", strokeWidth: 2 }, bindings: { cx: "$state.ax", cy: "$state.ay" }, interactions: ["draggable"] },
      { id: "vertex_b", type: "circle", props: { r: 10, fill: "#00b894", stroke: "#55efc4", strokeWidth: 2 }, bindings: { cx: "$state.bx", cy: "$state.by" }, interactions: ["draggable"] },
      { id: "vertex_c", type: "circle", props: { r: 10, fill: "#e17055", stroke: "#fab1a0", strokeWidth: 2 }, bindings: { cx: "$state.cx", cy: "$state.cy" }, interactions: ["draggable"] },
      { id: "label_a", type: "text", props: { text: "A", fill: "#a29bfe", fontSize: 16, fontFamily: "DM Serif Display" }, bindings: { x: "$state.ax - 20", y: "$state.ay + 25" } },
      { id: "label_b", type: "text", props: { text: "B", fill: "#55efc4", fontSize: 16, fontFamily: "DM Serif Display" }, bindings: { x: "$state.bx + 12", y: "$state.by + 25" } },
      { id: "label_c", type: "text", props: { text: "C", fill: "#fab1a0", fontSize: 16, fontFamily: "DM Serif Display" }, bindings: { x: "$state.cx - 5", y: "$state.cy - 15" } },
      { id: "title", type: "text", props: { fill: "#d4a574", fontSize: 18, textAnchor: "middle", fontFamily: "DM Serif Display" }, bindings: { x: "400", y: "30", text: "'三角形几何构造'" } },
      { id: "hint", type: "text", props: { text: "拖动顶点探索三角形性质", fill: "rgba(255,255,255,0.3)", fontSize: 12, textAnchor: "middle" }, bindings: { x: "400", y: "480" } },
    ],
    transitions: [
      { event: "onDrag", targetNode: "vertex_a", mutations: [
        { key: "ax", update: "$state.ax + $event.dx" },
        { key: "ay", update: "$state.ay + $event.dy" },
      ] },
      { event: "onDrag", targetNode: "vertex_b", mutations: [
        { key: "bx", update: "$state.bx + $event.dx" },
        { key: "by", update: "$state.by + $event.dy" },
      ] },
      { event: "onDrag", targetNode: "vertex_c", mutations: [
        { key: "cx", update: "$state.cx + $event.dx" },
        { key: "cy", update: "$state.cy + $event.dy" },
      ] },
    ],
    constraints: [
      { condition: "$state.ax < 20", action: "prevent", telemetry_tag: "a_bound" },
      { condition: "$state.ax > 780", action: "prevent", telemetry_tag: "a_bound" },
      { condition: "$state.bx < 20", action: "prevent", telemetry_tag: "b_bound" },
      { condition: "$state.bx > 780", action: "prevent", telemetry_tag: "b_bound" },
      { condition: "$state.cx < 20", action: "prevent", telemetry_tag: "c_bound" },
      { condition: "$state.cx > 780", action: "prevent", telemetry_tag: "c_bound" },
    ],
  };
}

// ── 4. Compare Slider - Math Variant (#64 viz) ──

export function buildMathCompareSlider(topic: string, params: Record<string, unknown>): TemplateResult {
  void params;
  void topic;
  return {
    state: { scrubber: 0.5, left_val: 3, right_val: 5, show_diff: true },
    render_nodes: [
      { id: "bg", type: "rect", props: { x: 0, y: 0, width: 800, height: 500, fill: "#0a0a0a" }, bindings: {} },
      { id: "left_title", type: "text", props: { text: "方法 A", fill: "#e17055", fontSize: 16, textAnchor: "middle" }, bindings: { x: "200", y: "40" } },
      { id: "right_title", type: "text", props: { text: "方法 B", fill: "#00b894", fontSize: 16, textAnchor: "middle" }, bindings: { x: "600", y: "40" } },
      { id: "left_viz", type: "rect", props: { x: 80, y: 60, width: 240, height: 360, fill: "#1a1a2e", stroke: "#e17055", strokeWidth: 1, rx: 8 }, bindings: {} },
      { id: "right_viz", type: "rect", props: { x: 480, y: 60, width: 240, height: 360, fill: "#1a1a2e", stroke: "#00b894", strokeWidth: 1, rx: 8 }, bindings: {} },
      { id: "left_bar", type: "rect", props: { x: 140, y: 100, width: 120, fill: "#e17055", rx: 4 }, bindings: { height: "$state.left_val * 50" } },
      { id: "right_bar", type: "rect", props: { x: 540, y: 100, width: 120, fill: "#00b894", rx: 4 }, bindings: { height: "$state.right_val * 50" } },
      { id: "left_num", type: "text", props: { fill: "#fab1a0", fontSize: 24, textAnchor: "middle" }, bindings: { x: "200", y: "440", text: "$state.left_val" } },
      { id: "right_num", type: "text", props: { fill: "#55efc4", fontSize: 24, textAnchor: "middle" }, bindings: { x: "600", y: "440", text: "$state.right_val" } },
      { id: "divider", type: "rect", props: { width: 4, height: 400, fill: "#d4a574", rx: 2, y: 50 }, bindings: { x: "$state.scrubber * 700 + 50" }, interactions: ["draggable"] },
      { id: "diff_label", type: "text", props: { fill: "#d4a574", fontSize: 14, textAnchor: "middle" }, bindings: { x: "400", y: "475", text: "'差值 = ' + ($state.right_val - $state.left_val)" } },
    ],
    transitions: [
      { event: "onDrag", targetNode: "divider", mutations: [{ key: "scrubber", update: "$state.scrubber + $event.dx / 700" }] },
      { event: "onClick", targetNode: "left_bar", mutations: [{ key: "left_val", update: "$state.left_val + 1" }] },
      { event: "onClick", targetNode: "right_bar", mutations: [{ key: "right_val", update: "$state.right_val + 1" }] },
    ],
    constraints: [
      { condition: "$state.scrubber < 0", action: "prevent", telemetry_tag: "scrub_min" },
      { condition: "$state.scrubber > 1", action: "prevent", telemetry_tag: "scrub_max" },
      { condition: "$state.left_val > 10", action: "prevent", telemetry_tag: "left_max" },
      { condition: "$state.right_val > 10", action: "prevent", telemetry_tag: "right_max" },
    ],
  };
}

// ── 5. Interactive Proof (#62 viz) ──

export function buildInteractiveProof(topic: string, params: Record<string, unknown>): TemplateResult {
  void params;
  const totalSteps = 5;
  void topic;
  return {
    state: { step: 1, total_steps: totalSteps, completed: false },
    render_nodes: [
      { id: "bg", type: "rect", props: { x: 0, y: 0, width: 800, height: 500, fill: "#0a0a0a" }, bindings: {} },
      { id: "title", type: "text", props: { fill: "#d4a574", fontSize: 20, textAnchor: "middle", fontFamily: "DM Serif Display" }, bindings: { x: "400", y: "35", text: "'交互证明'" } },
      { id: "step1", type: "rect", props: { x: 50, y: 60, width: 700, height: 60, fill: "#1a1a2e", stroke: "#6c5ce7", strokeWidth: 1.5, rx: 8 }, bindings: { opacity: "$state.step >= 1" }, interactions: ["clickable"] },
      { id: "step1_txt", type: "text", props: { text: "步骤1: 已知条件", fill: "#a29bfe", fontSize: 14 }, bindings: { x: "80", y: "95", opacity: "$state.step >= 1" } },
      { id: "step2", type: "rect", props: { x: 50, y: 135, width: 700, height: 60, fill: "#1a1a2e", stroke: "#fdcb6e", strokeWidth: 1.5, rx: 8 }, bindings: { opacity: "$state.step >= 2" }, interactions: ["clickable"] },
      { id: "step2_txt", type: "text", props: { text: "步骤2: 推导过程", fill: "#fdcb6e", fontSize: 14 }, bindings: { x: "80", y: "170", opacity: "$state.step >= 2" } },
      { id: "step3", type: "rect", props: { x: 50, y: 210, width: 700, height: 60, fill: "#1a1a2e", stroke: "#00b894", strokeWidth: 1.5, rx: 8 }, bindings: { opacity: "$state.step >= 3" }, interactions: ["clickable"] },
      { id: "step3_txt", type: "text", props: { text: "步骤3: 代入化简", fill: "#55efc4", fontSize: 14 }, bindings: { x: "80", y: "245", opacity: "$state.step >= 3" } },
      { id: "step4", type: "rect", props: { x: 50, y: 285, width: 700, height: 60, fill: "#1a1a2e", stroke: "#e17055", strokeWidth: 1.5, rx: 8 }, bindings: { opacity: "$state.step >= 4" }, interactions: ["clickable"] },
      { id: "step4_txt", type: "text", props: { text: "步骤4: 等式变换", fill: "#fab1a0", fontSize: 14 }, bindings: { x: "80", y: "320", opacity: "$state.step >= 4" } },
      { id: "step5", type: "rect", props: { x: 50, y: 360, width: 700, height: 60, fill: "#1a1a2e", stroke: "#d4a574", strokeWidth: 1.5, rx: 8 }, bindings: { opacity: "$state.step >= 5" }, interactions: ["clickable"] },
      { id: "step5_txt", type: "text", props: { text: "步骤5: 证毕 Q.E.D.", fill: "#d4a574", fontSize: 14, fontFamily: "DM Serif Display" }, bindings: { x: "80", y: "395", opacity: "$state.step >= 5" } },
      { id: "progress", type: "text", props: { fill: "rgba(255,255,255,0.4)", fontSize: 13, textAnchor: "middle" }, bindings: { x: "400", y: "460", text: "'进度: ' + $state.step + ' / ' + $state.total_steps" } },
      { id: "hint", type: "text", props: { text: "点击当前步骤展开下一步", fill: "rgba(255,255,255,0.3)", fontSize: 12, textAnchor: "middle" }, bindings: { x: "400", y: "485" } },
    ],
    transitions: [
      { event: "onClick", targetNode: "step1", mutations: [{ key: "step", update: "2" }] },
      { event: "onClick", targetNode: "step2", mutations: [{ key: "step", update: "3" }] },
      { event: "onClick", targetNode: "step3", mutations: [{ key: "step", update: "4" }] },
      { event: "onClick", targetNode: "step4", mutations: [{ key: "step", update: "5" }] },
      { event: "onClick", targetNode: "step5", mutations: [{ key: "completed", update: "true" }] },
    ],
    constraints: [
      { condition: "$state.completed == true", action: "trigger_animation", consequence_anim: "proof_complete", telemetry_tag: "proof_done" },
    ],
  };
}

// ── 6. Bar Model (#85/#106) ──

export function buildBarModel(topic: string, params: Record<string, unknown>): TemplateResult {
  void params;
  void topic;
  return {
    state: { bar_a_w: 200, bar_b_w: 150, bar_c_w: 100, total: 450, unknown_w: 100, solved: false },
    render_nodes: [
      { id: "bg", type: "rect", props: { x: 0, y: 0, width: 800, height: 500, fill: "#0a0a0a" }, bindings: {} },
      { id: "title", type: "text", props: { fill: "#d4a574", fontSize: 18, textAnchor: "middle", fontFamily: "DM Serif Display" }, bindings: { x: "400", y: "35", text: "'条形图建模'" } },
      { id: "total_bar_bg", type: "rect", props: { x: 100, y: 80, height: 50, fill: "#2d3436", stroke: "rgba(255,255,255,0.2)", strokeWidth: 1, rx: 6 }, bindings: { width: "$state.total" } },
      { id: "total_label", type: "text", props: { text: "总量", fill: "rgba(255,255,255,0.5)", fontSize: 12 }, bindings: { x: "50", y: "110" } },
      { id: "bar_a", type: "rect", props: { x: 100, y: 160, height: 50, fill: "#6c5ce7", stroke: "#a29bfe", strokeWidth: 1, rx: 6 }, bindings: { width: "$state.bar_a_w" }, interactions: ["draggable"] },
      { id: "bar_a_label", type: "text", props: { fill: "#a29bfe", fontSize: 13, textAnchor: "middle" }, bindings: { x: "100 + $state.bar_a_w / 2", y: "192", text: "'部分A: ' + $state.bar_a_w" } },
      { id: "bar_b", type: "rect", props: { y: 230, height: 50, fill: "#00b894", stroke: "#55efc4", strokeWidth: 1, rx: 6 }, bindings: { x: "100 + $state.bar_a_w", width: "$state.bar_b_w" }, interactions: ["draggable"] },
      { id: "bar_b_label", type: "text", props: { fill: "#55efc4", fontSize: 13, textAnchor: "middle" }, bindings: { x: "100 + $state.bar_a_w + $state.bar_b_w / 2", y: "262", text: "'部分B: ' + $state.bar_b_w" } },
      { id: "bar_unknown", type: "rect", props: { y: 300, height: 50, fill: "#e17055", stroke: "#fab1a0", strokeWidth: 2, rx: 6, strokeDasharray: "8 4" }, bindings: { x: "100 + $state.bar_a_w + $state.bar_b_w", width: "$state.unknown_w" } },
      { id: "unknown_label", type: "text", props: { fill: "#fab1a0", fontSize: 13, textAnchor: "middle" }, bindings: { x: "100 + $state.bar_a_w + $state.bar_b_w + $state.unknown_w / 2", y: "332", text: "'? = ' + $state.unknown_w" } },
      { id: "equation", type: "text", props: { fill: "#d4a574", fontSize: 16, textAnchor: "middle" }, bindings: { x: "400", y: "400", text: "$state.bar_a_w + ' + ' + $state.bar_b_w + ' + ? = ' + $state.total" } },
      { id: "answer", type: "text", props: { fill: "#fdcb6e", fontSize: 14, textAnchor: "middle" }, bindings: { x: "400", y: "430", text: "'? = ' + ($state.total - $state.bar_a_w - $state.bar_b_w)" } },
      { id: "hint", type: "text", props: { text: "拖动彩色条块调整数量关系", fill: "rgba(255,255,255,0.3)", fontSize: 12, textAnchor: "middle" }, bindings: { x: "400", y: "480" } },
    ],
    transitions: [
      { event: "onDrag", targetNode: "bar_a", mutations: [
        { key: "bar_a_w", update: "$state.bar_a_w + $event.dx" },
        { key: "unknown_w", update: "$state.total - $state.bar_a_w - $state.bar_b_w" },
      ] },
      { event: "onDrag", targetNode: "bar_b", mutations: [
        { key: "bar_b_w", update: "$state.bar_b_w + $event.dx" },
        { key: "unknown_w", update: "$state.total - $state.bar_a_w - $state.bar_b_w" },
      ] },
    ],
    constraints: [
      { condition: "$state.bar_a_w < 30", action: "prevent", telemetry_tag: "bar_a_min" },
      { condition: "$state.bar_b_w < 30", action: "prevent", telemetry_tag: "bar_b_min" },
      { condition: "$state.bar_a_w + $state.bar_b_w > $state.total - 20", action: "prevent", telemetry_tag: "overflow" },
    ],
  };
}

// ── 7. Visual Algebra Puzzle / Balance Equation (#86) ──

export function buildBalanceEquation(topic: string, params: Record<string, unknown>): TemplateResult {
  void params;
  void topic;
  return {
    state: { left_known: 3, left_unknown: 1, right_total: 7, balance_tilt: 0, left_candy_x: 200, solved: false },
    render_nodes: [
      { id: "bg", type: "rect", props: { x: 0, y: 0, width: 800, height: 500, fill: "#0a0a0a" }, bindings: {} },
      { id: "title", type: "text", props: { fill: "#d4a574", fontSize: 18, textAnchor: "middle", fontFamily: "DM Serif Display" }, bindings: { x: "400", y: "35", text: "'天平方程求解'" } },
      { id: "fulcrum", type: "path", props: { d: "M 380 350 L 400 310 L 420 350 Z", fill: "#d4a574", stroke: "none" }, bindings: {} },
      { id: "beam", type: "path", props: { fill: "none", stroke: "#d4a574", strokeWidth: 3 }, bindings: { d: "'M 150 ' + (310 - $state.balance_tilt * 20) + ' L 650 ' + (310 + $state.balance_tilt * 20)" } },
      { id: "left_pan", type: "rect", props: { width: 180, height: 8, fill: "#6c5ce7", rx: 4 }, bindings: { x: "110", y: "310 - $state.balance_tilt * 20 - 8" } },
      { id: "right_pan", type: "rect", props: { width: 180, height: 8, fill: "#00b894", rx: 4 }, bindings: { x: "510", y: "310 + $state.balance_tilt * 20 - 8" } },
      { id: "left_candy", type: "circle", props: { r: 20, fill: "#e17055", stroke: "#fab1a0", strokeWidth: 2 }, bindings: { cx: "$state.left_candy_x", cy: "310 - $state.balance_tilt * 20 - 30" }, interactions: ["draggable"] },
      { id: "left_candy_label", type: "text", props: { text: "?", fill: "white", fontSize: 16, textAnchor: "middle" }, bindings: { x: "$state.left_candy_x", y: "310 - $state.balance_tilt * 20 - 25" } },
      { id: "left_known_block", type: "rect", props: { width: 40, height: 30, fill: "#fdcb6e", rx: 4 }, bindings: { x: "140", y: "310 - $state.balance_tilt * 20 - 40" } },
      { id: "left_known_txt", type: "text", props: { fill: "#2d3436", fontSize: 14, textAnchor: "middle" }, bindings: { x: "160", y: "310 - $state.balance_tilt * 20 - 20", text: "$state.left_known" } },
      { id: "right_total_block", type: "rect", props: { width: 50, height: 30, fill: "#fdcb6e", rx: 4 }, bindings: { x: "575", y: "310 + $state.balance_tilt * 20 - 40" } },
      { id: "right_total_txt", type: "text", props: { fill: "#2d3436", fontSize: 14, textAnchor: "middle" }, bindings: { x: "600", y: "310 + $state.balance_tilt * 20 - 20", text: "$state.right_total" } },
      { id: "equation", type: "text", props: { fill: "#d4a574", fontSize: 16, textAnchor: "middle" }, bindings: { x: "400", y: "420", text: "$state.left_known + ' + ? = ' + $state.right_total" } },
      { id: "answer_hint", type: "text", props: { fill: "rgba(255,255,255,0.3)", fontSize: 13, textAnchor: "middle" }, bindings: { x: "400", y: "450", text: "'? = ' + ($state.right_total - $state.left_known)" } },
      { id: "hint", type: "text", props: { text: "拖动红色糖果使天平平衡", fill: "rgba(255,255,255,0.3)", fontSize: 12, textAnchor: "middle" }, bindings: { x: "400", y: "480" } },
    ],
    transitions: [
      { event: "onDrag", targetNode: "left_candy", mutations: [
        { key: "left_candy_x", update: "$state.left_candy_x + $event.dx" },
        { key: "balance_tilt", update: "($state.left_known + $state.left_unknown - $state.right_total) / 5" },
      ] },
    ],
    constraints: [
      { condition: "$state.left_candy_x < 110", action: "prevent", telemetry_tag: "candy_min" },
      { condition: "$state.left_candy_x > 690", action: "prevent", telemetry_tag: "candy_max" },
    ],
  };
}

// ── 8. Multi-Representation Matching (#88) ──

export function buildMultiRepresentation(topic: string, params: Record<string, unknown>): TemplateResult {
  void params;
  void topic;
  return {
    state: { card1_x: 100, card1_y: 100, card2_x: 300, card2_y: 100, card3_x: 500, card3_y: 100, card4_x: 100, card4_y: 300, matched: 0 },
    render_nodes: [
      { id: "bg", type: "rect", props: { x: 0, y: 0, width: 800, height: 500, fill: "#0a0a0a" }, bindings: {} },
      { id: "title", type: "text", props: { fill: "#d4a574", fontSize: 18, textAnchor: "middle", fontFamily: "DM Serif Display" }, bindings: { x: "400", y: "35", text: "'多表征配对'" } },
      { id: "zone_numeric", type: "rect", props: { x: 50, y: 350, width: 160, height: 120, fill: "#1a1a2e", stroke: "#6c5ce7", strokeWidth: 1.5, rx: 8 }, bindings: {} },
      { id: "zone_label_n", type: "text", props: { text: "数字", fill: "#6c5ce7", fontSize: 12 }, bindings: { x: "110", y: "345" } },
      { id: "zone_graphic", type: "rect", props: { x: 230, y: 350, width: 160, height: 120, fill: "#1a1a2e", stroke: "#00b894", strokeWidth: 1.5, rx: 8 }, bindings: {} },
      { id: "zone_label_g", type: "text", props: { text: "图形", fill: "#00b894", fontSize: 12 }, bindings: { x: "290", y: "345" } },
      { id: "zone_text", type: "rect", props: { x: 410, y: 350, width: 160, height: 120, fill: "#1a1a2e", stroke: "#e17055", strokeWidth: 1.5, rx: 8 }, bindings: {} },
      { id: "zone_label_t", type: "text", props: { text: "文字", fill: "#e17055", fontSize: 12 }, bindings: { x: "470", y: "345" } },
      { id: "zone_real", type: "rect", props: { x: 590, y: 350, width: 160, height: 120, fill: "#1a1a2e", stroke: "#fdcb6e", strokeWidth: 1.5, rx: 8 }, bindings: {} },
      { id: "zone_label_r", type: "text", props: { text: "实物", fill: "#fdcb6e", fontSize: 12 }, bindings: { x: "650", y: "345" } },
      { id: "card1", type: "rect", props: { width: 120, height: 80, fill: "#2d3436", stroke: "#6c5ce7", strokeWidth: 2, rx: 10 }, bindings: { x: "$state.card1_x", y: "$state.card1_y" }, interactions: ["draggable"] },
      { id: "card1_txt", type: "text", props: { text: "1/2", fill: "#a29bfe", fontSize: 22, textAnchor: "middle" }, bindings: { x: "$state.card1_x + 60", y: "$state.card1_y + 47" } },
      { id: "card2", type: "rect", props: { width: 120, height: 80, fill: "#2d3436", stroke: "#00b894", strokeWidth: 2, rx: 10 }, bindings: { x: "$state.card2_x", y: "$state.card2_y" }, interactions: ["draggable"] },
      { id: "card2_txt", type: "text", props: { text: "半圆", fill: "#55efc4", fontSize: 16, textAnchor: "middle" }, bindings: { x: "$state.card2_x + 60", y: "$state.card2_y + 47" } },
      { id: "card3", type: "rect", props: { width: 120, height: 80, fill: "#2d3436", stroke: "#e17055", strokeWidth: 2, rx: 10 }, bindings: { x: "$state.card3_x", y: "$state.card3_y" }, interactions: ["draggable"] },
      { id: "card3_txt", type: "text", props: { text: "二分之一", fill: "#fab1a0", fontSize: 14, textAnchor: "middle" }, bindings: { x: "$state.card3_x + 60", y: "$state.card3_y + 47" } },
      { id: "progress", type: "text", props: { fill: "rgba(255,255,255,0.4)", fontSize: 13, textAnchor: "middle" }, bindings: { x: "400", y: "490", text: "'已配对: ' + $state.matched + ' / 4'" } },
    ],
    transitions: [
      { event: "onDrag", targetNode: "card1", mutations: [
        { key: "card1_x", update: "$state.card1_x + $event.dx" },
        { key: "card1_y", update: "$state.card1_y + $event.dy" },
      ] },
      { event: "onDrag", targetNode: "card2", mutations: [
        { key: "card2_x", update: "$state.card2_x + $event.dx" },
        { key: "card2_y", update: "$state.card2_y + $event.dy" },
      ] },
      { event: "onDrag", targetNode: "card3", mutations: [
        { key: "card3_x", update: "$state.card3_x + $event.dx" },
        { key: "card3_y", update: "$state.card3_y + $event.dy" },
      ] },
    ],
    constraints: [
      { condition: "$state.card1_x < 0", action: "prevent", telemetry_tag: "c1_bound" },
      { condition: "$state.card1_x > 680", action: "prevent", telemetry_tag: "c1_bound" },
    ],
  };
}

// ── 9. Equivalence Discovery (#89) ──

export function buildEquivalenceDiscovery(topic: string, params: Record<string, unknown>): TemplateResult {
  void params;
  void topic;
  return {
    state: { frac_parts: 4, frac_filled: 2, frac2_parts: 8, frac2_filled: 4, discovered: false },
    render_nodes: [
      { id: "bg", type: "rect", props: { x: 0, y: 0, width: 800, height: 500, fill: "#0a0a0a" }, bindings: {} },
      { id: "title", type: "text", props: { fill: "#d4a574", fontSize: 18, textAnchor: "middle", fontFamily: "DM Serif Display" }, bindings: { x: "400", y: "35", text: "'等价分数发现'" } },
      { id: "bar1_bg", type: "rect", props: { x: 100, y: 100, width: 600, height: 60, fill: "#2d3436", stroke: "rgba(255,255,255,0.2)", strokeWidth: 1, rx: 4 }, bindings: {} },
      { id: "bar1_fill", type: "rect", props: { x: 100, y: 100, height: 60, fill: "#6c5ce7", rx: 4 }, bindings: { width: "600 * $state.frac_filled / $state.frac_parts" } },
      { id: "bar1_label", type: "text", props: { fill: "#a29bfe", fontSize: 20, textAnchor: "middle" }, bindings: { x: "400", y: "80", text: "$state.frac_filled + ' / ' + $state.frac_parts" } },
      { id: "bar2_bg", type: "rect", props: { x: 100, y: 220, width: 600, height: 60, fill: "#2d3436", stroke: "rgba(255,255,255,0.2)", strokeWidth: 1, rx: 4 }, bindings: {} },
      { id: "bar2_fill", type: "rect", props: { x: 100, y: 220, height: 60, fill: "#00b894", rx: 4 }, bindings: { width: "600 * $state.frac2_filled / $state.frac2_parts" } },
      { id: "bar2_label", type: "text", props: { fill: "#55efc4", fontSize: 20, textAnchor: "middle" }, bindings: { x: "400", y: "200", text: "$state.frac2_filled + ' / ' + $state.frac2_parts" } },
      { id: "split_btn", type: "rect", props: { x: 320, y: 320, width: 160, height: 44, fill: "#e17055", stroke: "none", rx: 10 }, bindings: {}, interactions: ["clickable"] },
      { id: "split_txt", type: "text", props: { text: "等分 ÷2", fill: "white", fontSize: 14, textAnchor: "middle" }, bindings: { x: "400", y: "347" } },
      { id: "equal_sign", type: "text", props: { fill: "#d4a574", fontSize: 28, textAnchor: "middle" }, bindings: { x: "400", y: "170", text: "'='" } },
      { id: "discovery", type: "text", props: { fill: "#fdcb6e", fontSize: 16, textAnchor: "middle" }, bindings: { x: "400", y: "420", text: "$state.discovered ? '发现：这两个分数等价！' : '操作分数条，发现等价关系'" } },
      { id: "hint", type: "text", props: { text: "点击按钮将分数条等分，观察等价关系", fill: "rgba(255,255,255,0.3)", fontSize: 12, textAnchor: "middle" }, bindings: { x: "400", y: "480" } },
    ],
    transitions: [
      { event: "onClick", targetNode: "split_btn", mutations: [
        { key: "frac2_parts", update: "$state.frac2_parts * 2" },
        { key: "frac2_filled", update: "$state.frac2_filled * 2" },
      ] },
    ],
    constraints: [
      { condition: "$state.frac2_parts > 64", action: "prevent", telemetry_tag: "max_split" },
    ],
  };
}

// ── 10. CPA Cascade (#81) ──

export function buildCPACascade(topic: string, params: Record<string, unknown>): TemplateResult {
  void params;
  void topic;
  return {
    state: { phase: 1, concrete_done: false, pictorial_done: false, abstract_done: false },
    render_nodes: [
      { id: "bg", type: "rect", props: { x: 0, y: 0, width: 800, height: 500, fill: "#0a0a0a" }, bindings: {} },
      { id: "title", type: "text", props: { fill: "#d4a574", fontSize: 18, textAnchor: "middle", fontFamily: "DM Serif Display" }, bindings: { x: "400", y: "35", text: "'CPA 级联关卡'" } },
      { id: "phase1_box", type: "rect", props: { x: 40, y: 70, width: 220, height: 350, fill: "#1a1a2e", stroke: "#6c5ce7", strokeWidth: 2, rx: 12 }, bindings: { opacity: "$state.phase >= 1" } },
      { id: "phase1_title", type: "text", props: { text: "具象 Concrete", fill: "#6c5ce7", fontSize: 15, textAnchor: "middle" }, bindings: { x: "150", y: "100" } },
      { id: "phase1_icon", type: "circle", props: { r: 30, fill: "#6c5ce7", stroke: "#a29bfe", strokeWidth: 2 }, bindings: { cx: "150", cy: "200" }, interactions: ["clickable"] },
      { id: "phase1_label", type: "text", props: { text: "操作实物", fill: "white", fontSize: 12, textAnchor: "middle" }, bindings: { x: "150", y: "204" } },
      { id: "phase2_box", type: "rect", props: { x: 290, y: 70, width: 220, height: 350, fill: "#1a1a2e", stroke: "#fdcb6e", strokeWidth: 2, rx: 12 }, bindings: { opacity: "$state.phase >= 2" } },
      { id: "phase2_title", type: "text", props: { text: "图示 Pictorial", fill: "#fdcb6e", fontSize: 15, textAnchor: "middle" }, bindings: { x: "400", y: "100" } },
      { id: "phase2_icon", type: "rect", props: { x: 370, y: 170, width: 60, height: 60, fill: "#fdcb6e", stroke: "#ffeaa7", strokeWidth: 2, rx: 8 }, bindings: { opacity: "$state.phase >= 2" }, interactions: ["clickable"] },
      { id: "phase2_label", type: "text", props: { text: "画图表征", fill: "#2d3436", fontSize: 12, textAnchor: "middle" }, bindings: { x: "400", y: "204", opacity: "$state.phase >= 2" } },
      { id: "phase3_box", type: "rect", props: { x: 540, y: 70, width: 220, height: 350, fill: "#1a1a2e", stroke: "#00b894", strokeWidth: 2, rx: 12 }, bindings: { opacity: "$state.phase >= 3" } },
      { id: "phase3_title", type: "text", props: { text: "抽象 Abstract", fill: "#00b894", fontSize: 15, textAnchor: "middle" }, bindings: { x: "650", y: "100" } },
      { id: "phase3_icon", type: "text", props: { text: "x²", fill: "#00b894", fontSize: 36, textAnchor: "middle" }, bindings: { x: "650", y: "210", opacity: "$state.phase >= 3" }, interactions: ["clickable"] },
      { id: "arrow1", type: "text", props: { text: "→", fill: "#d4a574", fontSize: 24 }, bindings: { x: "268", y: "205", opacity: "$state.concrete_done" } },
      { id: "arrow2", type: "text", props: { text: "→", fill: "#d4a574", fontSize: 24 }, bindings: { x: "518", y: "205", opacity: "$state.pictorial_done" } },
      { id: "progress", type: "text", props: { fill: "rgba(255,255,255,0.4)", fontSize: 13, textAnchor: "middle" }, bindings: { x: "400", y: "460", text: "'阶段: ' + $state.phase + ' / 3'" } },
      { id: "hint", type: "text", props: { text: "完成当前阶段以解锁下一阶段", fill: "rgba(255,255,255,0.3)", fontSize: 12, textAnchor: "middle" }, bindings: { x: "400", y: "485" } },
    ],
    transitions: [
      { event: "onClick", targetNode: "phase1_icon", mutations: [
        { key: "concrete_done", update: "true" },
        { key: "phase", update: "2" },
      ] },
      { event: "onClick", targetNode: "phase2_icon", mutations: [
        { key: "pictorial_done", update: "true" },
        { key: "phase", update: "3" },
      ] },
      { event: "onClick", targetNode: "phase3_icon", mutations: [
        { key: "abstract_done", update: "true" },
      ] },
    ],
    constraints: [
      { condition: "$state.abstract_done == true", action: "trigger_animation", consequence_anim: "cascade_complete", telemetry_tag: "cpa_done" },
    ],
  };
}

// ── 11. Formula Visualization (#17 viz) ──

export function buildFormulaViz(topic: string, params: Record<string, unknown>): TemplateResult {
  void params;
  void topic;
  return {
    state: { highlight_part: 0, show_desc: true },
    render_nodes: [
      { id: "bg", type: "rect", props: { x: 0, y: 0, width: 800, height: 500, fill: "#0a0a0a" }, bindings: {} },
      { id: "title", type: "text", props: { fill: "#d4a574", fontSize: 18, textAnchor: "middle", fontFamily: "DM Serif Display" }, bindings: { x: "400", y: "40", text: "'公式可视化'" } },
      { id: "formula_bg", type: "rect", props: { x: 150, y: 100, width: 500, height: 100, fill: "#1a1a2e", stroke: "rgba(255,255,255,0.1)", strokeWidth: 1, rx: 12 }, bindings: {} },
      { id: "part_a", type: "text", props: { fill: "#6c5ce7", fontSize: 36, fontFamily: "DM Serif Display" }, bindings: { x: "200", y: "165", text: "'a²'" }, interactions: ["clickable"] },
      { id: "plus", type: "text", props: { text: "+", fill: "rgba(255,255,255,0.6)", fontSize: 36 }, bindings: { x: "300", y: "165" } },
      { id: "part_b", type: "text", props: { fill: "#00b894", fontSize: 36, fontFamily: "DM Serif Display" }, bindings: { x: "370", y: "165", text: "'b²'" }, interactions: ["clickable"] },
      { id: "equals", type: "text", props: { text: "=", fill: "rgba(255,255,255,0.6)", fontSize: 36 }, bindings: { x: "470", y: "165" } },
      { id: "part_c", type: "text", props: { fill: "#e17055", fontSize: 36, fontFamily: "DM Serif Display" }, bindings: { x: "530", y: "165", text: "'c²'" }, interactions: ["clickable"] },
      { id: "desc_box", type: "rect", props: { x: 150, y: 240, width: 500, height: 80, fill: "#1a1a2e", stroke: "#d4a574", strokeWidth: 1, rx: 8 }, bindings: { opacity: "$state.show_desc" } },
      { id: "desc_text", type: "text", props: { fill: "#d4a574", fontSize: 14, textAnchor: "middle" }, bindings: { x: "400", y: "285", text: "$state.highlight_part == 1 ? 'a² = 直角边a的平方 (面积)' : $state.highlight_part == 2 ? 'b² = 直角边b的平方 (面积)' : $state.highlight_part == 3 ? 'c² = 斜边c的平方 (面积)' : '点击公式各部分查看含义'" } },
      { id: "sq_a", type: "rect", props: { y: 350, fill: "#6c5ce7", stroke: "#a29bfe", strokeWidth: 1, rx: 4 }, bindings: { x: "150", width: "80", height: "80", opacity: "$state.highlight_part == 1" } },
      { id: "sq_b", type: "rect", props: { y: 350, fill: "#00b894", stroke: "#55efc4", strokeWidth: 1, rx: 4 }, bindings: { x: "350", width: "60", height: "60", opacity: "$state.highlight_part == 2" } },
      { id: "sq_c", type: "rect", props: { y: 350, fill: "#e17055", stroke: "#fab1a0", strokeWidth: 1, rx: 4 }, bindings: { x: "530", width: "100", height: "100", opacity: "$state.highlight_part == 3" } },
      { id: "hint", type: "text", props: { text: "点击公式的不同部分，查看几何含义", fill: "rgba(255,255,255,0.3)", fontSize: 12, textAnchor: "middle" }, bindings: { x: "400", y: "485" } },
    ],
    transitions: [
      { event: "onClick", targetNode: "part_a", mutations: [{ key: "highlight_part", update: "1" }] },
      { event: "onClick", targetNode: "part_b", mutations: [{ key: "highlight_part", update: "2" }] },
      { event: "onClick", targetNode: "part_c", mutations: [{ key: "highlight_part", update: "3" }] },
    ],
    constraints: [],
  };
}

// ── 12. Step Reveal / 分步揭示 (#41 viz) ──

export function buildStepReveal(topic: string, params: Record<string, unknown>): TemplateResult {
  void params;
  void topic;
  return {
    state: { step: 1, total_steps: 4, completed: false },
    render_nodes: [
      { id: "bg", type: "rect", props: { x: 0, y: 0, width: 800, height: 500, fill: "#0a0a0a" }, bindings: {} },
      { id: "title", type: "text", props: { fill: "#d4a574", fontSize: 18, textAnchor: "middle", fontFamily: "DM Serif Display" }, bindings: { x: "400", y: "35", text: "'分步揭示'" } },
      { id: "s1", type: "rect", props: { x: 80, y: 70, width: 640, height: 80, fill: "#1a1a2e", stroke: "#6c5ce7", strokeWidth: 1.5, rx: 8 }, bindings: { opacity: "$state.step >= 1" }, interactions: ["clickable"] },
      { id: "s1_txt", type: "text", props: { text: "第一步：观察与理解", fill: "#a29bfe", fontSize: 15 }, bindings: { x: "110", y: "115", opacity: "$state.step >= 1" } },
      { id: "s2", type: "rect", props: { x: 80, y: 170, width: 640, height: 80, fill: "#1a1a2e", stroke: "#fdcb6e", strokeWidth: 1.5, rx: 8 }, bindings: { opacity: "$state.step >= 2" }, interactions: ["clickable"] },
      { id: "s2_txt", type: "text", props: { text: "第二步：分析与推理", fill: "#fdcb6e", fontSize: 15 }, bindings: { x: "110", y: "215", opacity: "$state.step >= 2" } },
      { id: "s3", type: "rect", props: { x: 80, y: 270, width: 640, height: 80, fill: "#1a1a2e", stroke: "#00b894", strokeWidth: 1.5, rx: 8 }, bindings: { opacity: "$state.step >= 3" }, interactions: ["clickable"] },
      { id: "s3_txt", type: "text", props: { text: "第三步：计算与验证", fill: "#55efc4", fontSize: 15 }, bindings: { x: "110", y: "315", opacity: "$state.step >= 3" } },
      { id: "s4", type: "rect", props: { x: 80, y: 370, width: 640, height: 80, fill: "#1a1a2e", stroke: "#d4a574", strokeWidth: 1.5, rx: 8 }, bindings: { opacity: "$state.step >= 4" }, interactions: ["clickable"] },
      { id: "s4_txt", type: "text", props: { text: "第四步：总结与反思", fill: "#d4a574", fontSize: 15, fontFamily: "DM Serif Display" }, bindings: { x: "110", y: "415", opacity: "$state.step >= 4" } },
      { id: "progress", type: "text", props: { fill: "rgba(255,255,255,0.4)", fontSize: 13, textAnchor: "middle" }, bindings: { x: "400", y: "475", text: "'进度: ' + $state.step + ' / ' + $state.total_steps" } },
    ],
    transitions: [
      { event: "onClick", targetNode: "s1", mutations: [{ key: "step", update: "2" }] },
      { event: "onClick", targetNode: "s2", mutations: [{ key: "step", update: "3" }] },
      { event: "onClick", targetNode: "s3", mutations: [{ key: "step", update: "4" }] },
      { event: "onClick", targetNode: "s4", mutations: [{ key: "completed", update: "true" }] },
    ],
    constraints: [
      { condition: "$state.completed == true", action: "trigger_animation", consequence_anim: "completion_confetti", telemetry_tag: "all_steps_done" },
    ],
  };
}

// ── 13. 3B1B-Style Math Animation (#43 viz) ──

export function build3B1BAnimation(topic: string, params: Record<string, unknown>): TemplateResult {
  void params;
  void topic;
  return {
    state: { t: 0, playing: false, transform_phase: 0, scale: 1 },
    render_nodes: [
      { id: "bg", type: "rect", props: { x: 0, y: 0, width: 800, height: 500, fill: "#0a0a0a" }, bindings: {} },
      { id: "title", type: "text", props: { fill: "#d4a574", fontSize: 18, textAnchor: "middle", fontFamily: "DM Serif Display" }, bindings: { x: "400", y: "35", text: "'3B1B 风格动画'" } },
      { id: "grid_v", type: "path", props: { d: "M 400 40 L 400 460", fill: "none", stroke: "rgba(255,255,255,0.1)", strokeWidth: 1 }, bindings: {} },
      { id: "grid_h", type: "path", props: { d: "M 40 250 L 760 250", fill: "none", stroke: "rgba(255,255,255,0.1)", strokeWidth: 1 }, bindings: {} },
      { id: "shape", type: "path", props: { fill: "rgba(108,92,231,0.3)", stroke: "#6c5ce7", strokeWidth: 2.5 }, bindings: { d: "'M 300 ' + (250 - 100 * $state.scale) + ' L ' + (400 + 100 * $state.scale) + ' 250 L 300 ' + (250 + 100 * $state.scale) + ' Z'" } },
      { id: "trace_path", type: "path", props: { fill: "none", stroke: "#fdcb6e", strokeWidth: 1.5, strokeDasharray: "4 4" }, bindings: { d: "'M 300 150 Q ' + (300 + $state.t * 3) + ' ' + (150 + $state.t) + ' ' + (400 + $state.t * 2) + ' 250'" } },
      { id: "moving_point", type: "circle", props: { r: 6, fill: "#e17055", stroke: "#fab1a0", strokeWidth: 2 }, bindings: { cx: "300 + $state.t * 3", cy: "250 - 100 * $state.scale + $state.t" } },
      { id: "formula", type: "text", props: { fill: "#d4a574", fontSize: 16, textAnchor: "middle" }, bindings: { x: "400", y: "475", text: "'T(v) = Av  |  det(A) = ' + $state.scale" } },
      { id: "play_btn", type: "rect", props: { x: 350, y: 465, width: 100, height: 30, fill: "#6c5ce7", stroke: "none", rx: 6 }, bindings: {}, interactions: ["clickable"] },
      { id: "play_txt", type: "text", props: { text: "▶ 播放", fill: "white", fontSize: 12, textAnchor: "middle" }, bindings: { x: "400", y: "484" } },
      { id: "scale_handle", type: "circle", props: { r: 8, fill: "#d4a574", stroke: "#f0d9b5", strokeWidth: 2 }, bindings: { cx: "700", cy: "250" }, interactions: ["draggable"] },
    ],
    transitions: [
      { event: "onClick", targetNode: "play_btn", mutations: [
        { key: "t", update: "$state.t + 10" },
      ] },
      { event: "onDrag", targetNode: "scale_handle", mutations: [
        { key: "scale", update: "$state.scale + $event.dy / -100" },
      ] },
    ],
    constraints: [
      { condition: "$state.t > 100", action: "prevent", telemetry_tag: "t_max" },
      { condition: "$state.scale < 0.1", action: "prevent", telemetry_tag: "scale_min" },
      { condition: "$state.scale > 3", action: "prevent", telemetry_tag: "scale_max" },
    ],
  };
}

// ── 14. Drag Word Fill (#26) ──

export function buildDragWordFill(topic: string, params: Record<string, unknown>): TemplateResult {
  void params;
  void topic;
  return {
    state: { word1_x: 100, word1_y: 400, word2_x: 250, word2_y: 400, word3_x: 400, word3_y: 400, filled: 0 },
    render_nodes: [
      { id: "bg", type: "rect", props: { x: 0, y: 0, width: 800, height: 500, fill: "#0a0a0a" }, bindings: {} },
      { id: "title", type: "text", props: { fill: "#d4a574", fontSize: 18, textAnchor: "middle", fontFamily: "DM Serif Display" }, bindings: { x: "400", y: "35", text: "'术语拖拽填空'" } },
      { id: "sentence_bg", type: "rect", props: { x: 60, y: 80, width: 680, height: 120, fill: "#1a1a2e", stroke: "rgba(255,255,255,0.1)", strokeWidth: 1, rx: 10 }, bindings: {} },
      { id: "text_before", type: "text", props: { text: "在直角三角形中，", fill: "rgba(255,255,255,0.8)", fontSize: 16 }, bindings: { x: "90", y: "125" } },
      { id: "slot1", type: "rect", props: { x: 270, y: 105, width: 100, height: 35, fill: "none", stroke: "#6c5ce7", strokeWidth: 2, strokeDasharray: "6 3", rx: 4 }, bindings: {} },
      { id: "text_mid", type: "text", props: { text: "的平方等于两", fill: "rgba(255,255,255,0.8)", fontSize: 16 }, bindings: { x: "380", y: "125" } },
      { id: "slot2", type: "rect", props: { x: 530, y: 105, width: 100, height: 35, fill: "none", stroke: "#00b894", strokeWidth: 2, strokeDasharray: "6 3", rx: 4 }, bindings: {} },
      { id: "text_after", type: "text", props: { text: "平方之和。", fill: "rgba(255,255,255,0.8)", fontSize: 16 }, bindings: { x: "90", y: "165" } },
      { id: "word1", type: "rect", props: { width: 80, height: 36, fill: "#6c5ce7", stroke: "#a29bfe", strokeWidth: 2, rx: 6 }, bindings: { x: "$state.word1_x", y: "$state.word1_y" }, interactions: ["draggable"] },
      { id: "word1_txt", type: "text", props: { text: "斜边", fill: "white", fontSize: 14, textAnchor: "middle" }, bindings: { x: "$state.word1_x + 40", y: "$state.word1_y + 23" } },
      { id: "word2", type: "rect", props: { width: 80, height: 36, fill: "#00b894", stroke: "#55efc4", strokeWidth: 2, rx: 6 }, bindings: { x: "$state.word2_x", y: "$state.word2_y" }, interactions: ["draggable"] },
      { id: "word2_txt", type: "text", props: { text: "直角边", fill: "white", fontSize: 14, textAnchor: "middle" }, bindings: { x: "$state.word2_x + 40", y: "$state.word2_y + 23" } },
      { id: "word3", type: "rect", props: { width: 80, height: 36, fill: "#e17055", stroke: "#fab1a0", strokeWidth: 2, rx: 6 }, bindings: { x: "$state.word3_x", y: "$state.word3_y" }, interactions: ["draggable"] },
      { id: "word3_txt", type: "text", props: { text: "对角", fill: "white", fontSize: 14, textAnchor: "middle" }, bindings: { x: "$state.word3_x + 40", y: "$state.word3_y + 23" } },
      { id: "progress", type: "text", props: { fill: "rgba(255,255,255,0.4)", fontSize: 13, textAnchor: "middle" }, bindings: { x: "400", y: "480", text: "'已填入: ' + $state.filled + ' / 2'" } },
    ],
    transitions: [
      { event: "onDrag", targetNode: "word1", mutations: [
        { key: "word1_x", update: "$state.word1_x + $event.dx" },
        { key: "word1_y", update: "$state.word1_y + $event.dy" },
      ] },
      { event: "onDrag", targetNode: "word2", mutations: [
        { key: "word2_x", update: "$state.word2_x + $event.dx" },
        { key: "word2_y", update: "$state.word2_y + $event.dy" },
      ] },
      { event: "onDrag", targetNode: "word3", mutations: [
        { key: "word3_x", update: "$state.word3_x + $event.dx" },
        { key: "word3_y", update: "$state.word3_y + $event.dy" },
      ] },
    ],
    constraints: [
      { condition: "$state.word1_x < 0", action: "prevent", telemetry_tag: "w1_bound" },
      { condition: "$state.word1_x > 720", action: "prevent", telemetry_tag: "w1_bound" },
    ],
  };
}

// ── 15. Sequence Ordering / 步骤排序 (#38) ──

export function buildSequenceOrdering(topic: string, params: Record<string, unknown>): TemplateResult {
  void params;
  void topic;
  return {
    state: { card1_y: 80, card2_y: 170, card3_y: 260, card4_y: 350, correct_order: false },
    render_nodes: [
      { id: "bg", type: "rect", props: { x: 0, y: 0, width: 800, height: 500, fill: "#0a0a0a" }, bindings: {} },
      { id: "title", type: "text", props: { fill: "#d4a574", fontSize: 18, textAnchor: "middle", fontFamily: "DM Serif Display" }, bindings: { x: "400", y: "35", text: "'证明步骤排序'" } },
      { id: "card1", type: "rect", props: { x: 150, width: 500, height: 70, fill: "#1a1a2e", stroke: "#6c5ce7", strokeWidth: 2, rx: 10 }, bindings: { y: "$state.card1_y" }, interactions: ["draggable"] },
      { id: "card1_num", type: "text", props: { text: "①", fill: "#6c5ce7", fontSize: 20 }, bindings: { x: "170", y: "$state.card1_y + 42" } },
      { id: "card1_txt", type: "text", props: { text: "设已知条件 a²+b²=c²", fill: "rgba(255,255,255,0.8)", fontSize: 14 }, bindings: { x: "210", y: "$state.card1_y + 42" } },
      { id: "card2", type: "rect", props: { x: 150, width: 500, height: 70, fill: "#1a1a2e", stroke: "#00b894", strokeWidth: 2, rx: 10 }, bindings: { y: "$state.card2_y" }, interactions: ["draggable"] },
      { id: "card2_num", type: "text", props: { text: "②", fill: "#00b894", fontSize: 20 }, bindings: { x: "170", y: "$state.card2_y + 42" } },
      { id: "card2_txt", type: "text", props: { text: "构造辅助图形", fill: "rgba(255,255,255,0.8)", fontSize: 14 }, bindings: { x: "210", y: "$state.card2_y + 42" } },
      { id: "card3", type: "rect", props: { x: 150, width: 500, height: 70, fill: "#1a1a2e", stroke: "#fdcb6e", strokeWidth: 2, rx: 10 }, bindings: { y: "$state.card3_y" }, interactions: ["draggable"] },
      { id: "card3_num", type: "text", props: { text: "③", fill: "#fdcb6e", fontSize: 20 }, bindings: { x: "170", y: "$state.card3_y + 42" } },
      { id: "card3_txt", type: "text", props: { text: "面积法推导等式", fill: "rgba(255,255,255,0.8)", fontSize: 14 }, bindings: { x: "210", y: "$state.card3_y + 42" } },
      { id: "card4", type: "rect", props: { x: 150, width: 500, height: 70, fill: "#1a1a2e", stroke: "#e17055", strokeWidth: 2, rx: 10 }, bindings: { y: "$state.card4_y" }, interactions: ["draggable"] },
      { id: "card4_num", type: "text", props: { text: "④", fill: "#e17055", fontSize: 20 }, bindings: { x: "170", y: "$state.card4_y + 42" } },
      { id: "card4_txt", type: "text", props: { text: "得证 Q.E.D.", fill: "rgba(255,255,255,0.8)", fontSize: 14, fontFamily: "DM Serif Display" }, bindings: { x: "210", y: "$state.card4_y + 42" } },
      { id: "hint", type: "text", props: { text: "拖动卡片排列正确的证明顺序", fill: "rgba(255,255,255,0.3)", fontSize: 12, textAnchor: "middle" }, bindings: { x: "400", y: "475" } },
    ],
    transitions: [
      { event: "onDrag", targetNode: "card1", mutations: [{ key: "card1_y", update: "$state.card1_y + $event.dy" }] },
      { event: "onDrag", targetNode: "card2", mutations: [{ key: "card2_y", update: "$state.card2_y + $event.dy" }] },
      { event: "onDrag", targetNode: "card3", mutations: [{ key: "card3_y", update: "$state.card3_y + $event.dy" }] },
      { event: "onDrag", targetNode: "card4", mutations: [{ key: "card4_y", update: "$state.card4_y + $event.dy" }] },
    ],
    constraints: [
      { condition: "$state.card1_y < 50", action: "prevent", telemetry_tag: "c1_top" },
      { condition: "$state.card1_y > 400", action: "prevent", telemetry_tag: "c1_bot" },
      { condition: "$state.card4_y < 50", action: "prevent", telemetry_tag: "c4_top" },
      { condition: "$state.card4_y > 400", action: "prevent", telemetry_tag: "c4_bot" },
    ],
  };
}

// ── Export map for executor integration ──

export const MATH_TEMPLATE_BUILDERS: Record<string, (topic: string, params: Record<string, unknown>) => TemplateResult> = {
  interactive_function: buildInteractiveFunction,
  math_sandbox: buildMathSandbox,
  geometry_construction: buildGeometryConstruction,
  compare_slider: buildMathCompareSlider,
  interactive_proof: buildInteractiveProof,
  bar_model: buildBarModel,
  balance_equation: buildBalanceEquation,
  multi_representation: buildMultiRepresentation,
  equivalence_discovery: buildEquivalenceDiscovery,
  cpa_cascade: buildCPACascade,
  formula_viz: buildFormulaViz,
  step_reveal: buildStepReveal,
  "3b1b_animation": build3B1BAnimation,
  drag_word_fill: buildDragWordFill,
  sequence_ordering: buildSequenceOrdering,
};
