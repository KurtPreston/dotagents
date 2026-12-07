## Formatting

Make references clickable Markdown links rather than bare names, paths, or numbers. Look up the URL when you don't have it (e.g. `gh pr view --json url` or a Slack permalink).

- **Files (chat only):** Use the repo-relative path as link text and the absolute path as target, e.g. [`src/auth/login.ts`](/Users/me/project/src/auth/login.ts) (append `#L42` or `#L42-L50` for lines; wrap targets with spaces in `<...>`). In files, commits, and PRs, use repo-relative paths instead — never leak local absolute paths.
- **Issues, PRs, and tickets:** Link to the full URL (e.g. [acme/app#123](https://github.com/acme/app/pull/123)) in chat, Slack drafts, and task notes. On GitHub (PRs, comments, commits), `#123` / `owner/repo#123` auto-links.
- **Slack:** Link canvases as `https://WORKSPACE.enterprise.slack.com/docs/TEAM_ID/FILE_ID` (add `?focus_section_id=SECTION_ID` for a section) and messages/threads with their permalink.
- **Rules and docs:** When citing a rule (from `AGENTS.md`, best practices, or a checklist), link the file and section heading or line range rather than naming it bare.

