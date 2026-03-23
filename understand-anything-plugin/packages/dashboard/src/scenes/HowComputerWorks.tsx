import { useState, useCallback, useMemo } from "react";
import SceneContainer from "../components/SceneContainer";
import InteractionHint from "../components/InteractionHint";
import { useAnimation } from "../hooks/useAnimation";

const STEPS = [
  {
    narration: "电脑一切的秘密，从一个简单的开关开始——开和关。",
    hint: "点击开关",
  },
  {
    narration: "电脑怎么用0和1表示字母呢？试试自己翻译！",
    hint: "点击灯泡",
  },
  {
    narration: "CPU就像电脑的大脑，每秒能做几十亿次计算！",
    hint: "点击键盘",
  },
  {
    narration:
      "内存像你的书桌——东西随手就能拿到，但关机就清空了。硬盘像书柜——拿东西慢一点，但永远不会丢。",
    hint: "拖拽文件",
  },
  {
    narration:
      "当你打开一个APP，硬盘里的程序先被搬到内存，然后CPU一条一条地执行指令，结果显示在屏幕上！",
    hint: "点击APP",
  },
];

export default function HowComputerWorks() {
  const [step, setStep] = useState(0);
  const [narration, setNarration] = useState(STEPS[0].narration);
  const [time, setTime] = useState(0);
  useAnimation((t) => setTime(t));

  // Step 0: switch
  const [switchOn, setSwitchOn] = useState(false);

  // Step 1: 8 binary bulbs
  const [bulbs, setBulbs] = useState([0, 1, 0, 0, 0, 0, 0, 1]); // 'A' = 65

  // Step 2: key pressed → signal flow
  const [keyPressed, setKeyPressed] = useState(false);
  const [signalProgress, setSignalProgress] = useState(0);

  // Step 3: file drag
  const [fileDragTarget, setFileDragTarget] = useState<
    "none" | "memory" | "disk"
  >("none");
  const [fileStoredMemory, setFileStoredMemory] = useState(false);
  const [fileStoredDisk, setFileStoredDisk] = useState(false);

  // Step 4: app launch
  const [appLaunched, setAppLaunched] = useState(false);
  const [appPhase, setAppPhase] = useState(0); // 0-3 phases

  const handleStepChange = useCallback((s: number) => {
    setStep(s);
    setNarration(STEPS[s].narration);
    setSwitchOn(false);
    setBulbs([0, 1, 0, 0, 0, 0, 0, 1]);
    setKeyPressed(false);
    setSignalProgress(0);
    setFileDragTarget("none");
    setFileStoredMemory(false);
    setFileStoredDisk(false);
    setAppLaunched(false);
    setAppPhase(0);
  }, []);

  // Binary value to character
  const binaryValue = bulbs.reduce((acc, b, i) => acc + b * Math.pow(2, 7 - i), 0);
  const binaryChar = binaryValue >= 32 && binaryValue <= 126 ? String.fromCharCode(binaryValue) : "?";

  // Signal animation for step 2
  const pulseOpacity = 0.5 + 0.5 * Math.sin(time / 300);

  return (
    <SceneContainer
      narration={narration}
      step={step}
      totalSteps={STEPS.length}
      onStepChange={handleStepChange}
    >
      <svg viewBox="0 0 800 500" className="scene-svg">
        <defs>
          <radialGradient id="cpuGlow">
            <stop offset="0%" stopColor="#00ff88" stopOpacity={0.6} />
            <stop offset="100%" stopColor="#00ff88" stopOpacity={0} />
          </radialGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* ======================== STEP 0: Switch ======================== */}
        {step === 0 && (
          <g>
            <rect width="800" height="500" fill="#0d1117" />

            {/* Big switch */}
            <g
              transform="translate(400, 230)"
              className="interactive-element"
              style={{ cursor: "pointer" }}
              onClick={() => {
                const next = !switchOn;
                setSwitchOn(next);
                setNarration(
                  next
                    ? "开=1，关=0。电脑用的所有信息，都是用0和1组成的！"
                    : STEPS[0].narration,
                );
              }}
            >
              {/* Switch base */}
              <rect
                x="-40"
                y="-60"
                width="80"
                height="120"
                rx="15"
                fill={switchOn ? "#1a3a1a" : "#2a1a1a"}
                stroke={switchOn ? "#00ff88" : "#555"}
                strokeWidth={2}
              />
              {/* Switch handle */}
              <rect
                x="-25"
                y={switchOn ? -50 : 0}
                width="50"
                height="45"
                rx="8"
                fill={switchOn ? "#00ff88" : "#666"}
                style={{ transition: "all 0.2s ease" }}
              />
              {/* Label */}
              <text
                x="0"
                y={switchOn ? -25 : 25}
                textAnchor="middle"
                fill={switchOn ? "#000" : "#ccc"}
                fontSize="20"
                fontWeight="bold"
                style={{ transition: "all 0.2s", pointerEvents: "none" }}
              >
                {switchOn ? "ON" : "OFF"}
              </text>
            </g>

            {/* Lightbulb */}
            <g transform="translate(400, 100)">
              <circle
                cx="0"
                cy="0"
                r="30"
                fill={switchOn ? "#FFD700" : "#333"}
                opacity={switchOn ? pulseOpacity * 0.5 + 0.5 : 1}
                style={{ transition: "fill 0.3s" }}
              />
              {switchOn && (
                <circle
                  cx="0"
                  cy="0"
                  r="45"
                  fill="#FFD700"
                  opacity={0.15}
                />
              )}
              <text
                x="0"
                y="8"
                textAnchor="middle"
                fontSize="24"
                fill={switchOn ? "#000" : "#666"}
              >
                💡
              </text>
            </g>

            {/* Binary display */}
            <text
              x="400"
              y="380"
              textAnchor="middle"
              fontSize="64"
              fontWeight="bold"
              fill={switchOn ? "#00ff88" : "#ff4444"}
              fontFamily="monospace"
            >
              {switchOn ? "1" : "0"}
            </text>

            <InteractionHint text="点击开关" x={400} y={360} visible={!switchOn} />
          </g>
        )}

        {/* ======================== STEP 1: Binary Translation ======================== */}
        {step === 1 && (
          <g>
            <rect width="800" height="500" fill="#0d1117" />

            {/* Letter display */}
            <text
              x="400"
              y="100"
              textAnchor="middle"
              fontSize="72"
              fontWeight="bold"
              fill="#00ff88"
              fontFamily="monospace"
            >
              {binaryChar}
            </text>
            <text
              x="400"
              y="130"
              textAnchor="middle"
              fontSize="14"
              fill="#888"
            >
              ASCII: {binaryValue}
            </text>

            {/* 8 bulbs */}
            {bulbs.map((b, i) => (
              <g
                key={i}
                transform={`translate(${200 + i * 55}, 230)`}
                className="interactive-element"
                style={{ cursor: "pointer" }}
                onClick={() => {
                  const next = [...bulbs];
                  next[i] = next[i] ? 0 : 1;
                  setBulbs(next);
                }}
              >
                {/* Bulb */}
                <circle
                  cx="0"
                  cy="0"
                  r="20"
                  fill={b ? "#FFD700" : "#2a2a2a"}
                  stroke={b ? "#FFaa00" : "#444"}
                  strokeWidth={2}
                  style={{ transition: "all 0.2s" }}
                />
                {b === 1 && (
                  <circle cx="0" cy="0" r="28" fill="#FFD700" opacity={0.15} />
                )}
                {/* Bit label */}
                <text
                  x="0"
                  y="7"
                  textAnchor="middle"
                  fontSize="18"
                  fontWeight="bold"
                  fill={b ? "#000" : "#888"}
                  style={{ pointerEvents: "none" }}
                >
                  {b}
                </text>
                {/* Position label */}
                <text
                  x="0"
                  y="45"
                  textAnchor="middle"
                  fontSize="10"
                  fill="#666"
                >
                  第{i + 1}位
                </text>
              </g>
            ))}

            {/* Hint */}
            <text
              x="400"
              y="340"
              textAnchor="middle"
              fontSize="13"
              fill="#aaa"
            >
              提示：试试打开第1和第7个开关 → 字母A（01000001）
            </text>

            <InteractionHint text="点击灯泡" x={400} y={170} />
          </g>
        )}

        {/* ======================== STEP 2: CPU ======================== */}
        {step === 2 && (
          <g>
            <rect width="800" height="500" fill="#0d1117" />

            {/* Computer outline */}
            <rect
              x="150"
              y="30"
              width="500"
              height="350"
              rx="15"
              fill="none"
              stroke="#333"
              strokeWidth={2}
              strokeDasharray="8 4"
            />

            {/* Screen */}
            <rect
              x="200"
              y="50"
              width="400"
              height="120"
              rx="8"
              fill="#111"
              stroke="#444"
              strokeWidth={1.5}
            />
            {keyPressed && (
              <text
                x="400"
                y="120"
                textAnchor="middle"
                fontSize="36"
                fill="#00ff88"
                fontFamily="monospace"
                opacity={signalProgress > 80 ? 1 : 0}
                style={{ transition: "opacity 0.3s" }}
              >
                A
              </text>
            )}

            {/* CPU */}
            <g transform="translate(400, 260)">
              <rect
                x="-35"
                y="-35"
                width="70"
                height="70"
                rx="6"
                fill="#1a3a2a"
                stroke="#00ff88"
                strokeWidth={2}
              />
              {keyPressed && (
                <circle
                  cx="0"
                  cy="0"
                  r="45"
                  fill="url(#cpuGlow)"
                  opacity={signalProgress > 30 && signalProgress < 70 ? pulseOpacity : 0}
                />
              )}
              <text
                x="0"
                y="7"
                textAnchor="middle"
                fontSize="14"
                fontWeight="bold"
                fill="#00ff88"
              >
                CPU
              </text>
            </g>

            {/* Keyboard */}
            <g transform="translate(400, 420)">
              {[-2, -1, 0, 1, 2].map((i) => (
                <rect
                  key={i}
                  x={i * 35 - 15}
                  y="-12"
                  width="30"
                  height="24"
                  rx="4"
                  fill={
                    i === 0 && keyPressed ? "#00ff88" : "#2a2a2a"
                  }
                  stroke="#555"
                  strokeWidth={1}
                  className="interactive-element"
                  style={{ cursor: "pointer" }}
                  onClick={() => {
                    if (keyPressed) return;
                    setKeyPressed(true);
                    // Animate signal flow
                    let p = 0;
                    const interval = setInterval(() => {
                      p += 2;
                      setSignalProgress(p);
                      if (p >= 100) clearInterval(interval);
                    }, 30);
                  }}
                />
              ))}
              <text
                x="0"
                y="5"
                textAnchor="middle"
                fontSize="11"
                fill={keyPressed ? "#000" : "#888"}
                style={{ pointerEvents: "none" }}
              >
                A
              </text>
            </g>

            {/* Signal flow dots */}
            {keyPressed && (
              <>
                {/* Keyboard to CPU */}
                {signalProgress > 0 && signalProgress <= 50 && (
                  <circle
                    cx="400"
                    cy={420 - (signalProgress / 50) * 160}
                    r="5"
                    fill="#00ff88"
                    filter="url(#glow)"
                  />
                )}
                {/* CPU to Screen */}
                {signalProgress > 50 && (
                  <circle
                    cx="400"
                    cy={260 - ((signalProgress - 50) / 50) * 150}
                    r="5"
                    fill="#00ff88"
                    filter="url(#glow)"
                  />
                )}
              </>
            )}

            {/* Wire paths */}
            <line
              x1="400"
              y1="408"
              x2="400"
              y2="295"
              stroke="#333"
              strokeWidth={1.5}
              strokeDasharray="4 3"
            />
            <line
              x1="400"
              y1="225"
              x2="400"
              y2="170"
              stroke="#333"
              strokeWidth={1.5}
              strokeDasharray="4 3"
            />

            <InteractionHint text="点击键盘" x={400} y={450} visible={!keyPressed} />
          </g>
        )}

        {/* ======================== STEP 3: Memory & Disk ======================== */}
        {step === 3 && (
          <g>
            <rect width="800" height="500" fill="#0d1117" />

            {/* Memory (fast) */}
            <g transform="translate(250, 200)">
              <rect
                x="-80"
                y="-50"
                width="160"
                height="100"
                rx="8"
                fill={fileStoredMemory ? "#1a3a2a" : "#1a1a2a"}
                stroke={fileStoredMemory ? "#00ff88" : "#4488ff"}
                strokeWidth={2}
              />
              <text
                x="0"
                y="-20"
                textAnchor="middle"
                fontSize="14"
                fontWeight="bold"
                fill="#4488ff"
              >
                内存 (RAM)
              </text>
              <text
                x="0"
                y="5"
                textAnchor="middle"
                fontSize="11"
                fill="#888"
              >
                📚 书桌 — 快但断电就清空
              </text>
              {/* Memory slots */}
              {Array.from({ length: 8 }, (_, i) => (
                <rect
                  key={i}
                  x={-70 + i * 18}
                  y={20}
                  width={14}
                  height={20}
                  rx={2}
                  fill={
                    fileStoredMemory && i < 3
                      ? "#00ff88"
                      : "#222"
                  }
                  stroke="#444"
                  strokeWidth={0.5}
                  opacity={
                    fileStoredMemory && i < 3
                      ? pulseOpacity * 0.5 + 0.5
                      : 1
                  }
                />
              ))}

              {/* Drop zone */}
              <rect
                x="-80"
                y="-50"
                width="160"
                height="100"
                rx="8"
                fill="transparent"
                className="interactive-element"
                style={{ cursor: "pointer" }}
                onClick={() => {
                  setFileStoredMemory(true);
                  setNarration("嗖！文件瞬间存入内存！速度超快！");
                }}
              />
            </g>

            {/* Hard Drive (slow) */}
            <g transform="translate(550, 200)">
              <rect
                x="-80"
                y="-50"
                width="160"
                height="100"
                rx="8"
                fill={fileStoredDisk ? "#2a2a1a" : "#1a1a2a"}
                stroke={fileStoredDisk ? "#FFaa00" : "#ff8844"}
                strokeWidth={2}
              />
              <text
                x="0"
                y="-20"
                textAnchor="middle"
                fontSize="14"
                fontWeight="bold"
                fill="#ff8844"
              >
                硬盘 (SSD)
              </text>
              <text
                x="0"
                y="5"
                textAnchor="middle"
                fontSize="11"
                fill="#888"
              >
                🗄️ 书柜 — 慢但永远不丢
              </text>
              {/* Disk platters */}
              <ellipse
                cx="0"
                cy="30"
                rx="30"
                ry="10"
                fill="none"
                stroke={fileStoredDisk ? "#FFaa00" : "#444"}
                strokeWidth={1}
              />
              <ellipse
                cx="0"
                cy="35"
                rx="30"
                ry="10"
                fill="none"
                stroke={fileStoredDisk ? "#FFaa00" : "#444"}
                strokeWidth={1}
                opacity={0.5}
              />

              <rect
                x="-80"
                y="-50"
                width="160"
                height="100"
                rx="8"
                fill="transparent"
                className="interactive-element"
                style={{ cursor: "pointer" }}
                onClick={() => {
                  setFileStoredDisk(true);
                  setNarration("文件慢慢存入硬盘……但关机也不会丢失！");
                }}
              />
            </g>

            {/* File icons */}
            <g transform="translate(400, 380)">
              <rect
                x="-25"
                y="-20"
                width="50"
                height="40"
                rx="5"
                fill="#2a2a3a"
                stroke="#888"
                strokeWidth={1}
              />
              <text
                x="0"
                y="6"
                textAnchor="middle"
                fontSize="20"
              >
                📄
              </text>
              <text
                x="0"
                y="40"
                textAnchor="middle"
                fontSize="11"
                fill="#aaa"
              >
                点击上方的内存或硬盘来存储文件
              </text>
            </g>

            <InteractionHint text="点击存储" x={400} y={120} />
          </g>
        )}

        {/* ======================== STEP 4: Program Execution ======================== */}
        {step === 4 && (
          <g>
            <rect width="800" height="500" fill="#0d1117" />

            {/* Computer layout */}
            <rect
              x="100"
              y="20"
              width="600"
              height="400"
              rx="15"
              fill="none"
              stroke="#333"
              strokeWidth={2}
              strokeDasharray="6 4"
            />

            {/* Screen */}
            <rect
              x="250"
              y="35"
              width="300"
              height="100"
              rx="8"
              fill="#111"
              stroke="#444"
              strokeWidth={1.5}
            />
            {/* APP icon on screen */}
            <g
              transform="translate(400, 85)"
              className="interactive-element"
              style={{ cursor: "pointer" }}
              onClick={() => {
                if (appLaunched) return;
                setAppLaunched(true);
                // Phase animation
                let phase = 0;
                const interval = setInterval(() => {
                  phase++;
                  setAppPhase(phase);
                  if (phase === 1)
                    setNarration("📀 从硬盘读取程序……");
                  if (phase === 2)
                    setNarration("💾 加载到内存中……");
                  if (phase === 3)
                    setNarration("⚡ CPU执行指令……");
                  if (phase === 4) {
                    setNarration("✅ 程序启动完成！显示在屏幕上！");
                    clearInterval(interval);
                  }
                }, 800);
              }}
            >
              <rect
                x="-20"
                y="-20"
                width="40"
                height="40"
                rx="8"
                fill={appLaunched && appPhase >= 4 ? "#00ff88" : "#3344aa"}
              />
              <text
                x="0"
                y="7"
                textAnchor="middle"
                fontSize="18"
                style={{ pointerEvents: "none" }}
              >
                📱
              </text>
            </g>

            {/* Hard Drive */}
            <g transform="translate(200, 300)">
              <rect
                x="-50"
                y="-25"
                width="100"
                height="50"
                rx="6"
                fill="#1a1a2a"
                stroke={appPhase >= 1 ? "#FFaa00" : "#555"}
                strokeWidth={appPhase === 1 ? 2.5 : 1.5}
              />
              <text x="0" y="5" textAnchor="middle" fontSize="11" fill="#ff8844">
                硬盘
              </text>
            </g>

            {/* Memory */}
            <g transform="translate(400, 300)">
              <rect
                x="-50"
                y="-25"
                width="100"
                height="50"
                rx="6"
                fill="#1a1a2a"
                stroke={appPhase >= 2 ? "#4488ff" : "#555"}
                strokeWidth={appPhase === 2 ? 2.5 : 1.5}
              />
              <text x="0" y="5" textAnchor="middle" fontSize="11" fill="#4488ff">
                内存
              </text>
            </g>

            {/* CPU */}
            <g transform="translate(600, 300)">
              <rect
                x="-40"
                y="-30"
                width="80"
                height="60"
                rx="6"
                fill="#1a3a2a"
                stroke={appPhase >= 3 ? "#00ff88" : "#555"}
                strokeWidth={appPhase === 3 ? 2.5 : 1.5}
              />
              <text x="0" y="5" textAnchor="middle" fontSize="11" fill="#00ff88">
                CPU
              </text>
            </g>

            {/* Flow arrows */}
            <line
              x1="250"
              y1="300"
              x2="350"
              y2="300"
              stroke={appPhase >= 1 ? "#FFaa00" : "#333"}
              strokeWidth={2}
              markerEnd="url(#arrow)"
            />
            <line
              x1="450"
              y1="300"
              x2="555"
              y2="300"
              stroke={appPhase >= 2 ? "#4488ff" : "#333"}
              strokeWidth={2}
            />
            <line
              x1="600"
              y1="270"
              x2="600"
              y2="140"
              stroke={appPhase >= 3 ? "#00ff88" : "#333"}
              strokeWidth={2}
            />
            <line
              x1="600"
              y1="140"
              x2="550"
              y2="100"
              stroke={appPhase >= 3 ? "#00ff88" : "#333"}
              strokeWidth={2}
            />

            {/* Signal dot */}
            {appLaunched && appPhase >= 1 && appPhase < 4 && (
              <circle
                cx={
                  appPhase === 1
                    ? 250 + ((time / 5) % 100)
                    : appPhase === 2
                      ? 450 + ((time / 5) % 100)
                      : 600
                }
                cy={appPhase === 3 ? 300 - ((time / 5) % 160) : 300}
                r="5"
                fill={
                  appPhase === 1
                    ? "#FFaa00"
                    : appPhase === 2
                      ? "#4488ff"
                      : "#00ff88"
                }
                filter="url(#glow)"
              />
            )}

            <InteractionHint
              text="点击APP"
              x={400}
              y={55}
              visible={!appLaunched}
            />
          </g>
        )}
      </svg>
    </SceneContainer>
  );
}
