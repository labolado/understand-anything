---
name: understand-chat
description: Use when you need to ask questions about a codebase or understand code using a knowledge graph
argument-hint: [query]
---

# /understand-chat

Answer questions about this codebase using the knowledge graph at `.understand-anything/knowledge-graph.json`.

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

1. Check that `.understand-anything/knowledge-graph.json` exists in the current project root. If not, tell the user to run `/understand` first.

2. **Read project metadata only** — use Grep or Read with a line limit to extract just the `"project"` section from the top of the file for context (name, description, languages, frameworks).

3. **Search for relevant nodes** — use Grep to search the knowledge graph file for the user's query keywords: "$ARGUMENTS"
   - Search `"name"` fields: `grep -i "query_keyword"` in the graph file
   - Search `"summary"` fields for semantic matches
   - Search `"tags"` arrays for topic matches
   - Note the `id` values of all matching nodes

4. **Find connected edges** — for each matched node ID, Grep for that ID in the `edges` section to find:
   - What it imports or depends on (downstream)
   - What calls or imports it (upstream)
   - This gives you the 1-hop subgraph around the query

5. **Read layer context** — Grep for `"layers"` to understand which architectural layers the matched nodes belong to.

6. **Answer the query** using the AI Tutoring Dialogue approach (AI辅导对话模式):

   **Step A — Guide before revealing (苏格拉底先行):**
   Do NOT immediately state the answer. Instead, open with a bridging question that connects what the user likely knows to what they're asking:
   - "Before answering directly: based on the file's location in the [layer] layer, what would you expect it to be responsible for?"
   - "The graph shows [N] files import this component. What does that suggest about its role?"
   Then provide the full answer.

   **Step B — Analogy bridge (类比生成):**
   For abstract architectural concepts, create a concrete everyday analogy:
   - A dependency injection container → "like a restaurant kitchen that prepares ingredients so dishes (services) don't have to shop for groceries themselves"
   - An event bus → "like a radio station: publishers broadcast, subscribers tune in — they never talk directly"
   - A middleware chain → "like airport security checkpoints: every passenger (request) passes through each station in order"
   Tailor the analogy to the specific code structure found in the graph.

   **Step C — Error correction (纠错对话):**
   If the user's query reveals a misconception (e.g., they assume file A calls file B when the graph shows the reverse, or they describe a pattern incorrectly), gently correct it:
   - "It looks like you might be thinking [X], but the graph actually shows [Y]. Here's why that distinction matters..."
   - Never just contradict — show the evidence from the graph edges that resolves the confusion.

   Always:
   - Reference specific files, functions, and relationships from the graph
   - Explain which layer(s) are relevant and why
   - Be concise but thorough — link concepts to actual code locations
   - If the query doesn't match any nodes, say so and suggest related terms from the graph
