import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, symlinkSync, mkdirSync, readdirSync, linkSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { project } from './helper.mjs'

test('preview is read-only, repeated installs do nothing and the copied CLI works', t => {
  const {ok,cwd,file,read,write} = project(t,false)
  const args = ['codex,cursor,claude,opencode,gemini,copilot','--agents','fix']
  assert.match(ok('install',...args,'--dry-run'), /32 file/)
  assert.deepEqual(readdirSync(cwd),[])
  write('AGENTS.md','Existing guidance')
  ok('install',...args)
  assert.match(ok('install',...args), /0 file/)
  assert.match(read('.codex/agents/shiproles-coder.toml'),/developer_instructions = "/)
  assert.match(read('.opencode/agents/shiproles-qa.md'), /mode: subagent/)
  assert.match(read('.claude/agents/shiproles-diagnostician.md'),/name: shiproles-diagnostician/)
  assert.match(read('.cursor/agents/shiproles-reviewer.md'),/Code reviewer/)
  const cli = file('.agents/skills/shiproles/scripts/shiproles.mjs')
  assert.match(execFileSync(process.execPath,[cli,'role','qa'],{cwd,encoding:'utf8'}),/QA tester/)
  ok('remove',...args)
  assert.ok(!existsSync(cli))
  assert.equal(read('AGENTS.md'),'Existing guidance')
})
test('a late conflicting profile prevents partial installation or removal', t => {
  const {ok,read,reject,file,write} = project(t,false)
  ok('install','claude','--agents','qa')
  write('.claude/agents/shiproles-qa.md','local edits')
  assert.match(reject('install','codex,claude','--agents','qa'),/Local content/)
  assert.ok(!existsSync(file('.agents')))
  reject('remove','claude','--agents','qa')
  assert.match(read('.claude/skills/shiproles/SKILL.md'), /name: shiproles/)
  assert.equal(read('.claude/agents/shiproles-qa.md'),'local edits')
})
test('installer rejects invalid destinations and unsupported profiles', t => {
  const {reject} = project(t,false)
  reject('install','../other')
  reject('install','gemini','--agents','fix')
  reject('install','codex','--agents','missing')
})
test('links cannot redirect generated files', {skip:process.platform === 'win32'}, t => {
  const {file,write,reject} = project(t,false)
  mkdirSync(file('untouched'))
  symlinkSync(file('untouched'),file('.agents'))
  assert.match(reject('install','cursor'),/linked path/)
  assert.deepEqual(readdirSync(file('untouched')),[])
  mkdirSync(file('.claude/agents'),{recursive:true})
  write('saved','existing')
  linkSync(file('saved'),file('.claude/agents/shiproles-qa.md'))
  assert.match(reject('install','claude','--agents','qa'),/linked path/)
})
test('doctor reports drift without reading content into the report or overwriting files', t => {
  const {run,ok,write,read,file} = project(t,false)
  const args = ['codex,claude','--agents','fix']
  assert.match(run(1,'doctor',...args), /0\/24 files/)
  assert.ok(!existsSync(file('.agents')))
  ok('install',...args)
  assert.match(ok('doctor',...args), /^24\/24 files/)
  const target = '.claude/agents/shiproles-reviewer.md'
  write(target,'private local changes')
  const result = run(1,'doctor',...args)
  assert.match(result,/23\/24 files/)
  assert.match(result,/Changed · .claude\/agents\/shiproles-reviewer.md/)
  assert.doesNotMatch(result,/private local changes/)
  assert.equal(read(target),'private local changes')
})
