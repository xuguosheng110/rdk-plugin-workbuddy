import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve, dirname } from 'node:path'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
const root = fileURLToPath(new URL('../', import.meta.url))
const meta = JSON.parse(readFileSync(resolve(root, 'CORE.json')))
const source = resolve(process.argv[2] || resolve(root, '../rdk-hardware-mcp'))
assert.equal(
  execFileSync('git', ['-C', source, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
  meta.commit,
  'Unexpected core commit',
)
const plan = [
  [meta.source, meta.entry, meta.sha256],
  ['THIRD_PARTY_NOTICES.md', 'THIRD_PARTY_NOTICES.md', meta.noticesSha256],
]
const checked = plan.map(([from, to, expected]) => {
  const bytes = readFileSync(resolve(source, from))
  assert.equal(
    createHash('sha256').update(bytes).digest('hex'),
    expected,
    'Unexpected source digest',
  )
  return [resolve(root, to), bytes]
})
for (const [file, bytes] of checked) {
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, bytes)
  assert(readFileSync(file).equals(bytes))
}
console.log('Core verified', meta.commit, meta.sha256)
