import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { project } from './helper.mjs'

function setup(t) {
  const p = project(t)
  p.write('export.mjs', 'export const ids = [8, 2]\n')
  p.ok('start','fix','Keep order','--require','syntax,retry')
  p.ok('done','diagnostician','Reproduced repeated rows')
  p.ok('done','coder','Removed duplicates')
  const syntax = ['check','--label','syntax','--',process.execPath,'--check','export.mjs']
  const retry = ['check','--label','retry','--',process.execPath,'--input-type=module','-e',
    'import {ids} from "./export.mjs"; import assert from "node:assert/strict"; assert.deepEqual(ids,[8,2])']
  return {...p,syntax,retry}
}

test('required checks cannot overwrite each other or combine passes from different trees', t => {
  const {ok,run,reject,write,syntax,retry,read} = setup(t)
  ok(...syntax)
  assert.match(ok('handoff'),/retry · pending/)
  reject('done','qa','Only checked syntax')
  write('export.mjs','export const ids = [8,2]\n')
  ok(...retry)
  const summary = JSON.parse(run(1,'verify','--json'))
  assert.deepEqual(summary.checkResults,{syntax:'stale',retry:'pass'})
  assert.deepEqual(summary.next,['qa'])
  assert.doesNotMatch(JSON.stringify(summary), /Keep order|Removed duplicates|deepEqual/)
  reject('done','qa','Mixed snapshots')
  ok(...syntax)
  ok('done','qa','Both passed')
  ok('done','reviewer','Reviewed')
  assert.equal(JSON.parse(ok('verify','--json')).complete,true)
  assert.doesNotMatch(read('.shiproles/main.json'),/deepEqual/)
  write('export.mjs','export const ids = [2,8]\n')
  assert.match(run(1,'verify'),/stale/)
  reject(...retry)
  const status = JSON.parse(ok('status','--json'))
  assert.deepEqual(status.checkResults,{syntax:'stale',retry:'fail'})
  assert.equal(status.result,'fail')
  assert.ok(!status.notes.qa && !status.notes.reviewer)
  ok(...syntax)
  reject('done','qa','Failed retry')
})

test('reruns keep other evidence but always reopen review, explicit rework clears checks', t => {
  const {ok,run,reject,syntax,retry} = setup(t)
  ok(...retry)
  ok(...syntax)
  ok('done','qa','Passed')
  ok('done','reviewer','Reviewed')
  reject('check','--label','unexpected','--',process.execPath,'--version')
  ok('verify')
  ok(...retry)
  const status = JSON.parse(run(1,'verify','--json'))
  assert.deepEqual(status.checkResults,{syntax:'pass',retry:'pass'})
  assert.deepEqual(status.next,['qa'])
  assert.doesNotMatch(ok('handoff'), /Reviewed/)
  ok('reopen','coder','Change the implementation')
  assert.deepEqual(JSON.parse(ok('status','--json')).checkResults,{syntax:'pending',retry:'pending'})
})

test('invalid labels, manual workflows and malformed evidence fail before execution', t => {
  const {ok,reject,file,read,write} = project(t)
  for (const value of ['', 'a,a', 'a,,b', '__proto__', 'a b', 'a'.repeat(33), Array.from({length:17},(_,i)=>'t'+i).join(',')]) {
    reject('start','fix','Oops','--require',value)
    assert.equal(existsSync(file('.shiproles/main.json')),false)
  }
  reject('start','fix','Test','--require','lint,unit','--require','unit')
  reject('plan','discover','Research','--require','test')
  assert.match(ok('plan','api','Test','--require','lint,unit'),/lint, unit/)
  ok('start','fix','Test','--require','lint,unit')
  ok('done','diagnostician','Reproduced')
  ok('done','coder','Patched')
  const cmd = ['--',process.execPath,'-e','require("node:fs").writeFileSync("ran","")']
  reject('check',...cmd)
  reject('check','--label','typo',...cmd)
  reject('check','--label','unit','--label','lint',...cmd)
  assert.equal(existsSync(file('ran')),false)
  ok('check','--label','lint','--',process.execPath,'--version')
  const path = '.shiproles/main.json'
  const s = JSON.parse(read(path))
  for (const changes of [{checks:{unit:s.checks.lint}}, {checks:[]}, {checks:{...s.checks,other:null}},
    {notes:{...s.notes,qa:'premature'}}, {version:'0.1.0'}, {test:s.checks.lint}]) {
    write(path,JSON.stringify({...s,...changes}))
    reject('verify')
  }
})

test('existing 0.1.0 runs remain usable without a forced migration', t => {
  const {finish,ok,read,write,pass} = project(t)
  finish()
  const path = '.shiproles/main.json'
  const old = {...JSON.parse(read(path)),version:'0.1.0'}
  write(path,JSON.stringify(old))
  ok('verify')
  pass()
  ok('done','qa','Retested')
  ok('done','reviewer','Rechecked')
  ok('verify')
  assert.deepEqual(Object.keys(JSON.parse(read(path))),Object.keys(old))
  assert.equal(JSON.parse(read(path)).version,'0.1.0')
})
