import { tracks, roles } from '../skills/shiproles/scripts/catalog.mjs'
import { makePlan, brief } from '../skills/shiproles/scripts/flow.mjs'

const el = id => document.getElementById(id)
const node = (name, text) => {
  const item = document.createElement(name)
  item.textContent = text
  return item
}

const snapshots = [
  ['Passed', 'The test passed. Each order appears once, in the original order.', 'Edit after QA'],
  ['Stale', 'An edit added sorting. The recorded test covers an older file. QA must run again.', 'Rerun tests'],
  ['Failed', 'Expected [8, 2]. Got [2, 8]. The new sort changed the order. Return the task to the coder.', 'Reset example']
]
let state = 0
el('advance').addEventListener('click', () => {
  state = (state + 1) % snapshots.length
  const [result, explanation, action] = snapshots[state]
  el('demo-count').textContent = '0' + (state + 1) + ' / 03'
  el('console').dataset.state = result
  el('console').querySelector('code').textContent = state === 2 ? '$ node retry.mjs' : '$ shiproles verify'
  el('signal').textContent = result
  el('demo-text').textContent = explanation
  el('advance').firstChild.nodeValue = action + ' '
  document.querySelector('.timeline').dataset.state = result
})

for (const t of Object.values(tracks)) el('track').add(new Option(t.name, t.id))
const current = () => tracks[el('track').value]
const activeWorkflowHasQA = () => current().stages.flat().includes('qa')
function refreshOptions() {
  const active = new Set([...current().stages.flat(), 'qa','release','reviewer'])
  el('check-field').hidden = !activeWorkflowHasQA()
  el('extra').replaceChildren(new Option('Use the default team',''))
  for (const r of Object.values(roles)) {
    if (!active.has(r.id)) el('extra').add(new Option(r.title,r.id))
  }
}
const choices = document.querySelectorAll('.choices input')
function update() {
  const extra = el('extra').value
  const style = Array.from(choices).filter(x => x.checked).map(x => x.value)
  const goal = el('goal').value.replace(/\s+/g,' ').trim()
  const t = current()
  const checks = el('required').value.trim()
  const required = checks && activeWorkflowHasQA() ? checks.split(',').map(x => x.trim()) : undefined
  let plan
  try { plan = makePlan(t.id, goal, extra ? [extra] : [], style, required) }
  catch (error) {
    el('steps').replaceChildren()
    el('count').textContent = ''
    el('prompt').textContent = ''
    el('notice').textContent = error.message
    el('copy').disabled = el('download').disabled = true
    return
  }
  el('copy').disabled = el('download').disabled = false
  el('notice').textContent = ''
  el('count').textContent = plan.stages.flat().length + ' roles'
  el('steps').replaceChildren(...plan.stages.map((stage, i) => {
    const row = node('li','')
    row.append(node('span',String(i+1).padStart(2,'0')), node('b',stage.map(id => roles[id].title).join(' + ')))
    if (stage.length > 1) row.append(node('small','Parallel review'))
    return row
  }))
  el('prompt').textContent = brief(plan)
}
el('goal').value = current().example
refreshOptions()
update()
let lastExample = current().example
el('track').addEventListener('change', () => {
  if (el('goal').value === lastExample || !el('goal').value.trim()) el('goal').value = current().example
  lastExample = current().example
  refreshOptions()
  update()
})
el('example').addEventListener('click', () => { el('goal').value = current().example; update() })
el('goal').addEventListener('input', update)
el('required').addEventListener('input', update)
el('extra').addEventListener('change', update)
for (const item of choices) item.addEventListener('change',update)

async function copy(source, label) {
  try {
    await navigator.clipboard.writeText(source.textContent)
    label.textContent = 'Copied to clipboard.'
  } catch {
    if (source === el('prompt')) el('preview').open = true
    const range = document.createRange()
    range.selectNodeContents(source)
    const selection = window.getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    label.textContent = 'Text selected. Use your device’s copy action.'
  }
}
el('copy').addEventListener('click', () => copy(el('prompt'),el('notice')))
el('install').addEventListener('click', () => copy(el('install').querySelector('code'),el('install-notice')))
el('download').addEventListener('click', () => {
  const url = URL.createObjectURL(new Blob([el('prompt').textContent + '\n'], {type:'text/markdown;charset=utf-8'}))
  const link = document.createElement('a')
  link.href = url
  link.download = 'shiproles-' + current().id + '.md'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 3000)
})

for (const r of Object.values(roles)) {
  const card = node('details','')
  const summary = node('summary','')
  summary.append(node('strong',r.title),node('span',r.purpose))
  card.append(summary, node('p',r.steps), node('b','Expected evidence'), node('p',r.output))
  card.dataset.search = [r.id,r.title,r.purpose,r.steps].join(' ').toLowerCase()
  el('cards').append(card)
}
el('search').addEventListener('input', e => {
  let found = 0
  for (const card of el('cards').children) {
    card.hidden = !card.dataset.search.includes(e.target.value.trim().toLowerCase())
    if (!card.hidden) found++
  }
  el('empty').hidden = found !== 0
})
