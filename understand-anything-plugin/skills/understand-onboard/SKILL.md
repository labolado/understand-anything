---
name: understand-onboard
description: Use when you need to generate an onboarding guide for new team members joining a project
---

# /understand-onboard

Generate a comprehensive onboarding guide from the project's knowledge graph.

## Graph Structure Reference

The knowledge graph JSON has this structure:
- `project` — {name, description, languages, frameworks, analyzedAt, gitCommitHash}
- `nodes[]` — each has {id, type, name, filePath, summary, tags[], complexity, languageNotes?}
  - Node types: file, function, class, module, concept
  - IDs: `file:path`, `func:path:name`, `class:path:name`
- `edges[]` — each has {source, target, type, direction, weight}
  - Key types: imports, contains, calls, depends_on
- `layers[]` — each has {id, name, description, nodeIds[]}
- `tour[]` — each has {order, title, description, nodeIds[]}

## How to Read Efficiently

1. Use Grep to search within the JSON for relevant entries BEFORE reading the full file
2. Only read sections you need — don't dump the entire graph into context
3. Node names and summaries are the most useful fields for understanding
4. Edges tell you how components connect — follow imports and calls for dependency chains

## Instructions

1. Check that `.understand-anything/knowledge-graph.json` exists. If not, tell the user to run `/understand` first.

2. **Read project metadata** — use Grep or Read with a line limit to extract the `"project"` section (name, description, languages, frameworks).

3. **Read layers** — Grep for `"layers"` to get the full layers array. These define the architecture and will structure the guide.

4. **Read the tour** — Grep for `"tour"` to get the guided walkthrough steps. These provide the recommended learning path.

5. **Read file-level nodes only** — use Grep to find nodes with `"type": "file"` in the knowledge graph. Skip function-level and class-level nodes to keep the guide high-level. Extract each file node's `name`, `filePath`, `summary`, and `complexity`.

6. **Identify complexity hotspots** — from the file-level nodes, find those with the highest `complexity` values. These are areas new developers should approach carefully.

7. **Generate the onboarding guide** using a six-phase teaching structure (一节课标准模式组合框架):

   **Phase 1 — Activate (激活阶段, ~5 min read)**
   Open with a hook that activates prior knowledge. Show a high-level concept map of the architecture layers. Ask: "What kind of project do you think this is, based on its name and tech stack?" Use a Poll/Questionnaire format to frame 2-3 guiding questions the onboarding will answer.

   **Phase 2 — Teach (讲授阶段, ~10 min read)**
   Present the architecture with a narrative, not a list. Use a layered reveal: start with the big picture (layers diagram), then zoom into each layer with its key files. Recommend: annotated diagram + step-by-step reveal animation of the dependency graph.

   **Phase 3 — Explore (探索阶段, ~8 min read)**
   Guide the reader through the knowledge graph's `tour[]` steps — this is the "guided exploration" phase. Encourage them to open each file as they follow the tour. Suggest: "Try to predict what the next file does before reading its summary."

   **Phase 4 — Practice (练习阶段, ~10 min read)**
   For each architecture layer, provide 2-3 targeted questions at increasing Bloom's levels:
   - Remember: "Name the 3 files in the [layer] layer."
   - Apply: "Trace the flow from [entry point] to [key service] — which files are visited?"
   - Analyze: "Why does [module A] not directly import [module B]? What pattern does this enforce?"

   **Phase 5 — Assess (评估阶段, ~5 min read)**
   Present a "boss challenge" — a realistic scenario that requires synthesizing knowledge from multiple layers:
   - Example: "A bug is reported in [feature]. Starting from the knowledge graph, identify which files you would inspect first and why."
   Celebrate successful reasoning with a milestone: "You've now mapped the full dependency chain!"

   **Phase 6 — Reflect (反思阶段, ~2 min read)**
   Close with reflection prompts:
   - "What was the most surprising architectural decision you found?"
   - "Which area do you still have questions about? (Hint: run `/understand-explain [file]` on it)"
   - Suggest a skill mastery checklist: □ Can name all layers □ Can trace a feature end-to-end □ Can find any file in <30 seconds

   **Gamification suggestions (游戏化建议):**
   - Progress bar: show "X of Y files explored" as the reader goes through the guided tour
   - Skill mastery bars: one bar per architecture layer, filled as the reader explores that layer
   - Achievement unlocks: "First Dependency Traced", "Architecture Overview Mastered", "Full Tour Complete"

   Also include:
   - **Project Overview**: name, languages, frameworks, description (from project metadata)
   - **Architecture Layers**: each layer's name, description, and key files (from layers + file nodes)
   - **Key Concepts**: important patterns and design decisions (from node summaries and tags)
   - **File Map**: what each key file does (from file-level nodes, organized by layer)
   - **Complexity Hotspots**: areas to approach carefully (from complexity values)

8. Format as clean markdown
9. Offer to save the guide to `docs/ONBOARDING.md` in the project
10. Suggest the user commit it to the repo for the team
