---
description: Review the diff, commit all project changes with the given message, then rebase onto origin/main
---

Review the current changes, commit them, and sync with the remote.

1. Inspect the working tree before committing:
   - Run `git status` and `git diff` (plus `git diff --staged` if anything is
     already staged) to see exactly what changed.
   - Read the changed files where the diff alone is unclear. Flag anything that
     looks accidental, such as debug output, secrets, or unrelated edits.
   - If there are no changes to commit, say so and stop.
2. Stage and commit:
   - Stage the project changes with `git add -A`.
   - Commit with the message `$ARGUMENTS`. If `$ARGUMENTS` is empty, stop and
     ask for a commit message instead of inventing one.
3. Sync with the remote:
   - Run `git pull --rebase origin main`.
   - If the rebase hits conflicts, stop and report the conflicting files. Do not
     resolve them or abort the rebase unless asked.
4. Report the commit hash and subject, the files committed, and the result of
   the pull.
