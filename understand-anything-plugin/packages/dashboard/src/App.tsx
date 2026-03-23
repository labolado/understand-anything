import { useState } from "react";
import { useExploreStore } from "./store";
import TopicPicker from "./components/TopicPicker";
import WhySkyBlue from "./scenes/WhySkyBlue";
import HowComputerWorks from "./scenes/HowComputerWorks";
import HumanBody from "./scenes/HumanBody";
import { SRTCEngine } from "./core/engine";
import type { SRTCConfig } from "./types/srtc";
import demoSkyConfig from "./demo/demo-sky.json";
import FormulaLinkage from "./components/patterns/FormulaLinkage";
import StepGate from "./components/patterns/StepGate";
import { Comparative } from "./components/patterns/Comparative";
import { Debugging } from "./components/patterns/Debugging";
import demoFormulaConfig from "./demo/demo-formula.json";
import demoStepgateConfig from "./demo/demo-stepgate.json";
import demoComparativeRaw from "./demo/demo-comparative.json";
import demoDebuggingRaw from "./demo/demo-debugging.json";
import { Sandbox } from "./components/patterns/Sandbox";
import { Metaphor } from "./components/patterns/Metaphor";
import demoSandboxConfig from "./demo/demo-sandbox.json";
import demoMetaphorRaw from "./demo/demo-metaphor.json";
import { TeachBack } from "./components/pedagogy/TeachBack";
import { CPACascade } from "./components/pedagogy/CPACascade";
import { usePedagogyStore } from "./store/pedagogy";
import DemoTeachBack from "./demo/demo-teachback";
import { ComposerPanel } from "./components/composer/ComposerPanel";
import PythagoreanProof from "./demo/math/PythagoreanProof";
import FractionAddition from "./demo/math/FractionAddition";
import CircleAreaDerivation from "./demo/math/CircleAreaDerivation";
import MultiplicationArea from "./demo/math/MultiplicationArea";
import SineWaveGenerator from "./demo/math/SineWaveGenerator";
import ChickenRabbitCage from "./demo/math/ChickenRabbitCage";

const SCENES = {
  "why-sky-blue": WhySkyBlue,
  "how-computer-works": HowComputerWorks,
  "human-body": HumanBody,
} as const;

type V4Tab = "srtc" | "formula" | "stepgate" | "comparative" | "debugging" | "sandbox" | "metaphor" | "teaching" | "composer" | "math";
type MathDemo = "pythagorean" | "fraction" | "circle" | "multiplication" | "sine" | "chicken_rabbit";
type TeachingSubTab = "cpa" | "teachback" | "zpd";

function ZPDMonitor() {
  const zpd = usePedagogyStore((s) => s.zpd);
  const recordError = usePedagogyStore((s) => s.recordError);
  const recordSuccess = usePedagogyStore((s) => s.recordSuccess);
  const updateStrategyScore = usePedagogyStore((s) => s.updateStrategyScore);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 480, width: "100%" }}>
      <div
        style={{
          background: "rgba(20,20,40,0.95)",
          border: "1px solid rgba(212,165,116,0.25)",
          borderRadius: 16,
          padding: 20,
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        <div style={{ color: "#d4a574", fontSize: 14, fontWeight: 600 }}>ZPD 实时监控</div>

        {/* Phase */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 13 }}>认知阶段</span>
          <span
            style={{
              background: "rgba(108,92,231,0.2)",
              border: "1px solid rgba(108,92,231,0.4)",
              borderRadius: 8,
              padding: "3px 12px",
              color: "#a29bfe",
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            {zpd.currentLevel}
          </span>
        </div>

        {/* Error streak */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 13 }}>错误连击</span>
          <div style={{ display: "flex", gap: 4 }}>
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  background:
                    i < zpd.errorStreak ? "#e17055" : "rgba(255,255,255,0.15)",
                  transition: "background 0.3s",
                }}
              />
            ))}
            <span style={{ color: zpd.errorStreak > 0 ? "#e17055" : "rgba(255,255,255,0.4)", fontSize: 12, marginLeft: 6 }}>
              {zpd.errorStreak}
            </span>
          </div>
        </div>

        {/* Strategy score */}
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 13 }}>策略分数</span>
            <span style={{ color: "rgba(255,255,255,0.8)", fontSize: 13, fontWeight: 600 }}>
              {zpd.strategyScore.toFixed(2)}
            </span>
          </div>
          <div style={{ height: 6, borderRadius: 3, background: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
            <div
              style={{
                height: "100%",
                borderRadius: 3,
                width: `${zpd.strategyScore * 100}%`,
                background: zpd.strategyScore > 0.8
                  ? "#00b894"
                  : zpd.strategyScore > 0.5
                  ? "#fdcb6e"
                  : "#e17055",
                transition: "width 0.4s, background 0.4s",
              }}
            />
          </div>
        </div>

        {/* Scaffold */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 13 }}>脚手架状态</span>
          <span
            style={{
              borderRadius: 8,
              padding: "3px 12px",
              fontSize: 12,
              fontWeight: 600,
              background:
                zpd.activeScaffold === "none"
                  ? "rgba(255,255,255,0.05)"
                  : zpd.activeScaffold === "wiggle"
                  ? "rgba(253,203,110,0.15)"
                  : zpd.activeScaffold === "hint"
                  ? "rgba(108,92,231,0.15)"
                  : "rgba(231,92,92,0.15)",
              color:
                zpd.activeScaffold === "none"
                  ? "rgba(255,255,255,0.3)"
                  : zpd.activeScaffold === "wiggle"
                  ? "#fdcb6e"
                  : zpd.activeScaffold === "hint"
                  ? "#a29bfe"
                  : "#fe9b9b",
            }}
          >
            {zpd.activeScaffold === "none" ? "无" : zpd.activeScaffold}
          </span>
        </div>

        {/* Teach-Back eligible */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 13 }}>Teach-Back 资格</span>
          <span style={{ color: zpd.strategyScore > 0.8 ? "#00b894" : "rgba(255,255,255,0.3)", fontSize: 13 }}>
            {zpd.strategyScore > 0.8 ? "✓ 符合条件" : `需要 strategyScore > 0.8`}
          </span>
        </div>
      </div>

      {/* Controls */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button
          onClick={recordError}
          style={{ padding: "7px 14px", borderRadius: 8, border: "1px solid rgba(231,92,92,0.4)", background: "rgba(231,92,92,0.1)", color: "#fe9b9b", cursor: "pointer", fontSize: 13 }}
        >
          模拟错误
        </button>
        <button
          onClick={recordSuccess}
          style={{ padding: "7px 14px", borderRadius: 8, border: "1px solid rgba(0,184,148,0.4)", background: "rgba(0,184,148,0.1)", color: "#00cec9", cursor: "pointer", fontSize: 13 }}
        >
          模拟正确
        </button>
        <button
          onClick={() => updateStrategyScore(0.9)}
          style={{ padding: "7px 14px", borderRadius: 8, border: "1px solid rgba(108,92,231,0.4)", background: "rgba(108,92,231,0.1)", color: "#a29bfe", cursor: "pointer", fontSize: 13 }}
        >
          策略分 → 0.9
        </button>
        <button
          onClick={() => updateStrategyScore(0.5)}
          style={{ padding: "7px 14px", borderRadius: 8, border: "1px solid rgba(253,203,110,0.4)", background: "rgba(253,203,110,0.1)", color: "#fdcb6e", cursor: "pointer", fontSize: 13 }}
        >
          策略分 → 0.5
        </button>
      </div>
    </div>
  );
}

function TeachingPanel() {
  const [subTab, setSubTab] = useState<TeachingSubTab>("cpa");
  const subTabs: { id: TeachingSubTab; label: string }[] = [
    { id: "cpa", label: "CPA 级联" },
    { id: "teachback", label: "Teach-Back" },
    { id: "zpd", label: "ZPD 监控" },
  ];

  const concreteCfg: SRTCConfig = {
    version: "4.0",
    meta: { topic: "加法交换律", cognitiveLevel: "Concrete" },
    state: { a_x: 120, a_y: 180, b_x: 340, b_y: 180 },
    render_nodes: [
      { id: "a", type: "circle", props: { r: 40, fill: "#e17055", stroke: "none" }, bindings: { cx: "$state.a_x", cy: "$state.a_y" }, interactions: ["draggable"] },
      { id: "b", type: "circle", props: { r: 55, fill: "#00b894", stroke: "none" }, bindings: { cx: "$state.b_x", cy: "$state.b_y" }, interactions: ["draggable"] },
      { id: "label_a", type: "text", props: { text: "3", fill: "white", fontSize: 24, textAnchor: "middle" }, bindings: { x: "$state.a_x", y: "$state.a_y+8" } },
      { id: "label_b", type: "text", props: { text: "5", fill: "white", fontSize: 28, textAnchor: "middle" }, bindings: { x: "$state.b_x", y: "$state.b_y+10" } },
    ],
    transitions: [
      { event: "onDrag", targetNode: "a", mutations: [{ key: "a_x", update: "$state.a_x + $event.dx" }, { key: "a_y", update: "$state.a_y + $event.dy" }] },
      { event: "onDrag", targetNode: "b", mutations: [{ key: "b_x", update: "$state.b_x + $event.dx" }, { key: "b_y", update: "$state.b_y + $event.dy" }] },
    ],
    constraints: [],
  };

  const pictorialCfg: SRTCConfig = {
    version: "4.0",
    meta: { topic: "加法交换律", cognitiveLevel: "Pictorial" },
    state: { bar1_w: 120, bar2_w: 200 },
    render_nodes: [
      { id: "bar1", type: "rect", props: { x: 60, y: 120, height: 60, fill: "#e17055", stroke: "none" }, bindings: { width: "$state.bar1_w" } },
      { id: "bar2", type: "rect", props: { x: 60, y: 220, height: 60, fill: "#00b894", stroke: "none" }, bindings: { width: "$state.bar2_w" } },
      { id: "t1", type: "text", props: { text: "3", fill: "white", fontSize: 20, textAnchor: "middle" }, bindings: { x: "$state.bar1_w/2+60", y: "155" } },
      { id: "t2", type: "text", props: { text: "5", fill: "white", fontSize: 20, textAnchor: "middle" }, bindings: { x: "$state.bar2_w/2+60", y: "255" } },
      { id: "eq", type: "text", props: { text: "3 + 5 = 5 + 3", fill: "#d4a574", fontSize: 22, textAnchor: "middle" }, bindings: { x: "300", y: "340" } },
    ],
    transitions: [],
    constraints: [],
  };

  const abstractCfg: SRTCConfig = {
    version: "4.0",
    meta: { topic: "加法交换律", cognitiveLevel: "Abstract" },
    state: {},
    render_nodes: [],
    transitions: [],
    constraints: [],
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%", gap: 16 }}>
      {/* Sub-tab switcher */}
      <div style={{ display: "flex", gap: 6 }}>
        {subTabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setSubTab(t.id)}
            style={{
              padding: "6px 18px",
              borderRadius: 10,
              border: "1px solid",
              borderColor: subTab === t.id ? "#d4a574" : "rgba(255,255,255,0.12)",
              background: subTab === t.id ? "rgba(212,165,116,0.15)" : "transparent",
              color: subTab === t.id ? "#d4a574" : "rgba(255,255,255,0.5)",
              cursor: "pointer",
              fontSize: 13,
              fontWeight: subTab === t.id ? 600 : 400,
              transition: "all 0.15s",
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === "cpa" && (
        <CPACascade
          concreteConfig={concreteCfg}
          pictorialConfig={pictorialCfg}
          abstractConfig={abstractCfg}
          onStageComplete={(s) => console.log("[CPA] stage complete:", s)}
          width={680}
          height={360}
        />
      )}

      {subTab === "teachback" && <DemoTeachBack />}

      {subTab === "zpd" && <ZPDMonitor />}
    </div>
  );
}

function MathShowcase() {
  const [demo, setDemo] = useState<MathDemo>("chicken_rabbit");
  const demos: { id: MathDemo; label: string; desc: string }[] = [
    { id: "chicken_rabbit", label: "鸡兔同笼", desc: "假设全是鸡，剩下的腿分给兔子，顿悟头脚数量关系" },
    { id: "sine", label: "正弦波发生器", desc: "旋转单位圆上的点，观察正弦波的轨迹生成" },
    { id: "pythagorean", label: "勾股定理", desc: "拖动顶点C，观察 a²+b²=c² 面积关系" },
    { id: "fraction", label: "分数加法", desc: "披萨模型：直观理解同分母分数相加" },
    { id: "circle", label: "圆面积推导", desc: "扇形展开拼成矩形，极限趋近 πr²" },
    { id: "multiplication", label: "乘法面积", desc: "拖动宽高，网格面积 = 宽 × 高" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%", gap: 16 }}>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
        {demos.map((d) => (
          <button key={d.id} onClick={() => setDemo(d.id)}
            style={{
              padding: "6px 16px", borderRadius: 10, border: "1px solid",
              borderColor: demo === d.id ? "#00b894" : "rgba(255,255,255,0.12)",
              background: demo === d.id ? "rgba(0,184,148,0.15)" : "transparent",
              color: demo === d.id ? "#00b894" : "rgba(255,255,255,0.5)",
              cursor: "pointer", fontSize: 13, fontWeight: demo === d.id ? 600 : 400,
              transition: "all 0.15s",
            }}>
            {d.label}
          </button>
        ))}
      </div>
      <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 13, margin: 0 }}>
        {demos.find((d) => d.id === demo)?.desc}
      </p>
      {demo === "chicken_rabbit" && <ChickenRabbitCage />}
      {demo === "sine" && <SineWaveGenerator />}
      {demo === "pythagorean" && <PythagoreanProof />}
      {demo === "fraction" && <FractionAddition />}
      {demo === "circle" && <CircleAreaDerivation />}
      {demo === "multiplication" && <MultiplicationArea />}
    </div>
  );
}

function V4DemoScene({ onBack }: { onBack: () => void }) {
  const [tab, setTab] = useState<V4Tab>("srtc");
  const [stepState, setStepState] = useState<Record<string, unknown>>(
    (demoStepgateConfig as { steps: unknown[]; initialState: Record<string, unknown> }).initialState
  );

  const tabs: { id: V4Tab; label: string }[] = [
    { id: "srtc", label: "SRTC 引擎" },
    { id: "formula", label: "公式联动" },
    { id: "stepgate", label: "步进门控" },
    { id: "comparative", label: "对比探索" },
    { id: "debugging", label: "过程排错" },
    { id: "sandbox", label: "参数沙盒" },
    { id: "metaphor", label: "隐喻操作" },
    { id: "math", label: "📐 经典数学" },
    { id: "teaching", label: "🎓 教学" },
    { id: "composer", label: "🤖 AI 创作" },
  ];

  return (
    <div
      style={{
        height: "100vh",
        width: "100vw",
        background: "#0a0a1a",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "12px 20px",
          background: "rgba(0,0,0,0.5)",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
          display: "flex",
          alignItems: "center",
          gap: 16,
        }}
      >
        <button
          onClick={onBack}
          style={{
            background: "rgba(255,255,255,0.08)",
            border: "1px solid rgba(255,255,255,0.15)",
            color: "white",
            padding: "6px 14px",
            borderRadius: 8,
            cursor: "pointer",
            fontSize: 13,
          }}
        >
          ← 返回
        </button>
        <span style={{ color: "rgba(255,255,255,0.7)", fontSize: 14 }}>
          v4 SRTC 引擎演示
        </span>

        {/* Tab switcher */}
        <div style={{ display: "flex", gap: 6, marginLeft: 16 }}>
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                padding: "5px 14px",
                borderRadius: 8,
                border: "1px solid",
                borderColor: tab === t.id ? "#6c5ce7" : "rgba(255,255,255,0.12)",
                background: tab === t.id ? "rgba(108,92,231,0.2)" : "transparent",
                color: tab === t.id ? "#a29bfe" : "rgba(255,255,255,0.5)",
                cursor: "pointer",
                fontSize: 13,
                fontWeight: tab === t.id ? 600 : 400,
                transition: "all 0.15s",
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <span
          style={{
            marginLeft: "auto",
            fontSize: 12,
            color: "rgba(108,200,255,0.8)",
            background: "rgba(108,200,255,0.1)",
            padding: "3px 10px",
            borderRadius: 12,
          }}
        >
          AI-JSON → SRTC 渲染 ✦
        </span>
      </div>

      {/* Content */}
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          gap: 16,
          overflow: "auto",
          padding: 24,
        }}
      >
        {tab === "srtc" && (
          <>
            <div
              style={{
                borderRadius: 16,
                overflow: "hidden",
                boxShadow: "0 24px 80px rgba(0,0,0,0.6)",
              }}
            >
              <SRTCEngine
                config={demoSkyConfig as SRTCConfig}
                width={800}
                height={500}
              />
            </div>
            <p style={{ color: "rgba(255,255,255,0.45)", fontSize: 13, textAlign: "center" }}>
              拖动三棱镜探索光的散射 · 点击太阳查看彩虹 · 棱镜边界有约束保护
            </p>
          </>
        )}

        {tab === "formula" && (
          <>
            <FormulaLinkage
              formula={(demoFormulaConfig as { formula: string; parameters: Array<{ name: string; min: number; max: number; initial: number; color: string }>; domain: [number, number]; width: number; height: number }).formula}
              parameters={(demoFormulaConfig as { formula: string; parameters: Array<{ name: string; min: number; max: number; initial: number; color: string }>; domain: [number, number]; width: number; height: number }).parameters}
              domain={(demoFormulaConfig as { formula: string; parameters: Array<{ name: string; min: number; max: number; initial: number; color: string }>; domain: [number, number]; width: number; height: number }).domain}
              width={600}
              height={340}
            />
            <p style={{ color: "rgba(255,255,255,0.45)", fontSize: 13, textAlign: "center" }}>
              拖动滑块实时调整斜率(a) 和截距(b) · 拖拽图上控制点反向修改参数
            </p>
          </>
        )}

        {tab === "stepgate" && (
          <>
            <StepGate
              steps={(demoStepgateConfig as { steps: Array<{ id: string; title: string; unlockCondition: string; content: import("./types/srtc").RenderNode[] }>; initialState: Record<string, unknown> }).steps}
              state={stepState}
              onStateChange={setStepState}
              onStepUnlocked={(id) => console.log("[StepGate] unlocked:", id)}
              width={680}
              height={380}
            />
            {/* Step control buttons */}
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <span style={{ color: "rgba(255,255,255,0.4)", fontSize: 13 }}>
                当前步骤: {stepState.step as number}
              </span>
              <button
                onClick={() => setStepState((s) => ({ ...s, step: Math.max(1, (s.step as number) - 1) }))}
                style={{ padding: "6px 16px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.15)", background: "rgba(255,255,255,0.06)", color: "white", cursor: "pointer", fontSize: 13 }}
              >
                ← 上一步
              </button>
              <button
                onClick={() => setStepState((s) => ({ ...s, step: Math.min(3, (s.step as number) + 1) }))}
                style={{ padding: "6px 16px", borderRadius: 8, border: "1px solid rgba(108,92,231,0.5)", background: "rgba(108,92,231,0.15)", color: "#a29bfe", cursor: "pointer", fontSize: 13, fontWeight: 600 }}
              >
                解锁下一步 →
              </button>
            </div>
            <p style={{ color: "rgba(255,255,255,0.45)", fontSize: 13, textAlign: "center" }}>
              点击"解锁下一步"触发步骤解锁动画 · 未解锁内容自动模糊遮罩
            </p>
          </>
        )}

        {tab === "comparative" && (
          <>
            <Comparative
              leftConfig={(demoComparativeRaw as { left: SRTCConfig; right: SRTCConfig }).left}
              rightConfig={(demoComparativeRaw as { left: SRTCConfig; right: SRTCConfig }).right}
              syncScrubber={true}
              diffHighlight={true}
              width={800}
              height={480}
              onDiffDetected={(keys) => console.log("[Comparative] diff keys:", keys)}
            />
            <p style={{ color: "rgba(255,255,255,0.45)", fontSize: 13, textAlign: "center" }}>
              拖动中间分割滑块对比 · 差异参数自动高亮 · 两侧独立状态管理
            </p>
          </>
        )}

        {tab === "debugging" && (
          <>
            <Debugging
              timeline={(demoDebuggingRaw as { timeline: Array<{ label: string; state: Record<string, unknown>; renderNodes: import("./types/srtc").RenderNode[] }>; errorInjectionIndex: number }).timeline}
              errorInjectionIndex={(demoDebuggingRaw as { timeline: unknown[]; errorInjectionIndex: number }).errorInjectionIndex}
              onFixApplied={(ok) => console.log("[Debugging] fix:", ok)}
              width={700}
              height={360}
            />
            <p style={{ color: "rgba(255,255,255,0.45)", fontSize: 13, textAlign: "center" }}>
              播放/步进浏览算法执行 · 错误步骤红色高亮 · 找到错误并提交修正
            </p>
          </>
        )}

        {tab === "sandbox" && (
          <Sandbox
            config={demoSandboxConfig as SRTCConfig}
            physicsEngine="none"
            onBoundaryHit={(id) => console.log("[Sandbox] boundary hit:", id)}
            width={720}
            height={440}
          />
        )}

        {tab === "metaphor" && (
          <Metaphor
            entities={(demoMetaphorRaw as { entities: Array<{ id: string; val: number; label?: string; color?: string }>; mergeRule: "add" | "multiply" | "chemical_bond" }).entities}
            mergeRule={(demoMetaphorRaw as { entities: unknown[]; mergeRule: "add" | "multiply" | "chemical_bond" }).mergeRule}
            onEntityMerged={(e) => console.log("[Metaphor] merged:", e)}
            width={640}
            height={320}
          />
        )}

        {tab === "math" && <MathShowcase />}

        {tab === "teaching" && <TeachingPanel />}

        {tab === "composer" && <ComposerPanel />}
      </div>
    </div>
  );
}

function App() {
  const view = useExploreStore((s) => s.view);
  const currentTopic = useExploreStore((s) => s.currentTopic);
  const backToPicker = useExploreStore((s) => s.backToPicker);
  const [mode, setMode] = useState<"v3" | "v4">("v3");

  // v4 demo directly
  if (mode === "v4") {
    return <V4DemoScene onBack={() => setMode("v3")} />;
  }

  // v3 scene view
  if (view === "scene" && currentTopic) {
    const Scene = SCENES[currentTopic];
    return <Scene />;
  }

  // v3 topic picker with v4 toggle button
  return (
    <div style={{ position: "relative" }}>
      <TopicPicker />
      <button
        onClick={() => setMode("v4")}
        style={{
          position: "fixed",
          bottom: 24,
          right: 24,
          background: "linear-gradient(135deg, #6c5ce7, #a29bfe)",
          border: "none",
          color: "white",
          padding: "10px 20px",
          borderRadius: 14,
          cursor: "pointer",
          fontSize: 13,
          fontWeight: 600,
          boxShadow: "0 8px 24px rgba(108,92,231,0.4)",
          zIndex: 50,
        }}
      >
        ✦ 体验 v4 引擎
      </button>
    </div>
  );
}

export default App;
