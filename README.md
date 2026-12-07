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

With no agents named, the installer configures each agent whose command is on `PATH` or whose macOS app is installed. It never overwrites instruction files, skills, scripts, or MCP servers you added by hand, and it checks for conflicts before changing anything.

## Plugins

A plugin is a folder under `plugins/` with any of:

- `rules/*.md`: standing instructions, joined into the generated `AGENTS.md`.
- `skills/<name>/`: skills, linked into each agent's skills folder.
- `scripts/*`: executables, linked into `~/.agents/bin/` so rules and skills can call them by one path.
- `mcp/<name>.json`: MCP servers, either installed in every agent or called on demand through `~/.agents/bin/mcp-call`.
- `settings/{zed,claude,copilot}.json`: app settings to enforce.

`AGENTS.md` is generated, so don't edit it. Change a plugin's `rules/` in the plugin's own repository, commit there, and rerun `./install.sh`.

`plugins/dotagents-defaults/` is the built-in plugin, with universal rules and the `/deliberate`, `/ghostwrite`, `/handoff`, and `/wrap-up` skills. Git ignores every other folder under `plugins/`. List remote plugins in `dotagents.jsonc`; anything else there is local-only.

[docs/reference.md](docs/reference.md) covers plugin options and precedence, environment overrides, running on CI, and how settings and MCP servers are merged.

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

Tests use temporary homes, never your real agent settings.
