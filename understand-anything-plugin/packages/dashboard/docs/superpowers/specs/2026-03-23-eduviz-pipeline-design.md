# EduViz Pipeline — 教学可视化生成管线

## 概述

一个三阶段管线，将 NotebookLM 的研究内容转化为交互式教学可视化组件：

```
语义脚本（NLM/人类编写） → 可插拔代码生成器（AI） → 本地预览（viewer + dashboard）
```

核心设计原则：**每层只做一件事，层间用文件通信，生成器可替换。**

## 1. 语义脚本 Schema (EduViz Scene Descriptor)

### 定位

给 NLM（或人类）编写的**教学设计规格书**。不描述"怎么画"，只描述"教什么、怎么教"。

### 格式

```json
{
  "eduviz": "1.0",
  "meta": {
    "topic": "等差数列求和（高斯求和法）",
    "subject": "math",
    "audience": "小学高年级",
    "aha_moment": "首尾配对，每对和相同，总和 = 对数 × 每对的和"
  },
  "variables": [
    {
      "name": "n",
      "label": "数列长度",
      "type": "integer",
      "range": [3, 12],
      "default": 6
    }
  ],
  "visual_elements": [
    {
      "id": "number_bars",
      "type": "bar-series",
      "description": "1到n的递增柱状图，每根柱子高度正比于数值"
    },
    {
      "id": "pair_highlight",
      "type": "highlight-group",
      "description": "首尾配对时，两根柱子用相同颜色高亮"
    },
    {
      "id": "formula_display",
      "type": "formula",
      "description": "实时显示 n×(n+1)/2 的计算过程和结果"
    }
  ],
  "teaching_flow": [
    {
      "phase": "setup",
      "label": "展示数列",
      "description": "显示1到n的所有数字柱状图，标注每个数值"
    },
    {
      "phase": "interact",
      "label": "首尾配对",
      "trigger": "button_click",
      "description": "每次点击，将第i个和第(n+1-i)个柱子配对，高亮并标注和为n+1。逐步进行，有明确的过程感。"
    },
    {
      "phase": "reveal",
      "label": "公式揭示",
      "description": "所有配对完成后，显示 n/2 对 × (n+1) = n(n+1)/2，验证等式成立"
    }
  ],
  "interactions": [
    {
      "type": "slider",
      "target": "n",
      "description": "拖动滑块改变数列长度，重置配对过程"
    },
    {
      "type": "button",
      "label": "下一步配对",
      "action": "advance_phase"
    },
    {
      "type": "button",
      "label": "重置",
      "action": "reset"
    }
  ],
  "style_hints": {
    "theme": "dark",
    "palette": ["#6c5ce7", "#d4a574", "#e17055", "#00b894", "#56c8ea"],
    "emphasis": "animation_on_pair"
  }
}
```

### Schema 字段说明

| 字段 | 必填 | 说明 |
|------|------|------|
| `eduviz` | 是 | 版本号，固定 "1.0" |
| `meta.topic` | 是 | 主题名称 |
| `meta.subject` | 是 | 学科：math / physics / chemistry / biology / programming / general |
| `meta.audience` | 是 | 目标受众的认知水平描述 |
| `meta.aha_moment` | 是 | 期望的顿悟时刻，一句话 |
| `variables` | 否 | 用户可调节的参数 |
| `visual_elements` | 是 | 场景中需要的视觉元素，用自然语言描述 |
| `teaching_flow` | 是 | 教学步骤序列，phase 为 setup / interact / reveal |
| `interactions` | 是 | 用户交互方式 |
| `style_hints` | 否 | 样式偏好提示 |

### 设计要点

- **字段值以自然语言为主**：description 字段是给 AI 代码生成器看的指令，NLM 只需用清晰的教学语言描述即可
- **不包含任何坐标、SVG、CSS**：这些由代码生成器决定
- **variables 是唯一的结构化数据**：类型和范围必须精确，因为会影响生成代码的边界检查
- **visual_elements.type 是建议性的**：生成器可以自由选择具体实现方式

### 常用 visual_elements 类型参考

| type | 适用场景 | 示例 |
|------|----------|------|
| `bar-series` | 数值对比、序列 | 等差数列柱状图 |
| `coordinate` | 函数图像 | y=ax+b 的图 |
| `shape-group` | 几何图形 | 三角形、矩形拼接 |
| `icon-array` | 计数、分组 | 鸡兔同笼的动物阵列 |
| `formula` | 数学公式显示 | 实时计算结果 |
| `number-line` | 数轴 | 分数加法 |
| `tree` | 层级结构 | 递归、分支 |
| `timeline` | 步骤序列 | 算法步骤 |
| `particle-system` | 物理模拟 | 分子运动、力的作用 |
| `circuit` | 电路 | 串并联 |
| `highlight-group` | 配对、分组高亮 | 首尾配对 |
| `annotation` | 标注、箭头、说明文字 | 辅助理解 |

## 2. 可插拔代码生成器

### 接口定义

输入：EduViz Scene Descriptor JSON 文件路径
输出：React + SVG 单文件组件 (.tsx)

### 生成器适配器

| 生成器 | 优势 | 劣势 | 成本 |
|--------|------|------|------|
| **Claude Code** | 代码质量最高，有 math-visualization 模板 | token 消耗 | 高 |
| **NLM** | 零额外成本（已在研究流程中），可外部辅助 iterate | 需要 tsc 验证循环辅助 | 免费 |
| **Gemini** | 长上下文，便宜 | 需要额外集成 | 中 |
| **Kimi** | 中文理解好，便宜 | 代码能力待验证 | 低 |

### 生成器调用约定

每个生成器是一个 shell 脚本或函数，签名统一：

```bash
# 输入：场景描述 JSON
# 输出：写入目标 .tsx 文件
eduviz-generate --engine claude --input scene.json --output Component.tsx
eduviz-generate --engine nlm --input scene.json --output Component.tsx
```

### Claude 生成器实现要点

1. 读取 scene.json
2. 将 meta + variables + teaching_flow + interactions 填入 `math-visualization.md` 模板的占位符
3. 调用 Claude 生成 React+SVG 组件
4. 写入输出文件
5. 可选：TypeScript 类型检查验证

### NLM 生成器实现要点

1. 将 scene.json + 代码模板参考文档上传为 NLM 源
2. 用精确 prompt 让 NLM 生成 React 代码
3. 提取代码块，写入输出文件
4. 进入 **tsc 验证循环**（见下文）

### tsc 验证循环（所有生成器通用）

所有生成器输出代码后，都经过同一个验证循环。对 NLM 尤其关键（免费 iterate）。

```
┌──────────────┐
│ 生成器输出    │
│ Component.tsx │
└──────┬───────┘
       ▼
┌──────────────┐     ┌─────────────────────────────┐
│ npx tsc      │────→│ 编译通过？                    │
│ --noEmit     │     │  ├─ 是 → 写入最终文件，结束    │
│              │     │  └─ 否 → 提取错误信息          │
└──────────────┘     └──────────┬──────────────────┘
                               ▼
                     ┌─────────────────────────────┐
                     │ 将错误反馈给生成器            │
                     │                             │
                     │ Claude: 直接在对话中修复      │
                     │ NLM: nlm ask "编译报错:       │
                     │   {errors}，请修复并输出       │
                     │   完整代码"                   │
                     │ Gemini/Kimi: 类似 NLM        │
                     └──────────┬──────────────────┘
                               ▼
                     ┌─────────────────────────────┐
                     │ 提取修复后的代码              │
                     │ 回到 tsc 检查                │
                     │                             │
                     │ 最多 3 轮，超过则标记为       │
                     │ "需要人工介入" 并保留最后版本  │
                     └─────────────────────────────┘
```

**NLM iterate 示例（shell 伪代码）：**

```bash
#!/bin/bash
MAX_ROUNDS=3
INPUT="$1"    # scene.json
OUTPUT="$2"   # Component.tsx
NOTEBOOK="$3" # NLM notebook ID
ACCOUNT="$4"  # NLM account

# 第一轮：生成
nlm --account "$ACCOUNT" ask "根据以下场景描述生成 React+SVG 组件...$(cat $INPUT)" \
  --notebook "$NOTEBOOK" > /tmp/nlm-raw.txt
extract_code_block /tmp/nlm-raw.txt > "$OUTPUT"

# 验证循环
for round in $(seq 1 $MAX_ROUNDS); do
  errors=$(npx tsc --noEmit "$OUTPUT" 2>&1)
  if [ $? -eq 0 ]; then
    echo "✅ 编译通过 (第 ${round} 轮)"
    exit 0
  fi

  echo "⚠️ 第 ${round} 轮编译失败，反馈给 NLM..."
  nlm --account "$ACCOUNT" ask "上一轮代码有以下编译错误，请修复并输出完整代码：
${errors}" \
    --notebook "$NOTEBOOK" > /tmp/nlm-raw.txt
  extract_code_block /tmp/nlm-raw.txt > "$OUTPUT"
done

echo "❌ ${MAX_ROUNDS} 轮后仍未通过，需人工介入"
exit 1
```

**关键设计决策：**
- 最多 3 轮：NLM 如果 3 轮修不好，说明问题超出其能力，避免无限循环
- 对话上下文保持：NLM 的 `ask` 在同一个 conversation 中，它能看到之前的代码和错误
- 错误信息完整传递：把 tsc 输出原样发给 NLM，不做裁剪
- 可选扩展：除了 tsc，还可以加浏览器渲染截图对比（P3 阶段）

## 3. 本地预览器

### 3a. 独立 HTML 查看器 (eduviz-viewer.html)

单个 HTML 文件，内嵌：
- React 18 (UMD CDN)
- TypeScript 编译 (Babel standalone)
- 暗色主题 CSS

**使用方式：**
```bash
# 方式1：命令行
eduviz-preview Component.tsx

# 方式2：浏览器拖入
open eduviz-viewer.html
# 然后拖入 .tsx 文件

# 方式3：URL参数
open "eduviz-viewer.html?file=./GaussSum.tsx"
```

**功能：**
- 文件拖入 / URL 参数加载 .tsx
- Babel 实时编译 TSX → JS
- 渲染到全屏暗色容器
- 错误边界 + 编译错误显示
- 热重载：监听文件变更（通过 fetch polling 或手动刷新）

### 3b. Dashboard 集成

在现有 dashboard 的 V4 demo 列表中添加一个 "EduViz" 入口：
- 扫描 `public/eduviz/` 目录下的 .json 场景文件
- 列出可用场景
- 选择后调用生成器（或直接加载已生成的 .tsx）

**这是后续工作，不在 v1 范围内。**

## 4. NLM 参考文档

上传到 NotebookLM 的源文档，教 NLM 如何输出 EduViz Scene Descriptor。

内容包括：
- Schema 完整说明
- 3-5 个不同学科的示例（数学、物理、生物各一个）
- 常见错误和修正
- 质量检查清单

## 5. 编排 Skill (eduviz)

### 触发词
"生成可视化"、"eduviz"、"/eduviz"

### 工作流

```
用户: "为分数加法生成一个可视化"
  ↓
Skill 判断是否有现成的 scene.json
  ├─ 有 → 直接调用生成器
  └─ 没有 → 生成 scene.json（Claude 或引导用户在 NLM 中生成）
  ↓
调用生成器 (默认 Claude，可指定 --engine nlm)
  ↓
输出 .tsx 文件
  ↓
自动打开预览器
```

### 批量模式

```bash
# Auto Research 输出一批 scene.json 后
eduviz-batch ./scenes/ --engine claude --output ./components/
```

## 6. 文件结构

```
eduviz/
├── schema/
│   └── eduviz-scene-v1.schema.json    # JSON Schema 定义
├── nlm-reference/
│   └── eduviz-guide-for-nlm.md        # 上传到 NLM 的参考文档
├── generators/
│   ├── claude.sh                       # Claude 生成器
│   ├── nlm.sh                          # NLM 生成器
│   └── template.md                     # 传给 Claude 的代码生成模板
├── viewer/
│   └── eduviz-viewer.html              # 独立预览器
├── examples/
│   ├── gauss-sum.json                  # 等差数列求和
│   ├── chicken-rabbit.json             # 鸡兔同笼
│   └── fraction-addition.json          # 分数加法
└── SKILL.md                            # Skill 定义
```

## 7. 实施优先级

| 阶段 | 交付物 | 依赖 |
|------|--------|------|
| **P0** | Schema 定义 + 3个示例 JSON | 无 |
| **P0** | NLM 参考文档 + 上传测试 | Schema |
| **P1** | Claude 生成器 | Schema |
| **P1** | 独立 HTML 查看器 | 无 |
| **P2** | NLM 生成器（测试 NLM 直接写代码的能力） | Schema |
| **P2** | eduviz skill | 生成器 + 查看器 |
| **P3** | Dashboard 集成 | 查看器 |
| **P3** | 其他 AI 生成器（Gemini/Kimi） | 生成器接口 |

## 8. 成功标准

1. NLM 能在只有参考文档的情况下，为任意数学/科学主题输出合法的 EduViz Scene JSON（>80% 首次合格率）
2. Claude 生成器能从 scene.json 一次性生成可运行的 React 组件（>90% 首次编译通过）
3. 独立查看器可以在 2 秒内加载并渲染任何生成的组件
4. 端到端：从 NLM 到预览，5 分钟内完成一个新主题
