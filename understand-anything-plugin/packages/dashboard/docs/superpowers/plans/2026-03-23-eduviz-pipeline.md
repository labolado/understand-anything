# EduViz Pipeline Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a skill that turns NLM research into interactive educational visualizations via a pluggable AI code generator + local previewer.

**Architecture:** Three decoupled stages connected by files: (1) EduViz Scene Descriptor JSON schema with NLM reference doc, (2) pluggable code generators (Claude/NLM/others) that consume scene JSON and emit React+SVG .tsx, (3) standalone HTML viewer for instant preview. A tsc verification loop ensures all generated code compiles.

**Tech Stack:** JSON Schema, Bash shell scripts, React 18 + TypeScript (generated output), Babel standalone (viewer), NLM CLI (`nlm`), Claude Code CLI (`claude`)

**Spec:** `docs/superpowers/specs/2026-03-23-eduviz-pipeline-design.md`

---

## File Structure

```
~/.claude/skills/eduviz/
├── SKILL.md                              # Skill definition (trigger, workflow)
├── schema/
│   └── eduviz-scene-v1.schema.json       # JSON Schema for scene descriptors
├── nlm-reference/
│   └── eduviz-guide-for-nlm.md           # Reference doc uploaded to NLM
├── generators/
│   ├── generate.sh                       # Main entry: --engine, --input, --output
│   ├── verify.sh                         # tsc verification loop (shared)
│   ├── extract-code.sh                   # Extract code block from AI text output
│   ├── claude-prompt.md                  # Prompt template for Claude generator
│   └── nlm-prompt.md                     # Prompt template for NLM generator
├── viewer/
│   └── eduviz-viewer.html                # Standalone HTML previewer
├── examples/
│   ├── gauss-sum.eduviz.json             # 等差数列求和
│   ├── chicken-rabbit.eduviz.json        # 鸡兔同笼
│   └── fraction-addition.eduviz.json     # 分数加法
└── bin/
    └── eduviz                            # CLI wrapper → symlinked to ~/.local/bin/
```

---

## Chunk 1: Schema + Examples (P0)

### Task 1: Create skill directory structure

**Files:**
- Create: `~/.claude/skills/eduviz/` (directory tree)

- [ ] **Step 1: Create directory structure**

```bash
mkdir -p ~/.claude/skills/eduviz/{schema,nlm-reference,generators,viewer,examples,bin}
```

- [ ] **Step 2: Verify structure**

Run: `find ~/.claude/skills/eduviz -type d | sort`
Expected: all 7 directories listed

---

### Task 2: Write JSON Schema

**Files:**
- Create: `~/.claude/skills/eduviz/schema/eduviz-scene-v1.schema.json`

- [ ] **Step 1: Write the JSON Schema file**

The schema validates EduViz Scene Descriptor files. Key rules:
- `eduviz` version string required, must be "1.0"
- `meta` required: topic, subject (enum), audience, aha_moment all required strings
- `variables` optional array, each with name, label, type (enum: integer/float/boolean), range (2-element array), default
- `visual_elements` required array, each with id, type, description
- `teaching_flow` required array, each with phase (enum: setup/interact/reveal), label, description; trigger optional
- `interactions` required array, each with type (enum: slider/button/drag/toggle), label or target, description optional
- `style_hints` optional object

- [ ] **Step 2: Validate schema is valid JSON Schema**

Run: `python3 -c "import json; json.load(open('$HOME/.claude/skills/eduviz/schema/eduviz-scene-v1.schema.json')); print('valid JSON')"`
Expected: "valid JSON"

- [ ] **Step 3: Commit**

```bash
cd ~/.claude/skills/eduviz && git init && git add schema/
git commit -m "feat(eduviz): add scene descriptor JSON schema v1.0"
```

---

### Task 3: Write 3 example scene descriptors

**Files:**
- Create: `~/.claude/skills/eduviz/examples/gauss-sum.eduviz.json`
- Create: `~/.claude/skills/eduviz/examples/chicken-rabbit.eduviz.json`
- Create: `~/.claude/skills/eduviz/examples/fraction-addition.eduviz.json`

- [ ] **Step 1: Write gauss-sum.eduviz.json**

Topic: 等差数列求和（高斯求和法）. Variables: n (3-12). Teaching flow: show bars → pair first/last → reveal formula n(n+1)/2. Use the example from the spec.

- [ ] **Step 2: Write chicken-rabbit.eduviz.json**

Topic: 鸡兔同笼（假设法）. Variables: heads (2-20), feet (min=heads*2, max=heads*4, step=2). Teaching flow: assume all chickens → add legs one by one → reveal answer. Based on the existing ChickenRabbitCage component we already built.

- [ ] **Step 3: Write fraction-addition.eduviz.json**

Topic: 分数加法 1/3 + 1/4. Variables: none (fixed fractions for simplicity). Teaching flow: show two pies → subdivide into 12ths (tongfen) → merge to 7/12.

- [ ] **Step 4: Validate all 3 against schema**

Run: `python3 -c "
import json, jsonschema
schema = json.load(open('$HOME/.claude/skills/eduviz/schema/eduviz-scene-v1.schema.json'))
for f in ['gauss-sum', 'chicken-rabbit', 'fraction-addition']:
    data = json.load(open(f'$HOME/.claude/skills/eduviz/examples/{f}.eduviz.json'))
    jsonschema.validate(data, schema)
    print(f'{f}: ✅')
"`
Expected: all 3 pass

- [ ] **Step 5: Commit**

```bash
cd ~/.claude/skills/eduviz && git add examples/
git commit -m "feat(eduviz): add 3 example scene descriptors"
```

---

## Chunk 2: NLM Reference Doc + Upload Test (P0)

### Task 4: Write NLM reference document

**Files:**
- Create: `~/.claude/skills/eduviz/nlm-reference/eduviz-guide-for-nlm.md`

- [ ] **Step 1: Write the reference doc**

Content structure:
1. One-paragraph overview of EduViz format
2. Complete schema field reference (copy from spec, simplified for NLM)
3. All 3 example scene descriptors inline with annotations
4. "How to generate a new scene" step-by-step guide
5. Common mistakes to avoid (based on our NLM test results: don't include SVG/CSS, keep descriptions natural language, variables must have precise ranges)
6. Quality checklist: aha_moment clear? variables bounded? teaching_flow has all 3 phases? interactions match variables?

- [ ] **Step 2: Upload to test NLM notebook and verify**

```bash
account=$(nlm-pick)
nlm --account "$account" source add ~/.claude/skills/eduviz/nlm-reference/eduviz-guide-for-nlm.md \
  --title "EduViz Scene Descriptor 参考指南 v1.0" \
  --notebook 53834341-8bee-4fa7-9aac-df744ad24c5f
```

- [ ] **Step 3: Test NLM generates valid scene JSON with only the reference doc**

```bash
nlm --account "$account" ask '请按照 EduViz 参考指南，为"勾股定理（面积证明法）"生成一个完整的 .eduviz.json 场景描述。目标受众是初中一年级，核心顿悟是通过拼接正方形看到 a²+b²=c²。只输出 JSON。' \
  --notebook 53834341-8bee-4fa7-9aac-df744ad24c5f
```

Validate output against schema. If >80% fields correct, NLM reference doc is good enough.

- [ ] **Step 4: Commit**

```bash
cd ~/.claude/skills/eduviz && git add nlm-reference/
git commit -m "feat(eduviz): add NLM reference document for scene generation"
```

---

## Chunk 3: Generators + Verification Loop (P1)

### Task 5: Write extract-code.sh utility

**Files:**
- Create: `~/.claude/skills/eduviz/generators/extract-code.sh`

- [ ] **Step 1: Write the script**

Takes stdin or file, extracts the first ````tsx` or ````typescript` or ````jsx` code block. Outputs only the code content (no fences). Falls back to extracting everything between first `import` and last `export default`.

- [ ] **Step 2: Test with NLM output we already have**

```bash
cat /tmp/nlm-code-gen-test.txt | bash ~/.claude/skills/eduviz/generators/extract-code.sh
```

Expected: clean React component code, no markdown fences, no "Answer:" prefix.

- [ ] **Step 3: Commit**

```bash
cd ~/.claude/skills/eduviz && git add generators/extract-code.sh
git commit -m "feat(eduviz): add code block extraction utility"
```

---

### Task 6: Write verify.sh (tsc verification loop)

**Files:**
- Create: `~/.claude/skills/eduviz/generators/verify.sh`

- [ ] **Step 1: Write the script**

Arguments: `verify.sh <tsx-file> [--engine nlm|claude] [--account <nlm-account>] [--notebook <id>]`

Logic:
1. Run `npx tsc --noEmit --esModuleInterop --jsx react-jsx --moduleResolution node --target es2020 <file>` with a minimal tsconfig
2. If passes → exit 0 with "✅ compiled"
3. If fails and no engine specified → exit 1 with errors
4. If fails and engine=nlm → feed errors to NLM, extract code, overwrite file, retry (max 3 rounds)
5. If fails and engine=claude → print errors for Claude to fix in-context

- [ ] **Step 2: Test with a known-good file**

```bash
bash ~/.claude/skills/eduviz/generators/verify.sh \
  /Users/yee/.claude/plugins/marketplaces/understand-anything/understand-anything-plugin/packages/dashboard/src/demo/math/ChickenRabbitCage.tsx
```

Expected: "✅ compiled"

- [ ] **Step 3: Test with a deliberately broken file**

Create a temp file with a type error, verify it detects and reports.

- [ ] **Step 4: Commit**

```bash
cd ~/.claude/skills/eduviz && git add generators/verify.sh
git commit -m "feat(eduviz): add tsc verification loop with NLM iterate support"
```

---

### Task 7: Write Claude generator prompt template

**Files:**
- Create: `~/.claude/skills/eduviz/generators/claude-prompt.md`

- [ ] **Step 1: Write the prompt template**

This is the prompt sent to Claude Code when generating a component. It combines:
- The math-visualization template constraints (SVG coordinate system, pointer events, etc.)
- The scene descriptor content (injected via placeholders)
- Output format requirements (single .tsx file, export default, no external deps)

Placeholders: `{{SCENE_JSON}}`, `{{TOPIC}}`, `{{AUDIENCE}}`, `{{AHA_MOMENT}}`

- [ ] **Step 2: Commit**

```bash
cd ~/.claude/skills/eduviz && git add generators/claude-prompt.md
git commit -m "feat(eduviz): add Claude generator prompt template"
```

---

### Task 8: Write NLM generator prompt template

**Files:**
- Create: `~/.claude/skills/eduviz/generators/nlm-prompt.md`

- [ ] **Step 1: Write the prompt template**

Simpler than Claude's (NLM has the reference doc as context). Key elements:
- Remind NLM to output complete, runnable React+TSX
- Specify: `import React, { useState, useMemo, useCallback } from 'react'`
- Dark theme #0a0a1a background
- `export default ComponentName`
- No external dependencies
- Placeholder: `{{SCENE_JSON}}`

- [ ] **Step 2: Commit**

```bash
cd ~/.claude/skills/eduviz && git add generators/nlm-prompt.md
git commit -m "feat(eduviz): add NLM generator prompt template"
```

---

### Task 9: Write main generate.sh entry point

**Files:**
- Create: `~/.claude/skills/eduviz/generators/generate.sh`

- [ ] **Step 1: Write the script**

Usage: `generate.sh --engine <claude|nlm> --input <scene.json> --output <Component.tsx> [--account <nlm-account>] [--notebook <nlm-notebook-id>]`

Logic:
1. Parse args
2. Validate input is valid JSON (quick `python3 -c "import json; json.load(open('$INPUT'))"`)
3. Read scene JSON, extract meta fields
4. **If engine=claude:** Fill claude-prompt.md template, pipe to `claude --print` (or output for manual use)
5. **If engine=nlm:** Fill nlm-prompt.md template, call `nlm --account $ACCOUNT ask "..." --notebook $NOTEBOOK`, pipe through extract-code.sh
6. Write output to .tsx file
7. Call `verify.sh` with appropriate engine flag
8. Report result

- [ ] **Step 2: Test end-to-end with NLM engine**

```bash
bash ~/.claude/skills/eduviz/generators/generate.sh \
  --engine nlm \
  --input ~/.claude/skills/eduviz/examples/gauss-sum.eduviz.json \
  --output /tmp/GaussSum.tsx \
  --account $(nlm-pick) \
  --notebook 53834341-8bee-4fa7-9aac-df744ad24c5f
```

Expected: /tmp/GaussSum.tsx exists and compiles

- [ ] **Step 3: Commit**

```bash
cd ~/.claude/skills/eduviz && git add generators/generate.sh
git commit -m "feat(eduviz): add main generator entry point with engine selection"
```

---

## Chunk 4: Standalone HTML Viewer (P1)

### Task 10: Write eduviz-viewer.html

**Files:**
- Create: `~/.claude/skills/eduviz/viewer/eduviz-viewer.html`

- [ ] **Step 1: Write the HTML file**

Single self-contained HTML file. Includes via CDN:
- React 18 UMD: `react.production.min.js` + `react-dom.production.min.js`
- Babel standalone: `babel.min.js` (for TSX → JS compilation)

Features:
- Full-page dark background (#0a0a1a)
- Drag-and-drop zone: "Drop a .tsx file here" centered text
- On file drop: read file content, compile with Babel (`presets: ['react', 'typescript']`), eval and render
- Error boundary: if compilation or rendering fails, show red error box with message
- URL param `?file=path` support (fetch via XMLHttpRequest for local file:// protocol)
- Manual refresh button
- File name display in top bar

Layout:
```
┌──────────────────────────────────┐
│ EduViz Viewer │ filename.tsx │ ↻ │
├──────────────────────────────────┤
│                                  │
│     [Rendered Component]         │
│                                  │
│                                  │
└──────────────────────────────────┘
```

- [ ] **Step 2: Test with existing ChickenRabbitCage component**

Open viewer in browser, drag in ChickenRabbitCage.tsx, verify it renders.

Note: The component uses `import React...` which Babel standalone handles by mapping to global `React`. Need to set up module shims in the viewer:
```js
window.require = (mod) => {
  if (mod === 'react') return React;
  if (mod === 'react-dom') return ReactDOM;
};
```

- [ ] **Step 3: Test with NLM-generated component**

Use the FractionAddition component NLM generated earlier (/tmp/nlm-code-gen-test.txt), extract and load.

- [ ] **Step 4: Commit**

```bash
cd ~/.claude/skills/eduviz && git add viewer/
git commit -m "feat(eduviz): add standalone HTML viewer with drag-and-drop TSX loading"
```

---

## Chunk 5: Skill Definition + CLI (P2)

### Task 11: Write SKILL.md

**Files:**
- Create: `~/.claude/skills/eduviz/SKILL.md`

- [ ] **Step 1: Write the skill definition**

```markdown
---
name: eduviz
description: 教学可视化生成（从语义脚本生成 React+SVG 交互组件，支持 NLM/Claude/多AI引擎）
---
```

Trigger words: "eduviz", "生成可视化", "教学可视化", "visualization"

Workflow documented in SKILL.md:
1. Check if user provided a scene.json or needs one generated
2. If no scene.json → generate one (Claude in-context, or guide user to NLM)
3. Select engine (default: claude, user can specify nlm/gemini/kimi)
4. Run `generate.sh`
5. Open viewer with `open ~/.claude/skills/eduviz/viewer/eduviz-viewer.html`
6. Report result

- [ ] **Step 2: Commit**

```bash
cd ~/.claude/skills/eduviz && git add SKILL.md
git commit -m "feat(eduviz): add skill definition"
```

---

### Task 12: Write CLI wrapper + symlink

**Files:**
- Create: `~/.claude/skills/eduviz/bin/eduviz`

- [ ] **Step 1: Write the CLI wrapper**

Thin wrapper around generate.sh that also handles:
- `eduviz generate --engine nlm --input scene.json --output Component.tsx`
- `eduviz preview Component.tsx` (opens viewer)
- `eduviz validate scene.json` (validates against schema)
- `eduviz batch ./scenes/ --engine nlm --output ./components/`

- [ ] **Step 2: Symlink to PATH**

```bash
chmod +x ~/.claude/skills/eduviz/bin/eduviz
ln -sf ~/.claude/skills/eduviz/bin/eduviz ~/.local/bin/eduviz
```

- [ ] **Step 3: Test CLI**

```bash
eduviz validate ~/.claude/skills/eduviz/examples/gauss-sum.eduviz.json
```

Expected: "✅ valid"

- [ ] **Step 4: Commit**

```bash
cd ~/.claude/skills/eduviz && git add bin/
git commit -m "feat(eduviz): add CLI wrapper with validate/generate/preview/batch"
```

---

## Chunk 6: End-to-End Validation (P2)

### Task 13: Full pipeline test

- [ ] **Step 1: NLM generates scene JSON from scratch**

Ask NLM (using only the uploaded reference doc) to generate a scene for a brand new topic we haven't tested: "圆的面积推导（无限切割法）"

- [ ] **Step 2: Validate the scene JSON**

```bash
eduviz validate /tmp/circle-area.eduviz.json
```

- [ ] **Step 3: Generate component with NLM engine**

```bash
eduviz generate --engine nlm --input /tmp/circle-area.eduviz.json --output /tmp/CircleArea.tsx
```

- [ ] **Step 4: Verify compilation**

```bash
npx tsc --noEmit /tmp/CircleArea.tsx
```

- [ ] **Step 5: Preview in viewer**

```bash
eduviz preview /tmp/CircleArea.tsx
```

Visually confirm the component renders correctly.

- [ ] **Step 6: Generate same scene with Claude engine (comparison)**

```bash
eduviz generate --engine claude --input /tmp/circle-area.eduviz.json --output /tmp/CircleAreaClaude.tsx
```

Compare quality between NLM and Claude outputs.

- [ ] **Step 7: Document results**

Record: NLM pass rate, Claude pass rate, quality comparison, time per generation.

---

## Summary

| Chunk | Tasks | Estimated effort | Key deliverable |
|-------|-------|-----------------|-----------------|
| 1 | T1-T3 | Schema + 3 examples | Scene descriptor format locked |
| 2 | T4 | NLM reference doc | NLM can generate valid scenes |
| 3 | T5-T9 | Generators + verify loop | Code generation pipeline works |
| 4 | T10 | HTML viewer | Instant local preview |
| 5 | T11-T12 | Skill + CLI | User-facing interface |
| 6 | T13 | E2E test | Pipeline validated end-to-end |
