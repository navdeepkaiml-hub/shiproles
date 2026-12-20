# Contribute to ShipRoles

The most useful first contribution is a [host compatibility report](https://github.com/navdeepkaiml-hub/shiproles/issues/new?template=host.yml). Try one of the discovery checks in [the host guide](docs/hosts.md) on a disposable project and include the exact host version. A documented failure is useful.

For a code change, check open issues and pull requests first. Keep one behavior per patch. Use Node 20+ and Git. There is no dependency install step.

```sh
npm test
node examples/retry.mjs
node scripts/guide.mjs
git diff --check
```

Edit role cards and routes in [catalog.mjs](skills/shiproles/scripts/catalog.mjs), then regenerate the field guide. Describe when a role belongs in a workflow and what artifact proves its job is done. Prefer improving a card over adding synonyms. Include one failing example before changing a gate.

For an adapter, cite the host's current format reference and include a fixture for discovery, conflict handling and cleanup. State separately whether you tested file generation, loaded the skill in a real host or ran a worker. Keep provider credentials, private transcripts and local run records out of commits.

For the website run `python3 -m http.server 8000 --bind 127.0.0.1` in this public source tree. Check the planner at a narrow width and with keyboard navigation. Share screenshots with synthetic data only.

To repeat the optional browser suite, install Google Chrome and run `npm install --ignore-scripts --no-save --package-lock=false playwright-core@1.62.1`, then `node scripts/test-site.mjs`. It uses a loopback-only server, checks five viewport widths and compares the copied and downloaded output with the CLI planner.
