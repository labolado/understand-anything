import { useState, useCallback } from "react";
import SceneContainer from "../components/SceneContainer";
import InteractionHint from "../components/InteractionHint";
import { useAnimation } from "../hooks/useAnimation";

const STEPS = [
  {
    narration:
      "你的身体就像一座忙碌的城市——每个器官都是一个部门，24小时不停工作！点击发光的器官看看它们在做什么。",
    hint: "点击器官",
  },
  {
    narration:
      "你的心脏每天跳动10万次，把血液泵到全身每个角落，再收回来。",
    hint: "点击心脏",
  },
  {
    narration:
      "吸气——氧气进来！呼气——废气出去！肺里有3亿个小气泡（肺泡），把氧气送进血液。",
    hint: "按住吸气",
  },
  {
    narration:
      "血液就像快递员，从肺取了氧气，送到全身每个细胞，再把废物带回来处理掉。",
    hint: "点击追踪",
  },
  {
    narration:
      "碰到烫的东西，信号 0.1 秒就传到大脑，大脑立刻命令手缩回来！",
    hint: "点击手指",
  },
  {
    narration:
      "吃下一个苹果会发生什么？牙齿咀嚼→胃消化→营养进入血液→心脏泵送到全身→大脑得到能量→你可以继续思考！",
    hint: "拖动苹果",
  },
];

const ORGANS = [
  { id: "brain", x: 400, y: 65, label: "🧠 大脑", desc: "总指挥部，控制一切" },
  { id: "lung", x: 370, y: 160, label: "🫁 肺", desc: "呼吸，交换氧气" },
  { id: "heart", x: 415, y: 175, label: "❤️ 心脏", desc: "泵送血液的水泵" },
  { id: "stomach", x: 420, y: 240, label: "🫃 胃", desc: "消化食物的搅拌机" },
];

export default function HumanBody() {
  const [step, setStep] = useState(0);
  const [narration, setNarration] = useState(STEPS[0].narration);
  const [time, setTime] = useState(0);
  useAnimation((t) => setTime(t));

  // Step 0: organ click
  const [selectedOrgan, setSelectedOrgan] = useState<string | null>(null);

  // Step 1: heart
  const [heartRate, setHeartRate] = useState(72);
  const [exercising, setExercising] = useState(false);

  // Step 2: breathing
  const [isBreathing, setIsBreathing] = useState(false);

  // Step 3: blood tracking
  const [trackingBlood, setTrackingBlood] = useState(false);
  const [bloodPhase, setBloodPhase] = useState(0);

  // Step 4: nerve signal
  const [nerveTriggered, setNerveTriggered] = useState(false);
  const [nervePhase, setNervePhase] = useState(0);

  // Step 5: apple digestion
  const [applePhase, setApplePhase] = useState(0);

  const handleStepChange = useCallback((s: number) => {
    setStep(s);
    setNarration(STEPS[s].narration);
    setSelectedOrgan(null);
    setHeartRate(72);
    setExercising(false);
    setIsBreathing(false);
    setTrackingBlood(false);
    setBloodPhase(0);
    setNerveTriggered(false);
    setNervePhase(0);
    setApplePhase(0);
  }, []);

  // Heart beat animation
  const heartScale =
    step === 1
      ? 1 + 0.12 * Math.abs(Math.sin((time / (60000 / heartRate)) * Math.PI))
      : 1;

  // Breathing animation
  const lungScale = isBreathing
    ? 1 + 0.15 * Math.sin(time / 500)
    : 1 - 0.05 * Math.sin(time / 1000);

  const pulseGlow = 0.4 + 0.6 * Math.abs(Math.sin(time / 600));

  // Body outline path
  const bodyPath =
    "M400,45 C420,45 435,55 435,75 C435,95 420,105 400,105 C380,105 365,95 365,75 C365,55 380,45 400,45 " + // head
    "M400,105 L400,115 " + // neck
    "M365,130 Q370,120 400,115 Q430,120 435,130 " + // shoulders
    "M365,130 L355,220 L365,220 L370,145 " + // left arm
    "M435,130 L445,220 L435,220 L430,145 " + // right arm
    "M370,130 L375,290 " + // left torso
    "M430,130 L425,290 " + // right torso
    "M375,290 L370,400 L385,400 L395,295 " + // left leg
    "M425,290 L430,400 L415,400 L405,295"; // right leg

  return (
    <SceneContainer
      narration={narration}
      step={step}
      totalSteps={STEPS.length}
      onStepChange={handleStepChange}
    >
      <svg viewBox="0 0 800 500" className="scene-svg">
        <defs>
          <filter id="organGlow">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="veinRed" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ff4444" />
            <stop offset="100%" stopColor="#cc2222" />
          </linearGradient>
          <linearGradient id="veinBlue" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#4444ff" />
            <stop offset="100%" stopColor="#2222cc" />
          </linearGradient>
        </defs>

        {/* Background */}
        <rect width="800" height="500" fill="#0a0f1a" />

        {/* ======================== STEP 0: Body Overview ======================== */}
        {step === 0 && (
          <g>
            {/* Body outline */}
            <path
              d={bodyPath}
              fill="none"
              stroke="rgba(255,255,255,0.3)"
              strokeWidth={2}
              strokeLinecap="round"
            />

            {/* Organs as glowing dots */}
            {ORGANS.map((org) => (
              <g
                key={org.id}
                className="interactive-element"
                style={{ cursor: "pointer" }}
                onClick={() => {
                  setSelectedOrgan(
                    selectedOrgan === org.id ? null : org.id,
                  );
                }}
              >
                <circle
                  cx={org.x}
                  cy={org.y}
                  r={selectedOrgan === org.id ? 18 : 12}
                  fill={
                    org.id === "heart"
                      ? "#ff4444"
                      : org.id === "brain"
                        ? "#aa88ff"
                        : org.id === "lung"
                          ? "#44aaff"
                          : "#44cc44"
                  }
                  opacity={selectedOrgan === org.id ? 0.9 : pulseGlow * 0.7}
                  style={{ transition: "r 0.3s" }}
                />
                <circle
                  cx={org.x}
                  cy={org.y}
                  r={20}
                  fill="none"
                  stroke="rgba(255,255,255,0.2)"
                  strokeWidth={1}
                  opacity={pulseGlow * 0.5}
                />
              </g>
            ))}

            {/* Selected organ info */}
            {selectedOrgan && (() => {
              const org = ORGANS.find((o) => o.id === selectedOrgan)!;
              return (
                <g>
                  <rect
                    x={org.x + 30}
                    y={org.y - 25}
                    width={160}
                    height={50}
                    rx={10}
                    fill="rgba(0,0,0,0.85)"
                    stroke="rgba(255,255,255,0.2)"
                    strokeWidth={1}
                  />
                  <text
                    x={org.x + 40}
                    y={org.y - 5}
                    fontSize="13"
                    fontWeight="bold"
                    fill="white"
                  >
                    {org.label}
                  </text>
                  <text
                    x={org.x + 40}
                    y={org.y + 15}
                    fontSize="11"
                    fill="#aaa"
                  >
                    {org.desc}
                  </text>
                </g>
              );
            })()}

            <InteractionHint text="点击器官" x={500} y={150} />
          </g>
        )}

        {/* ======================== STEP 1: Heart ======================== */}
        {step === 1 && (
          <g>
            <path
              d={bodyPath}
              fill="none"
              stroke="rgba(255,255,255,0.15)"
              strokeWidth={1.5}
            />

            {/* Heart */}
            <g
              transform={`translate(400, 180) scale(${heartScale})`}
              className="interactive-element"
              style={{ cursor: "pointer", transformOrigin: "400px 180px" }}
              onClick={() => {
                setHeartRate((r) => (r >= 150 ? 60 : r + 20));
              }}
            >
              {/* Heart shape using SVG path */}
              <path
                d="M0,-15 C-20,-35 -40,-15 -40,5 C-40,25 -20,40 0,50 C20,40 40,25 40,5 C40,-15 20,-35 0,-15Z"
                fill="#ff3344"
                stroke="#cc2233"
                strokeWidth={2}
              />
              {/* Glow */}
              <path
                d="M0,-15 C-20,-35 -40,-15 -40,5 C-40,25 -20,40 0,50 C20,40 40,25 40,5 C40,-15 20,-35 0,-15Z"
                fill="#ff3344"
                opacity={0.3 * Math.abs(Math.sin((time / (60000 / heartRate)) * Math.PI))}
                transform="scale(1.3)"
              />
            </g>

            {/* BPM counter */}
            <text
              x="500"
              y="180"
              fontSize="18"
              fontWeight="bold"
              fill="#ff4444"
            >
              ❤️ {heartRate} 次/分钟
            </text>

            {/* Blood vessels */}
            {/* Arteries (red, going out) */}
            {[
              { x1: 400, y1: 230, x2: 370, y2: 350 },
              { x1: 400, y1: 230, x2: 430, y2: 350 },
              { x1: 400, y1: 160, x2: 360, y2: 100 },
              { x1: 400, y1: 160, x2: 440, y2: 100 },
            ].map((v, i) => (
              <line
                key={`a${i}`}
                {...v}
                stroke="#ff4444"
                strokeWidth={2}
                opacity={0.5}
              />
            ))}

            {/* Blood cell dots flowing */}
            {Array.from({ length: 8 }, (_, i) => {
              const t = ((time / 15 + i * 200) % 1600) / 1600;
              const route = i % 4;
              const routes = [
                { x1: 400, y1: 230, x2: 370, y2: 350 },
                { x1: 400, y1: 230, x2: 430, y2: 350 },
                { x1: 400, y1: 160, x2: 360, y2: 100 },
                { x1: 400, y1: 160, x2: 440, y2: 100 },
              ];
              const r = routes[route];
              const cx = r.x1 + (r.x2 - r.x1) * t;
              const cy = r.y1 + (r.y2 - r.y1) * t;
              return (
                <circle
                  key={i}
                  cx={cx}
                  cy={cy}
                  r={3}
                  fill={t < 0.5 ? "#ff4444" : "#4444ff"}
                  opacity={0.8}
                />
              );
            })}

            {/* Exercise slider */}
            <foreignObject x="280" y="400" width="240" height="50">
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ color: "#aaa", fontSize: "12px" }}>🚶 休息</span>
                <input
                  type="range"
                  min={60}
                  max={160}
                  value={heartRate}
                  onChange={(e) => setHeartRate(Number(e.target.value))}
                  style={{ flex: 1 }}
                />
                <span style={{ color: "#aaa", fontSize: "12px" }}>🏃 运动</span>
              </div>
            </foreignObject>

            <InteractionHint text="拖动滑块" x={400} y={380} />
          </g>
        )}

        {/* ======================== STEP 2: Lungs ======================== */}
        {step === 2 && (
          <g>
            {/* Lung container - press to breathe */}
            <rect
              width="800"
              height="500"
              fill="transparent"
              style={{ cursor: "pointer" }}
              onPointerDown={() => setIsBreathing(true)}
              onPointerUp={() => setIsBreathing(false)}
              onPointerLeave={() => setIsBreathing(false)}
            />

            {/* Trachea */}
            <line
              x1="400"
              y1="60"
              x2="400"
              y2="140"
              stroke="#cc8866"
              strokeWidth={8}
              strokeLinecap="round"
            />
            {/* Nose */}
            <text x="400" y="50" textAnchor="middle" fontSize="24">
              👃
            </text>

            {/* Left lung */}
            <g
              transform={`translate(340, 220) scale(${lungScale})`}
              style={{ transformOrigin: "340px 220px" }}
            >
              <ellipse
                cx="0"
                cy="0"
                rx="60"
                ry="80"
                fill="rgba(100,180,255,0.3)"
                stroke="#4488cc"
                strokeWidth={2}
              />
              {/* Alveoli */}
              {[
                { x: -20, y: -30 },
                { x: 15, y: -20 },
                { x: -10, y: 10 },
                { x: 20, y: 20 },
                { x: -25, y: 30 },
                { x: 10, y: 40 },
              ].map((a, i) => (
                <circle
                  key={i}
                  cx={a.x}
                  cy={a.y}
                  r={8}
                  fill="rgba(100,200,255,0.2)"
                  stroke="#6699cc"
                  strokeWidth={0.8}
                />
              ))}
            </g>

            {/* Right lung */}
            <g
              transform={`translate(460, 220) scale(${lungScale})`}
              style={{ transformOrigin: "460px 220px" }}
            >
              <ellipse
                cx="0"
                cy="0"
                rx="60"
                ry="80"
                fill="rgba(100,180,255,0.3)"
                stroke="#4488cc"
                strokeWidth={2}
              />
              {[
                { x: -15, y: -25 },
                { x: 20, y: -15 },
                { x: -5, y: 15 },
                { x: 25, y: 25 },
                { x: -20, y: 35 },
                { x: 15, y: 45 },
              ].map((a, i) => (
                <circle
                  key={i}
                  cx={a.x}
                  cy={a.y}
                  r={8}
                  fill="rgba(100,200,255,0.2)"
                  stroke="#6699cc"
                  strokeWidth={0.8}
                />
              ))}
            </g>

            {/* Oxygen molecules flowing in when breathing */}
            {isBreathing &&
              Array.from({ length: 6 }, (_, i) => {
                const progress = ((time / 8 + i * 100) % 600) / 600;
                const targetX = i % 2 === 0 ? 340 : 460;
                const cx = 400 + (targetX - 400) * progress;
                const cy = 60 + progress * 200;
                return (
                  <circle
                    key={i}
                    cx={cx}
                    cy={cy}
                    r={4}
                    fill="#44aaff"
                    opacity={0.8}
                    style={{ pointerEvents: "none" }}
                  />
                );
              })}

            {/* CO2 molecules going out when not breathing */}
            {!isBreathing &&
              Array.from({ length: 4 }, (_, i) => {
                const progress = ((time / 10 + i * 150) % 600) / 600;
                const startX = i % 2 === 0 ? 340 : 460;
                const cx = startX + (400 - startX) * progress;
                const cy = 220 - progress * 200;
                return (
                  <circle
                    key={i}
                    cx={cx}
                    cy={cy}
                    r={3}
                    fill="#999"
                    opacity={0.6 * (1 - progress)}
                    style={{ pointerEvents: "none" }}
                  />
                );
              })}

            {/* Breathing indicator */}
            <text
              x="400"
              y="380"
              textAnchor="middle"
              fontSize="16"
              fill={isBreathing ? "#44aaff" : "#888"}
            >
              {isBreathing ? "吸气中…… 💨" : "松开呼气 😮‍💨"}
            </text>

            <InteractionHint text="按住屏幕吸气" x={400} y="420" />
          </g>
        )}

        {/* ======================== STEP 3: Blood Circulation ======================== */}
        {step === 3 && (
          <g>
            <path
              d={bodyPath}
              fill="none"
              stroke="rgba(255,255,255,0.15)"
              strokeWidth={1.5}
            />

            {/* Blood vessel network */}
            {/* Arteries (red) */}
            <path
              d="M400,180 L400,290 M400,290 L375,380 M400,290 L425,380 M400,160 L365,130 L355,200 M400,160 L435,130 L445,200"
              fill="none"
              stroke="#ff4444"
              strokeWidth={2.5}
              opacity={0.6}
            />
            {/* Veins (blue) */}
            <path
              d="M395,180 L395,285 M395,285 L370,375 M395,285 L420,375 M395,155 L360,125 L350,195 M395,155 L430,125 L440,195"
              fill="none"
              stroke="#4444ff"
              strokeWidth={2}
              opacity={0.4}
            />

            {/* Heart (small) */}
            <circle cx="400" cy="175" r="15" fill="#ff3344" opacity={0.6 + 0.4 * Math.abs(Math.sin(time / 500))} />

            {/* Blood cells flowing */}
            {Array.from({ length: 12 }, (_, i) => {
              const t = ((time / 20 + i * 200) % 2400) / 2400;
              const phase = t * 4;
              let cx = 400, cy = 175;
              if (phase < 1) {
                // Heart down
                cy = 175 + phase * 115;
              } else if (phase < 2) {
                // Down to feet
                const p = phase - 1;
                cx = 400 + (i % 2 === 0 ? -25 : 25) * p;
                cy = 290 + p * 90;
              } else if (phase < 3) {
                // Feet back up (blue)
                const p = phase - 2;
                cx = 400 + (i % 2 === 0 ? -25 : 25) * (1 - p);
                cy = 380 - p * 90;
              } else {
                // Back to heart
                const p = phase - 3;
                cy = 290 - p * 115;
              }
              const isOxy = phase < 2;
              return (
                <circle
                  key={i}
                  cx={cx}
                  cy={cy}
                  r={3}
                  fill={isOxy ? "#ff4444" : "#4444ff"}
                  opacity={0.8}
                />
              );
            })}

            {/* Click to track a single cell */}
            <rect
              width="800"
              height="500"
              fill="transparent"
              className="interactive-element"
              style={{ cursor: "pointer" }}
              onClick={() => {
                setTrackingBlood(true);
                setBloodPhase(0);
                setNarration("追踪一个红血球的旅程……");
                let ph = 0;
                const interval = setInterval(() => {
                  ph++;
                  setBloodPhase(ph);
                  if (ph === 1) setNarration("❤️ 从心脏出发，带着氧气！");
                  if (ph === 2) setNarration("🦶 到达脚趾，送完氧气！");
                  if (ph === 3) setNarration("🔵 变蓝了，带着废物回去……");
                  if (ph === 4) {
                    setNarration("🫁 回到肺部重新充氧，循环完成！");
                    setTrackingBlood(false);
                    clearInterval(interval);
                  }
                }, 1200);
              }}
            />

            {/* Tracked cell highlight */}
            {trackingBlood && (() => {
              const positions = [
                { x: 400, y: 175 },
                { x: 400, y: 350 },
                { x: 400, y: 350 },
                { x: 400, y: 175 },
              ];
              const pos = positions[Math.min(bloodPhase, 3)];
              return (
                <g>
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={8}
                    fill={bloodPhase < 2 ? "#ff4444" : "#4444ff"}
                    opacity={pulseGlow}
                  />
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={15}
                    fill="none"
                    stroke={bloodPhase < 2 ? "#ff4444" : "#4444ff"}
                    strokeWidth={1}
                    opacity={pulseGlow * 0.5}
                  />
                </g>
              );
            })()}

            <InteractionHint text="点击追踪血球" x={550} y={200} />
          </g>
        )}

        {/* ======================== STEP 4: Brain & Nerves ======================== */}
        {step === 4 && (
          <g>
            <path
              d={bodyPath}
              fill="none"
              stroke="rgba(255,255,255,0.15)"
              strokeWidth={1.5}
            />

            {/* Brain */}
            <g transform="translate(400, 65)">
              <ellipse
                cx="0"
                cy="0"
                rx="30"
                ry="22"
                fill="rgba(170,136,255,0.3)"
                stroke="#aa88ff"
                strokeWidth={2}
              />
              {/* Brain folds */}
              <path
                d="M-15,-10 Q0,-20 15,-10 M-20,0 Q0,-8 20,0 M-15,10 Q0,5 15,10"
                fill="none"
                stroke="#aa88ff"
                strokeWidth={1}
                opacity={0.5}
              />
              {nerveTriggered && nervePhase >= 2 && (
                <circle
                  cx="0"
                  cy="0"
                  r="35"
                  fill="#ff4444"
                  opacity={0.3 * pulseGlow}
                />
              )}
            </g>

            {/* Nerve paths */}
            <path
              d="M400,90 L400,130 M400,130 L365,130 L355,200 M400,130 L435,130 L445,200"
              fill="none"
              stroke="#aa88ff"
              strokeWidth={1.5}
              opacity={0.4}
              strokeDasharray="4 3"
            />

            {/* Right hand - clickable */}
            <g
              transform="translate(450, 210)"
              className="interactive-element"
              style={{ cursor: "pointer" }}
              onClick={() => {
                if (nerveTriggered) return;
                setNerveTriggered(true);
                setNervePhase(0);
                let ph = 0;
                const interval = setInterval(() => {
                  ph++;
                  setNervePhase(ph);
                  if (ph === 1) setNarration("⚡ 手指碰到热水！信号飞速传向大脑！");
                  if (ph === 2) setNarration("🧠 大脑收到信号：危险！立即缩手！");
                  if (ph === 3) {
                    setNarration("🖐️ 手缩回来了！全程只用了 0.1 秒！");
                    setTimeout(() => setNerveTriggered(false), 2000);
                    clearInterval(interval);
                  }
                }, 600);
              }}
            >
              <circle cx="0" cy="0" r="10" fill="rgba(255,200,150,0.5)" />
              <text x="0" y="5" textAnchor="middle" fontSize="14">
                🖐️
              </text>
              {/* Hot water */}
              <rect x="-12" y="15" width="24" height="20" rx="3" fill="#ff4444" opacity={0.3} />
              <text x="0" y="32" textAnchor="middle" fontSize="10" fill="#ff8888">
                🔥 热水
              </text>
            </g>

            {/* Nerve signal animation */}
            {nerveTriggered && (
              <>
                {/* Signal from hand to brain */}
                {nervePhase >= 1 && (
                  <circle
                    cx={450 - ((time / 3) % 200) * 0.25}
                    cy={210 - ((time / 3) % 200) * 0.75}
                    r={4}
                    fill="#FFD700"
                    opacity={nervePhase === 1 ? 0.9 : 0}
                    filter="url(#organGlow)"
                  />
                )}
                {/* Signal from brain back to hand */}
                {nervePhase >= 2 && (
                  <circle
                    cx={400 + ((time / 3) % 200) * 0.25}
                    cy={65 + ((time / 3) % 200) * 0.75}
                    r={4}
                    fill="#ff4444"
                    opacity={nervePhase === 2 ? 0.9 : 0}
                    filter="url(#organGlow)"
                  />
                )}
                {/* Hand recoil */}
                {nervePhase >= 3 && (
                  <text
                    x="480"
                    y="195"
                    fontSize="20"
                    opacity={pulseGlow}
                  >
                    😱
                  </text>
                )}
              </>
            )}

            <InteractionHint text="点击手指" x={500} y={240} visible={!nerveTriggered} />
          </g>
        )}

        {/* ======================== STEP 5: Everything Together ======================== */}
        {step === 5 && (
          <g>
            <path
              d={bodyPath}
              fill="none"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth={1.5}
            />

            {/* Organs running together */}
            {/* Heart beating */}
            <circle
              cx="415"
              cy="175"
              r={10 + 2 * Math.abs(Math.sin(time / 500))}
              fill="#ff3344"
              opacity={0.6}
            />
            {/* Lungs breathing */}
            <ellipse
              cx="370"
              cy="160"
              rx={15 + 3 * Math.sin(time / 1200)}
              ry={20 + 4 * Math.sin(time / 1200)}
              fill="rgba(100,180,255,0.2)"
              stroke="#4488cc"
              strokeWidth={1}
            />
            {/* Brain */}
            <circle cx="400" cy="65" r="15" fill="rgba(170,136,255,0.3)" stroke="#aa88ff" strokeWidth={1} />

            {/* Stomach */}
            <ellipse cx="420" cy="240" rx="20" ry="15" fill="rgba(100,200,100,0.2)" stroke="#44cc44" strokeWidth={1} />

            {/* Apple to drag */}
            <g
              className="interactive-element"
              style={{ cursor: "pointer" }}
              onClick={() => {
                if (applePhase > 0) return;
                setApplePhase(1);
                let ph = 1;
                const interval = setInterval(() => {
                  ph++;
                  setApplePhase(ph);
                  if (ph === 1) setNarration("🍎 苹果进嘴巴，牙齿开始咀嚼！");
                  if (ph === 2) setNarration("🫃 进入胃里，开始消化分解！");
                  if (ph === 3) setNarration("🩸 营养进入血液，心脏泵送到全身！");
                  if (ph === 4) setNarration("🧠 大脑得到能量，你可以继续思考！");
                  if (ph === 5) {
                    setNarration("✅ 完整的消化吸收利用过程！你的身体就是这么神奇！");
                    clearInterval(interval);
                  }
                }, 1000);
              }}
            >
              {applePhase === 0 && (
                <>
                  <text x="300" y="110" fontSize="28">🍎</text>
                  <text x="275" y="140" fontSize="11" fill="#aaa">
                    点击苹果
                  </text>
                </>
              )}
            </g>

            {/* Apple journey animation */}
            {applePhase >= 1 && (
              <text
                x="400"
                y={
                  applePhase === 1
                    ? 110
                    : applePhase === 2
                      ? 240
                      : 0
                }
                fontSize="20"
                textAnchor="middle"
                opacity={applePhase <= 2 ? 1 : 0}
              >
                🍎
              </text>
            )}

            {/* Highlight current phase organ */}
            {applePhase === 2 && (
              <ellipse
                cx="420"
                cy="240"
                rx="25"
                ry="20"
                fill="none"
                stroke="#44cc44"
                strokeWidth={2}
                opacity={pulseGlow}
              />
            )}
            {applePhase === 3 && (
              <circle
                cx="415"
                cy="175"
                r="18"
                fill="none"
                stroke="#ff4444"
                strokeWidth={2}
                opacity={pulseGlow}
              />
            )}
            {applePhase === 4 && (
              <circle
                cx="400"
                cy="65"
                r="22"
                fill="none"
                stroke="#aa88ff"
                strokeWidth={2}
                opacity={pulseGlow}
              />
            )}

            {/* Blood cells flowing always */}
            {Array.from({ length: 6 }, (_, i) => {
              const t = ((time / 25 + i * 300) % 1800) / 1800;
              const cy = 175 + Math.sin(t * Math.PI * 2) * 100;
              const cx = 400 + Math.cos(t * Math.PI * 2) * 30;
              return (
                <circle
                  key={i}
                  cx={cx}
                  cy={cy}
                  r={2}
                  fill="#ff4444"
                  opacity={0.6}
                />
              );
            })}

            <InteractionHint text="点击苹果" x={300} y={80} visible={applePhase === 0} />
          </g>
        )}
      </svg>
    </SceneContainer>
  );
}
