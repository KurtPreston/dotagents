## Documentation and Rules

Write docs and agent rules for a person reading them start to finish. Length is a symptom; the goal is that each line earns its place.

- **READMEs** say what the project does, how to install and use it, and where to look next. Put deeper reference material in `docs/`, and leave out what the code already says, such as a file-by-file tour or a list of every flag. Docs earn their place by covering what code can't: setup, how the parts fit, and why things are the way they are.
- **Rules** (`AGENTS.md`, rule files, best-practices docs) are loaded into every session, so each one costs every task. State the principle and the reason for it, then only the cases an agent would get wrong without being told, with an example where it helps. A reason lets an agent handle cases the rule never listed. A list of cases with no reason only covers the ones written down.
- **Before adding a rule,** look for an existing one it belongs to. Fold the new case into it, or broaden its principle, rather than appending a new section. When a rule grows a list of special cases, look for the principle they share.
- **Move tool reference out of rules.** Command syntax, API fields, and step-by-step procedures belong in a skill or a doc that loads when needed. The rule says when to reach for it.
- **Write in plain sentences.** Don't make text shorter by compressing it into telegraphic notes, slash-separated lists, or nested parentheticals. That keeps the bulk and loses the readability. Cut whole items instead.
