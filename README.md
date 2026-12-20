# ShipRoles

**Start a fix in one coding agent. Hand it to another with a record of what passed.**

ShipRoles carries the goal, completed work and next assignment between coding tools. If a file changes after QA, the CLI marks the evidence stale. You can see why a task is blocked without reading a chat transcript.

[**Try the live planner**](https://navdeepkaiml-hub.github.io/shiproles/) · [Run the example](#see-it-work) · [Browse 31 roles](skills/shiproles/references/field-guide.md) · [Install for your tool](docs/hosts.md) · [Research notes](docs/research.md)

[![Tests](https://github.com/navdeepkaiml-hub/shiproles/actions/workflows/test.yml/badge.svg)](https://github.com/navdeepkaiml-hub/shiproles/actions/workflows/test.yml)

## See it work

Run a real regression in a temporary Git project. Requires Node.js 20+ and Git. No model account, install step or API key needed.

```sh
git clone https://github.com/navdeepkaiml-hub/shiproles.git
cd shiproles
node examples/retry.mjs
```

The example removes duplicate rows, introduces an ordering bug after review, and then repairs it.

```text
1. Reproduced · retry returns [8, 2, 8]
2. Handoff · Next · qa
3. Complete · recorded check passed
4. Edited after QA · stale evidence blocked
5. Reran tests · sorting broke order, check failed
6. Complete · recorded check passed
```

## Add the skill

From the project you want to work on, use the [Skills CLI](https://github.com/vercel-labs/skills) to select a host. Review the source first. The external installer has its own telemetry settings.

```sh
npx skills add navdeepkaiml-hub/shiproles --skill shiproles
```

Then ask your coding agent to do something specific.

> Use ShipRoles to investigate duplicate rows when an export retries. Preserve first-seen order. Reproduce the bug, fix it and hand the result to QA. Use separate workers if available. Tell me if the review was a self-review.

For **native subagents**, run the built-in installer from a separate checkout. [See installation, removal and host checks](docs/hosts.md).

```sh
node ../shiproles/skills/shiproles/scripts/shiproles.mjs install codex,claude --agents fix --dry-run
node ../shiproles/skills/shiproles/scripts/shiproles.mjs install codex,claude --agents fix
node ../shiproles/skills/shiproles/scripts/shiproles.mjs doctor codex,claude --agents fix
```

Codex, Claude Code, Cursor and OpenCode have profile generators. Gemini CLI and GitHub Copilot use the portable skill. DeepSeek works through a compatible provider setup such as OpenCode. The host decides whether it can launch a worker. You can also paste a generated plan into a chat tool.

## Pick the smallest useful team

| Task | Workflow | What you get |
| --- | --- | --- |
| Fix a regression | `fix` | Reproducer → coder → QA → reviewer |
| Build a product | `feature`, `ship` | Acceptance cases, implementation, evidence and a release decision |
| Change a specific surface | `ui`, `api`, `mobile`, `data`, `ai` | Specialists for the risks in that change |
| Respond to a failure | `incident` | Impact, recovery plan and retest |
| Find users or explain a release | `discover`, `docs`, `launch` | Sourced audience research, a checked example or a launch draft |

Add a specialist with `--add privacy`. Use `--style ponytail` to prefer reuse, `--style humanizer` for reader-first copy and `--style caveman` for short status reports. These are independent interpretations of [community ideas](docs/research.md#related-work).

## Switch tools mid-task

After installing the skill, run these commands from the target Git root. A Claude-only install uses `.claude` instead of `.agents`.

```sh
cli=.agents/skills/shiproles/scripts/shiproles.mjs
node "$cli" start fix "Keep one row per order ID" --style ponytail
node "$cli" next
```

Once you reproduce the problem, record the outcome. In a second tool in the same working tree, read the handoff and continue.

```sh
node "$cli" done diagnostician "Retrying order 8 produced two rows."
node "$cli" handoff
```

[Follow a complete run](docs/runs.md) through implementation, a real `check -- <command>`, review and `verify`. For a prompt without a ledger, use `plan` instead of `start`.

**What a pass means.** A chosen command exited zero and the observed source fingerprint still matches. It cannot prove adequate tests, honest notes or independent review. Ignored dependencies and external systems are outside the snapshot. Discovery and launch are manual workflows. Only run commands you trust. Read [security and limits](SECURITY.md) before using a shared checkout.

## Contribute

Run the [Codex discovery check](docs/hosts.md#test-codex-discovery-locally) without a model call, try [another host](docs/hosts.md#confirm-discovery), [report a bug](https://github.com/navdeepkaiml-hub/shiproles/issues/new?template=bug.yml) or [contribute a test](CONTRIBUTING.md). The CLI has zero runtime package dependencies. Run `npm test` locally.

[MIT license](LICENSE) · Built by [Navdeep Kumar](https://github.com/navdeepkaiml-hub)
