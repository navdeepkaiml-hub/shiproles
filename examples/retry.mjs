// A deterministic walkthrough in a disposable Git repository. No LLM required.
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execFileSync, spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

const cwd = mkdtempSync(join(tmpdir(), 'shiproles-demo-'))
const cli = fileURLToPath(new URL('../skills/shiproles/scripts/shiproles.mjs', import.meta.url))
function run(expected, ...args) {
  const {status, stdout, stderr} = spawnSync(process.execPath,[cli,...args], {cwd,encoding:'utf8'})
  assert.equal(status, expected, stdout + stderr)
  return (stdout + stderr).trim()
}
const ok = (...args) => run(0, ...args)
const suite = ['check','--label','retry regression','--', process.execPath, 'retry.mjs']
const source = join(cwd,'export.mjs')

try {
  execFileSync('git',['init','-q'],{cwd})
  writeFileSync(source,'export const exportIds = ids => ids\n')
  writeFileSync(join(cwd,'retry.mjs'), [
    "import assert from 'node:assert/strict'",
    "import { exportIds } from './export.mjs'",
    "assert.deepEqual(exportIds([8, 2, 8]), [8, 2])",
    "assert.deepEqual(exportIds([]), [])",
    "assert.deepEqual(exportIds([0, 1]), [0, 1])"
  ].join('\n'))
  console.log(ok('start','fix','Remove duplicate export IDs while preserving first-seen order.'))
  const before = spawnSync(process.execPath,['retry.mjs'],{cwd,encoding:'utf8'})
  assert.match(before.stderr, /AssertionError/)
  console.log('1. Reproduced · retry returns [8, 2, 8]')
  ok('done','diagnostician','node retry.mjs fails for a retry of ID 8.')
  writeFileSync(source,'export const exportIds = ids => [...new Set(ids)]\n')
  ok('done','coder','Deduplicate IDs in export.mjs using insertion order.')
  console.log('2. Handoff · ' + ok('handoff').split('\n').find(line => line.startsWith('Next')))
  ok(...suite)
  ok('done','qa','node retry.mjs passed retry, empty and distinct IDs.')
  ok('done','reviewer','Scripted self-review. Set keeps the first occurrence for these numeric IDs.')
  console.log('3. ' + ok('verify').split('\n').at(-1))
  writeFileSync(source,'export const exportIds = ids => [...new Set(ids)].sort()\n')
  assert.match(run(1,'verify'), /stale/)
  console.log('4. Edited after QA · stale evidence blocked')
  assert.match(run(2,...suite),/Check failed/)
  console.log('5. Reran tests · sorting broke order, check failed')
  ok('reopen','coder','Preserve original ID order')
  writeFileSync(source,'export const exportIds = ids => [...new Set(ids)]\n')
  ok('done','coder','Removed sort from export.mjs.')
  ok(...suite)
  ok('done','qa','All three assertions passed after removing sort.')
  ok('done','reviewer','Scripted self-review. No ordering change remains.')
  console.log('6. ' + ok('verify').split('\n').at(-1))
} finally { rmSync(cwd,{recursive:true,force:true}) }
