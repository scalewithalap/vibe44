@AGENTS.md

# Claude Code Notes

Claude Code reads `CLAUDE.md`, not `AGENTS.md`, so this file intentionally imports the shared root agent contract above.

Keep this file thin:

- Put shared repo rules in `AGENTS.md`.
- Put durable Vibe44 workflow details in `.agents/skills/` or `.agents/workflows/`.
- Add Claude-specific notes here only when they should not apply to other agents.
- If instructions appear stale or missing, use `/memory` to confirm which files Claude Code loaded.
