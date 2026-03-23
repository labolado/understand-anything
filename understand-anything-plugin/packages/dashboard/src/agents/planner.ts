import type { LessonPlan, CPANode, ExtendedPatternName } from "../types/composer";
import { recommendForTopic } from "../data/pattern-library";
import type { SubjectArea } from "../data/pattern-library";

export const PLANNER_PROMPT = `你是CPA教学规划专家。基于新课标和知识图谱，将主题拆解为 具象→图示→抽象 三级CPA目标。
输入：{ topic: string, targetAge: number }
输出：{ topic, gradeLevel, cpaTree: [{ level, objective, interactionHint, prerequisites }], estimatedMinutes }
要求：
- cpaTree 必须包含 Concrete、Pictorial、Abstract 三个节点
- interactionHint 使用 ExtendedPatternName（扩展模式名）
- 根据学龄和主题类型合理推断年级和预计时长
- 根据学科推荐矩阵选择最佳模式
`;

export interface PlannerAgent {
  plan(topic: string, targetAge: number): Promise<LessonPlan>;
}

type SubjectCategory = "math_geometry" | "math_algebra" | "math_arithmetic" | "math_fraction" | "math_stats" | "math_general" | "physics" | "biology" | "cs" | "default";

function detectCategory(topic: string): SubjectCategory {
  // Fine-grained math subtypes
  if (/几何|三角|勾股|角度|面积|周长|圆|正方|长方|平行|垂直|对称/.test(topic)) return "math_geometry";
  if (/方程|函数|一次|二次|代数|未知数|变量|斜率|抛物/.test(topic)) return "math_algebra";
  if (/加法|减法|乘法|除法|算术|运算|口算|竖式|四则/.test(topic)) return "math_arithmetic";
  if (/分数|小数|百分比|比率|比例|等价/.test(topic)) return "math_fraction";
  if (/统计|概率|平均|中位|众数|数据|图表/.test(topic)) return "math_stats";
  if (/数学|数感|数物|CPA/.test(topic)) return "math_general";
  if (/光|声|电|力|重力|热|温度|磁|能量/.test(topic)) return "physics";
  if (/细胞|器官|生态|植物|动物|遗传|进化|生物/.test(topic)) return "biology";
  if (/算法|排序|编程|代码|计算机|数据结构|递归/.test(topic)) return "cs";
  return "default";
}

function categoryToSubject(category: SubjectCategory): SubjectArea {
  if (category.startsWith("math")) return "math";
  if (category === "physics") return "physics";
  if (category === "biology") return "biology";
  if (category === "cs") return "programming";
  return "general";
}

function gradeFromAge(age: number): string {
  if (age <= 7) return "1-2年级";
  if (age <= 9) return "3-4年级";
  if (age <= 11) return "5-6年级";
  if (age <= 13) return "初一-初二";
  return "初三-高中";
}

// Extended pattern mapping by math subtype (Concrete, Pictorial, Abstract)
const CATEGORY_PATTERNS: Record<SubjectCategory, [ExtendedPatternName, ExtendedPatternName, ExtendedPatternName]> = {
  math_geometry:   ["geometry_construction", "formula_viz",         "interactive_proof"],
  math_algebra:    ["balance_equation",      "interactive_function", "step_gate"],
  math_arithmetic: ["bar_model",             "step_reveal",         "formula_linkage"],
  math_fraction:   ["equivalence_discovery", "multi_representation", "formula_linkage"],
  math_stats:      ["sandbox",               "heatmap",             "comparative"],
  math_general:    ["metaphor",              "formula_linkage",     "step_gate"],
  physics:         ["sandbox",               "formula_linkage",     "debugging"],
  biology:         ["metaphor",              "comparative",         "step_gate"],
  cs:              ["debugging",             "step_gate",           "comparative"],
  default:         ["sandbox",               "step_gate",           "formula_linkage"],
};

const OBJECTIVES: Record<SubjectCategory, [string, string, string]> = {
  math_geometry: [
    "通过几何构造直观感知图形性质",
    "用公式可视化理解几何关系",
    "用交互证明推导几何定理",
  ],
  math_algebra: [
    "用天平隐喻感知方程平衡",
    "用交互函数图像直观表达变量关系",
    "用符号推导掌握代数法则",
  ],
  math_arithmetic: [
    "用条形图建模感知数量关系",
    "用分步揭示理解计算过程",
    "用公式联动抽象运算规律",
  ],
  math_fraction: [
    "通过分数条操作发现等价关系",
    "用多表征配对理解分数概念",
    "用公式联动抽象分数运算",
  ],
  math_stats: [
    "通过参数沙盒探索数据规律",
    "用热力图可视化数据分布",
    "用对比分析统计指标",
  ],
  math_general: [
    "用实物操作感知数量关系",
    "用图示直观表达数学关系",
    "用符号与公式抽象表达规律",
  ],
  physics: [
    "通过实验拖动感知物理现象",
    "用图表直观展示物理变量关系",
    "推导物理公式并预测结果",
  ],
  biology: [
    "观察真实生物结构与行为",
    "对比生物特征与分类",
    "理解生物学原理与抽象模型",
  ],
  cs: [
    "观察算法错误现象",
    "逐步追踪算法执行步骤",
    "比较不同算法的效率差异",
  ],
  default: [
    "通过感官体验核心概念",
    "建立直观的图示模型",
    "用抽象语言精确描述规律",
  ],
};

export class MockPlannerAgent implements PlannerAgent {
  async plan(topic: string, targetAge: number): Promise<LessonPlan> {
    const category = detectCategory(topic);
    const patterns = CATEGORY_PATTERNS[category];
    const objectives = OBJECTIVES[category];
    const gradeLevel = gradeFromAge(targetAge);

    // Also consult the recommendation matrix for enrichment
    const subject = categoryToSubject(category);
    const _recommendation = recommendForTopic(topic);
    void subject;
    void _recommendation;

    const levels: Array<"Concrete" | "Pictorial" | "Abstract"> = [
      "Concrete",
      "Pictorial",
      "Abstract",
    ];

    const cpaTree: CPANode[] = levels.map((level, i) => ({
      level,
      objective: `${topic}：${objectives[i]}`,
      interactionHint: patterns[i],
      prerequisites: i === 0 ? [] : [`完成${levels[i - 1]}阶段`],
    }));

    const estimatedMinutes = targetAge <= 9 ? 20 : targetAge <= 12 ? 30 : 40;

    return { topic, gradeLevel, cpaTree, estimatedMinutes };
  }
}
