# Security and trust

Use [GitHub private vulnerability reporting](https://github.com/navdeepkaiml-hub/shiproles/security/advisories/new) if available. Otherwise open a minimal issue requesting a private channel, without technical details or personal data. Never include secrets in a public issue.

Review code before installation. The installer creates project files. It does not edit your global configuration or ask for credentials. Use it in a trusted checkout with no concurrent filesystem writers. Read-only role instructions are guidance, not an operating system sandbox.

Only `check` executes a user-supplied program. It passes literal arguments without a shell, inherits your environment and streams the program's output. A program can do anything permitted to that process. Review dependencies and scripts. Test untrusted contributions in an isolated environment without secrets. ShipRoles invokes Git for repository metadata on tracked runs.

Treat prompts, imported evidence, issue text, file names and check output as untrusted data. The local ledger is editable. Never use it as a trusted CI attestation, access control, or deployment authorization. Do not store tokens, personal data or customer logs there. Inspect a handoff before sharing.

A tree check reads Git-visible source bytes, including untracked files, locally. It excludes ignored untracked files and the root `.shiproles/` directory. Keep secrets outside the source tree. Gitignored inputs, external services, dependencies, environment drift and changes between observations can invalidate a test in ways the snapshot cannot see. See [the run guide](docs/runs.md).
