---
name: graphify
description: Use when architectural context, dependency tracing, God Nodes, or knowledge graph analysis is needed.
argument-hint: "[question-or-symbol]"
---

# Analyze Architecture (Graphify)

## Repository Baseline

- Current schema baseline: 32 RLS-protected tables.
- Current unit test baseline: 74 files / 825+ test definitions.

## Agent Execution Contract

- **Input:** a scoped task that matches this workflow and names the target feature, route, provider, locale, or operational surface.
- **Loop:** inspect Graphify/code first, read the relevant skill, patch the smallest allowed files, verify with the workflow command, then report evidence and residual risk.
- **Tool constraints:** prefer `rg` for discovery, use existing package scripts, avoid network unless official current docs are required, and never edit unrelated files.
- **Output:** changed files, commands run, pass/fail evidence, and any assumptions that remain unverified.
- Current workflow baseline: 18 workflow playbooks.
- Keep touched skills, references, root docs, and relevant `docs/` pages synchronized with code changes.

Use this workflow when you need to understand the codebase architecture, discover God Nodes, or trace dependencies without reading hundreds of raw files.

## Prerequisites

1. Ensure the knowledge graph has been generated for this workspace.
2. Ensure the Graphify MCP server is available in the current session.
3. Treat Graphify output as orientation, then verify implementation details in source files before editing.

## Steps

### 1. Establish Orientation

Use Graphify before broad local reads when architectural impact is unclear:

- `graph_stats`: confirm graph size and community coverage
- `god_nodes`: identify central abstractions
- `query_graph`: ask focused questions such as "payment webhook idempotency" or "auth flow server actions"

### 2. Query the Knowledge Graph

Use MCP tools to fetch specific architectural context:

- `get_node`: fetch details about a specific function, class, or file
- `get_neighbors`: see what calls or is called by a specific node
- `shortest_path`: trace the execution path between two concepts, such as an API route and a database model

### 3. Verify in Source

After Graphify narrows the target, read the source files directly. For security-sensitive work, verify helpers such as `requireUser()`, `verifyAdmin()`, `logWebhookEventStart()`, `getPaymentProvider()`, and `is[Feature]Enabled()` before editing.

### 4. Update the Graph

If you make significant architectural changes (e.g., adding a new module or renaming core abstractions), remember to update the graph:

```bash
// turbo
python -m graphify update .
```

This ensures the next developer (or agent) has the latest map of the codebase.
