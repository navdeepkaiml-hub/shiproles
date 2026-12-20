// Verify repo-scope skill discovery with a local Codex CLI. This program
// starts only the metadata server. It never starts a thread or a model turn.
import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdtempSync, mkdirSync, realpathSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createInterface } from 'node:readline'
import { install } from '../skills/shiproles/scripts/install.mjs'
import { version } from '../skills/shiproles/scripts/catalog.mjs'

async function discover(root, env) {
  const child = spawn('codex', ['app-server','--stdio'], {
    cwd: root, env, stdio: ['pipe','pipe','ignore']
  })
  const finished = once(child,'close')
  const reader = createInterface({input:child.stdout,crlfDelay:Infinity})
  const lines = reader[Symbol.asyncIterator]()
  const send = msg => child.stdin.write(JSON.stringify(msg) + '\n')
  let timedOut = false
  const timeout = setTimeout(() => { timedOut = true; child.kill('SIGKILL') }, 25000)
  async function request(id, method, params) {
    send({id,method,params})
    while (true) {
      const line = await lines.next()
      if (line.done) throw Error(timedOut ? 'Codex discovery timed out' : 'Codex closed before replying to ' + method)
      const answer = JSON.parse(line.value)
      if (answer.id !== id) continue
      if (answer.error) throw Error(method + ' failed with code ' + answer.error.code)
      return answer.result
    }
  }
  try {
    await once(child,'spawn')
    await request(1, 'initialize', {clientInfo:{name:'shiproles_check',title:'ShipRoles check',version}})
    send({method:'initialized', params:{}})
    const result = await request(2, 'skills/list', {cwds:[root],forceReload:true})
    const entry = result.data.find(item => item.cwd === root)
    assert.ok(entry, 'The host did not return the requested working directory')
    const matches = entry.skills.filter(skill => skill.name === 'shiproles')
    assert.equal(matches.length, 1, 'Expected one ShipRoles skill')
    assert.equal(matches[0].scope, 'repo')
    assert.equal(matches[0].enabled, true)
    assert.equal(realpathSync(matches[0].path), join(root,'.agents','skills','shiproles','SKILL.md'))
    assert.equal(entry.errors?.length ?? 0, 0, 'The host reported discovery errors')
    console.log('PASS · shiproles · enabled · repo scope · 0 discovery errors')
  } finally {
    reader.close()
    if (child.pid) {
      child.stdin.end()
      child.kill()
      await finished
    } else {
      await finished.catch(() => {})
    }
    clearTimeout(timeout)
  }
}

const work = realpathSync(mkdtempSync(join(tmpdir(),'shiproles-codex-')))
try {
  const project = join(work,'project')
  const home = join(work,'home')
  const config = join(home,'.codex')
  mkdirSync(project)
  mkdirSync(config,{recursive:true})
  const env = {HOME:home,USERPROFILE:home,CODEX_HOME:config,PATH:process.env.PATH,LANG:'C.UTF-8'}
  console.log(execFileSync('codex',['--version'],{cwd:project,env,encoding:'utf8'}).trim())
  execFileSync('git',['init','-q'],{cwd:project,env})
  install(['codex'], 'fix', {root:project})
  await discover(project, env)
} finally {
  rmSync(work,{recursive:true,force:true})
}
