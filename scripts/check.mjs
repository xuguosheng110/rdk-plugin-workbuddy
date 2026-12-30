import test from 'node:test'
import { live } from './live-test.mjs'
import assert from 'node:assert/strict'
import { readFileSync as read, existsSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { resolve } from 'node:path'
import { createHash } from 'node:crypto'
import { pathToFileURL } from 'node:url'
import { Stdio } from './stdio.mjs'
const json = (file) => JSON.parse(read(file, 'utf8'))
const core = json('CORE.json')
const remote = 'https://rdk.d-robotics.cc/mcp'
const index = '.codebuddy-plugin/'
const rootVar = 'CODEBUDDY_PLUGIN_ROOT'
const skills = ['connect', 'dev', 'flash', 'first-run']
const exp = [
  'discover_devices',
  'serial_exec',
  'wifi_configure',
  'flash_list_targets',
  'flash_write_image',
  'ssh_connect',
  'ssh_exec',
  'sync_files',
  'port_forward',
  'device_metrics',
  'first_run',
].map((x) => 'rdk_' + x)
const kb = [
  'get_status',
  'list_manuals',
  'list_toc',
  'search_docs',
  'get_page',
  'search_skills',
  'get_skill',
]
const config = json('.mcp.json').mcpServers
const hardware = config?.['rdk-hardware'],
  knowledgeServer = config?.['rdk-knowledge']
const entry = resolve(core.entry)
const endpoint = knowledgeServer.url
const expand = (s) => s.replaceAll('$' + '{' + rootVar + '}', process.cwd())
function fields(obj, keys) {
  for (const k of keys.split(' ')) assert(obj[k], k)
}
test('Pinned byte-for-byte core and notices', () => {
  assert.equal(core.version, json('package.json').version)
  assert.equal(core.commit, 'abbe16a40b1f9e6bae07c3a058d18ea95e18d9e2')
  assert.equal(core.sha256, 'ee2a9e8ed0d52440ba8775c38b06d2694563cff736f9eb919e3bed26dd291dd0')
  for (const [file, source, expected] of [
    [entry, core.source, core.sha256],
    ['THIRD_PARTY_NOTICES.md', 'THIRD_PARTY_NOTICES.md', core.noticesSha256],
  ]) {
    const data = read(file)
    assert.equal(createHash('sha256').update(data).digest('hex'), expected)
    const sibling = resolve('../rdk-hardware-mcp', source)
    if (existsSync(sibling)) assert(data.equals(read(sibling)))
  }
})
test('License, safety documentation and four workflows', () => {
  assert.match(read('LICENSE', 'utf8'), /MIT License/)
  for (const file of ['README.md', 'SECURITY.md', 'scripts/sync-core.mjs'])
    assert(read(file).length > 100)
  for (const s of skills) {
    const dir = 'skills/rdk-' + s
    const main = read(dir + '/SKILL.md', 'utf8')
    assert(main.startsWith('---\nname: rdk-' + s + '\ndescription: '))
    assert.match(read('commands/rdk-' + s + '.md', 'utf8'), /description:/)
  }
})
{
  test('Host manifest and discovery catalog', () => {
    const m = json(index + 'plugin.json')
    fields(m, 'name version description author homepage repository license keywords')
    assert.equal(m.name, 'rdk-hardware-agent')
    assert.equal(m.version, '1.0.1')
    assert.equal(m.license, 'MIT')
    assert(m.author.name)
    assert(Array.isArray(m.keywords) && m.keywords.includes('rdk'))
    for (const key of ['homepage', 'repository']) assert.equal(new URL(m[key]).protocol, 'https:')
    {
      const catalog = json(index + 'marketplace.json')
      const item = catalog.plugins.find((x) => x.name === m.name)
      assert(catalog.name && item)
      {
        assert(catalog.owner.name)
        assert.equal(item.source, './')
      }
    }
    assert.equal(m.mcpServers, './.mcp.json')
    {
      fields(m, 'description_en category')
      assert.equal(m.category, 'hardware-development')
      assert.deepEqual(m.skills, ['./skills'])
      assert.equal(m.hooks, './hooks/hooks.json')
    }
  })
  test('Dual MCP configuration and exact root expansion', () => {
    assert.equal(Object.keys(config).length, 2)
    assert.equal(hardware.command, 'node')
    assert.deepEqual(hardware.args, ['$' + '{' + rootVar + '}/' + core.entry])
    assert.equal(resolve(expand(hardware.args[0])), entry)
    assert.equal(knowledgeServer.type, 'http')
    assert.equal(endpoint, remote)
    for (const server of Object.values(config)) {
      const meta = server['x-workbuddy']
      fields(meta.displayName, 'zh en')
      fields(meta.description, 'zh en')
      assert(existsSync(meta.icon))
      assert.equal(meta.auth.type, 'none')
    }
  })
  const group = json('hooks/hooks.json').hooks.PreToolUse[0]
  const hook = group.hooks[0]
  assert.equal(hook.type, 'command')
  const script = expand(hook.command).match(/^node "?([^"]+)"?$/)[1]
  const events = [
    ['mcp__rdk-hardware__rdk_flash_write_image', {}, true],
    ['rdk_flash_write_image', { confirm_token: ' ' }, true],
    ['mcp_rdk_rdk-hardware_rdk_flash_write_image', { dry_run: true }, true],
    ['rdk_flash_write_image', { confirm_token: 'test-only' }, false],
    ['Bash', { command: 'sudo dd if=file of=/dev/example' }, true],
    ['rdk_ssh_exec', { command: 'mkfs.ext4 /dev/example' }, true],
    ['run_command', { CommandLine: 'sudo rm -rf /' }, true],
    ['Bash', { command: 'rm -fr -- /*' }, true],
    ['rdk_device_metrics', { device_id: 'sample' }, false],
    ['Bash', { command: 'uname -a' }, false],
    ['call_mcp_tool', { ToolName: 'rdk_flash_write_image', Arguments: '{}' }, true],
    ['rdk_ssh_exec', { command: 'ls /tmp' }, false],
  ]
  for (const [i, [name, args, block]] of events.entries())
    test('PreToolUse ' + i + ' ' + name + ' ' + (block ? 'deny' : 'defer'), () => {
      assert(new RegExp(group.matcher).test(name))
      const payload =
        i % 2 ? { toolName: name, toolInput: args } : { tool_name: name, tool_input: args }
      const p = spawnSync(process.execPath, [script], {
        input: JSON.stringify(payload),
        encoding: 'utf8',
        timeout: 5000,
      })
      assert.equal(p.status, block ? 2 : 0)
      const result = JSON.parse(p.stdout || '{}')
      if (block) assert(!p.stdout.includes('test-only'))

      if (block) assert.match(p.stdout + p.stderr, /二次确认/)
      else assert.deepEqual(result, {})
    })
}
test('Configured stdio initialize, eleven tools, read-only call and system disk rejection', async () => {
  const client = new Stdio(expand(hardware.args[0]), 12000, hardware?.command)
  try {
    const info = await client.start()
    assert.equal(info.serverInfo.name, 'rdk-hardware-mcp')
    assert.equal(info.serverInfo.version, core.version)
    assert.equal(info.protocolVersion, '2025-03-26')
    const { tools } = await client.request('tools/list', {})
    assert.deepEqual(tools.map((t) => t.name).sort(), exp.sort())
    assert.deepEqual(
      (await client.call('rdk_discover_devices', { channels: ['profiles'] })).structuredContent,
      { profiles: [] },
    )
    const r = await client.call('rdk_flash_write_image', {
      target_disk:
        process.platform === 'darwin' ? '/dev/disk0' : process.platform === 'win32' ? 'C:' : '/',
      image_url_or_path: 'never-open',
      sha256: '0'.repeat(64),
      dry_run: true,
    })
    assert.equal(r.structuredContent.code, 'ERR_SYSTEM_DISK_BLOCKED')
  } finally {
    await client.dispose()
  }
  assert.equal(client.child.exitCode, 0)
})
test('Live knowledge HTTP v0.4.1 and seven read-only tools', (t) => live(t, async () => {
  const { knowledge } = await import(pathToFileURL(entry))
  const k = await knowledge((_, opts) => fetch(endpoint, opts))
  assert.equal(k.info.serverInfo.version, '0.4.1')
  assert.deepEqual(k.tools.map((t) => t.name).sort(), kb.sort())
  const result = await k.get_status()
  assert.equal((result.structuredContent ?? JSON.parse(result.content[0].text)).version, '0.4.1')
}))
