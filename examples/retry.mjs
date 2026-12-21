// A deterministic walkthrough in a disposable Git repository. No LLM required.
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execFileSync, spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

const cwd = mkdtempSync(join(tmpdir(), 'shiproles-demo-'))
const installer = fileURLToPath(new URL('../skills/shiproles/scripts/shiproles.mjs', import.meta.url))
const skill = 'skills/shiproles/scripts/shiproles.mjs'
const claudePath = join(cwd,'.claude',skill)
const codexPath = join(cwd,'.agents',skill)

function run(cli, expected, ...args) {
  const {status, stdout, stderr} = spawnSync(process.execPath,[cli,...args], {cwd,encoding:'utf8'})
  assert.equal(status, expected, stdout + stderr)
  return (stdout + stderr).trim()
}
// Invoke the installed scripts directly. Neither coding host is launched.
const claudeCopy = (...args) => run(claudePath, 0, ...args)
const codexCopy = (...args) => run(codexPath, 0, ...args)
const syntax = ['check','--label','syntax','--',process.execPath,'--check','export.mjs']
const suite = ['check','--label','retry','--', process.execPath, 'retry.mjs']
const source = join(cwd,'export.mjs')

try {
  execFileSync('git',['init','-q'],{cwd})
  run(installer,0,'install','claude,codex')
  console.log('Installed ShipRoles in .claude and .agents · CLI only')
  writeFileSync(source,'export const exportIds = ids => ids\n')
  writeFileSync(join(cwd,'retry.mjs'), [
    "import assert from 'node:assert/strict'",
    "import { exportIds } from './export.mjs'",
    "assert.deepEqual(exportIds([8, 2, 8]), [8, 2])",
    "assert.deepEqual(exportIds([]), [])",
    "assert.deepEqual(exportIds([0, 1]), [0, 1])"
  ].join('\n'))
  console.log(claudeCopy('start','fix','Remove duplicate export IDs while preserving first-seen order.','--require','syntax,retry'))
  const before = spawnSync(process.execPath,['retry.mjs'],{cwd,encoding:'utf8'})
  assert.match(before.stderr, /AssertionError/)
  console.log('1. Reproduced · retry returns [8, 2, 8]')
  claudeCopy('done','diagnostician','node retry.mjs fails for a retry of ID 8.')
  writeFileSync(source,'export const exportIds = ids => [...new Set(ids)]\n')
  const note = 'Deduplicate IDs in export.mjs using insertion order.'
  claudeCopy('done','coder',note)
  claudeCopy(...syntax)
  const handoff = codexCopy('handoff')
  assert.ok(handoff.includes(note))
  assert.match(handoff, /^Next · qa$/m)
  assert.match(handoff,/syntax · pass/)
  assert.match(handoff,/retry · pending/)
  console.log('2. Handoff · .claude → .agents · syntax passed · retry pending')
  codexCopy(...suite)
  codexCopy('done','qa','node retry.mjs passed retry, empty and distinct IDs.')
  claudeCopy('done','reviewer','Scripted self-review. Set keeps the first occurrence for these numeric IDs.')
  console.log('3. ' + codexCopy('verify').split('\n').at(-1))
  writeFileSync(source,'export const exportIds = ids => [...new Set(ids)].sort()\n')
  assert.match(run(claudePath,1,'verify'), /stale/)
  console.log('4. Edited after QA · stale evidence blocked')
  claudeCopy(...syntax)
  assert.match(run(codexPath,2,...suite),/Check failed/)
  const failed = JSON.parse(claudeCopy('status','--json'))
  assert.equal(failed.result, 'fail')
  assert.deepEqual(failed.checkResults,{syntax:'pass',retry:'fail'})
  assert.deepEqual(failed.next, ['qa'])
  assert.ok(!failed.notes.qa && !failed.notes.reviewer)
  console.log('5. Reran tests · sorting broke order, check failed')
  claudeCopy('reopen','coder','Preserve original ID order')
  writeFileSync(source,'export const exportIds = ids => [...new Set(ids)]\n')
  claudeCopy('done','coder','Removed sort from export.mjs.')
  claudeCopy(...syntax)
  codexCopy(...suite)
  codexCopy('done','qa','All three assertions passed after removing sort.')
  claudeCopy('done','reviewer','Scripted self-review. No ordering change remains.')
  console.log('6. ' + codexCopy('verify').split('\n').at(-1))
} finally { rmSync(cwd,{recursive:true,force:true}) }
