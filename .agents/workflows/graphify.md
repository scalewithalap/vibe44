---
description: 
---

## Workflow: graphify

**Command:** /graphify
**Description:** Turn any folder of files into a navigable knowledge graph

## Agent Execution Contract

- **Input:** a local path, GitHub URL, graph update request, graph query, shortest-path request, or audit request.
- **Loop:** identify corpus -> read `.agents/skills/graphify/SKILL.md` -> choose build/update/query/path mode -> run Graphify MCP or CLI -> inspect generated artifacts -> report extracted/inferred confidence.
- **Tool constraints:** prefer Graphify MCP when active; prefer `graphify update .` after code edits; do not print sensitive skipped filenames; do not treat inferred edges as confirmed code facts.
- **Output:** command evidence, graph artifacts, corpus scope, skipped-sensitive count when applicable, and residual ambiguity.

## Steps

Follow the graphify skill installed at ~/.agents/skills/graphify/SKILL.md to run the full pipeline.

If no path argument is given, use `.` (current directory).
