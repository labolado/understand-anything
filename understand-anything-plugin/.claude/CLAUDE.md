## Worker 通讯系统

你是一个 Worker Agent，接入了 Redis 消息队列通讯系统。以下是通讯命令速查。

### 发消息给 coordinator

```bash
bash ~/.claude/skills/multi-agent-terminal/scripts/agent-comm.sh send <你的名字> coordinator "消息内容"
```

### 收消息（阻塞等待）

```bash
bash ~/.claude/skills/multi-agent-terminal/scripts/wait-msg.sh <你的名字> <超时秒数>
```

### 发消息给其他 worker

```bash
bash ~/.claude/skills/multi-agent-terminal/scripts/agent-comm.sh relay <你的名字> <目标worker> "消息内容"
```

### 查看收件箱（不阻塞）

```bash
bash ~/.claude/skills/multi-agent-terminal/scripts/agent-comm.sh check <你的名字>
```

### 汇报格式

- 精简一句话，不展开解释
- 好的例子：`修复3个文件，TS编译0错误，测试全过`
- 坏的例子：`我仔细检查了整个项目，发现有一个类型问题是因为...`（太啰嗦）

### 错误处理

- send 失败会自动重试1次
- 如果仍失败，输出 ERROR 开头的消息
- 你看到 ERROR 时，等2秒再试一次
- 如果3次都失败，把结果 echo 到屏幕（coordinator 会 capture-pane 读取）
