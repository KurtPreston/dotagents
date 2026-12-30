# Reference

Details for running and extending dotagents that go beyond the [README](../README.md).

## Plugins

`dotagents-defaults` loads first, then the plugins in `dotagents.jsonc` in the order listed, then any other folders in `plugins/` by name. Rules join `AGENTS.md` in that order and by filename within a plugin. A rule file whose name starts with `_` goes before every other plugin's rules.

Two plugins can't provide a skill, script, or MCP server with the same name, or set one setting to different values. The installer fails before changing anything. `mcp-call` is reserved. Rerunning the installer removes skills, scripts, and MCP servers that no plugin provides anymore.

`AGENTS.md` starts with a marker comment, and the installer refuses to replace an `AGENTS.md` without one. Move hand-written instructions into a plugin's `rules/` first.

### Worker rule bundle

Add an optional `"workerRules"` array of `"<plugin>/<file.md>"` entries to `dotagents.jsonc` to also generate `AGENTS-worker.md` with only those rules, in the order listed. Use it for isolated workers (such as Bekk container jobs) that should inherit code style and PR formatting rules without interactive, publishing, or board-access instructions.

### Remote plugins

List remote plugins in `dotagents.jsonc` at the repository root. Git ignores it; see `dotagents.example.jsonc`.

```jsonc
{
  "plugins": [
    { "name": "team", "git": "git@github.com:example/team-agents.git" },
    { "name": "mine", "git": "git@github.com:example/my-agents.git", "ref": "stable" },
  ],
}
```

- `name` is the folder under `plugins/`. `./install.sh --add GIT_URL [--name NAME]` appends an entry.
- `ref` is a branch or tag to follow. Without it, the plugin follows its remote's default branch.
- Each install clones missing plugins and fast-forwards the rest. It leaves a plugin alone, with a warning, when it has uncommitted changes, local commits, or another branch checked out, or when its fetch fails, so offline installs still work.
- `./install.sh -u` (`--update-plugins`) switches every configured plugin back to its remote's default branch and fast-forwards it, for that run only. Work on other branches is kept.
- A folder whose `origin` doesn't match its `git` URL fails the install.

## Agent detection

With no agents named, an agent counts as installed when one of its commands is on `PATH`, or on macOS its app is in `/Applications` or `~/Applications`. Config folders such as `~/.cursor` don't count, since an earlier install may have created them. Skipping an agent leaves what's already installed for it in place.

## Environment overrides

- `DOTAGENTS_APP_DIRS`: a `:`-separated list of folders to search for apps. Set it empty to detect agents by command alone.
- `CURSOR_HOME`, `ZED_HOME`, `CLAUDE_HOME`, `COPILOT_HOME`, `CODEX_HOME`, `AGENTS_HOME`: override where each agent's config lives.

## On a runner

This repository is also a GitHub or Gitea Actions action. It installs into temporary homes under `$RUNNER_TEMP` and exports their paths, such as `COPILOT_HOME`, so an agent run in a later step follows the installed rules. The runner needs Node 22.18 or later, for example from `actions/setup-node`.

```yaml
- uses: https://github.com/KurtPreston/dotagents@main
  with:
    targets: copilot # the default
    config: .github/dotagents.jsonc # optional; without it, only dotagents-defaults
    token: ${{ secrets.PLUGINS_TOKEN }} # optional; read access to private plugins
```

## App settings

| Overlay                 | Destination                   | Format |
| ----------------------- | ----------------------------- | ------ |
| `settings/zed.json`     | `$ZED_HOME/settings.json`     | JSONC  |
| `settings/claude.json`  | `$CLAUDE_HOME/settings.json`  | JSON   |
| `settings/copilot.json` | `$COPILOT_HOME/settings.json` | JSON   |

Overlays declare the settings a plugin enforces; everything else in the file is yours.

- Objects merge recursively. Scalars and arrays replace the previous value, and `null` is a value, not a deletion.
- Removing a key from an overlay stops enforcing it but leaves the installed value in place.
- Only the overlay's keys change. Formatting, comments in Zed's JSONC, and other keys survive. Copilot's `settings.json` is strict JSON, so the installer rejects it rather than discarding comments added to it.
- Malformed files, duplicate keys, and symlinked destinations are rejected before anything is written. Don't put secrets in overlays.

### Backups and recovery

A changed file gets an owner-only backup beside it, named `<file>.<random>.bak`, and the installer prints its path. The new file replaces the old one atomically. A run that changes nothing leaves the file untouched.

To undo an install, copy the printed backup over the settings file, then change the plugin's overlay before reinstalling, or the next install will apply it again. Backups can hold local secrets, so delete old ones yourself.

Install while the app isn't writing its settings. The installer notices a file that changed after it was read, but can't lock out other writers. Close Claude Code in particular, since it rewrites `~/.claude.json` while it runs.

## MCP servers

Declare each server once, in `mcp/<name>.json`. The name must match `[a-z0-9][a-z0-9_-]*`.

```json
{
  "command": "npx",
  "args": ["-y", "mcp-remote@0.1.38", "https://mcp.linear.app/mcp", "3119"],
  "load": "on-demand"
}
```

- `command` is required. `args`, `env`, `load`, and `tools` are optional, and any other key, such as `url`, is rejected. Only servers an agent launches as a local process are supported, though that process can connect to a hosted server, as `mcp-remote` does.
- Name the program, not where it's installed. For static servers, the installer looks up the command on `PATH` and gives agents its absolute path, since GUI apps may not inherit your shell's `PATH`. Rerun the installer after switching version managers. For on-demand servers, `mcp-call` looks up the command when you call the server, not during install. Both accept `~/` and absolute paths.
- Don't put secrets in declarations. Use servers that sign in on their own, such as through OAuth.
- `tools` limits which tools Copilot and Codex expose, such as to drop a server's write tools.

### Static or on-demand

`load` is `"static"` by default: the server is installed in every agent, and its tool definitions take up context in every session. Make servers you don't use in most sessions `"on-demand"`. They aren't installed anywhere. Agents call them through `mcp-call`, guided by a short skill that says when to reach for each one.

```sh
mcp-call                                 # list declared servers
mcp-call SERVER --list                   # list a server's tools
mcp-call SERVER --schema TOOL            # print a tool's input schema
mcp-call SERVER TOOL '{"arg": "value"}'  # call a tool and print its result
```

### Ownership

`~/.agents/state/mcp.json` records which servers dotagents installed for each agent. It replaces and removes only those, and never touches servers you added by hand. A hand-added server with a declared server's name is adopted if it's identical; otherwise the install fails and names it. Writes follow the same backup and atomic-replace rules as [app settings](#backups-and-recovery). In Codex's `config.toml`, write servers as `[mcp_servers.<name>]` tables; dotted keys fail the install.
