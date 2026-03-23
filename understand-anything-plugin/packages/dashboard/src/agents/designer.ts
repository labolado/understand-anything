import type { LessonPlan, SceneDesign, PatternName, ExtendedPatternName } from "../types/composer";
import { getPatternsBySubject } from "../data/pattern-library";
import type { SubjectArea, BloomLevel } from "../data/pattern-library";

export const DESIGNER_PROMPT = `你是交互模式设计专家。根据 CPA 教学计划，为每个阶段选择最适合的交互模式。
输入：LessonPlan（含 cpaTree）
输出：SceneDesign[] — 3个设计，每个CPA阶段一个
规则：
- 优先使用 interactionHint 指定的模式（支持 ExtendedPatternName）
- 为每个 pattern 提供合理的 stateSchema（初始值和描述）
- rationale 说明选择该模式的教学理由
- 使用 selectBestPattern() 进行模式选择优化
`;

export interface DesignerAgent {
  design(plan: LessonPlan): Promise<SceneDesign[]>;
}

type StateSchema = Record<string, { type: string; initial: unknown; description: string }>;

// Core 6 pattern schemas (backward compatible)
const CORE_PATTERN_SCHEMAS: Record<PatternName, StateSchema> = {
  sandbox: {
    obj_x: { type: "number", initial: 400, description: "对象X坐标" },
    obj_y: { type: "number", initial: 200, description: "对象Y坐标" },
    obj_vy: { type: "number", initial: 0, description: "垂直速度" },
    gravity: { type: "number", initial: 2.5, description: "重力加速度" },
    floor_y: { type: "number", initial: 420, description: "地面Y坐标" },
  },
  metaphor: {
    entity_a_x: { type: "number", initial: 120, description: "实体A的X坐标" },
    entity_a_y: { type: "number", initial: 180, description: "实体A的Y坐标" },
    entity_b_x: { type: "number", initial: 340, description: "实体B的X坐标" },
    entity_b_y: { type: "number", initial: 180, description: "实体B的Y坐标" },
    merged: { type: "boolean", initial: false, description: "是否已合并" },
  },
  formula_linkage: {
    param_a: { type: "number", initial: 1, description: "参数a" },
    param_b: { type: "number", initial: 0, description: "参数b" },
    result: { type: "number", initial: 0, description: "计算结果" },
  },
  step_gate: {
    step: { type: "number", initial: 1, description: "当前步骤" },
    total_steps: { type: "number", initial: 3, description: "总步骤数" },
    completed: { type: "boolean", initial: false, description: "是否完成" },
  },
  comparative: {
    left_val: { type: "number", initial: 20, description: "左侧对比值" },
    right_val: { type: "number", initial: 100, description: "右侧对比值" },
    scrubber: { type: "number", initial: 0.5, description: "分割滑块位置(0-1)" },
  },
  debugging: {
    step: { type: "number", initial: 0, description: "当前调试步骤" },
    has_error: { type: "boolean", initial: false, description: "是否有错误" },
    fixed: { type: "boolean", initial: false, description: "是否已修复" },
  },
};

// Extended pattern schemas for new math patterns
const EXTENDED_PATTERN_SCHEMAS: Record<string, StateSchema> = {
  interactive_function: {
    param_a: { type: "number", initial: 1, description: "系数a" },
    param_b: { type: "number", initial: 0, description: "系数b" },
    param_c: { type: "number", initial: 0, description: "常数项c" },
    ctrl_x: { type: "number", initial: 400, description: "控制点X" },
    ctrl_y: { type: "number", initial: 250, description: "控制点Y" },
  },
  geometry_construction: {
    ax: { type: "number", initial: 200, description: "顶点A的X坐标" },
    ay: { type: "number", initial: 380, description: "顶点A的Y坐标" },
    bx: { type: "number", initial: 600, description: "顶点B的X坐标" },
    by: { type: "number", initial: 380, description: "顶点B的Y坐标" },
    cx: { type: "number", initial: 400, description: "顶点C的X坐标" },
    cy: { type: "number", initial: 100, description: "顶点C的Y坐标" },
  },
  bar_model: {
    bar_a_w: { type: "number", initial: 200, description: "部分A宽度" },
    bar_b_w: { type: "number", initial: 150, description: "部分B宽度" },
    total: { type: "number", initial: 450, description: "总量" },
    unknown_w: { type: "number", initial: 100, description: "未知量宽度" },
  },
  balance_equation: {
    left_known: { type: "number", initial: 3, description: "左边已知量" },
    left_unknown: { type: "number", initial: 1, description: "左边未知量个数" },
    right_total: { type: "number", initial: 7, description: "右边总量" },
    balance_tilt: { type: "number", initial: 0, description: "天平倾斜度" },
  },
  equivalence_discovery: {
    frac_parts: { type: "number", initial: 4, description: "分数条份数" },
    frac_filled: { type: "number", initial: 2, description: "填色份数" },
    frac2_parts: { type: "number", initial: 8, description: "对比分数条份数" },
    frac2_filled: { type: "number", initial: 4, description: "对比填色份数" },
  },
  multi_representation: {
    card1_x: { type: "number", initial: 100, description: "卡片1 X坐标" },
    card1_y: { type: "number", initial: 100, description: "卡片1 Y坐标" },
    matched: { type: "number", initial: 0, description: "已配对数" },
  },
  interactive_proof: {
    step: { type: "number", initial: 1, description: "当前证明步骤" },
    total_steps: { type: "number", initial: 5, description: "总步骤数" },
    completed: { type: "boolean", initial: false, description: "证明是否完成" },
  },
  compare_slider: {
    scrubber: { type: "number", initial: 0.5, description: "分割位置" },
    left_val: { type: "number", initial: 3, description: "左侧值" },
    right_val: { type: "number", initial: 5, description: "右侧值" },
  },
  formula_viz: {
    highlight_part: { type: "number", initial: 0, description: "高亮的公式部分" },
    show_desc: { type: "boolean", initial: true, description: "是否显示描述" },
  },
  step_reveal: {
    step: { type: "number", initial: 1, description: "当前步骤" },
    total_steps: { type: "number", initial: 4, description: "总步骤数" },
    completed: { type: "boolean", initial: false, description: "是否完成" },
  },
  "3b1b_animation": {
    t: { type: "number", initial: 0, description: "动画时间参数" },
    playing: { type: "boolean", initial: false, description: "是否播放中" },
    scale: { type: "number", initial: 1, description: "缩放系数" },
  },
  heatmap: {
    highlight_row: { type: "number", initial: -1, description: "高亮行" },
    highlight_col: { type: "number", initial: -1, description: "高亮列" },
  },
};

function getSchemaForPattern(pattern: ExtendedPatternName): StateSchema {
  if (pattern in CORE_PATTERN_SCHEMAS) {
    return CORE_PATTERN_SCHEMAS[pattern as PatternName];
  }
  return EXTENDED_PATTERN_SCHEMAS[pattern] ?? CORE_PATTERN_SCHEMAS.sandbox;
}

// Combined interactions map
const PATTERN_INTERACTIONS: Record<string, string[]> = {
  sandbox: ["拖动对象感受物理效果", "观察边界约束", "调整重力参数"],
  metaphor: ["拖动实体进行合并", "观察合并结果变化", "理解映射关系"],
  formula_linkage: ["拖动滑块调整参数", "观察图表实时更新", "反向拖动图上控制点"],
  step_gate: ["点击解锁下一步", "观察步骤内容展示", "完成当前步骤验证"],
  comparative: ["拖动分割滑块对比", "观察差异高亮", "调整两侧独立状态"],
  debugging: ["步进执行查看状态", "识别错误位置", "提交修复方案"],
  interactive_function: ["拖动控制点改变曲线", "观察参数与图形联动", "调整系数比较变化"],
  geometry_construction: ["拖动顶点改变几何形状", "观察角度和边长变化", "探索几何性质"],
  bar_model: ["拖动条块调整数量", "观察总量与部分关系", "求解未知量"],
  balance_equation: ["拖动天平两侧物品", "观察天平平衡状态", "求解方程未知数"],
  equivalence_discovery: ["操作分数条等分", "观察等价分数关系", "发现分数规律"],
  multi_representation: ["拖拽配对不同表征", "连接数字图形文字", "建立概念关联"],
  interactive_proof: ["点击展开证明步骤", "逐步推理论证", "完成数学证明"],
  compare_slider: ["拖动滑块对比两种方法", "观察差异变化", "分析方法优劣"],
  formula_viz: ["点击公式各部分", "观察几何含义可视化", "理解公式结构"],
  step_reveal: ["逐步点击揭示内容", "按逻辑顺序理解", "完成全部步骤"],
  "3b1b_animation": ["播放数学动画", "拖动缩放变换", "观察数学对象变化"],
  heatmap: ["点击热力图区域", "观察数据分布", "识别模式规律"],
};

// Combined rationales
const PATTERN_RATIONALES: Record<string, string> = {
  sandbox: "沙盒模式允许学生自由探索参数变化，通过物理模拟直观感受概念。",
  metaphor: "隐喻操作将抽象概念映射为可操作的具象实体，降低认知负担。",
  formula_linkage: "公式联动展示参数与结果的双向关系，培养函数思维。",
  step_gate: "步进门控引导学生按照认知顺序逐步理解，避免一次性信息过载。",
  comparative: "对比模式帮助学生发现规律差异，培养批判性思维。",
  debugging: "过程排错训练学生的计算思维和系统调试能力。",
  interactive_function: "交互函数图像让学生通过拖动控制点直观理解参数与曲线的关系。",
  geometry_construction: "几何构造通过可拖动顶点让学生主动发现几何性质和定理。",
  bar_model: "条形图建模将抽象数量关系转化为可操作的视觉模型，培养建模能力。",
  balance_equation: "天平方程用物理直觉理解代数等式平衡，降低抽象思维门槛。",
  equivalence_discovery: "等价发现让学生通过操作自主发现分数等价关系，培养数感。",
  multi_representation: "多表征配对帮助学生建立不同表征间的联系，深化概念理解。",
  interactive_proof: "交互证明引导学生逐步参与推理，主动构建数学论证。",
  compare_slider: "对比滑块通过空间对比直观展示方法差异，培养分析能力。",
  formula_viz: "公式可视化将符号分区彩色标注，降低公式理解的认知负荷。",
  step_reveal: "分步揭示控制信息呈现节奏，按认知顺序引导学生逐步深入。",
  "3b1b_animation": "3B1B风格动画通过动态变换建立数学直觉，公式与图形联动。",
  heatmap: "热力图通过颜色编码直观呈现数据分布密度，发现模式规律。",
};

/** Select best pattern based on subject, age, and bloom level */
export function selectBestPattern(
  subject: SubjectArea,
  _targetAge: number,
  _bloomLevel: BloomLevel
): ExtendedPatternName {
  const patterns = getPatternsBySubject(subject)
    .filter(p => p.srtcCapability === "fully_supported" && p.srtcPatternName);
  if (patterns.length > 0) {
    return patterns[0].srtcPatternName as ExtendedPatternName;
  }
  return "sandbox";
}

export class MockDesignerAgent implements DesignerAgent {
  async design(plan: LessonPlan): Promise<SceneDesign[]> {
    return plan.cpaTree.map((node) => {
      const pattern = node.interactionHint as ExtendedPatternName;
      const rationale = PATTERN_RATIONALES[pattern] ?? PATTERN_RATIONALES.sandbox;
      const interactions = PATTERN_INTERACTIONS[pattern] ?? PATTERN_INTERACTIONS.sandbox;
      return {
        pattern,
        rationale: `${rationale} 适合${node.level}阶段：${node.objective}`,
        stateSchema: getSchemaForPattern(pattern),
        keyInteractions: interactions,
      };
    });
  }
}
