import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';

// ─── 颜色常量 ───
const C = {
  bg: '#0a0a1a',
  card: '#12121f',
  gold: '#d4a574',
  goldDim: '#a07850',
  purple: '#6c5ce7',
  purpleGlow: '#8b7cf7',
  cyan: '#56c8ea',
  cyanGlow: '#7ee8ff',
  green: '#66d9a0',
  greenGlow: '#88ffbb',
  orange: '#e17055',
  orangeGlow: '#ff9070',
  text: '#e0e0e0',
  textDim: '#888',
  border: '#2a2a3e',
  legNew: '#ff6b6b',
  legNewGlow: '#ff9999',
  sparkle: '#ffd700',
} as const;

// ─── 类型 ───
interface AnimalState {
  id: number;
  isRabbit: boolean;         // 最终是否为兔子
  transformed: boolean;      // 当前是否已变身
  transformProgress: number; // 0-1 变身动画进度
}

// ─── 绘制鸡的 SVG ───
const ChickenSVG: React.FC<{ x: number; y: number; scale?: number; dim?: boolean }> = ({
  x, y, scale = 1, dim = false,
}) => {
  const opacity = dim ? 0.4 : 1;
  return (
    <g transform={`translate(${x},${y}) scale(${scale})`} opacity={opacity}>
      {/* 身体 */}
      <ellipse cx="0" cy="-8" rx="16" ry="12" fill="#f5c842" stroke="#d4a030" strokeWidth="1.5" />
      {/* 翅膀 */}
      <ellipse cx="6" cy="-6" rx="8" ry="6" fill="#e8b830" stroke="#c89820" strokeWidth="1" />
      {/* 头 */}
      <circle cx="-12" cy="-18" r="8" fill="#f5c842" stroke="#d4a030" strokeWidth="1.5" />
      {/* 眼睛 */}
      <circle cx="-14" cy="-19" r="2" fill="#1a1a2e" />
      <circle cx="-14.5" cy="-19.5" r="0.7" fill="white" />
      {/* 嘴巴 */}
      <polygon points="-20,-17 -23,-15 -20,-14" fill="#e17055" />
      {/* 鸡冠 */}
      <path d="M-10,-25 Q-8,-30 -6,-25 Q-4,-30 -2,-25 Q-4,-22 -8,-22 Z" fill="#e74c3c" />
      {/* 两条腿 */}
      <line x1="-5" y1="4" x2="-7" y2="18" stroke="#e17055" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="5" y1="4" x2="7" y2="18" stroke="#e17055" strokeWidth="2.5" strokeLinecap="round" />
      {/* 爪子 */}
      <path d="M-10,18 L-7,18 L-4,18" fill="none" stroke="#e17055" strokeWidth="2" strokeLinecap="round" />
      <path d="M4,18 L7,18 L10,18" fill="none" stroke="#e17055" strokeWidth="2" strokeLinecap="round" />
    </g>
  );
};

// ─── 绘制兔子的 SVG ───
const RabbitSVG: React.FC<{ x: number; y: number; scale?: number; glow?: boolean }> = ({
  x, y, scale = 1, glow = false,
}) => (
  <g transform={`translate(${x},${y}) scale(${scale})`}>
    {glow && (
      <ellipse cx="0" cy="-8" rx="28" ry="24" fill="none" stroke={C.cyanGlow} strokeWidth="2" opacity="0.3">
        <animate attributeName="opacity" values="0.3;0.6;0.3" dur="1.5s" repeatCount="indefinite" />
      </ellipse>
    )}
    {/* 耳朵 */}
    <ellipse cx="-8" cy="-38" rx="5" ry="14" fill="#e0e0e0" stroke="#bbb" strokeWidth="1.5" />
    <ellipse cx="-8" cy="-38" rx="3" ry="10" fill="#ffb8b8" />
    <ellipse cx="4" cy="-40" rx="5" ry="14" fill="#e0e0e0" stroke="#bbb" strokeWidth="1.5" />
    <ellipse cx="4" cy="-40" rx="3" ry="10" fill="#ffb8b8" />
    {/* 身体 */}
    <ellipse cx="0" cy="-8" rx="16" ry="14" fill="#f0f0f0" stroke="#ccc" strokeWidth="1.5" />
    {/* 尾巴 */}
    <circle cx="14" cy="-6" r="5" fill="white" stroke="#ddd" strokeWidth="1" />
    {/* 头 */}
    <circle cx="-10" cy="-22" r="10" fill="#f0f0f0" stroke="#ccc" strokeWidth="1.5" />
    {/* 眼睛 */}
    <circle cx="-13" cy="-23" r="2.5" fill="#e74c3c" />
    <circle cx="-13.5" cy="-23.5" r="0.8" fill="white" />
    {/* 鼻子 */}
    <ellipse cx="-19" cy="-20" rx="2" ry="1.5" fill="#ffb8b8" />
    {/* 胡须 */}
    <line x1="-22" y1="-22" x2="-30" y2="-24" stroke="#ccc" strokeWidth="0.8" />
    <line x1="-22" y1="-20" x2="-30" y2="-20" stroke="#ccc" strokeWidth="0.8" />
    <line x1="-22" y1="-18" x2="-30" y2="-16" stroke="#ccc" strokeWidth="0.8" />
    {/* 四条腿 */}
    <rect x="-10" y="5" width="5" height="14" rx="2" fill="#e0e0e0" stroke="#bbb" strokeWidth="1" />
    <rect x="-2" y="5" width="5" height="14" rx="2" fill="#e0e0e0" stroke="#bbb" strokeWidth="1" />
    <rect x="-10" y="3" width="5" height="14" rx="2" fill="#ddd" stroke="#bbb" strokeWidth="1" opacity="0.7" />
    <rect x="-2" y="3" width="5" height="14" rx="2" fill="#ddd" stroke="#bbb" strokeWidth="1" opacity="0.7" />
  </g>
);

// ─── 变身中的动物（鸡→兔，根据 progress 0~1） ───
const TransformingSVG: React.FC<{
  x: number; y: number; progress: number; scale?: number;
}> = ({ x, y, progress, scale = 1 }) => {
  // progress: 0 = 鸡, 1 = 兔子
  const legGrow = Math.min(1, progress * 2);      // 前半段长腿
  const bodyMorph = Math.max(0, (progress - 0.3) / 0.7); // 后半段变形

  const bodyColor = lerpColor('#f5c842', '#f0f0f0', bodyMorph);
  const earGrow = Math.max(0, (progress - 0.5) / 0.5);

  return (
    <g transform={`translate(${x},${y}) scale(${scale})`}>
      {/* 变身光环 */}
      <circle cx="0" cy="-8" r={20 + progress * 10} fill="none" stroke={C.sparkle} strokeWidth="1.5" opacity={0.3 + 0.4 * Math.sin(progress * Math.PI)}>
        <animate attributeName="r" values={`${20 + progress * 10};${24 + progress * 10};${20 + progress * 10}`} dur="0.8s" repeatCount="indefinite" />
      </circle>

      {/* 闪烁粒子 */}
      {progress > 0.1 && progress < 0.9 && [0, 1, 2, 3, 4, 5].map(i => {
        const angle = (i / 6) * Math.PI * 2 + progress * 4;
        const dist = 22 + Math.sin(progress * Math.PI + i) * 8;
        const px = Math.cos(angle) * dist;
        const py = -8 + Math.sin(angle) * dist;
        return (
          <circle key={i} cx={px} cy={py} r={1.5} fill={C.sparkle} opacity={0.5 + 0.5 * Math.sin(progress * 10 + i)}>
            <animate attributeName="opacity" values="0.3;1;0.3" dur={`${0.4 + i * 0.1}s`} repeatCount="indefinite" />
          </circle>
        );
      })}

      {/* 兔子耳朵（渐入） */}
      {earGrow > 0 && (
        <g opacity={earGrow}>
          <ellipse cx="-8" cy={-24 - earGrow * 14} rx={3 + earGrow * 2} ry={earGrow * 14} fill={bodyColor} stroke="#bbb" strokeWidth="1" />
          <ellipse cx="4" cy={-26 - earGrow * 14} rx={3 + earGrow * 2} ry={earGrow * 14} fill={bodyColor} stroke="#bbb" strokeWidth="1" />
          <ellipse cx="-8" cy={-24 - earGrow * 14} rx={2 + earGrow} ry={earGrow * 10} fill="#ffb8b8" opacity={earGrow * 0.7} />
          <ellipse cx="4" cy={-26 - earGrow * 14} rx={2 + earGrow} ry={earGrow * 10} fill="#ffb8b8" opacity={earGrow * 0.7} />
        </g>
      )}

      {/* 身体（颜色渐变） */}
      <ellipse cx="0" cy="-8" rx="16" ry={12 + bodyMorph * 2} fill={bodyColor} stroke={lerpColor('#d4a030', '#ccc', bodyMorph)} strokeWidth="1.5" />
      {/* 头 */}
      <circle cx="-12" cy={-18 - bodyMorph * 4} r={8 + bodyMorph * 2} fill={bodyColor} stroke={lerpColor('#d4a030', '#ccc', bodyMorph)} strokeWidth="1.5" />
      {/* 眼睛 */}
      <circle cx="-14" cy={-19 - bodyMorph * 4} r={2 + bodyMorph * 0.5} fill={lerpColor('#1a1a2e', '#e74c3c', bodyMorph)} />

      {/* 鸡冠（渐出） */}
      {bodyMorph < 0.8 && (
        <path d="M-10,-25 Q-8,-30 -6,-25 Q-4,-30 -2,-25 Q-4,-22 -8,-22 Z" fill="#e74c3c" opacity={1 - bodyMorph * 1.2} />
      )}

      {/* 原来的两条腿 */}
      <line x1="-5" y1="4" x2="-7" y2="18" stroke="#e17055" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="5" y1="4" x2="7" y2="18" stroke="#e17055" strokeWidth="2.5" strokeLinecap="round" />

      {/* 新长出的两条腿！（关键动画） */}
      {legGrow > 0 && (
        <g>
          {/* 腿的生长光效 */}
          <line
            x1="-1" y1="6"
            x2={-3} y2={6 + legGrow * 13}
            stroke={C.legNewGlow} strokeWidth="4" strokeLinecap="round" opacity={0.4}
          />
          <line
            x1="9" y1="6"
            x2={11} y2={6 + legGrow * 13}
            stroke={C.legNewGlow} strokeWidth="4" strokeLinecap="round" opacity={0.4}
          />
          {/* 实际的腿 */}
          <line
            x1="-1" y1="6"
            x2={-3} y2={6 + legGrow * 13}
            stroke={C.legNew} strokeWidth="2.5" strokeLinecap="round"
          />
          <line
            x1="9" y1="6"
            x2={11} y2={6 + legGrow * 13}
            stroke={C.legNew} strokeWidth="2.5" strokeLinecap="round"
          />
          {/* "+2" 标签 */}
          <text
            x="18" y={10 + legGrow * 5}
            fill={C.legNew} fontSize="10" fontWeight="bold" opacity={legGrow}
          >+2</text>
        </g>
      )}
    </g>
  );
};

// ─── 颜色插值工具 ───
function lerpColor(a: string, b: string, t: number): string {
  const parse = (hex: string) => [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
  const ca = parse(a), cb = parse(b);
  const r = Math.round(ca[0] + (cb[0] - ca[0]) * t);
  const g = Math.round(ca[1] + (cb[1] - ca[1]) * t);
  const bl = Math.round(ca[2] + (cb[2] - ca[2]) * t);
  return `rgb(${r},${g},${bl})`;
}

// ─── Phase 枚举 ───
type Phase = 'idle' | 'assume-chicken' | 'transforming' | 'done';

// ─── 主组件 ───
const ChickenRabbitCage: React.FC = () => {
  // 输入
  const [heads, setHeads] = useState(8);
  const [feet, setFeet] = useState(22);

  // 动画状态
  const [phase, setPhase] = useState<Phase>('idle');
  const [animals, setAnimals] = useState<AnimalState[]>([]);
  const [currentTransformIdx, setCurrentTransformIdx] = useState(-1);
  const [transformProgress, setTransformProgress] = useState(0);
  const animFrameRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);

  // 纯计算，不触发 setState
  const result = useMemo(() => {
    if (heads <= 0) return { chickens: 0, rabbits: 0, error: '头数必须大于 0' };
    if (feet < heads * 2) return { chickens: 0, rabbits: 0, error: '脚数太少啦！就算全是鸡（2条腿），也需要至少 ' + heads * 2 + ' 条腿' };
    if (feet > heads * 4) return { chickens: 0, rabbits: 0, error: '脚数太多啦！就算全是兔子（4条腿），最多也只有 ' + heads * 4 + ' 条腿' };
    if ((feet - heads * 2) % 2 !== 0) return { chickens: 0, rabbits: 0, error: '这组数字无法得到整数解哦（剩余腿数必须是偶数）' };
    const rabbits = (feet - heads * 2) / 2;
    const chickens = heads - rabbits;
    return { chickens, rabbits, error: null };
  }, [heads, feet]);

  const { chickens, rabbits, error } = result;

  // 多余的腿
  const extraLegs = useMemo(() => Math.max(0, feet - heads * 2), [feet, heads]);

  // 约束 feet 滑块范围
  const minFeet = heads * 2;
  const maxFeet = heads * 4;

  // 当 heads 变化时自动修正 feet 范围
  useEffect(() => {
    if (feet < heads * 2) setFeet(heads * 2);
    if (feet > heads * 4) setFeet(heads * 4);
  }, [heads]); // eslint-disable-line react-hooks/exhaustive-deps

  // 重置动画
  const resetAnimation = useCallback(() => {
    cancelAnimationFrame(animFrameRef.current);
    setPhase('idle');
    setAnimals([]);
    setCurrentTransformIdx(-1);
    setTransformProgress(0);
  }, []);

  // heads/feet 变化时重置
  useEffect(() => { resetAnimation(); }, [heads, feet, resetAnimation]);

  // 开始动画
  const startAnimation = useCallback(() => {
    if (error) return;
    resetAnimation();

    // 第一阶段：全部假设为鸡
    const initial: AnimalState[] = Array.from({ length: heads }, (_, i) => ({
      id: i,
      isRabbit: i >= chickens, // 后面几只最终会是兔子
      transformed: false,
      transformProgress: 0,
    }));

    setAnimals(initial);
    setPhase('assume-chicken');

    // 1.5秒后进入变身阶段
    setTimeout(() => {
      setPhase('transforming');
      setCurrentTransformIdx(0);
    }, 1500);
  }, [error, heads, chickens, resetAnimation]);

  // 变身动画循环（逐只补腿）
  useEffect(() => {
    if (phase !== 'transforming' || currentTransformIdx < 0) return;

    // 找到下一个需要变身的（从最后一只开始）
    const targetIdx = heads - 1 - currentTransformIdx;
    if (currentTransformIdx >= rabbits) {
      setPhase('done');
      return;
    }

    let startTime: number | null = null;
    const duration = 1200; // 每只变身 1.2 秒

    const tick = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(1, elapsed / duration);

      setTransformProgress(progress);

      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(tick);
      } else {
        // 变身完成，标记并进入下一只
        setAnimals(prev => prev.map((a, i) =>
          i === targetIdx ? { ...a, transformed: true, transformProgress: 1 } : a
        ));
        setTransformProgress(0);

        setTimeout(() => {
          setCurrentTransformIdx(prev => prev + 1);
        }, 400);
      }
    };

    lastTimeRef.current = 0;
    animFrameRef.current = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(animFrameRef.current);
  }, [phase, currentTransformIdx, rabbits, heads]);

  // 动物布局计算
  const animalPositions = useMemo(() => {
    const count = heads;
    if (count === 0) return [];
    const svgW = 760;
    const margin = 50;
    const usable = svgW - margin * 2;
    const spacing = Math.min(70, usable / count);
    const totalW = spacing * (count - 1);
    const startX = (svgW - totalW) / 2;
    return Array.from({ length: count }, (_, i) => ({
      x: startX + i * spacing,
      y: 155,
    }));
  }, [heads]);

  // 动物缩放
  const animalScale = useMemo(() => {
    if (heads <= 8) return 1;
    if (heads <= 12) return 0.85;
    if (heads <= 16) return 0.7;
    return 0.6;
  }, [heads]);

  // 当前正在变身的动物（从后往前数）
  const transformingTargetIdx = phase === 'transforming' && currentTransformIdx >= 0 && currentTransformIdx < rabbits
    ? heads - 1 - currentTransformIdx
    : -1;

  return (
    <div style={{ background: C.bg, color: C.text, minHeight: '100vh', fontFamily: "'DM Serif Display', Georgia, serif" }}>
      <div style={{ maxWidth: 860, margin: '0 auto', padding: '24px 16px' }}>

        {/* ─── 标题 ─── */}
        <h1 style={{
          textAlign: 'center', color: C.gold, fontSize: 28, marginBottom: 4,
          textShadow: '0 0 20px rgba(212,165,116,0.3)',
        }}>
          鸡兔同笼 · 假设法
        </h1>
        <p style={{ textAlign: 'center', color: C.textDim, fontSize: 14, marginBottom: 24 }}>
          假设全是鸡 → 多出来的腿分给兔子 → 每次多 2 条腿 = 1 只兔子
        </p>

        {/* ─── 输入面板 ─── */}
        <div style={{
          display: 'flex', gap: 24, justifyContent: 'center', marginBottom: 20,
          flexWrap: 'wrap',
        }}>
          {/* 头数 */}
          <div style={{ flex: '0 0 300px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ color: C.gold, fontSize: 14 }}>笼子里的头数</span>
              <span style={{
                color: C.purple, fontSize: 22, fontWeight: 'bold',
                textShadow: `0 0 10px ${C.purpleGlow}40`,
              }}>{heads}</span>
            </div>
            <input
              type="range" min={2} max={20} value={heads}
              onChange={e => setHeads(Number(e.target.value))}
              style={{ width: '100%', accentColor: C.purple }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', color: C.textDim, fontSize: 11 }}>
              <span>2</span><span>20</span>
            </div>
          </div>
          {/* 脚数 */}
          <div style={{ flex: '0 0 300px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ color: C.gold, fontSize: 14 }}>数到的脚数</span>
              <span style={{
                color: C.cyan, fontSize: 22, fontWeight: 'bold',
                textShadow: `0 0 10px ${C.cyanGlow}40`,
              }}>{feet}</span>
            </div>
            <input
              type="range" min={minFeet} max={maxFeet} step={2} value={Math.max(minFeet, Math.min(maxFeet, feet))}
              onChange={e => setFeet(Number(e.target.value))}
              style={{ width: '100%', accentColor: C.cyan }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', color: C.textDim, fontSize: 11 }}>
              <span>{minFeet}（全鸡）</span><span>{maxFeet}（全兔）</span>
            </div>
          </div>
        </div>

        {/* ─── 错误提示 ─── */}
        {error && (
          <div style={{
            background: '#2d1b1b', border: `1px solid ${C.orange}`, borderRadius: 8,
            padding: '12px 16px', textAlign: 'center', color: C.orange, marginBottom: 16,
          }}>
            {error}
          </div>
        )}

        {/* ─── 公式推导面板 ─── */}
        {!error && (
          <div style={{
            background: C.card, border: `1px solid ${C.border}`, borderRadius: 12,
            padding: '16px 20px', marginBottom: 20,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap', justifyContent: 'center' }}>
              {/* 步骤1 */}
              <StepBadge
                n={1} label="假设全是鸡"
                active={phase === 'assume-chicken' || phase === 'transforming' || phase === 'done'}
              >
                <span style={{ color: C.purple }}>{heads}</span> × 2 ={' '}
                <span style={{ color: C.gold, fontWeight: 'bold' }}>{heads * 2}</span> 条腿
              </StepBadge>

              <span style={{ color: C.textDim, fontSize: 20 }}>→</span>

              {/* 步骤2 */}
              <StepBadge
                n={2} label="多出来的腿"
                active={phase === 'transforming' || phase === 'done'}
              >
                <span style={{ color: C.cyan }}>{feet}</span> − <span style={{ color: C.gold }}>{heads * 2}</span> ={' '}
                <span style={{ color: C.legNew, fontWeight: 'bold', fontSize: 18 }}>{extraLegs}</span> 条
              </StepBadge>

              <span style={{ color: C.textDim, fontSize: 20 }}>→</span>

              {/* 步骤3 */}
              <StepBadge
                n={3} label="兔子数"
                active={phase === 'done'}
              >
                <span style={{ color: C.legNew }}>{extraLegs}</span> ÷ 2 ={' '}
                <span style={{
                  color: C.green, fontWeight: 'bold', fontSize: 18,
                  textShadow: phase === 'done' ? `0 0 8px ${C.greenGlow}` : 'none',
                }}>{rabbits}</span> 只🐰
              </StepBadge>
            </div>

            {/* 答案 */}
            {phase === 'done' && (
              <div style={{
                marginTop: 14, textAlign: 'center', padding: '10px 0',
                background: 'linear-gradient(90deg, transparent, rgba(102,217,160,0.08), transparent)',
                borderRadius: 8,
              }}>
                <span style={{ fontSize: 16 }}>
                  答案：
                  <span style={{ color: C.green, fontWeight: 'bold', fontSize: 20 }}> {rabbits} </span>只兔子 +
                  <span style={{ color: '#f5c842', fontWeight: 'bold', fontSize: 20 }}> {chickens} </span>只鸡 =
                  <span style={{ color: C.purple, fontWeight: 'bold', fontSize: 20 }}> {heads} </span>个头，
                  <span style={{ color: C.green }}>{rabbits}×4</span> + <span style={{ color: '#f5c842' }}>{chickens}×2</span> =
                  <span style={{ color: C.cyan, fontWeight: 'bold', fontSize: 20 }}> {feet} </span>条腿 ✓
                </span>
              </div>
            )}
          </div>
        )}

        {/* ─── SVG 舞台 ─── */}
        {!error && (
          <div style={{
            background: C.card, borderRadius: 16, border: `1px solid ${C.border}`,
            overflow: 'hidden', marginBottom: 20,
          }}>
            {/* 阶段标题 */}
            <div style={{
              padding: '10px 20px',
              background: 'linear-gradient(90deg, rgba(108,92,231,0.1), transparent)',
              borderBottom: `1px solid ${C.border}`,
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            }}>
              <span style={{ color: C.gold, fontSize: 14 }}>
                {phase === 'idle' && '🏠 笼子准备好了，点击开始吧！'}
                {phase === 'assume-chicken' && '🐔 第一步：假设全都是鸡！'}
                {phase === 'transforming' && `✨ 第二步：把多余的腿补上！正在变第 ${currentTransformIdx + 1}/${rabbits} 只...`}
                {phase === 'done' && '🎉 完成！看看最终答案'}
              </span>
              {phase === 'transforming' && (
                <span style={{ color: C.legNew, fontSize: 13 }}>
                  已补 {currentTransformIdx * 2} / {extraLegs} 条腿
                </span>
              )}
            </div>

            <svg viewBox="0 0 760 210" style={{ width: '100%', display: 'block' }}>
              {/* 地面 */}
              <rect x="0" y="172" width="760" height="38" fill="#151525" />
              <line x1="0" y1="172" x2="760" y2="172" stroke={C.border} strokeWidth="1" />

              {/* 笼子栏杆 */}
              {animalPositions.map((pos, i) => (
                <line key={`bar-${i}`} x1={pos.x} y1="20" x2={pos.x} y2="172" stroke={C.border} strokeWidth="0.5" strokeDasharray="4,8" opacity="0.3" />
              ))}

              {/* 动物渲染 */}
              {phase === 'idle' && (
                <text x="380" y="105" textAnchor="middle" fill={C.textDim} fontSize="16" fontFamily="sans-serif">
                  点击下方按钮，开始假设法演示
                </text>
              )}

              {(phase === 'assume-chicken' || phase === 'transforming' || phase === 'done') &&
                animals.map((animal, idx) => {
                  const pos = animalPositions[idx];
                  if (!pos) return null;

                  // 正在变身的那只
                  if (idx === transformingTargetIdx && phase === 'transforming') {
                    return (
                      <TransformingSVG
                        key={animal.id}
                        x={pos.x} y={pos.y}
                        progress={transformProgress}
                        scale={animalScale}
                      />
                    );
                  }

                  // 已变身完成的兔子
                  if (animal.transformed) {
                    return (
                      <RabbitSVG
                        key={animal.id}
                        x={pos.x} y={pos.y}
                        scale={animalScale}
                        glow={phase === 'done'}
                      />
                    );
                  }

                  // 鸡（等待变身的稍微 dim）
                  const willTransform = animal.isRabbit && !animal.transformed;
                  return (
                    <ChickenSVG
                      key={animal.id}
                      x={pos.x} y={pos.y}
                      scale={animalScale}
                      dim={willTransform && phase === 'transforming'}
                    />
                  );
                })}

              {/* 脚数计数器 */}
              {phase !== 'idle' && (
                <g>
                  <rect x="580" y="178" width="170" height="28" rx="6" fill="rgba(0,0,0,0.6)" />
                  <text x="665" y="197" textAnchor="middle" fill={C.cyan} fontSize="13" fontFamily="sans-serif">
                    🦶 当前腿数：{(() => {
                      if (phase === 'assume-chicken') return heads * 2;
                      if (phase === 'done') return feet;
                      // transforming: 鸡的腿 + 已变身兔子的腿 + 正在变身的腿
                      const transformedCount = currentTransformIdx;
                      const chickenLegs = (heads - transformedCount) * 2;
                      const rabbitLegs = transformedCount * 4;
                      const extraFromCurrent = Math.round(transformProgress * 2);
                      return chickenLegs + rabbitLegs + extraFromCurrent;
                    })()}
                  </text>
                </g>
              )}
            </svg>
          </div>
        )}

        {/* ─── 控制按钮 ─── */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginBottom: 24 }}>
          <button
            onClick={startAnimation}
            disabled={!!error || phase === 'transforming' || phase === 'assume-chicken'}
            style={{
              padding: '12px 32px', borderRadius: 10, border: 'none', cursor: 'pointer',
              fontSize: 16, fontWeight: 'bold', color: 'white',
              background: (!!error || phase === 'transforming' || phase === 'assume-chicken')
                ? '#3a3a4a'
                : `linear-gradient(135deg, ${C.purple}, ${C.purpleGlow})`,
              boxShadow: (!!error || phase === 'transforming') ? 'none' : `0 4px 20px ${C.purple}40`,
              transition: 'all 0.3s',
              opacity: (!!error || phase === 'transforming' || phase === 'assume-chicken') ? 0.5 : 1,
            }}
          >
            {phase === 'idle' ? '🎬 开始假设法' : phase === 'done' ? '🔄 再来一次' : '⏳ 演示中...'}
          </button>
          <button
            onClick={resetAnimation}
            disabled={phase === 'idle'}
            style={{
              padding: '12px 24px', borderRadius: 10, border: `1px solid ${C.border}`,
              cursor: phase === 'idle' ? 'not-allowed' : 'pointer',
              fontSize: 14, color: C.textDim, background: 'transparent',
              opacity: phase === 'idle' ? 0.3 : 0.8,
              transition: 'all 0.3s',
            }}
          >
            重置
          </button>
        </div>

        {/* ─── 教学说明卡片 ─── */}
        <div style={{
          background: C.card, borderRadius: 12, border: `1px solid ${C.border}`,
          padding: '16px 20px',
        }}>
          <h3 style={{ color: C.gold, fontSize: 16, margin: '0 0 10px' }}>💡 假设法口诀</h3>
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 12, fontSize: 13,
          }}>
            <MnemonicCard step={1} color={C.purple}>
              假设全是鸡<br />
              <span style={{ color: C.textDim }}>头数 × 2 = 假设腿数</span>
            </MnemonicCard>
            <MnemonicCard step={2} color={C.legNew}>
              算多余的腿<br />
              <span style={{ color: C.textDim }}>实际腿数 − 假设腿数</span>
            </MnemonicCard>
            <MnemonicCard step={3} color={C.green}>
              多余÷2=兔子数<br />
              <span style={{ color: C.textDim }}>因为兔子比鸡多 2 条腿</span>
            </MnemonicCard>
            <MnemonicCard step={4} color="#f5c842">
              头数−兔子=鸡数<br />
              <span style={{ color: C.textDim }}>剩下的都是鸡</span>
            </MnemonicCard>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── 步骤标签组件 ───
const StepBadge: React.FC<{
  n: number; label: string; active: boolean; children: React.ReactNode;
}> = ({ n, label, active, children }) => (
  <div style={{
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
    opacity: active ? 1 : 0.35, transition: 'opacity 0.5s',
    transform: active ? 'scale(1)' : 'scale(0.95)',
  }}>
    <div style={{
      background: active ? C.purple : '#333', width: 22, height: 22, borderRadius: '50%',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: 12, fontWeight: 'bold', color: 'white',
    }}>{n}</div>
    <span style={{ color: C.textDim, fontSize: 11 }}>{label}</span>
    <span style={{ fontSize: 14, fontFamily: 'sans-serif' }}>{children}</span>
  </div>
);

// ─── 口诀卡片 ───
const MnemonicCard: React.FC<{
  step: number; color: string; children: React.ReactNode;
}> = ({ step, color, children }) => (
  <div style={{
    background: `${color}10`, borderLeft: `3px solid ${color}`,
    borderRadius: '0 8px 8px 0', padding: '10px 12px',
  }}>
    <span style={{ color, fontWeight: 'bold', marginRight: 6 }}>第{step}步</span>
    {children}
  </div>
);

export default ChickenRabbitCage;
