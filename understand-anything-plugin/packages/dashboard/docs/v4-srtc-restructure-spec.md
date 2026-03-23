# 万物解释器 v4 - SRTC 完整重构方案

> 基于 AI互动教学系统深度研究（P5评分9.2/10）的产品重构方案
> 研究笔记本: ac054ad3-aa7f-4594-bd15-41aed720a61c (khanhkhanh77960)
> NLM 笔记: 万物解释器v4_完整重构方案 (9e550f4d)

## 核心设计决策

**第一性原理**: 建立概率引擎（AI）与确定性边界（前端沙箱）的绝对隔离。
**架构模式**: AI-as-Composer（AI仅输出JSON配置，前端引擎安全渲染）

---

## A. SRTC 场景引擎架构

### 1. JSON Schema 定义（State/Render/Transition/Constraint）

```typescript
// types/srtc.d.ts
export interface SRTCConfig {
  version: "4.0";
  meta: {
    topic: string;
    cognitiveLevel: "Concrete" | "Pictorial" | "Abstract"; // CPA阶段
  };

  // State: 单一事实来源，仅包含纯数值/布尔/字符串
  state: Record<string, number | boolean | string | any[]>;

  // Render: 状态到 SVG/DOM 的纯函数映射
  render_nodes: Array<{
    id: string;
    type: "circle" | "rect" | "path" | "text" | "foreignObject";
    props: Record<string, string | number>;
    bindings: Record<string, string>; // { "x": "$state.obj_x + 10" }
    interactions?: Array<"draggable" | "clickable" | "pinchable">;
  }>;

  // Transition: 状态变更规则
  transitions: Array<{
    event: "onDrag" | "onClick" | "onTimer";
    targetNode: string;
    mutations: Array<{
      key: string;       // state key
      update: string;    // "$state.obj_x = $event.x"
    }>;
  }>;

  // Constraint: 物理/数学绝对边界与视觉反馈后果
  constraints: Array<{
    condition: string;   // "$state.temperature > 100"
    action: "prevent" | "rebound" | "trigger_animation";
    consequence_anim?: string; // "explosion"
    telemetry_tag?: string;    // 隐蔽评估埋点标签
  }>;
}
```

### 2. 架构转型

- v3: 每个场景手写800行代码，逻辑复用率0
- v4: 通用 `<SRTCEngine config={jsonConfig} />` 运行时
  - 安全沙箱解析 bindings/update 中的微型表达式
  - React 19 useMemo 缓存 AST，Zustand subscribe 局部重绘

### 3. AI Composer 管线

```
用户输入主题 → Planner Agent（CPA拆解树）→ Designer Agent（模式匹配）→ Executor Agent（SRTC JSON）→ 沙箱预演 → 前端渲染
```

1. **Input**: 教师/系统输入知识点
2. **Planner Agent**: 基于新课标和知识图谱，拆解为 具象→图示→抽象 三级CPA目标
3. **Designer Agent**: 从6种预设交互模式中选择最匹配模式
4. **Executor Agent**: 严格遵循 SRTC Schema 生成 JSON，沙箱预演 Constraints 防死锁

---

## B. 6种交互模式的 React 组件 API

```typescript
// 1. 参数沙盒 (Parameter Sandbox) - 物理定律、生态系统
interface SandboxProps {
  state: Record<string, number>;
  render_nodes: SRTCNodes[];
  physicsEngine?: "matterjs" | "none";
  onBoundaryHit: (constraintId: string) => void;
}

// 2. 公式-图形联动 (Formula-Graph Linkage) - 代数/统计
interface LinkageProps {
  formulaInput: string; // "$state.a * x + $state.b"
  domain: [number, number];
  syncLatencyMs?: 16; // 必须<16ms双向无缝联动
  colorCoding: Record<string, string>; // 参数与图形颜色严格绑定
}

// 3. 步进门控 (Step-Gate Revelation) - 时间线/推导
interface StepGateProps {
  steps: Array<{
    id: string;
    unlockCondition: string; // 依赖 SRTC Constraints
    content: SRTCNodes[];
  }>;
  onGateUnlocked: (stepId: string) => void;
}

// 4. 对比探索 (Comparative Exploration) - 对照实验
interface ComparativeProps {
  leftState: Record<string, any>;
  rightState: Record<string, any>;
  syncScrubber: boolean; // 中间滑动对比蒙版
}

// 5. 过程排错 (Debugging Exploration) - 算法/循环逻辑
interface DebuggingProps {
  timeline: Array<Record<string, any>>; // 状态历史快照
  errorInjectionIndex: number;          // AI故意设错的节点
  onFixApplied: (isCorrect: boolean) => void;
}

// 6. 隐喻操作 (Metaphorical Manipulation) - 基础数学
interface MetaphorProps {
  entities: Array<{ id: string; val: number }>;
  mergeRule: "add" | "multiply" | "chemical_bond";
  onEntityMerged: (newEntityId: string) => void;
}
```

---

## C. 教学机制

### 1. 苏格拉底引导 + ZPD 熔断状态机

```
S0: Observe  →  静默观察，收集闲置时间与操作轨迹
     ↓ (首次错误/停顿>8s)
S1: Probe    →  AI仅问不答："你观察到X发生了什么变化？"
     ↓ (连续2次错误)
S2: Scaffold →  提供方向："试试把注意力集中在红色的阀门上。"
     ↓ (连续3次错误/高频随机点击)
S3: Bailout  →  【熔断】停止追问，直接展示 Worked Example 解答动画
                 → 随后进入变式题检验
```

### 2. C-P-A 级联实现

AI Prompt 指令核心：
> "输出包含三个连续阶段的 SRTC JSON。
> Concrete 阶段：必须使用 draggable 隐喻组件，将概念转化为真实物体碰撞。不允许阿拉伯数字。
> Pictorial 阶段：转化为结构化图表（Bar Model, 线段图），使用 Formula-Graph Linkage 模式。
> Abstract 阶段：隐藏图示，仅展示纯符号输入框。
> 阶段解锁必须通过 Constraint 校验。"

### 3. Teach-Back 角色反转

- **触发条件**: `step === 'final' && currentScore > 0.8`
- **UI流程**: AI角色变为"困惑表情"，出现录音按钮
- **AI Prompt**:
  > "扮演一个8岁、容易犯错的学生。人类学习者向你解释原理。
  > 1. 验证解释是否包含核心节点
  > 2. 如果缺失关键节点，以学生口吻追问
  > 3. 如果完全正确，表达恍然大悟并结束"

### 4. 隐蔽评估系统

**采集指标**:
- `hesitation_time`: 有效拖拽前鼠标悬停时间
- `trajectory_variance`: 拖拽轨迹直接性（直线距离/实际游走距离）
- `undo_rate`: 连续10秒内撤销/重置频率

**计算公式**:
```
Strategy_Maturity = W1*(1/trajectory_variance) - W2*(undo_rate) - W3*(hesitation_penalty)
```

**反馈路径**: 当 Strategy_Maturity < 0.4 持续1分钟，静默修改 Zustand zpd_level，下次推题降级到 Pictorial/Concrete。

---

## D. 12条设计原则的代码实现

### 1. 限制工作记忆
单屏新概念+控件 ≤ 5-7个。SRTC render_nodes 强制校验数量上限。

### 2. 空间与时间邻近
SVG 内 `<foreignObject>` 嵌入控件，BoundingBox 动态计算使滑块跟随SVG节点。

### 3. 无语言视觉入门
Concrete 阶段 render_nodes 中禁止 type="text"，仅用视觉 affordance 暗示。

### 4. 极端边界鲁棒
`clamp(val, physicsMin, physicsMax)` + 越界动画提示（非报错）。

### 5. 后果即反馈
```typescript
if (constraint.action === 'trigger_animation') {
  rive.play(constraint.consequence_anim); // 'bridge_collapse'
  trackStealthAssessment('productive_failure_experienced');
}
```

### 6. 具身手势映射
见 E.3 手势语义绑定表。

### 7. Wiggle-Me 动态脚手架
```typescript
function useWiggleScaffold(elementRef: RefObject, idleThreshold = 5000) {
  const { lastActionTime } = useTelemetryStore();
  useEffect(() => {
    const timer = setTimeout(() => {
      if (Date.now() - lastActionTime > idleThreshold) {
        elementRef.current?.classList.add('animate-wiggle', 'drop-shadow-glow');
      }
    }, idleThreshold);
    return () => {
      clearTimeout(timer);
      elementRef.current?.classList.remove('animate-wiggle', 'drop-shadow-glow');
    }
  }, [lastActionTime]);
}
```

### 8. 多表征并联
同一概念至少两种表征（图形+符号），一端操作另一端 <100ms 同步联动。

### 9. 有限可错的随从角色
AI角色偶尔犯错，邀请学生纠正，提升胜任感。

### 10. 白帽游戏化
技能树点亮/地图迷雾解锁，禁止积分排行榜。

### 11. 过程外显化
动态 Bar Model/等量天平实时外显解题思维路径。

### 12. 隔离双通道
```typescript
const isSpeaking = useAudioStore(s => s.isPlaying);
<div className={`transition-opacity ${isSpeaking ? 'opacity-30 blur-sm' : 'opacity-100'}`}>
  <ComplexMathFormula />
</div>
```

---

## E. 动效系统 + 手势语义绑定

### 1. 动画 Token 体系

```css
@theme {
  --animate-duration-micro: 150ms;  /* UI点击、状态切换 */
  --animate-duration-macro: 600ms;  /* CPA层级转换、转场 */
  --ease-physics-rebound: cubic-bezier(0.34, 1.56, 0.64, 1);  /* 碰撞反弹 */
  --ease-cognitive-fade: cubic-bezier(0.4, 0, 0.2, 1);        /* 注意力渐变 */
}
```

### 2. 动画技术选择策略

| 场景 | 技术 | 原因 |
|------|------|------|
| UI反馈（Hover/Wiggle/Fade） | CSS Animation/Transitions | 简单高效 |
| 路径形变、CPA几何演变 | SVG animate / Framer Motion | 声明式路径补间 |
| 多体碰撞/重力/粒子（>50节点） | rAF + Matter.js + Canvas | 切断React渲染流，保60FPS |

### 3. 手势语义绑定表

| 用户手势 | 教学语义 | 系统响应 |
|---------|---------|---------|
| 拖拽碰撞 | 合并/加法/化学键合 | 相交检测→吸附合并→physics-rebound |
| 双指划开 | 分离/除法/细胞分裂 | 检测切线→按比例一分为二 |
| 双指捏合 | 宏观/微观尺度转换 | LOD切换（器官→细胞视角） |
| 长按 | 透视/力学分析 | 暂停时间轴→显示隐性属性（受力箭头） |

---

## F. 技术方案

### 1. 文件结构

```
/src
 ├── /core                 # SRTC 核心引擎与安全沙箱
 │    ├── engine.tsx       # <SRTCEngine /> 渲染器
 │    ├── evaluator.ts     # JS-Interpreter 安全沙箱微型计算
 ├── /components
 │    ├── /patterns        # 6大核心交互模式
 │    │    ├── Sandbox.tsx
 │    │    ├── FormulaLinkage.tsx
 │    │    ├── StepGate.tsx
 │    │    ├── Comparative.tsx
 │    │    ├── Debugging.tsx
 │    │    └── Metaphor.tsx
 │    ├── /atoms           # 原子视觉组件
 ├── /agents               # AI Composer 管线
 │    ├── planner.ts       # CPA拆解树
 │    ├── evaluator.ts     # 预飞测试
 ├── /store                # Zustand 全局状态
 │    ├── engine.ts        # 高频：坐标、实时数值
 │    ├── pedagogy.ts      # 中频：ZPD状态机、CPA层级
 │    └── telemetry.ts     # 低频缓冲：交互日志
 ├── /telemetry            # 隐蔽评估
 ├── /audio                # TTS + Sonification
 └── App.tsx
```

### 2. 核心类型定义

```typescript
type CognitiveLevel = "Concrete" | "Pictorial" | "Abstract";

interface TelemetryEvent {
  ts: number;
  action: "drag_start" | "drag_end" | "idle" | "undo";
  targetId: string;
  context: { distance?: number; durationMs?: number };
}

interface ZPDState {
  currentLevel: CognitiveLevel;
  errorStreak: number;
  strategyScore: number;
  activeScaffold: "none" | "wiggle" | "hint" | "worked_example";
}
```

### 3. Zustand Store 三层拆分

- **useEngineStore** (高频): 坐标、实时数值。局部订阅 `useStore(s => s.x)` 或 subscribe 手动改DOM
- **usePedagogyStore** (中频): ZPD状态机、CPA层级、课程进度。驱动大面积UI重构
- **useTelemetryStore** (低频缓冲): 内存数组，防抖每5秒或满50条批量持久化

### 4. TTS 触发策略

- 仅当视觉画面保持静态或单一元素高亮时才播放大段教学音频（多媒体学习理论）
- 听觉映射 (Data Sonification): Web Audio API 将Y轴映射音高、X轴映射声相

---

## G. 验证方案

### 隐蔽评估数据格式

```json
{
  "session_id": "usr-1092-sess",
  "zpd_tier": "Pictorial",
  "events": [
    {
      "time": 1711012345,
      "type": "hesitation",
      "target": "var_slider_k",
      "idle_ms_before_action": 4200
    },
    {
      "time": 1711012350,
      "type": "drag_cancel",
      "delta_dist": 150.2,
      "concept_linked": "slope_intercept"
    }
  ]
}
```

`drag_cancel` 密集出现的概念节点 → 标记为"认知盲区" → 反馈给 Planner Agent 注入强化复习关卡。

### A/B 测试设计

- 对照组: v3 手工线性场景
- 实验组: v4 SRTC + ZPD熔断 + 隐蔽评估
- 指标1: Ghost Effect 流失率（高频随机点击是否被 ZPD Bailout 有效阻断）
- 指标2: 7天远迁移测试（换表象新题验证抽象图式是否建立）
