# Why ShipRoles uses small teams

The design question is which handoffs help a developer finish one task. A longer roster alone cannot answer it. These sources informed the workflow design. None evaluates ShipRoles.

## What research suggests

| Evidence | Design choice | Unresolved question |
| --- | --- | --- |
| [Why Do Multi-Agent LLM Systems Fail?](https://arxiv.org/abs/2503.13657) groups failures around design, coordination and verification across seven frameworks. | Name a current owner, define the requested artifact and check the final candidate. | Do structured notes prevent missed acceptance cases after switching hosts? |
| [Towards a Science of Scaling Agent Systems](https://arxiv.org/abs/2512.08296) reports that the value of collaboration varies by task and coordination structure. | Keep debugging sequential. Parallelize independent reads such as design and research. Give one coordinator the ledger. | Does the added review cost pay for itself on a small bug? |
| [Evaluating AGENTS.md](https://arxiv.org/abs/2602.11988) finds limited task gains and higher inference costs from broad context in its evaluation. | Leave existing project guidance alone. Load only the active role and evidence. | How much older evidence should travel to the next worker? |
| [On the Impact of AGENTS.md Files](https://arxiv.org/abs/2601.20404) observes lower median runtime and output usage with guidance in a different paired study. | Keep a concise project procedure. Measure correctness, wall time and cost separately. | Which task-specific constraints justify their context cost? |

The studies use different repositories, agents and outcomes. Their numbers cannot be transferred into a speed or token-saving claim for this tool.

## Where specialists add value

| Trigger | Roles | Evidence required before moving on |
| --- | --- | --- |
| The customer goal is unclear | Planner, researcher, lead generation | A testable user outcome, competing options, documented need and a disqualifier |
| An existing behavior fails | Diagnostician, coder, QA, reviewer | Failing input and control, minimal patch, rerun and decision |
| A public interface changes | Architect, API designer, backend engineer, database engineer | Old-client fixture, contract test and recovery plan |
| A user has to operate a screen | Designer, frontend or mobile engineer, accessibility tester | State transitions, keyboard path and device gaps |
| The product handles sensitive data | Privacy and security reviewers | Data flow, authorization outcomes and a redacted failure case |
| Behavior depends on model or data quality | Data and AI evaluation engineers | Input provenance, baseline, holdout, denominators and a failure slice |
| Performance or uptime matters | Performance engineer, reliability engineer, incident lead | Repeatable measurement, impact window and recovery signal |
| The project is headed to users | Technical writer, delivery engineer, release lead | Clean install, tested artifact, stop signal and rollback owner |
| The project needs feedback | Launch writer, adoption analyst, support triage | Working demo, permitted audience, sourced measurements and a reproducer |
| Scope or wording needs restraint | Ponytail, Humanizer, Caveman | Reuse decision, factual prose or a short handoff that preserves caveats |

## Related work

[Superpowers](https://github.com/obra/superpowers) provides an engineering workflow. [BMAD](https://github.com/bmad-code-org/BMAD-METHOD) organizes work by project stage. [The Agency](https://github.com/msitarzewski/agency-agents) offers specialist profiles. ShipRoles focuses on the transition between tools and what happens to evidence when the files change.

[Ponytail](https://github.com/DietrichGebert/ponytail), [Caveman](https://github.com/JuliusBrussee/caveman) and [Humanizer](https://github.com/blader/humanizer) inspired the optional modes. The cards here are original, compact interpretations. They do not install those projects, import their prompts or reproduce their hooks. No affiliation is implied.

## Reproducible evaluation plan

1. Prepare fixed bug, UI and API fixtures with withheld acceptance tests. Freeze the repository revision, model, budget and allowed tools.
2. Compare a direct prompt, a role brief and a tracked handoff on each task. Randomize condition order. Start each trial in a fresh working tree. Include a deliberate source edit after QA in a separate scenario.
3. Record acceptance results, stale decisions detected, incorrect blocks, elapsed time, actual tokens if available, and whether a separate worker ran. Include failures and incomplete trials.
4. Report paired outcomes and uncertainty by task. Keep script-level tests separate from model effectiveness. Publish prompts and redacted fixtures where permitted.

[The local walkthrough](../examples/retry.mjs) exercises a deliberate source edit and failed retest. It uses a script, so it provides no evidence of model quality.
