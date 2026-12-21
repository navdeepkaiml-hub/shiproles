// Browser checks are isolated from the CLI package. Requires playwright-core
// and Google Chrome. This server exposes only the files used by the demo.
import { chromium } from 'playwright-core'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { makePlan, brief } from '../skills/shiproles/scripts/flow.mjs'

const mime = {mjs: 'text/javascript', css:'text/css', png:'image/png', html:'text/html'}
const routes = new Set(['/index.html','/site/styles.css','/site/shiproles.png','/site/app.mjs',
  '/skills/shiproles/scripts/catalog.mjs','/skills/shiproles/scripts/flow.mjs'])
const server = createServer((req,res) => {
  const path = req.url === '/' ? '/index.html' : req.url
  if (!routes.has(path)) { res.writeHead(404).end(); return }
  res.setHeader('Content-Type', mime[path.split('.').at(-1)])
  res.end(readFileSync(new URL('..' + path, import.meta.url)))
})
server.listen(0,'127.0.0.1')
await once(server,'listening')
const url = 'http://127.0.0.1:' + server.address().port + '/'
let browser
try {
  browser = await chromium.launch({channel:'chrome'})
  for (const width of [1366, 390, 320, 820, 1024]) {
    const context = await browser.newContext({viewport:{width,height:900},permissions:['clipboard-read','clipboard-write']})
    const page = await context.newPage()
    page.setDefaultTimeout(6000)
    const errors = []
    page.on('pageerror',e => errors.push(e.message))
    page.on('request',r => { if (!r.url().startsWith(url)) errors.push('Unexpected external request') })
    await page.goto(url)
    const overflow = async () => assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, 'Overflow at ' + width)
    const by = id => page.locator('#' + id)
    assert.deepEqual(errors,[])
    assert.equal(await by('cards details').count(),31)
    assert.equal(await by('track option').count(),12)
    await overflow()
    for (const state of ['Stale','Failed','Passed']) {
      await by('advance').click()
      assert.equal(await by('signal').textContent(),state)
    }
    await page.locator('a.primary').click()
    await by('track').selectOption('api')
    const goal = '<strong>Test case</strong>'
    await by('goal').fill(goal)
    await by('track').selectOption('ship')
    assert.equal(await by('goal').inputValue(),goal)
    await by('extra').selectOption('privacy')
    await page.getByRole('checkbox',{name:'Caveman'}).check()
    await by('copy').click()
    await page.getByText('Copied to clipboard.').waitFor()
    const copied = await page.evaluate(() => navigator.clipboard.readText())
    assert.equal(copied,brief(makePlan('ship',goal,['privacy'],['caveman'])))
    assert.equal(await by('prompt strong').count(),0)
    const pending = page.waitForEvent('download')
    await by('download').click()
    const file = await pending
    assert.equal(file.suggestedFilename(),'shiproles-ship.md')
    assert.equal(readFileSync(await file.path(),'utf8'),copied+'\n')
    await by('required').fill('syntax, syntax')
    assert.equal(await by('copy').isDisabled(),true)
    assert.equal(await by('download').isDisabled(),true)
    await by('required').fill('syntax, retry')
    assert.equal(await by('prompt').textContent(),brief(makePlan('ship',goal,['privacy'],['caveman'],['syntax','retry'])))
    await by('track').selectOption('discover')
    assert.ok(await by('required').isHidden())
    assert.doesNotMatch(await by('prompt').textContent(),/Required QA checks/)
    await by('track').selectOption('fix')
    assert.match(await by('prompt').textContent(),/syntax, retry/)
    await overflow()
    await by('goal').fill('   ')
    assert.equal(await by('copy').isDisabled(),true)
    await by('example').click()
    assert.equal(await by('copy').isEnabled(),true)
    await by('search').fill('lead-gen')
    assert.equal(await by('cards details:visible').count(),1)
    await by('cards summary:visible').click()
    assert.ok(await by('cards b:visible').isVisible())
    await by('search').fill('zzzzz')
    assert.ok(await by('empty').isVisible())
    await overflow()
    assert.deepEqual(errors,[])
    console.log('Planner and simulated QA passed at ' + width + 'px')
    await context.close()
  }
} finally {
  await browser?.close()
  server.close()
}
