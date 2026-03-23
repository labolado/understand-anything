import { useState, useCallback, useMemo, useRef, useEffect } from "react";
import SceneContainer from "../components/SceneContainer";
import InteractionHint from "../components/InteractionHint";
import { useAnimation } from "../hooks/useAnimation";

const STEPS = [
  {
    narration: "太阳发出的光看起来是白色的，但它其实藏着一个秘密……",
    hint: "点击光束",
  },
  {
    narration: "试试把三棱镜拖到光束上，看看会发生什么！",
    hint: "拖动三棱镜",
  },
  {
    narration:
      "当阳光进入大气层，蓝色光波短，容易被空气分子弹来弹去，洒满整个天空！",
    hint: "悬停分子",
  },
  {
    narration:
      "蓝色光被散射到天空的每个角落，所以你从任何方向看，天都是蓝的！",
    hint: "点击天空",
  },
  {
    narration: "试试拖动太阳到地平线，看看天空会变成什么颜色？",
    hint: "拖动滑块",
  },
  {
    narration:
      "你知道吗？火星的天空是粉红色的！因为火星大气里有很多铁锈色的尘埃。",
    hint: "点击切换",
  },
];

// Rainbow colors for prism decomposition
const RAINBOW = [
  "#ff0000",
  "#ff7700",
  "#ffff00",
  "#00ff00",
  "#0088ff",
  "#4400ff",
  "#8800ff",
];

export default function WhySkyBlue() {
  const [step, setStep] = useState(0);
  const [narration, setNarration] = useState(STEPS[0].narration);

  // Step 1: beam clicked
  const [beamClicked, setBeamClicked] = useState(false);

  // Step 2: prism drag
  const [prismPos, setPrismPos] = useState({ x: 600, y: 180 });
  const [prismOnBeam, setPrismOnBeam] = useState(false);
  const prismDragging = useRef(false);
  const prismOffset = useRef({ x: 0, y: 0 });

  // Step 3: molecule hover
  const [hoveredMol, setHoveredMol] = useState<number | null>(null);

  // Step 4: sky click
  const [skyClickPos, setSkyClickPos] = useState<{
    x: number;
    y: number;
  } | null>(null);

  // Step 5: sunset slider
  const [sunAngle, setSunAngle] = useState(0); // 0=top, 1=horizon

  // Step 6: planet view
  const [planetView, setPlanetView] = useState<"earth" | "mars">("earth");

  // Animation time
  const [time, setTime] = useState(0);
  useAnimation((t) => setTime(t));

  // Molecules positions (fixed random-ish)
  const molecules = useMemo(
    () => [
      { x: 280, y: 250 },
      { x: 350, y: 220 },
      { x: 420, y: 260 },
      { x: 310, y: 300 },
      { x: 380, y: 290 },
      { x: 450, y: 230 },
      { x: 340, y: 340 },
      { x: 400, y: 310 },
      { x: 260, y: 310 },
      { x: 470, y: 280 },
      { x: 300, y: 270 },
      { x: 430, y: 240 },
    ],
    [],
  );

  // Step change handler
  const handleStepChange = useCallback(
    (s: number) => {
      setStep(s);
      setNarration(STEPS[s].narration);
      // Reset step-specific state
      if (s !== 1) setPrismOnBeam(false);
      if (s !== 3) setSkyClickPos(null);
      if (s === 1) setPrismPos({ x: 600, y: 180 });
      if (s === 4) setSunAngle(0);
    },
    [],
  );

  // Prism drag handlers
  const handlePrismDown = useCallback(
    (e: React.PointerEvent) => {
      e.preventDefault();
      const svg = (e.target as Element).closest("svg");
      if (!svg) return;
      (e.target as Element).setPointerCapture(e.pointerId);
      prismDragging.current = true;
      const rect = svg.getBoundingClientRect();
      prismOffset.current = {
        x: e.clientX - rect.left - prismPos.x,
        y: e.clientY - rect.top - prismPos.y,
      };
    },
    [prismPos],
  );

  const handlePrismMove = useCallback(
    (e: React.PointerEvent) => {
      if (!prismDragging.current) return;
      const svg = (e.target as Element).closest("svg");
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const nx = e.clientX - rect.left - prismOffset.current.x;
      const ny = e.clientY - rect.top - prismOffset.current.y;
      setPrismPos({ x: nx, y: ny });

      // Check if prism is on the beam path (~x:250-400, y:~160-200)
      if (nx > 220 && nx < 420 && ny > 140 && ny < 220) {
        if (!prismOnBeam) {
          setPrismOnBeam(true);
          setNarration("白光其实是由红橙黄绿蓝靛紫七种颜色组成的！");
        }
      } else {
        if (prismOnBeam) {
          setPrismOnBeam(false);
          setNarration(STEPS[1].narration);
        }
      }
    },
    [prismOnBeam],
  );

  const handlePrismUp = useCallback(() => {
    prismDragging.current = false;
  }, []);

  // Scattered light particles for step 3
  const scatterParticles = useMemo(() => {
    const particles: { x: number; y: number; angle: number; color: string }[] =
      [];
    molecules.forEach((m) => {
      for (let i = 0; i < 4; i++) {
        particles.push({
          x: m.x,
          y: m.y,
          angle: (Math.PI * 2 * i) / 4 + Math.random() * 0.5,
          color: i < 3 ? "#4488ff" : "#8844ff",
        });
      }
    });
    return particles;
  }, [molecules]);

  // Sunset sky color interpolation
  const getSkyColor = (angle: number) => {
    if (angle < 0.3) return `hsl(210, 80%, ${60 - angle * 50}%)`;
    if (angle < 0.6) return `hsl(${210 - (angle - 0.3) * 500}, 80%, 40%)`;
    if (angle < 0.8) return `hsl(${60 - (angle - 0.6) * 200}, 90%, 45%)`;
    return `hsl(${20 - (angle - 0.8) * 50}, 85%, 35%)`;
  };

  // Beam flicker for step 1
  const beamOpacity = beamClicked
    ? 0.5 + 0.5 * Math.sin(time / 150)
    : 0.8 + 0.2 * Math.sin(time / 500);

  // Pulsing glow cycle
  const pulseScale = 1 + 0.08 * Math.sin(time / 400);

  return (
    <SceneContainer
      narration={narration}
      step={step}
      totalSteps={STEPS.length}
      onStepChange={handleStepChange}
    >
      <svg
        viewBox="0 0 800 500"
        className="scene-svg"
        onPointerMove={step === 1 ? handlePrismMove : undefined}
        onPointerUp={step === 1 ? handlePrismUp : undefined}
      >
        <defs>
          {/* Sun glow gradient */}
          <radialGradient id="sunGlow">
            <stop offset="0%" stopColor="#fff7a0" />
            <stop offset="40%" stopColor="#ffd700" />
            <stop offset="100%" stopColor="#ff880000" />
          </radialGradient>
          {/* Atmosphere gradient */}
          <linearGradient id="atmoGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(100,180,255,0.05)" />
            <stop offset="100%" stopColor="rgba(100,180,255,0.25)" />
          </linearGradient>
          {/* Blue sky fill */}
          <linearGradient id="blueSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#87CEEB" />
            <stop offset="100%" stopColor="#4A90D9" />
          </linearGradient>
          {/* Mars sky */}
          <linearGradient id="marsSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d4886b" />
            <stop offset="100%" stopColor="#c27050" />
          </linearGradient>
        </defs>

        {/* ======================== STEP 0: Sunlight Departure ======================== */}
        {step === 0 && (
          <g>
            {/* Dark sky */}
            <rect width="800" height="500" fill="#1a1a2e" />

            {/* Ground */}
            <ellipse cx="400" cy="520" rx="500" ry="80" fill="#2d5a27" />

            {/* Sun */}
            <circle cx="400" cy="60" r="45" fill="url(#sunGlow)" />
            <circle cx="400" cy="60" r="25" fill="#FFD700" />
            {/* Sun rays */}
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line
                key={deg}
                x1={400 + 30 * Math.cos((deg * Math.PI) / 180)}
                y1={60 + 30 * Math.sin((deg * Math.PI) / 180)}
                x2={400 + 55 * Math.cos((deg * Math.PI) / 180)}
                y2={60 + 55 * Math.sin((deg * Math.PI) / 180)}
                stroke="#FFD700"
                strokeWidth={2}
                strokeLinecap="round"
                opacity={0.6 + 0.4 * Math.sin(time / 300 + deg)}
              />
            ))}

            {/* Light beam */}
            <line
              x1="400"
              y1="90"
              x2="400"
              y2="430"
              stroke="white"
              strokeWidth={beamClicked ? 6 : 4}
              opacity={beamOpacity}
              className="interactive-element"
              style={{ cursor: "pointer" }}
              onClick={() => {
                setBeamClicked(true);
                setNarration("我不只是白色哦！我藏着彩虹的所有颜色！");
                setTimeout(
                  () => setNarration(STEPS[0].narration),
                  2500,
                );
              }}
            />
            {/* Light beam glow */}
            <line
              x1="400"
              y1="90"
              x2="400"
              y2="430"
              stroke="white"
              strokeWidth={12}
              opacity={beamOpacity * 0.15}
              style={{ pointerEvents: "none" }}
            />

            {/* Person */}
            <g transform="translate(400, 420)">
              <circle cx="0" cy="-20" r="8" fill="#ffd5b0" />
              <line
                x1="0"
                y1="-12"
                x2="0"
                y2="10"
                stroke="#555"
                strokeWidth={3}
                strokeLinecap="round"
              />
              <line
                x1="0"
                y1="10"
                x2="-8"
                y2="25"
                stroke="#555"
                strokeWidth={2}
                strokeLinecap="round"
              />
              <line
                x1="0"
                y1="10"
                x2="8"
                y2="25"
                stroke="#555"
                strokeWidth={2}
                strokeLinecap="round"
              />
            </g>

            {/* Hint */}
            <InteractionHint text="点击光束" x={440} y={250} visible={!beamClicked} />
          </g>
        )}

        {/* ======================== STEP 1: Rainbow Secret (Prism) ======================== */}
        {step === 1 && (
          <g>
            <rect width="800" height="500" fill="#1a1a2e" />
            <ellipse cx="400" cy="520" rx="500" ry="80" fill="#2d5a27" />

            {/* Sun */}
            <circle cx="400" cy="60" r="25" fill="#FFD700" />

            {/* Light beam before prism */}
            <line
              x1="400"
              y1="85"
              x2={prismOnBeam ? prismPos.x : 400}
              y2={prismOnBeam ? prismPos.y - 20 : 430}
              stroke="white"
              strokeWidth={4}
              opacity={0.8}
            />

            {/* Rainbow when prism is on beam */}
            {prismOnBeam &&
              RAINBOW.map((color, i) => {
                const angle = ((i - 3) * 8 * Math.PI) / 180;
                const startX = prismPos.x;
                const startY = prismPos.y + 25;
                const endX = startX + Math.sin(angle) * 250;
                const endY = startY + Math.cos(angle) * 250;
                return (
                  <line
                    key={color}
                    x1={startX}
                    y1={startY}
                    x2={endX}
                    y2={endY}
                    stroke={color}
                    strokeWidth={3}
                    opacity={0.8}
                  />
                );
              })}

            {/* Prism (draggable triangle) */}
            <g
              transform={`translate(${prismPos.x}, ${prismPos.y})`}
              className="interactive-element"
              style={{ cursor: "grab" }}
              onPointerDown={handlePrismDown}
            >
              {/* Glow pulse */}
              <polygon
                points="-25,25 25,25 0,-20"
                fill="none"
                stroke="rgba(255,255,255,0.3)"
                strokeWidth={3}
                style={{
                  transform: `scale(${pulseScale})`,
                  transformOrigin: "0 5px",
                }}
              />
              <polygon
                points="-22,22 22,22 0,-17"
                fill="rgba(200,220,255,0.3)"
                stroke="rgba(200,230,255,0.8)"
                strokeWidth={2}
                strokeLinejoin="round"
              />
              {/* Glass shine */}
              <line
                x1="-5"
                y1="-5"
                x2="5"
                y2="10"
                stroke="rgba(255,255,255,0.5)"
                strokeWidth={1.5}
                strokeLinecap="round"
              />
            </g>

            <InteractionHint
              text="拖动三棱镜"
              x={prismPos.x}
              y={prismPos.y - 40}
              visible={!prismOnBeam}
            />
          </g>
        )}

        {/* ======================== STEP 2: Atmosphere Scattering ======================== */}
        {step === 2 && (
          <g>
            <rect width="800" height="500" fill="#1a1a2e" />
            {/* Atmosphere layer */}
            <rect
              x="0"
              y="150"
              width="800"
              height="280"
              fill="url(#atmoGrad)"
            />
            <ellipse cx="400" cy="520" rx="500" ry="80" fill="#2d5a27" />

            {/* Sun */}
            <circle cx="400" cy="50" r="25" fill="#FFD700" />

            {/* Incoming white beam */}
            <line
              x1="400"
              y1="75"
              x2="400"
              y2="150"
              stroke="white"
              strokeWidth={4}
              opacity={0.8}
            />

            {/* Red/yellow beams passing through */}
            <line
              x1="400"
              y1="150"
              x2="400"
              y2="440"
              stroke="#FFaa33"
              strokeWidth={3}
              opacity={0.5}
            />
            <line
              x1="400"
              y1="150"
              x2="405"
              y2="440"
              stroke="#FF4444"
              strokeWidth={2}
              opacity={0.4}
            />

            {/* Molecules */}
            {molecules.map((m, i) => (
              <g key={i}>
                <circle
                  cx={m.x}
                  cy={m.y}
                  r={hoveredMol === i ? 8 : 5}
                  fill="#6699ff"
                  opacity={0.7}
                  className="interactive-element"
                  style={{ cursor: "pointer", transition: "r 0.2s" }}
                  onPointerEnter={() => setHoveredMol(i)}
                  onPointerLeave={() => setHoveredMol(null)}
                />
                {/* Scattering effect from each molecule */}
                {[0, 1, 2, 3].map((j) => {
                  const angle = (Math.PI * 2 * j) / 4 + i * 0.5;
                  const dist =
                    15 + 20 * Math.abs(Math.sin(time / 800 + i * 0.7 + j));
                  return (
                    <circle
                      key={j}
                      cx={m.x + Math.cos(angle) * dist}
                      cy={m.y + Math.sin(angle) * dist}
                      r={2}
                      fill="#4488ff"
                      opacity={
                        0.6 * Math.abs(Math.sin(time / 600 + i + j * 0.3))
                      }
                      style={{ pointerEvents: "none" }}
                    />
                  );
                })}
              </g>
            ))}

            {/* Hover zoom view */}
            {hoveredMol !== null && (
              <g
                transform={`translate(${molecules[hoveredMol].x + 40}, ${molecules[hoveredMol].y - 40})`}
              >
                <rect
                  x={-60}
                  y={-45}
                  width={120}
                  height={90}
                  rx={10}
                  fill="rgba(0,0,0,0.85)"
                  stroke="#4488ff"
                  strokeWidth={1.5}
                />
                {/* Micro animation: photon hitting molecule */}
                <circle cx={-20} cy={0} r={6} fill="#6699ff" opacity={0.8} />
                {/* Incoming photon */}
                <circle
                  cx={-20 - 25 + ((time / 10) % 30)}
                  cy={0}
                  r={3}
                  fill="#4488ff"
                  opacity={((time / 10) % 30) < 25 ? 0.9 : 0}
                />
                {/* Scattered photons */}
                {[0, 1, 2, 3].map((k) => {
                  const phase = ((time / 10) % 30) > 20 ? ((time / 10) % 30 - 20) * 3 : 0;
                  const a = (Math.PI * 2 * k) / 4 + 0.3;
                  return (
                    <circle
                      key={k}
                      cx={-20 + Math.cos(a) * phase}
                      cy={Math.sin(a) * phase}
                      r={2}
                      fill="#4488ff"
                      opacity={phase > 0 ? 0.8 : 0}
                    />
                  );
                })}
                <text
                  x={0}
                  y={32}
                  textAnchor="middle"
                  fill="white"
                  fontSize={10}
                >
                  光子碰撞散射
                </text>
              </g>
            )}

            <InteractionHint text="悬停在分子上" x={500} y={200} />
          </g>
        )}

        {/* ======================== STEP 3: Blue Sky ======================== */}
        {step === 3 && (
          <g>
            {/* Blue sky background */}
            <rect width="800" height="430" fill="url(#blueSky)" />
            <ellipse cx="400" cy="520" rx="500" ry="100" fill="#2d5a27" />

            {/* Sun */}
            <circle cx="400" cy="60" r="30" fill="#FFD700" />
            <circle cx="400" cy="60" r="45" fill="#FFD700" opacity={0.15} />

            {/* Scattered blue particles drifting across sky */}
            {Array.from({ length: 20 }, (_, i) => {
              const bx =
                (i * 41 + ((time / 20) % 800) + i * 37) % 800;
              const by = 80 + (i * 23) % 300;
              return (
                <circle
                  key={i}
                  cx={bx}
                  cy={by}
                  r={2 + (i % 3)}
                  fill="#88bbff"
                  opacity={0.3 + 0.2 * Math.sin(time / 500 + i)}
                  style={{ pointerEvents: "none" }}
                />
              );
            })}

            {/* Person */}
            <g transform="translate(400, 400)">
              <circle cx="0" cy="-20" r="8" fill="#ffd5b0" />
              <line
                x1="0"
                y1="-12"
                x2="0"
                y2="10"
                stroke="#555"
                strokeWidth={3}
                strokeLinecap="round"
              />
              <line
                x1="0"
                y1="10"
                x2="-8"
                y2="25"
                stroke="#555"
                strokeWidth={2}
                strokeLinecap="round"
              />
              <line
                x1="0"
                y1="10"
                x2="8"
                y2="25"
                stroke="#555"
                strokeWidth={2}
                strokeLinecap="round"
              />
              {/* Wow bubble */}
              <g>
                <ellipse
                  cx="25"
                  cy="-35"
                  rx="20"
                  ry="14"
                  fill="white"
                  opacity={0.9}
                />
                <text
                  x="25"
                  y="-31"
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="bold"
                  fill="#333"
                >
                  哇！
                </text>
              </g>
            </g>

            {/* Click interaction */}
            <rect
              width="800"
              height="380"
              fill="transparent"
              style={{ cursor: "pointer" }}
              onClick={(e) => {
                const svg = (e.target as Element).closest("svg");
                if (!svg) return;
                const rect = svg.getBoundingClientRect();
                const x =
                  ((e.clientX - rect.left) / rect.width) * 800;
                const y =
                  ((e.clientY - rect.top) / rect.height) * 500;
                setSkyClickPos({ x, y });
                setTimeout(() => setSkyClickPos(null), 2000);
              }}
            />

            {/* Sky click tooltip */}
            {skyClickPos && (
              <g>
                <rect
                  x={skyClickPos.x - 75}
                  y={skyClickPos.y - 16}
                  width={150}
                  height={28}
                  rx={14}
                  fill="rgba(0,0,0,0.7)"
                />
                <text
                  x={skyClickPos.x}
                  y={skyClickPos.y + 4}
                  textAnchor="middle"
                  fill="white"
                  fontSize={12}
                >
                  这里也是蓝光散射来的！
                </text>
              </g>
            )}

            <InteractionHint text="点击天空" x={600} y={150} />
          </g>
        )}

        {/* ======================== STEP 4: Sunset Magic ======================== */}
        {step === 4 && (
          <g>
            {/* Dynamic sky color */}
            <rect
              width="800"
              height="430"
              fill={getSkyColor(sunAngle)}
              style={{ transition: "fill 0.3s" }}
            />
            <ellipse cx="400" cy="520" rx="500" ry="100" fill="#2d5a27" />

            {/* Sun moving with slider */}
            {(() => {
              const sunY = 60 + sunAngle * 370;
              const sunX = 400;
              const sunColor =
                sunAngle < 0.5
                  ? "#FFD700"
                  : sunAngle < 0.8
                    ? "#FF8C00"
                    : "#FF4500";
              return (
                <>
                  <circle
                    cx={sunX}
                    cy={sunY}
                    r={30 + sunAngle * 10}
                    fill={sunColor}
                    opacity={0.3}
                  />
                  <circle cx={sunX} cy={sunY} r={25} fill={sunColor} />

                  {/* Light path through atmosphere */}
                  <line
                    x1={sunX}
                    y1={sunY + 25}
                    x2={400}
                    y2={440}
                    stroke={
                      sunAngle < 0.3
                        ? "rgba(255,255,255,0.4)"
                        : sunAngle < 0.7
                          ? "rgba(255,200,100,0.4)"
                          : "rgba(255,100,50,0.3)"
                    }
                    strokeWidth={sunAngle < 0.5 ? 4 : 3 + sunAngle * 5}
                  />

                  {/* Atmosphere thickness indicator */}
                  {sunAngle > 0.3 && (
                    <text
                      x={sunX + 80}
                      y={(sunY + 440) / 2}
                      fill="rgba(255,255,255,0.6)"
                      fontSize={11}
                      textAnchor="middle"
                    >
                      {sunAngle > 0.6
                        ? "大气路径很长！"
                        : "大气路径变长了"}
                    </text>
                  )}
                </>
              );
            })()}

            {/* Sunset slider */}
            <foreignObject x="50" y="200" width="40" height="200">
              <input
                type="range"
                min={0}
                max={100}
                value={sunAngle * 100}
                onChange={(e) => {
                  const val = Number(e.target.value) / 100;
                  setSunAngle(val);
                  if (val > 0.6) {
                    setNarration(
                      "日落时阳光要穿过更厚的大气，蓝光全被散射完了，只剩温暖的红光——所以晚霞是红色的！",
                    );
                  } else {
                    setNarration(STEPS[4].narration);
                  }
                }}
                style={{
                  writingMode: "vertical-lr" as React.CSSProperties["writingMode"],
                  height: "180px",
                  width: "24px",
                  direction: "rtl",
                }}
              />
            </foreignObject>

            <InteractionHint text="拖动滑块" x={70} y={185} />
          </g>
        )}

        {/* ======================== STEP 5: Earth vs Mars ======================== */}
        {step === 5 && (
          <g>
            {/* Split view */}
            {/* Earth side */}
            <g
              className="interactive-element"
              style={{ cursor: "pointer" }}
              onClick={() => setPlanetView("earth")}
            >
              <rect
                x="0"
                y="0"
                width={planetView === "earth" ? 800 : 400}
                height="430"
                fill="url(#blueSky)"
                style={{ transition: "width 0.5s ease" }}
              />
              <circle
                cx={planetView === "earth" ? 400 : 200}
                cy="60"
                r="25"
                fill="#FFD700"
              />
              <ellipse
                cx={planetView === "earth" ? 400 : 200}
                cy="460"
                rx={planetView === "earth" ? 500 : 250}
                ry="60"
                fill="#2d5a27"
              />
              {/* Earth label */}
              <text
                x={planetView === "earth" ? 400 : 200}
                y="460"
                textAnchor="middle"
                fontSize="16"
                fontWeight="bold"
                fill="white"
              >
                🌍 地球
              </text>
              {/* Blue scatter particles */}
              {Array.from({ length: 12 }, (_, i) => (
                <circle
                  key={i}
                  cx={
                    (planetView === "earth" ? 800 : 400) * ((i * 0.08 + 0.05) % 1)
                  }
                  cy={100 + (i * 29) % 250}
                  r={2}
                  fill="#88bbff"
                  opacity={0.4 + 0.3 * Math.sin(time / 400 + i)}
                />
              ))}
            </g>

            {/* Mars side */}
            {planetView !== "earth" || true ? (
              <g
                className="interactive-element"
                style={{ cursor: "pointer" }}
                onClick={() => setPlanetView("mars")}
              >
                <rect
                  x={planetView === "mars" ? 0 : 400}
                  y="0"
                  width={planetView === "mars" ? 800 : 400}
                  height="430"
                  fill="url(#marsSky)"
                  style={{ transition: "all 0.5s ease" }}
                />
                <circle
                  cx={planetView === "mars" ? 400 : 600}
                  cy="60"
                  r="22"
                  fill="#ffe4b5"
                  opacity={0.8}
                />
                <ellipse
                  cx={planetView === "mars" ? 400 : 600}
                  cy="460"
                  rx={planetView === "mars" ? 500 : 250}
                  ry="60"
                  fill="#c1440e"
                />
                <text
                  x={planetView === "mars" ? 400 : 600}
                  y="460"
                  textAnchor="middle"
                  fontSize="16"
                  fontWeight="bold"
                  fill="white"
                >
                  🔴 火星
                </text>
                {/* Dust particles */}
                {Array.from({ length: 15 }, (_, i) => (
                  <circle
                    key={i}
                    cx={
                      (planetView === "mars" ? 0 : 400) +
                      (planetView === "mars" ? 800 : 400) *
                        ((i * 0.07 + 0.03) % 1)
                    }
                    cy={80 + (i * 27) % 280}
                    r={2 + (i % 2)}
                    fill="#d4886b"
                    opacity={0.4 + 0.3 * Math.sin(time / 500 + i * 0.8)}
                  />
                ))}
              </g>
            ) : null}

            {/* Divider line (only in split view) */}
            {planetView !== "earth" && planetView !== "mars" && (
              <line
                x1="400"
                y1="0"
                x2="400"
                y2="430"
                stroke="rgba(255,255,255,0.3)"
                strokeWidth={2}
              />
            )}

            {/* Ground */}
            <rect x="0" y="430" width="800" height="70" fill="#1a1a2e" />

            <InteractionHint text="点击切换" x={400} y={220} />
          </g>
        )}
      </svg>
    </SceneContainer>
  );
}
