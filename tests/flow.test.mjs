import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { makePlan, brief, assignment } from '../skills/shiproles/scripts/flow.mjs'
import { roles, tracks, version } from '../skills/shiproles/scripts/catalog.mjs'
import { buildGuide } from '../scripts/guide.mjs'
import { project } from './helper.mjs'

test('every route resolves unique responsibilities and orders its gates', () => {
  for (const track of Object.values(tracks)) {
    const plan = makePlan(track.id, track.example)
    const ids = plan.stages.flat()
    assert.equal(ids.length, new Set(ids).size)
    for (const id of ids) assert.ok(brief(plan).includes(assignment(id)))
    if (ids.includes('qa')) assert.equal(ids.indexOf('qa')+1, ids.indexOf('reviewer'))
  }
  assert.equal(Object.keys(roles).length, 31)
  assert.equal(Object.keys(tracks).length, 12)
})
test('extras are unique, before QA and optional modes change the brief', () => {
  const p = makePlan('fix', 'Retry', ['privacy','coder','privacy'], ['caveman','ponytail'])
  assert.deepEqual(p.stages.flat(), ['diagnostician','coder','privacy','qa','reviewer'])
  assert.match(brief(p), /Keep status brief/)
  assert.throws(() => makePlan('discover','Read', ['qa']))
})
test('skill metadata, license, version and generated manual stay in sync', () => {
  const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8')
  assert.match(read('skills/shiproles/SKILL.md'), /^---\nname: shiproles\ndescription: [^\n]{1,1024}\n/)
  assert.equal(read('skills/shiproles/LICENSE'), read('LICENSE'))
  assert.equal(JSON.parse(read('package.json')).version, version)
  assert.equal(read('skills/shiproles/references/field-guide.md'),buildGuide())
})
test('stateless output works without Git, ignores no unknown flags and writes nothing', t => {
  const {ok,reject,cwd} = project(t,false)
  const plan = JSON.parse(ok('plan','api','API task','--json','--add','privacy'))
  assert.equal(plan.stages.flat().includes('privacy'), true)
  assert.match(ok('role','lead-gen'), /public source/)
  assert.match(reject('start','fix','Bug'), /working tree/)
  reject('plan','toString','task')
  reject('role','__proto__')
  reject('plan','api','a\nb')
  reject('plan','fix','task','--ship')
  reject('plan','fix','x','--style','unknown')
  reject('start','fix','x','--id','../bad')
  assert.deepEqual(readdirSync(cwd),[])
})
