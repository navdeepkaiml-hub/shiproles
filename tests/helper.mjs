import { mkdtempSync, rmSync, readFileSync, writeFileSync } from 'node:fs'
import { execFileSync, spawnSync } from 'node:child_process'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

export const script = fileURLToPath(new URL('../skills/shiproles/scripts/shiproles.mjs', import.meta.url))
export function project(t, git = true) {
  const cwd = mkdtempSync(join(tmpdir(), 'shiproles test '))
  t.after(() => rmSync(cwd, {recursive:true, force:true}))
  const file = path => join(cwd, path)
  const write = (path, data) => writeFileSync(file(path), data)
  const read = path => readFileSync(file(path), 'utf8')
  const vcs = (...args) => execFileSync('git', args, {cwd, encoding:'utf8'})
  if (git) vcs('init', '-q')
  function run(code, ...args) {
    const r = spawnSync(process.execPath, [script, ...args], {cwd, encoding:'utf8', timeout: 15000})
    assert.equal(r.status, code, [args.join(' '),r.stdout,r.stderr,r.error].join('\n'))
    return (r.stdout + r.stderr).trim()
  }
  const ok = (...args) => run(0, ...args)
  const reject = (...args) => run(2, ...args)
  function qa() {
    ok('start', 'fix', 'Retry one failed export')
    ok('done', 'diagnostician', 'Two identical rows on retry')
    ok('done', 'coder', 'Use stable ID in export.mjs')
  }
  const pass = () => ok('check','--label','regression','--', process.execPath, '-e', 'require("node:assert").equal(2+2,4)')
  function finish() {
    qa()
    pass()
    ok('done','qa','Control and retry cases pass')
    ok('done','reviewer','Reviewed diff and fixtures')
  }
  return {cwd,file,write,read,ok,reject,run,vcs,qa,pass,finish}
}
