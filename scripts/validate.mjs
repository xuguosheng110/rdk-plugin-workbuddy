import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
const home = mkdtempSync(join(tmpdir(), 'rdk-test-'))
try {
  const env = {
    HOME: home,
    USERPROFILE: home,
    TMPDIR: home,
    TEMP: home,
    TMP: home,
    XDG_CACHE_HOME: home,
    XDG_CONFIG_HOME: home,
  }
  for (const key of [
    'PATH',
    'Path',
    'SystemRoot',
    'ComSpec',
    'PATHEXT',
    'RDK_REAL_DSH',
    'NODE_EXTRA_CA_CERTS',
  ])
    if (process.env[key]) env[key] = process.env[key]
  const res = spawnSync(process.execPath, ['--test', '--test-timeout=90000', 'scripts/check.mjs'], {
    cwd: fileURLToPath(new URL('../', import.meta.url)),
    env,
    stdio: 'inherit',
  })
  process.exitCode = res.status ?? 1
} finally {
  rmSync(home, { recursive: true, force: true })
}
