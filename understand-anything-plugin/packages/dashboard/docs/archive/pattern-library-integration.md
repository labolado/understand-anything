# 任务：将 288 模式参考库整合进 v4 SRTC AI Composer

## 背景

研究文档 `/Users/yee/research/interactive-teaching-deep-study/docs/教学模式参考库_完整版.md` 包含 288 种教学模式（互动108 + 可视化108 + 游戏化72），当前 v4 只实现了 6 个核心模式。需要将这个参考库结构化后接入 AI Composer pipeline。

## 工作目录

`/Users/yee/.claude/plugins/marketplaces/understand-anything/understand-anything-plugin/packages/dashboard`

## 关键约束

- TypeScript 严格模式，零编译错误
- 不破坏现有 6 个模式的功能
- 所有新文件必须被正确 import
- 运行 `npx tsc --noEmit` 验证零错误

---

## Step 1：创建结构化模式注册表 `src/data/pattern-library.ts`

从参考库 markdown 提取核心字段，创建 TypeScript 数据结构：

```typescript
// 模式分类
export type PatternCategory =
  | "assessment"      // 测试评估
  | "fill_construct"  // 填写构建
  | "drag_drop"       // 拖拽操作
  | "sequence_match"  // 排序匹配
  | "dialogue"        // 对话互动
  | "simulation"      // 模拟探索
  | "creation"        // 创作反思
  | "static_graphic"  // 静态图形
  | "animation"       // 动画
  | "interactive_viz" // 交互可视化
  | "data_viz"        // 数据可视化
  | "gamification";   // 游戏化

export type BloomLevel = "remember" | "understand" | "apply" | "analyze" | "evaluate" | "create";

export type SubjectArea = "math" | "physics" | "chemistry" | "biology" | "language" | "programming" | "history" | "data_science" | "general";

// SRTC 可实现性（关键字段！标记哪些模式可以用纯 SVG + state 表达）
export type SRTCCapability =
  | "fully_supported"   // 完全可用 SRTC 表达（拖拽、滑块、点击、动画）
  | "partially_supported" // 部分支持（需要简化，如 3D → 2D 投影）
  | "not_supported";     // 无法用 SRTC（需要语音、视频、AI对话等）

export interface PatternEntry {
  id: string;                    // 如 "interactive_056" (参数沙盒)
  nameEn: string;
  nameCn: string;
  category: PatternCategory;
  coreAction: string;            // 核心交互动作
  subjects: SubjectArea[];       // 适用学科
  bloomLevels: BloomLevel[];     // 认知层次
  srtcCapability: SRTCCapability;
  // 以下仅 fully_supported/partially_supported 模式有
  srtcPatternName?: string;      // 映射到现有 6 个模式之一，或新模式名
  templateHint?: string;         // 给 executor 的模板提示
}

export interface PatternRecommendation {
  subject: SubjectArea;
  interactionPatterns: string[];  // pattern ids
  visualizationPatterns: string[];
  gamificationPatterns: string[];
}
```

**要求**：
- 从参考库提取所有 288 条模式，每条生成一个 `PatternEntry`
- 标注每条的 `srtcCapability`（重要！参考下表判断）
- SRTC 支持判断标准：
  - fully_supported：纯拖拽/点击/滑块/SVG动画即可（如参数沙盒、拖拽排序、交互函数图像、对比滑块等）
  - partially_supported：核心功能可简化实现（如几何构造→简化版、电路模拟→简化版）
  - not_supported：需要 AI 对话、语音、视频、3D 渲染等（如苏格拉底问答、虚拟实验室完整版）
- 同时创建 `SUBJECT_RECOMMENDATIONS` 矩阵（来自参考库"按学科推荐"表格）
- 创建 `COMBINATION_RULES` 五条搭配原则的可编程版本

---

## Step 2：扩展 PatternName 类型

修改 `src/types/composer.ts`：

- 保留原有 6 个 PatternName 不变
- 新增类型 `ExtendedPatternName`，包含所有 `srtcCapability !== "not_supported"` 的模式标识
- 新增 `PatternVariant` 类型：同一个 PatternName 的不同主题变体

```typescript
// 现有 6 个核心 SRTC 模式（不改）
export type PatternName = "sandbox" | "formula_linkage" | "step_gate" | "comparative" | "debugging" | "metaphor";

// 扩展模式（可 SRTC 表达的所有模式）
export type ExtendedPatternName = PatternName
  | "single_choice" | "drag_sort" | "sequence_ordering" | "venn_drag"
  | "timeline_drag" | "anatomy_drag" | "matching" | "fill_blanks"
  | "interactive_function" | "compare_slider" | "layered_diagram"
  | "step_reveal" | "3b1b_animation" | "physics_sim" | "heatmap"
  // ... 其他可 SRTC 实现的模式
  ;
```

---

## Step 3：为 15 个高优先级数学模式创建 SRTC 模板

在 `src/agents/math-templates.ts` 创建数学专用模板构建器。

**优先实现的 15 个模式**（参考库中数学相关且 SRTC fully_supported）：

| # | 模式 | SRTC 实现思路 |
|---|------|-------------|
| 1 | 交互函数图像 (#55) | SVG path 绘制函数曲线，滑块调参数，控制点可拖 |
| 2 | 参数沙盒 (#56) | 已有，增加数学变体（二次函数、三角函数） |
| 3 | 几何构造 (#61) | SVG 线段+圆+角度标注，可拖顶点 |
| 4 | 对比滑块 (#64) | 已有 comparative，增加数学变体 |
| 5 | 交互证明 (#62) | step_gate 变体，逐步展开证明步骤 |
| 6 | 条形图建模 (#85/#106) | 可拖拽条块表示数量关系 |
| 7 | 视觉代数谜题 (#86) | 天平+糖果隐喻求解方程 |
| 8 | 多表征配对 (#88) | 拖拽配对同一概念的不同表征 |
| 9 | 等价发现操作 (#89) | 分数条/数轴操作发现等价分数 |
| 10 | CPA级联关卡 (#81) | 已有 CPACascade，丰富模板 |
| 11 | 公式可视化 (#17 viz) | 公式各部分彩色标注+交互高亮 |
| 12 | 分步揭示 (#41 viz) | step_gate 变体，算法/证明逐步出现 |
| 13 | 3B1B风格动画 (#43 viz) | 数学对象动态变换，公式-图形联动 |
| 14 | 词语拖拽填空 (#26) | 数学术语拖入公式空位 |
| 15 | 步骤排序 (#38) | 拖拽排列证明步骤顺序 |

每个模板构建器函数签名：
```typescript
function buildBarModel(topic: string, params: Record<string, unknown>): TemplateResult
function buildBalanceEquation(topic: string, params: Record<string, unknown>): TemplateResult
// ...
```

每个模板要求：
- 至少 8-15 个 render_nodes（比现有模板丰富得多）
- 有教学标注文字（中文）
- 有颜色编码区分不同概念
- 有合理的交互（drag/click）
- 有约束保护（边界检查）
- 宽高默认 800x500

---

## Step 4：升级 Planner Agent

修改 `src/agents/planner.ts`：

- 导入 pattern-library 的学科推荐矩阵
- `detectCategory()` 增加更细粒度的数学子类型检测（几何/代数/算术/分数/统计）
- `CATEGORY_PATTERNS` 改为查询推荐矩阵，而非硬编码
- CPA 三阶段的 interactionHint 变为 `ExtendedPatternName`

---

## Step 5：升级 Designer Agent

修改 `src/agents/designer.ts`：

- `PATTERN_SCHEMAS` 从硬编码 6 个扩展为从 pattern-library 动态查询
- 为新模式补充 stateSchema、keyInteractions、rationale
- 增加 `selectBestPattern()` 函数，基于主题+学龄+认知层次选择最佳模式

---

## Step 6：升级 Executor Agent

修改 `src/agents/executor.ts`：

- 导入 `src/agents/math-templates.ts` 的模板构建器
- `TEMPLATE_BUILDERS` 扩展为支持 ExtendedPatternName
- 对于尚未有专用模板的模式，fallback 到最接近的 6 个核心模式

---

## Step 7：验证

1. `npx tsc --noEmit` → 零错误
2. 在 ComposerPanel 输入"勾股定理"→ 确认生成的场景使用了几何构造模式而非默认 sandbox
3. 输入"分数加法"→ 确认使用条形图建模或等价发现模式
4. 输入"一次函数"→ 确认使用交互函数图像模式

---

## 参考文件

- 模式参考库源文件：`/Users/yee/research/interactive-teaching-deep-study/docs/教学模式参考库_完整版.md`
- 当前类型定义：`src/types/srtc.ts`, `src/types/composer.ts`
- 当前 Agent 实现：`src/agents/planner.ts`, `src/agents/designer.ts`, `src/agents/executor.ts`
- 当前模式组件：`src/components/patterns/` 下 6 个文件
- SRTC 引擎：`src/core/engine.tsx`, `src/core/evaluator.ts`
- App 入口：`src/App.tsx`
