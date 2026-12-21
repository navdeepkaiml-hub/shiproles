#!/usr/bin/env node
import { parseArgs } from 'node:util'
import { roles, tracks, version } from './catalog.mjs'
import { assignment, brief, makePlan, route } from './flow.mjs'
import { doctor, install, targets } from './install.mjs'
import { check, inspect, record, reopen, report, session } from './ledger.mjs'

const help = `ShipRoles ${version} · Node 20+
  shiproles list                           Show workflows and roles
  shiproles role <name>                    Read one assignment
  shiproles plan <workflow> "<goal>"       Print a portable prompt, no writes
  shiproles install <targets>              Install a project skill
  shiproles doctor <targets>               Compare installed files with this release
  shiproles remove <targets>               Remove identical installed files
  shiproles start <workflow> "<goal>"      Start a run at a Git root
  shiproles next [role]                    Print the active assignment
  shiproles done <role> "<evidence>"       Record work for a current role
  shiproles check [--label name] -- <cmd>  Run a trusted check at QA
  shiproles reopen <role> "<reason>"       Reset a stage and later stages
  shiproles status [--json]                Show progress
  shiproles handoff                        Print a portable Markdown summary
  shiproles verify [--json]                Exit 1 unless complete and current

Plan or start: --require lint,unit --add security,privacy --style ponytail,caveman
Install or remove: --agents <workflow|role,role|all> --dry-run
Targets: ${Object.keys(targets).join(', ')} (comma separated)
Runs: --id <name> defaults to main. Plan also takes --json.`

const options = {
  list: [], role: [], doctor: ['agents'], plan: ['add','style','json','require'], install: ['agents','dry-run'], remove: ['agents','dry-run'],
  start: ['id','add','style','require'], next: ['id'], done: ['id'], check: ['id','label'], reopen: ['id'],
  status: ['id','json'], handoff: ['id'], verify: ['id','json']
}
function split(s) {
  if (s === undefined) return []
  const ids = s.split(',')
  if (ids.some(x => !x)) throw Error('Empty entry in list')
  return ids
}
function main([cmd, ...args]) {
  if (!cmd || ['help','--help','-h'].includes(cmd)) return help
  if (cmd === '--version') return version
  if (!Object.hasOwn(options, cmd)) throw Error('Unknown command. See shiproles --help')
  const marker = args.indexOf('--')
  if (cmd === 'check' && marker < 0) throw Error('Put -- before the trusted executable and its arguments')
  const command = cmd === 'check' ? args.splice(marker).slice(1) : []
  const schema = Object.fromEntries(options[cmd].map(key =>
    [key, {type: ['json','dry-run'].includes(key) ? 'boolean' : 'string'}]))
  const {values: flags, positionals: pos, tokens} = parseArgs({args, options: schema, allowPositionals: true, tokens: true})
  for (const name of ['require','label']) {
    if (tokens.filter(t => t.kind === 'option' && t.name === name).length > 1) throw Error('Use --' + name + ' only once')
  }
  const count = {role: 1, doctor: 1, plan: 2, install: 1, remove: 1, start: 2, done: 2, reopen: 2}[cmd] ?? 0
  if (cmd === 'next' ? pos.length > 1 : pos.length !== count) throw Error('Wrong number of arguments. See shiproles --help')
  const [a, b] = pos
  if (cmd === 'list') return [
    'Workflows', ...Object.values(tracks).map(t => t.id + ' · ' + route(t)),
    '', 'Roles', ...Object.values(roles).map(r => r.id + ' · ' + r.purpose)
  ].join('\n')
  if (cmd === 'role') return assignment(a)
  if (['install', 'remove', 'doctor'].includes(cmd)) {
    if (flags.agents === '') throw Error('Choose at least one agent')
    if (cmd === 'doctor') {
      const {total, problems} = doctor(split(a), flags.agents)
      if (problems.length) process.exitCode = 1
      return [String(total - problems.length) + '/' + total + ' files match ShipRoles ' + version, ...problems].join('\n')
    }
    return install(split(a), flags.agents, {remove: cmd === 'remove', dryRun: flags['dry-run']})
  }
  const plan = ['plan','start'].includes(cmd) ? makePlan(a, b, split(flags.add), split(flags.style),
    flags.require === undefined ? undefined : split(flags.require)) : null
  if (cmd === 'plan') return flags.json ? JSON.stringify(plan, null, 2) : brief(plan)
  return session(flags.id ?? 'main', cmd, (s, save) => {
    switch (cmd) {
      case 'start':
        s = {...plan, notes: {}, rework: null, test: null, ...(plan.requiredChecks && {checks: {}})}
        save(s)
        break
      case 'done': record(s, a, b); save(s); break
      case 'reopen': reopen(s, a, b); save(s); break
      case 'check': check(s, command, flags.label, save); break
      case 'verify': {
        const summary = inspect(s)
        if (!summary.complete) process.exitCode = 1
        return flags.json ? JSON.stringify(summary, null, 2) : report(s, 'status', undefined, summary)
      }
      case 'next': case 'handoff': return report(s, cmd, a)
    }
    return report(s, flags.json ? 'json' : 'status')
  })
}

try { console.log(main(process.argv.slice(2))) }
catch (error) {
  console.error('shiproles · ' + error.message.replace(/[\x00-\x1f\x7f-\x9f]/g, ' '))
  process.exitCode = 2
}
