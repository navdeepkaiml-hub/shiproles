# How a run works

A run is local to a Git working tree. A single coordinator records evidence. Workers only return results. Use `--id export` on each command to keep separate goals in the same working tree. The default is `main`. Each run has its own ledger, but source changes affect all snapshots in that tree.

The examples use a local variable in a POSIX shell after [project installation](hosts.md). For a Claude-only install change `.agents` to `.claude`.

```sh
cli=.agents/skills/shiproles/scripts/shiproles.mjs
node "$cli" start fix "Keep the first CSV row for each order ID" --style ponytail
node "$cli" next
```

After actually reproducing the failure, record the observation. Examples below assume an existing, reviewed test file. Use your real path and evidence.

```sh
node "$cli" done diagnostician "Retry of 8,2,8 produced three rows instead of two."
node "$cli" next
# Implement the fix, then record the resulting diff.
node "$cli" done coder "export.mjs now keeps the first row for each order ID."
node "$cli" handoff
```

Switch to a second coding tool in the same working tree. Ask it to inspect the handoff, challenge the acceptance cases and test the actual source.

```sh
node "$cli" next qa
node "$cli" check --label "CSV regression" -- node --test test/export.test.mjs
# Only after observing the results
node "$cli" done qa "Retry, empty input and ordering assertions passed."
node "$cli" next reviewer
# Record an actual review. Name self-review when applicable.
node "$cli" done reviewer "Reviewed first-row behavior and confirmed stable order."
node "$cli" verify
```

If QA fails or the reviewer finds a blocker, run `node "$cli" reopen coder "Describe the failing case"`. Reopening clears the entire selected stage including peers, plus later decisions. It clears the check if QA is affected. Record the new evidence and retest. Repeating `check` after QA also clears QA and downstream decisions. By default the most recent check replaces earlier results. Use one command for the full suite, or choose separate named checks at the start.

## Require several checks

Suppose a syntax check succeeds but a retry test still fails. Both results matter to the next owner. With 0.2.0, declare the names when you plan or start a run. Only workflows with QA accept this option.

```sh
node "$cli" start fix "Keep the first CSV row for each order ID" --id csv --require syntax,retry
# Reproduce and fix the bug. Record both roles with done and --id csv.
# At QA, use your actual paths and trusted commands.
node "$cli" check --id csv --label syntax -- node --check export.mjs
node "$cli" handoff --id csv
node "$cli" check --id csv --label retry -- node --test test/export.test.mjs
node "$cli" status --id csv
# Record QA and review after observing the results.
node "$cli" verify --id csv --json
```

- Choose 1–16 unique names, each starting with a lowercase letter and containing up to 32 lowercase letters, digits or hyphens. Supply one comma-separated list. Names are labels only. ShipRoles never looks up a command by name.
- Run checks in any order. Each label keeps its most recent attempt. A failed or missing check blocks QA even when another check passed. A pass from a different source snapshot shows as stale. Rerun every stale check on the current tree.
- Rerunning a check after QA clears the QA note and later decisions. Results for other labels remain visible. Explicitly reopening QA or an earlier role clears every check.
- `verify --json` reports `next`, `result`, `complete` and, for named checks, `checkResults`. It omits goals, notes and command details. Use non-sensitive names. For mixed results, the summary prioritizes running, failed, stale and pending checks in that order. Only a full set of current passes allows QA to sign off.
- `status --json` includes private notes and the recorded evidence. Named runs store each attempt in `checks` and leave `test` null. Single-check runs keep the original `test` field. A stored pass can be stale, so use the computed results to decide what to rerun.

## What the commands guarantee

| Command | Behavior |
| --- | --- |
| `plan <workflow> "<goal>"` | Print a self-contained prompt. Use `--json` for the route data. No files written. |
| `list` or `role <name>` | Find workflow IDs or read one job. |
| `start` | Create `.shiproles/<id>.json` and a local ignore rule. An existing record is never replaced. |
| `next [role]` | Print active work with the goal, stages and recorded notes. By name, return just one available role. |
| `done <role> "<evidence>"` | Record one line of evidence for a current role. Parallel roles may finish in either order. |
| `status --json` | Read the current state including `next`, `result` and `complete`. Notes are private by default. |
| `handoff` | Print a Markdown summary. Inspect it before sharing with another tool. |
| `check -- <executable> [args...]` | At QA, run a reviewed command directly and compare the source tree before and after. No shell expansion by ShipRoles. A 15-minute timeout is requested. |
| `verify` | Return 0 for a complete, current run, 1 for pending, failed or stale work, 2 on usage or read errors. Other commands return 2 on errors including a failed `check`. |

`--add security,privacy` inserts additional specialists before QA or the final release decision. It keeps existing roles in place. `--style ponytail,humanizer,caveman` applies editing or communication preferences across the workflow.

**Evidence limits.** Each pass is a local record of one command exiting zero with the same observable inputs. The label, timestamp, exit status and source fingerprint are recorded. The program arguments and terminal output are not saved automatically. Notes are user supplied. ShipRoles cannot judge whether a test is relevant, prove a second agent participated or prevent manual state edits. Research and launch workflows use manual evidence only. Never use this local state as the only release gate.

Snapshots include regular tracked and non-ignored untracked files, modes and symbolic link targets, excluding the root ledger. An ignored dependency or the contents behind a link can change independently. Submodules, non-UTF-8 paths, files over 64 MiB and trees over 512 MiB are unsupported in this version. For these projects use `plan` and your CI. Use a direct executable such as `node` in environments where package manager commands are shell scripts.

If an interrupted write leaves a lock, first confirm that no writer or check is active. Back up the run and remove only the matching stale `.json.lock`. An interrupted test remains incomplete. Run the check again and record fresh evidence.
