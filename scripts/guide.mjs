import { writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { roles, tracks, styles } from '../skills/shiproles/scripts/catalog.mjs'
import { route, assignment } from '../skills/shiproles/scripts/flow.mjs'

export function buildGuide() {
  return [
    '# ShipRoles field guide',
    'Choose the narrowest workflow. A plus connects independent work. Wait for the entire stage before continuing. Read only the sections for the current task.',
    '## Workflows',
    ...Object.values(tracks).map(t => '- **' + t.id + '**  ' + route(t)),
    '## Optional styles',
    ...Object.entries(styles).map(([id, text]) => '- **' + id + '**  ' + text),
    '## Role cards',
    ...Object.keys(roles).map(id => '### ' + id + '\n\n' + assignment(id).replaceAll('\n','\n\n')),
    ''
  ].join('\n\n').trimEnd() + '\n'
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeFileSync(new URL('../skills/shiproles/references/field-guide.md', import.meta.url), buildGuide())
}
