# Use the same task in another coding tool

Skills provide a procedure. Native profiles let a compatible host delegate a role. The host owns scheduling, model access, costs and permissions. ShipRoles never starts a separate model or proxies your requests.

## Install in a project

Review the source, then run the following from the target repository root. Node.js 20+ and Git are required for this path. Keep the clone outside your project.

```sh
git clone https://github.com/navdeepkaiml-hub/shiproles.git ../shiproles-kit
node ../shiproles-kit/skills/shiproles/scripts/shiproles.mjs install codex,claude --agents fix --dry-run
node ../shiproles-kit/skills/shiproles/scripts/shiproles.mjs install codex,claude --agents fix
```

Change the comma-separated targets as needed. Without `--agents` only the skill and its support files are installed. Choose a workflow such as `fix`, a list such as `coder,qa,security`, or `all` for all 31 profiles. A single name shared by a workflow and a role selects the workflow. Use the portable skill for individual cards without installing any profiles. The CLI can also be installed in an isolated tool directory from a reviewed local package.

| Target | Project skill directory | Optional native profiles | Host reference |
| --- | --- | --- | --- |
| codex | `.agents/skills/shiproles` | `.codex/agents/shiproles-*.toml` | [Skills](https://developers.openai.com/codex/skills/) · [Agents](https://developers.openai.com/codex/subagents/) |
| claude | `.claude/skills/shiproles` | `.claude/agents/shiproles-*.md` | [Skills](https://code.claude.com/docs/en/skills) · [Agents](https://code.claude.com/docs/en/sub-agents) |
| cursor | `.agents/skills/shiproles` | `.cursor/agents/shiproles-*.md` | [Skills](https://cursor.com/docs/skills) · [Agents](https://cursor.com/docs/subagents) |
| opencode | `.agents/skills/shiproles` | `.opencode/agents/shiproles-*.md` | [Skills](https://opencode.ai/docs/skills/) · [Agents](https://opencode.ai/docs/agents/) |
| gemini | `.agents/skills/shiproles` | Skill only | [Gemini CLI](https://geminicli.com/docs/cli/skills/) |
| copilot | `.agents/skills/shiproles` | Skill only | [GitHub Copilot](https://docs.github.com/en/copilot/concepts/customizations/agent-skills) |
| portable | `.agents/skills/shiproles` | Skill only | [Agent Skills format](https://agentskills.io/specification) |

For **DeepSeek**, configure a compatible host separately using the provider’s [OpenCode integration](https://api-docs.deepseek.com/quick_start/agent_integrations/opencode/) or [Claude Code integration](https://api-docs.deepseek.com/quick_start/agent_integrations/claude_code/), then select that host. Keep provider keys out of prompts, profiles, CLI arguments and run notes. In a chat-only tool, paste the output of `plan` and carry a redacted handoff manually.

## Check the installed copies

Run this from the target project using the separate checkout, with the same hosts and profiles as the install.

```sh
node ../shiproles-kit/skills/shiproles/scripts/shiproles.mjs doctor codex,claude --agents fix
```

A clean result is `24/24 files match ShipRoles 0.1.0`. Missing or changed files produce a list of paths and exit code 1. A linked or unsupported path returns 2. The checker only compares specified files and never runs the profiles. It is intended for the built-in installer. If you use another manager, check its lockfile and discovery rules.

## Test Codex discovery locally

With Codex CLI, Git and Node.js 20+ on your PATH, run this from a ShipRoles checkout.

```sh
node scripts/check-codex.mjs
```

The [discovery script](../scripts/check-codex.mjs) creates a temporary Git project and an isolated Codex home. It installs the skill and the four fix profiles, then asks the [Codex app server](https://developers.openai.com/codex/app-server) for `skills/list` over standard input. It checks that exactly one enabled `shiproles` entry points to the expected project file. It never starts a conversation, passes a provider token or requests a model turn. It removes the disposable directories on exit.

On Linux with Codex CLI 0.172.0-alpha.2 and Node 24.24.0, the check returned the following result for the v0.1.0 skill.

```text
PASS · shiproles · enabled · repo scope · 0 discovery errors
```

Some Codex builds warn about skipping helper aliases under a temporary path. This discovery test does not use those helpers. A pass verifies skill discovery only. Check native delegation separately in your host.

## Confirm discovery

1. Use a disposable project. Inspect the preview and install for one host. Start a fresh session in the trusted project.
2. Look for the skill in the host picker. Try `$shiproles` in Codex or `/shiproles` in Claude Code. In any host ask “Use ShipRoles to plan a fix for duplicate CSV rows. List roles only. Do not edit files.”
3. With a native profile installed, ask the host to delegate only the reproduction step to `shiproles-diagnostician`. Check the host execution trace. A self-described role in a reply is insufficient evidence of delegation.
4. Start a tracked run in the same working tree and inspect `next` from the second tool. Local ledgers do not sync to another computer. For a different checkout use a redacted handoff and rerun tests there.

The automated tests exercise generated files, the installed CLI and handoff behavior. The optional Codex check covers project discovery. Other hosts and model behavior need separate, versioned tests. Compatibility imports can expose a profile twice when several hosts are installed. Prefer a single native target if that happens. A host may restrict loading based on project trust, available tools or version.

## Remove or upgrade

Run the external clone's CLI with `remove`, the same target list and the same `--agents` selection. Preview with `--dry-run`. Removal only touches files identical to that version. Empty directories and task evidence remain. Make a backup of local edits before moving any conflicting file. For an upgrade use the old version for removal, then install the new one.

The shared `.agents` skill is one physical copy. Removing it affects all hosts that use that path. Keep the full target list together. Do not combine the built-in installer and another skill manager for the same destination. A manager that creates symbolic links owns their lifecycle.
