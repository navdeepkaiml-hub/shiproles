<p align="center">
  <a href="https://navdeepkaiml-hub.github.io/shiproles/"><img src="docs/assets/shiproles.svg" width="100%" alt="ShipRoles — Switch agents. Keep the proof. In the ship workflow, security, accessibility and performance reviews run between coding and documentation."></a>
</p>

<p align="center">
  <a href="https://github.com/navdeepkaiml-hub/shiproles/actions/workflows/test.yml"><img src="https://github.com/navdeepkaiml-hub/shiproles/actions/workflows/test.yml/badge.svg?branch=main" alt="Test status on main"></a>
  <a href="https://github.com/navdeepkaiml-hub/shiproles/releases/latest"><img src="https://img.shields.io/github/v/release/navdeepkaiml-hub/shiproles?label=release&amp;color=6456D6&amp;labelColor=252942" alt="Latest release"></a>
  <a href="package.json"><img src="https://img.shields.io/badge/Node.js-20%2B-24754F?logo=nodedotjs&amp;logoColor=white&amp;labelColor=252942" alt="Node.js 20 or newer"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-6456D6?labelColor=252942" alt="MIT license"></a>
  <br>
  <a href="https://github.com/navdeepkaiml-hub/shiproles/stargazers"><img src="https://img.shields.io/github/stars/navdeepkaiml-hub/shiproles?style=flat&amp;logo=github&amp;label=stars&amp;labelColor=252942&amp;color=EAC65C" alt="GitHub stars"></a>
  <a href="https://github.com/navdeepkaiml-hub/shiproles/forks"><img src="https://img.shields.io/github/forks/navdeepkaiml-hub/shiproles?style=flat&amp;label=forks&amp;labelColor=252942&amp;color=6456D6" alt="GitHub forks"></a>
  <a href="https://github.com/navdeepkaiml-hub/shiproles/issues"><img src="https://img.shields.io/github/issues/navdeepkaiml-hub/shiproles?label=issues&amp;labelColor=252942&amp;color=3268B0" alt="Open issues"></a>
  <a href="https://github.com/navdeepkaiml-hub/shiproles/pulls"><img src="https://img.shields.io/github/issues-pr/navdeepkaiml-hub/shiproles?label=PRs&amp;labelColor=252942&amp;color=24754F" alt="Open pull requests"></a>
  <a href="https://github.com/navdeepkaiml-hub/shiproles/graphs/contributors"><img src="https://img.shields.io/github/contributors/navdeepkaiml-hub/shiproles?labelColor=252942&amp;color=6456D6" alt="GitHub contributors"></a>
  <a href="https://github.com/navdeepkaiml-hub/shiproles/commits/main/"><img src="https://img.shields.io/github/commit-activity/t/navdeepkaiml-hub/shiproles?label=commits&amp;labelColor=252942&amp;color=3268B0" alt="GitHub commit count"></a>
</p>

<p align="center">
  <strong>31 agent roles &nbsp; · &nbsp; 12 workflows &nbsp; · &nbsp; 1 portable skill</strong>
</p>

<p align="center">
  <a href="https://navdeepkaiml-hub.github.io/shiproles/#planner"><strong>▶ Try the planner</strong></a> &nbsp; · &nbsp;
  <a href="#quick-start">Install</a> &nbsp; · &nbsp;
  <a href="#agent-directory">Meet the agents</a> &nbsp; · &nbsp;
  <a href="#workflows">Workflows</a> &nbsp; · &nbsp;
  <a href="docs/hosts.md">Tool setup</a>
</p>

**ShipRoles lets you start a task in one coding tool and finish it in another.** The next agent gets the goal, the work already done, the test results and the next assignment. If the source changes after QA, ShipRoles flags the old result as **stale**.

For example, start a bug fix in Claude Code, hand the patch to Codex for testing and open the result in Cursor for review. All three tools can read the same local run in your Git working tree.

## Quick start

**🚀 Install the skill** from the root of your project. The [Skills CLI](https://github.com/vercel-labs/skills) will let you choose a compatible coding tool.

```sh
npx skills add navdeepkaiml-hub/shiproles --skill shiproles
```

**💬 Give your agent a task.** Try this in a project with a CSV export.

> Use ShipRoles to fix duplicate rows when an export retries. Keep the original row order. Reproduce the bug, make the smallest safe change, then hand it to QA. Show me the failing case, the passing test and any risks the reviewer found.

**🌐 Prefer to try it first?** [Build a prompt in your browser](https://navdeepkaiml-hub.github.io/shiproles/#planner). Pick a workflow, describe your goal and copy the result. The planner works without a model account.

The optional CLI needs **Node.js 20+**. Tracked runs also need **Git**. Review the [skill source](skills/shiproles/SKILL.md) before installing. The external installer has its own [telemetry settings](https://www.skills.sh/docs/cli).

## See it work

A customer retries an export. Order `8` appears twice. The coder removes duplicates and QA passes. Someone then adds a sort. The export still contains the right orders, but the order of the rows has changed.

| Step | Exported IDs | What ShipRoles reports |
| --- | --- | --- |
| 🐛 Reproduce the retry | `8, 2, 8` | The same order appears twice |
| ✅ Keep the first occurrence | `8, 2` | QA passes and review completes |
| 🟡 Edit the code after review | `2, 8` | The previous test result is stale |
| 🔴 Rerun the test | `2, 8` | The ordering assertion fails |
| 🟢 Remove the sort and retest | `8, 2` | The corrected version passes |

Run the [working example](examples/retry.mjs) with Node.js 20+ and Git. It installs ShipRoles in a temporary project, records the fix through the Claude Code copy (`.claude`) and runs QA through the Codex copy (`.agents`). Both copies read the same test results. The script removes the project on exit. It calls neither coding host and needs no API key.

```sh
git clone https://github.com/navdeepkaiml-hub/shiproles.git
cd shiproles
node examples/retry.mjs
```

### How a fix moves between agents

<img src="docs/assets/fix-workflow.svg" width="100%" alt="Reproduce the bug, write a patch, run QA and review the result before verification. Failed tests send the work back to the coder. Source edits require another QA pass.">

If a test fails, use `reopen coder` to send the failure back with a note. If the source changes after review, rerun `check` and repeat QA and review before calling `verify`.

The CLI records a check only against the files it observed. A passing command cannot prove coverage or independent review. Ignored dependencies and external services can change outside the snapshot. [Read the verification limits](docs/runs.md#what-the-commands-guarantee).

## Workflows

Choose the smallest workflow that fits the job. The counts below show the **default roles**. For parallel stages, the coordinator waits for every result before moving on.

| Workflow | Roles | When to use it |
| --- | ---: | --- |
| 🐛 `fix` | 4 | Reproduce a bug, patch it, test the fix and review the diff. |
| ✨ `feature` | 6 | Turn a user request into acceptance cases and a release decision. |
| 🎨 `ui` | 7 | Build an interface and check keyboard use, accessibility and performance. |
| 🔌 `api` | 7 | Design a contract, implement it and check authorization and error handling. |
| 🗄️ `data` | 7 | Rehearse a migration and check data quality, privacy and recovery. |
| 🧠 `ai` | 9 | Compare an AI feature with a baseline and inspect its failure cases. |
| 📱 `mobile` | 8 | Check offline behavior, app lifecycle, accessibility and privacy. |
| 🚨 `incident` | 7 | Trace a failure, plan recovery and verify the repair. |
| 📖 `docs` | 4 | Write a quickstart, improve the copy and test each step. |
| 🔍 `discover` | 4 | Research a user problem and find public evidence of demand. |
| 📣 `launch` | 7 | Identify an audience, draft an announcement and define an adoption metric. |
| 🚢 `ship` | 15 | Take a project from planning through implementation, QA and release review. |

`discover` and `launch` use manual evidence. A release recommendation leaves publication and deployment under your control. [See every role in execution order](skills/shiproles/references/field-guide.md#workflows).

## Agent directory

**31 roles** are available. A role defines a job and the evidence to return. Your coding tool decides whether it can launch separate workers. A single agent can also follow the steps in sequence and label its own review.

Expand a group to see what each role does. Select a role ID to open its full instructions.

<details>
<summary><strong>🧭 Planning, research and design · 4 roles</strong></summary>

| Role | What it does | What it returns |
| --- | --- | --- |
| [`planner`](skills/shiproles/references/field-guide.md#planner) | Defines the user, desired outcome and scope. | Acceptance cases and a non-goal. |
| [`researcher`](skills/shiproles/references/field-guide.md#researcher) | Compares options and checks conflicting evidence. | A sourced recommendation and a way to test it. |
| [`architect`](skills/shiproles/references/field-guide.md#architect) | Traces data flow and selects a reversible design. | Interface, file ownership and rollback plan. |
| [`designer`](skills/shiproles/references/field-guide.md#designer) | Maps loading, empty, success and error states. | An interaction flow and keyboard walkthrough. |

</details>

<details>
<summary><strong>🛠️ Engineering, data and AI · 9 roles</strong></summary>

| Role | What it does | What it returns |
| --- | --- | --- |
| [`diagnostician`](skills/shiproles/references/field-guide.md#diagnostician) | Isolates the first difference between a passing and failing case. | A minimal reproduction and likely cause. |
| [`coder`](skills/shiproles/references/field-guide.md#coder) | Implements one change and checks the regression. | A focused patch and observed test results. |
| [`frontend`](skills/shiproles/references/field-guide.md#frontend) | Builds responsive interactions and handles repeated actions. | Changed components and tested screen states. |
| [`backend`](skills/shiproles/references/field-guide.md#backend) | Implements service logic, validation and safe retries. | Request examples and integration results. |
| [`api`](skills/shiproles/references/field-guide.md#api) | Defines payloads, errors and behavior for older clients. | Contract examples and compatibility checks. |
| [`database`](skills/shiproles/references/field-guide.md#database) | Rehearses schema and query changes on disposable data. | Migration order and recovery steps. |
| [`data`](skills/shiproles/references/field-guide.md#data) | Checks data sources, missing records, duplicates and replay. | Reconciled counts and rejected records. |
| [`ml`](skills/shiproles/references/field-guide.md#ml) | Compares model performance against a baseline on held-out cases. | Metrics, failure examples and a release threshold. |
| [`mobile`](skills/shiproles/references/field-guide.md#mobile) | Checks device constraints, interruptions and offline recovery. | A platform matrix and remaining device gaps. |

</details>

<details>
<summary><strong>🧪 QA, code review and safety · 6 roles</strong></summary>

| Role | What it does | What it returns |
| --- | --- | --- |
| [`qa`](skills/shiproles/references/field-guide.md#qa) | Tests expected behavior, edge cases and regressions. | Commands, actual outcomes and a pass or block decision. |
| [`reviewer`](skills/shiproles/references/field-guide.md#reviewer) | Challenges the diff and looks for missing assertions. | Findings with file locations and severity. |
| [`security`](skills/shiproles/references/field-guide.md#security) | Checks trust boundaries, permissions and sensitive inputs. | Defensive fixes and unresolved risks. |
| [`privacy`](skills/shiproles/references/field-guide.md#privacy) | Traces personal data through storage, logs and deletion. | A data map and a redacted deletion check. |
| [`accessibility`](skills/shiproles/references/field-guide.md#accessibility) | Tests focus, names, status messages and keyboard navigation. | Barriers, reproduction steps and retest results. |
| [`performance`](skills/shiproles/references/field-guide.md#performance) | Measures a bottleneck under a repeatable workload. | Before-and-after measurements and trade-offs. |

</details>

<details>
<summary><strong>🚢 Delivery, reliability and release · 4 roles</strong></summary>

| Role | What it does | What it returns |
| --- | --- | --- |
| [`devops`](skills/shiproles/references/field-guide.md#devops) | Rehearses a clean build and plans a staged rollout. | Build instructions, artifact ID and stop conditions. |
| [`observability`](skills/shiproles/references/field-guide.md#observability) | Defines a failure signal and checks that recovery is visible. | An alert threshold, owner and recovery check. |
| [`incident`](skills/shiproles/references/field-guide.md#incident) | Separates confirmed impact from possible causes. | A timeline, mitigation and escalation plan. |
| [`release`](skills/shiproles/references/field-guide.md#release) | Checks acceptance evidence, installation and rollback readiness. | A ship or hold recommendation with reasons. |

</details>

<details>
<summary><strong>📣 Documentation, lead generation and growth · 5 roles</strong></summary>

| Role | What it does | What it returns |
| --- | --- | --- |
| [`docs`](skills/shiproles/references/field-guide.md#docs) | Runs a first-time setup and documents common failures. | A tested quickstart and troubleshooting steps. |
| [`lead-gen`](skills/shiproles/references/field-guide.md#lead-gen) | Finds public evidence of demand without collecting personal contacts or sending messages. | Audience, sources and opt-in channels. |
| [`launch`](skills/shiproles/references/field-guide.md#launch) | Checks community rules and prepares a factual announcement. | A draft, a demo link and a feedback question. |
| [`analytics`](skills/shiproles/references/field-guide.md#analytics) | Separates interest, installation and active use. | A dated baseline and a measurable experiment. |
| [`support`](skills/shiproles/references/field-guide.md#support) | Groups reports and reproduces user problems safely. | A redacted case, priority and workaround. |

</details>

<details>
<summary><strong>✍️ Ponytail, Humanizer and Caveman · 3 roles</strong></summary>

| Role | What it does | What it returns |
| --- | --- | --- |
| [`ponytail`](skills/shiproles/references/field-guide.md#ponytail) | Looks for reuse before adding code or dependencies. | The smallest safe change and work avoided. |
| [`humanizer`](skills/shiproles/references/field-guide.md#humanizer) | Makes technical writing natural while preserving facts and caveats. | Edited copy and claims that still need sources. |
| [`caveman`](skills/shiproles/references/field-guide.md#caveman) | Shortens status reports while preserving commands and warnings. | The result, proof and next action. |

These roles also work as styles. Combine them with `--style ponytail,caveman` or use `--style humanizer` for documentation. [Inspiration and attribution](docs/research.md#related-work).

</details>

## Tool support

| Coding tool | Portable skill | Native profiles |
| --- | --- | --- |
| Codex | `.agents/skills` | `.codex/agents/*.toml` |
| Claude Code | `.claude/skills` | `.claude/agents/*.md` |
| Cursor | `.agents/skills` | `.cursor/agents/*.md` |
| OpenCode | `.agents/skills` | `.opencode/agents/*.md` |
| Gemini CLI and GitHub Copilot | `.agents/skills` | Use the role cards |
| DeepSeek | Select a compatible host such as OpenCode | Use that host’s profiles |

[Codex skill discovery](docs/hosts.md#test-codex-discovery-locally) has been verified locally. Automated tests cover profile generation and installation. Actual delegation depends on host support, permissions and model configuration.

<details>
<summary><strong>⚙️ Install native profiles for one workflow or all 31 roles</strong></summary>

Use this option in place of the Skills CLI for the same destination. From the target project, clone the kit alongside it and preview the files before installing.

```sh
git clone https://github.com/navdeepkaiml-hub/shiproles.git ../shiproles-kit
kit=../shiproles-kit/skills/shiproles/scripts/shiproles.mjs
node "$kit" install codex,claude --agents fix --dry-run
node "$kit" install codex,claude --agents fix
node "$kit" doctor codex,claude --agents fix
```

Replace `fix` with `all` for the full set or `coder,qa,reviewer` for selected profiles. The installer refuses to overwrite changed files. [Installation and removal guide](docs/hosts.md).

</details>

## Switch tools mid-task

Use the same Git working tree in both tools. These shell examples assume a project install in `.agents`. For Claude Code alone, replace `.agents` with `.claude`.

**1. Start the fix** in the first tool.

```sh
cli=.agents/skills/shiproles/scripts/shiproles.mjs
node "$cli" start fix "Keep one row per order ID" --style ponytail
node "$cli" next
```

**2. Record the result** after reproducing the failure. Replace the example note with what you actually observed.

```sh
node "$cli" done diagnostician "Retrying order 8 produced two rows."
node "$cli" handoff
```

**3. Continue in the second tool.** Open the same project and ask the agent to read the handoff.

```sh
cli=.agents/skills/shiproles/scripts/shiproles.mjs
node "$cli" next coder
```

After the patch, record the coder’s evidence, run your test command at QA and review the result. [Follow the complete run](docs/runs.md) for the remaining commands and recovery steps.

| Command | Use it to |
| --- | --- |
| `plan` | Generate a prompt without writing a run file. |
| `role qa` | Inspect one role’s instructions and expected output. |
| `status --json` | Read progress and the next assignment from a script. |
| `check -- <command>` | Run a trusted test at QA and record the result. |
| `reopen` | Reset the affected stage and all later decisions. |
| `verify` | Check whether the run is complete and the evidence is current. |

> [!IMPORTANT]
> Run only commands you trust. ShipRoles stores notes locally in `.shiproles/`. Remove private details before sharing a handoff. [Security and limits](SECURITY.md)

## Contribute

Found a host configuration that works or a handoff that failed? [Share a compatibility report](https://github.com/navdeepkaiml-hub/shiproles/issues/new?template=host.yml) or [report a bug](https://github.com/navdeepkaiml-hub/shiproles/issues/new?template=bug.yml) with a small, reproducible example.

From a ShipRoles checkout, run `npm test` to check the CLI. See the [contribution guide](CONTRIBUTING.md) for browser tests and the [research notes](docs/research.md) for the workflow design.

<p align="center">
  <a href="https://navdeepkaiml-hub.github.io/shiproles/"><strong>Open the planner</strong></a> &nbsp; · &nbsp;
  <a href="https://github.com/navdeepkaiml-hub/shiproles/releases">Releases</a> &nbsp; · &nbsp;
  <a href="LICENSE">MIT license</a> &nbsp; · &nbsp;
  Built by <a href="https://github.com/navdeepkaiml-hub">Navdeep Kumar</a>
</p>
