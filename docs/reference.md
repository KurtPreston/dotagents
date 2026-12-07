# Reference

Operator details for `dotagents` that go beyond the [README](../README.md).

## Remote plugins

List remote plugins in `dotagents.jsonc` at the repository root (git-ignored; see `dotagents.example.jsonc`):

```jsonc
{
  "plugins": [
    { "name": "team", "git": "git@github.com:example/team-agents.git" },
    { "name": "mine", "git": "git@github.com:example/my-agents.git", "ref": "stable" },
  ],
}
```

- `ref` pins a branch or tag; omitting it follows the remote's default branch.
- Each install clones missing plugins and fast-forwards clean ones. Dirty checkouts, local commits, other branches, and unreachable remotes are skipped with a warning.
- `./install.sh -u` (`--update-plugins`) switches configured plugins back to their remote's default branch and fast-forwards them without editing `dotagents.jsonc`.
- A folder whose `origin` doesn't match `git` fails the install. Unlisted folders under `plugins/` are local-only plugins.

## Environment overrides

- `DOTAGENTS_APP_DIRS` — `:`-separated app search dirs on macOS (empty string detects by `PATH` commands only).
- `CURSOR_HOME`, `ZED_HOME`, `CLAUDE_HOME`, `COPILOT_HOME`, `CODEX_HOME`, `AGENTS_HOME` — override target config directories.

## On a runner

`action.yml` runs `./install.sh --runner`, which installs into temporary homes under `$RUNNER_TEMP` and exports their paths to `$GITHUB_ENV` (default target: `copilot`):

```yaml
- uses: https://github.com/KurtPreston/dotagents@main
  with:
    targets: copilot
    config: .github/dotagents.jsonc # optional; defaults to dotagents-defaults only
    token: ${{ secrets.PLUGINS_TOKEN }} # optional; clones private plugins over HTTPS
```

The runner needs Node 22.18+ (e.g. via `actions/setup-node`).

## App settings overlays

| Overlay                 | Destination                   | Format |
| ----------------------- | ----------------------------- | ------ |
| `settings/zed.json`     | `$ZED_HOME/settings.json`     | JSONC  |
| `settings/claude.json`  | `$CLAUDE_HOME/settings.json`  | JSON   |
| `settings/copilot.json` | `$COPILOT_HOME/settings.json` | JSON   |

- Overlays merge recursively across plugins (objects merge; scalars/arrays replace; `null` is a literal value, not a delete). Conflicting values for the same key fail the install before any write.
- Removing a key stops enforcing it but does not delete the existing value from the user's file.
- Existing files are edited minimally (unrelated keys, formatting, and JSONC comments survive), backed up to `<file>.<random>.bak` (`0600`), and atomically replaced. No-op runs leave files untouched.
- Malformed JSON, duplicate keys, symlink destinations, and concurrent edits between read and write are rejected. Do not commit secrets in overlays.

## MCP servers

Declare each server in `mcp/<name>.json` (`[a-z0-9][a-z0-9_-]*`):

```json
{
  "command": "npx",
  "args": ["-y", "mcp-remote@0.1.38", "https://mcp.linear.app/mcp", "3119"],
  "env": {},
  "load": "static",
  "tools": ["*"]
}
```

- `command` is required; `args`, `env`, `load` (`"static"` default or `"on-demand"`), and `tools` (allowlist for Copilot/Codex) are optional. Bare command names are resolved on `PATH` at install time so GUI apps find them; `~/` and absolute paths work too.
- **On-demand servers** aren't written to agent configs (keeping static context small). Agents invoke them via `~/.agents/bin/mcp-call`:
  ```sh
  mcp-call                                 # list declared servers
  mcp-call SERVER --list                   # list tools
  mcp-call SERVER --schema TOOL            # print input schema
  mcp-call SERVER TOOL '{"arg": "value"}'  # call tool
  ```
- **Ownership:** `~/.agents/state/mcp.json` tracks dotagents-managed servers per agent. Removed declarations are cleaned up; hand-added servers are untouched (identical ones are adopted, conflicting ones fail the install).
- **Writes:** Same backup, minimal-edit, and atomic-replace guarantees as app settings. Close Claude Code before installing since it rewrites `~/.claude.json` while running.
