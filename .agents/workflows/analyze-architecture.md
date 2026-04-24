---
description: Run the Graphify MCP server for architectural analysis.
---

# Analyze Architecture (Graphify)

Use this workflow when you need to understand the codebase architecture, discover God Nodes, or trace dependencies without reading hundreds of raw files.

## Prerequisites

1. Ensure Graphify is installed (`pip install graphifyy`).
2. Ensure the knowledge graph is built (`/graphify .` or `python -m graphify update .`).
3. Ensure you have access to the Graphify MCP server.

## Steps

### 1. View the Architecture Summary
If the graph has already been built, view the generated report to understand the architectural structure at a high level.

```bash
// turbo
cat graphify-out/GRAPH_REPORT.md
```
*(Note: As an agent, use your `view_file` tool on `graphify-out/GRAPH_REPORT.md` instead of running `cat`.)*

### 2. Query the Knowledge Graph (MCP)
If you have the Graphify MCP server connected, use its tools to fetch specific architectural context:
- `get_node`: Fetch details about a specific function, class, or file.
- `get_neighbors`: See what calls or is called by a specific node.
- `shortest_path`: Trace the execution path between two concepts (e.g., from an API route to a database model).

### 3. Update the Graph
If you make significant architectural changes (e.g., adding a new module or renaming core abstractions), remember to update the graph:

```bash
// turbo
python -m graphify update .
```

This ensures the next developer (or agent) has the latest map of the codebase.
