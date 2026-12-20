import { constants as C, lstatSync, mkdirSync, openSync, closeSync, readFileSync, writeFileSync, unlinkSync } from 'node:fs'
import { resolve, join, dirname, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { roles, tracks } from './catalog.mjs'
import { agentText, pick } from './flow.mjs'

export const targets = {
  codex: ['.agents', '.codex'],
  claude: ['.claude', '.claude'],
  cursor: ['.agents', '.cursor'],
  opencode: ['.agents', '.opencode'],
  copilot: ['.agents'],
  gemini: ['.agents'],
  portable: ['.agents']
}
const base = fileURLToPath(new URL('../', import.meta.url))
const files = ['SKILL.md', 'references/field-guide.md', 'scripts/catalog.mjs', 'scripts/flow.mjs',
  'scripts/install.mjs', 'scripts/ledger.mjs', 'scripts/shiproles.mjs', 'LICENSE']

function profile(host, id) {
  const name = 'shiproles-' + id
  const description = JSON.stringify(roles[id].purpose)
  const prompt = agentText(id)
  if (host === 'codex') {
    return ['name = "' + name + '"', 'description = ' + description,
      'developer_instructions = ' + JSON.stringify(prompt), ''].join('\n')
  }
  const fields = host === 'opencode' ? ['mode: subagent'] : ['name: ' + name]
  return ['---', ...fields, 'description: ' + description, '---', '', prompt, ''].join('\n')
}

export function selected(value) {
  if (!value) return []
  if (value === 'all') return Object.keys(roles)
  if (Object.hasOwn(tracks, value)) return tracks[value].stages.flat()
  const names = [...new Set(value.split(','))]
  for (const name of names) pick(roles, name, 'role')
  return names
}

// Never follow links in the paths a project offers to the installer.
export function safePath(root, path) {
  let file = root
  for (const part of path.split('/')) {
    if (!part || part === '.' || part === '..' || !/^[a-zA-Z0-9_.-]+$/.test(part)) throw Error('Invalid path')
    file = join(file, part)
    const info = lstatSync(file, {throwIfNoEntry: false})
    if (info?.isSymbolicLink() || info?.isFile() && info.nlink !== 1) throw Error('Refusing linked path ' + path)
    if (info && !info.isDirectory() && !info.isFile()) throw Error('Refusing special file ' + path)
  }
  return file
}

function contents(hosts, agentSpec) {
  const agents = selected(agentSpec)
  const plan = new Map()
  let native = false
  for (const host of new Set(hosts)) {
    const [skill, agent] = pick(targets, host, 'target')
    for (const file of files) plan.set(skill + '/skills/shiproles/' + file, readFileSync(join(base, file)))
    if (!agent || !agents.length) continue
    native = true
    for (const id of agents) {
      const file = agent + '/agents/shiproles-' + id + (host === 'codex' ? '.toml' : '.md')
      plan.set(file, Buffer.from(profile(host, id)))
    }
  }
  if (!plan.size) throw Error('Choose a target')
  if (agents.length && !native) throw Error('Native profiles require codex, claude, cursor or opencode')
  return plan
}

function matches(file, info, bytes) {
  return info.isFile() && info.size === bytes.length && readFileSync(file).equals(bytes)
}

// Compare copies with the selected release without touching host config,
// loading profiles, contacting providers or printing file contents.
export function doctor(hosts, agentSpec, root = process.cwd()) {
  const plan = contents(hosts, agentSpec)
  const problems = []
  for (const [path, bytes] of plan) {
    const file = safePath(resolve(root), path)
    const info = lstatSync(file, {throwIfNoEntry: false})
    if (!info) problems.push('Missing · ' + path)
    else if (!matches(file, info, bytes)) problems.push('Changed · ' + path)
  }
  return {total: plan.size, problems}
}

export function install(hosts, agentSpec, {dryRun = false, remove = false, root = process.cwd()} = {}) {
  root = resolve(root)
  const plan = contents(hosts, agentSpec)
  const pending = []
  for (const [path, bytes] of plan) {
    const file = safePath(root, path)
    const info = lstatSync(file, {throwIfNoEntry: false})
    if (info && !matches(file, info, bytes)) {
      throw Error('Local content differs at ' + path + '. Preserve or move it first. No changes made.')
    }
    if (remove && resolve(file).startsWith(resolve(base) + sep)) throw Error('Use an external copy to remove this skill')
    if (remove === Boolean(info)) pending.push({file, bytes, path})
  }
  const created = []
  if (!dryRun) {
    try {
      for (const {file, bytes, path} of pending) {
        safePath(root, path)
        if (remove) {
          if (!readFileSync(file).equals(bytes)) throw Error('Local content changed at ' + path)
          unlinkSync(file)
        } else {
          mkdirSync(dirname(file), {recursive: true})
          const fd = openSync(file, C.O_CREAT | C.O_EXCL | C.O_WRONLY, 0o644)
          created.push(file)
          try { writeFileSync(fd, bytes) } finally { closeSync(fd) }
        }
      }
    } catch (error) {
      for (const path of created) {
        try { unlinkSync(path) } catch { /* Report the initiating failure. */ }
      }
      throw error
    }
  }
  const verb = remove ? 'remove' : 'install'
  return [(dryRun ? 'Preview ' : '') + verb + ' · ' + pending.length + ' file(s)',
    ...pending.map(p => relative(root, p.file))].join('\n')
}
