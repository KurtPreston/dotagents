# dotagents

An installer for agent plugins. It gives Cursor, Zed, Claude Code, GitHub Copilot, and Codex one set of standing instructions, skills, scripts, MCP servers, and app settings, gathered from plugins that can each live in their own repository.

## Quick start

Requires Bash, Node 22.18+, and `npm`.

```sh
git clone https://github.com/KurtPreston/dotagents.git && cd dotagents
./install.sh --add git@github.com:example/team-agents.git   # optional: add a plugin repo
./install.sh
```

Share a `dotagents.jsonc` with teammates to give them the same plugin set. Rerun `./install.sh` after editing rules, skills, scripts, MCP servers, or settings overlays.

## Usage

```sh
./install.sh                  # configure every detected agent
./install.sh zed copilot      # configure specific agents (cursor, zed, claude, copilot, codex)
./install.sh -u               # reset remote plugins to their default branches and fast-forward
```

| Agent          | Standing instructions                        | Skills              | MCP servers                                        |
| -------------- | -------------------------------------------- | ------------------- | -------------------------------------------------- |
| Cursor         | `~/.cursor/rules/dotagents.mdc`              | `~/.agents/skills/` | `~/.cursor/mcp.json`                               |
| Zed            | `~/.config/zed/AGENTS.md` symlink            | `~/.agents/skills/` | `context_servers` in `~/.config/zed/settings.json` |
| Claude Code    | `~/.claude/CLAUDE.md` symlink                | `~/.claude/skills/` | `~/.claude.json`                                   |
| GitHub Copilot | `~/.copilot/copilot-instructions.md` symlink | `~/.agents/skills/` | `~/.copilot/mcp-config.json`                       |
| Codex          | `~/.codex/AGENTS.md` symlink                 | `~/.agents/skills/` | `mcp_servers` in `~/.codex/config.toml`            |

Existing user-managed instruction files, skills, scripts, and hand-added MCP servers are never overwritten; conflicts fail before any write.

## Plugins

Plugins live under `plugins/<name>/` and can contain any combination of:

- `rules/*.md` — concatenated into the generated `AGENTS.md` (prefix `_` to load first).
- `skills/<name>/` — symlinked into each agent's skills directory.
- `scripts/*` — executables symlinked into `~/.agents/bin/`.
- `mcp/<name>.json` — static or on-demand MCP server declarations (on-demand servers run via `~/.agents/bin/mcp-call`).
- `settings/{zed,claude,copilot}.json` — app settings overlays merged minimally with backups.

`plugins/dotagents-defaults/` is the built-in plugin (universal rules plus `/deliberate`, `/ghostwrite`, `/handoff`, and `/wrap-up`). All other folders under `plugins/` are git-ignored and managed via `dotagents.jsonc` or kept local.

See [docs/reference.md](docs/reference.md) for remote plugin options, environment overrides, the GitHub/Gitea Actions runner (`action.yml`), settings merge semantics, and MCP server details.

## Development

Read [docs/best-practices.md](docs/best-practices.md) first. Everything runs directly in Node via TypeScript type stripping, with no build step:

```sh
npm ci
npm run typecheck
npm run lint
npm run format:check
npm test
bash -n install.sh
```
