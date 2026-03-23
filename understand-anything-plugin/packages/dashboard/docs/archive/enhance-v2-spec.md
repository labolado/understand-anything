# 万物解释器 v2 增强方案

## 目标
让可视化和互动的魅力真正展现出来，加入语音朗读功能。

## 一、可视化增强

### 1.1 气泡动效
- 空闲状态：所有气泡轻微上下浮动（每个气泡不同频率，像水中的气泡）
- CSS: `animation: float 3s ease-in-out infinite; animation-delay: var(--delay);`
- hover：气泡弹性放大 1.15x + 外发光（transform: scale(1.15) + box-shadow glow）
- 展开子节点时：子气泡从父节点位置"弹射"出来（先快后慢，overshoot 弹跳效果）
- 选中状态：呼吸光环（脉冲 box-shadow）

### 1.2 连线动效
- 连线用动画虚线（stroke-dashoffset 动画，像流动的能量）
- 新连线出现时从起点"生长"到终点（stroke-dasharray 从 0 到 full）
- 连线标注（"组成"、"原理"）淡入出现

### 1.3 主题背景
- 天文主题：深色背景 + CSS 星空粒子（用 radial-gradient 做星星，animation 闪烁）
- 生物主题：浅绿背景 + 浮动细胞/DNA 形状（CSS伪元素）
- 电脑主题：深蓝背景 + 流动的 0 和 1（CSS animation）
- 用纯 CSS 实现，不引入新依赖

### 1.4 展开时的粒子效果
- 点击气泡展开时，从气泡位置散射出 8-12 个小圆点
- 小圆点颜色与主题色一致，快速扩散后消失
- 纯 CSS animation + JS 动态创建 DOM 元素，300ms 后移除

## 二、互动增强

### 2.1 气泡拖拽
- 已经用 @xyflow/react，原生支持拖拽
- 确保节点可自由拖拽重新排列
- 拖拽时连线跟随

### 2.2 节点深度探索
- 点击二级节点也能继续展开（如果有更深内容）
- 展开/收起有流畅过渡

### 2.3 探索进度
- 底部添加探索进度条
- 显示"已探索 3/9 个知识点"
- 全部探索完 → 弹出庆祝效果（emoji 🎉 + 文字"你已经掌握了这个主题！"）

### 2.4 Detail Card 增强
- 卡片从右侧滑入（不是突然出现）
- 类比部分加个灯泡图标动画（💡 闪一下）
- 冷知识部分加个"翻转卡片"效果（点击翻转看答案）

## 三、TTS 语音朗读

### 3.1 架构
在 vite.config.ts 中添加自定义中间件，处理 `/api/tts` 请求：

```typescript
// vite.config.ts 添加 server.proxy 或 configureServer
configureServer(server) {
  server.middlewares.use('/api/tts', async (req, res) => {
    // 解析 POST body: { text, style }
    // 调用: python3 ~/.claude/skills/mimo-tts/scripts/tts.py "text" -s "style" -o /tmp/tts-xxx.mp3
    // 返回 mp3 文件内容
  });
}
```

### 3.2 前端
- DetailCard 上添加 🔊 朗读按钮
- 点击后：
  1. 按钮变为加载动画（旋转圆圈）
  2. POST /api/tts { text: explain + analogy, style: "温柔" }
  3. 收到 mp3 后用 `new Audio(blob)` 播放
  4. 播放中按钮变为 ⏸ 暂停按钮
  5. 播放完恢复为 🔊

### 3.3 朗读内容组合
将 DetailCard 的内容拼成自然的朗读文本：
```
"{label}。{explain}。打个比方，{analogy}。你知道吗？{funFact}"
```

### 3.4 风格选择
- 解释内容：温柔 风格（亲切自然）
- 冷知识：开心 风格（活泼有趣）
- 或者统一用 温柔 风格，简单可靠

### 3.5 TTS 脚本路径
```
python3 /Users/yee/.claude/skills/mimo-tts/scripts/tts.py
```
环境变量 XIAOMI_API_KEY 在 .zshrc 中已配置，Vite server 的 child_process 会继承。

## 四、其他优化

### 4.1 配色优化
- 当前所有气泡都是同一个红色，改成根据 depth 和主题变化：
  - 核心节点：主题主色（大、饱和）
  - 一级节点：主题副色（中等大小）
  - 二级节点：更浅的色调（较小）
- 天文：紫→蓝→靛
- 生物：绿→青→薄荷
- 电脑：蓝→青→浅蓝

### 4.2 字体优化
- 标题用更大的字号（气泡内 18-20px）
- Detail Card 的解释文字 17px，行高 1.8
- 确保中文显示舒适

## 实现优先级
1. 气泡浮动 + hover 弹性 + 展开弹射动画（最大感知提升）
2. 连线流动动画
3. 主题背景
4. TTS 后端中间件
5. TTS 前端播放按钮
6. 配色分层
7. 探索进度 + 庆祝效果
8. 粒子效果
