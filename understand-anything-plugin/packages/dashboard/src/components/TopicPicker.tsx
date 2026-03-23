import { useExploreStore, type TopicId } from "../store";

const TOPICS: { id: TopicId; emoji: string; title: string; desc: string; gradient: string }[] = [
  {
    id: "why-sky-blue",
    emoji: "🌤️",
    title: "为什么天是蓝的？",
    desc: "探索光与大气的奇妙故事",
    gradient: "linear-gradient(135deg, #e17055, #fdcb6e)",
  },
  {
    id: "how-computer-works",
    emoji: "💻",
    title: "电脑是怎么工作的？",
    desc: "揭开计算机的神秘面纱",
    gradient: "linear-gradient(135deg, #0984e3, #74b9ff)",
  },
  {
    id: "human-body",
    emoji: "🫀",
    title: "人体是怎么运转的？",
    desc: "探索你身体里的奇妙世界",
    gradient: "linear-gradient(135deg, #00b894, #55efc4)",
  },
];

export default function TopicPicker() {
  const selectTopic = useExploreStore((s) => s.selectTopic);
  const age = useExploreStore((s) => s.age);
  const setAge = useExploreStore((s) => s.setAge);

  return (
    <div className="topic-picker">
      <header className="picker-header">
        <h1>🔭 万物解释器</h1>
        <div className="age-control">
          <span>年龄</span>
          <input
            type="range"
            min={8}
            max={14}
            value={age}
            onChange={(e) => setAge(Number(e.target.value))}
          />
          <span className="age-value">{age}</span>
        </div>
      </header>

      <div className="picker-body">
        <h2>选择一个主题</h2>
        <p className="picker-subtitle">点击开始探索知识的奇妙世界</p>

        <div className="topic-grid">
          {TOPICS.map((t) => (
            <button
              key={t.id}
              className="topic-card"
              style={{ background: t.gradient }}
              onClick={() => selectTopic(t.id)}
            >
              <span className="topic-emoji">{t.emoji}</span>
              <h3>{t.title}</h3>
              <p>{t.desc}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
