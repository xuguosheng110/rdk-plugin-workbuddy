import { readFileSync } from 'node:fs'

const reason =
  '已阻止高危操作。请核实设备、镜像 SHA256 和备份并取得用户二次确认。禁止伪造令牌或绕过核心护栏。'

function object(value) {
  if (value == null) return {}
  if (typeof value === 'string') value = JSON.parse(value)
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error()
  return value
}
function dangerous(name, args, depth = 0) {
  if (depth > 4 || typeof name !== 'string' || !name) return true
  const nested = args.ToolName ?? args.tool_name ?? args.toolName
  if (nested || /call_mcp_tool$/i.test(name))
    if (
      dangerous(
        nested,
        object(args.Arguments ?? args.arguments ?? args.tool_input ?? args.input),
        depth + 1,
      )
    )
      return true
  if (
    /rdk_flash_write_image$/i.test(name) &&
    !(typeof args.confirm_token === 'string' && args.confirm_token.trim())
  )
    return true
  for (const field of ['command', 'cmd', 'CommandLine', 'command_line', 'commandLine', 'script']) {
    if (!Object.hasOwn(args, field)) continue
    const raw = args[field]
    const cmd = (Array.isArray(raw) ? raw.join(' ') : String(raw))
      .replace(/['"\\]/g, '')
      .replace(/\$\{?IFS\}?/g, ' ')
    if (
      /\bdd\b[^;&|\n]*\bof\s*=\s*\/dev\/|\bmkfs\b|\brm\s+(?:-[^\s]+\s+)*\/+(?:\*+|\.)?(?:\s|$|[;&|])|\b(?:wipefs|blkdiscard)\b/i.test(
        cmd,
      )
    )
      return true
  }
  return false
}

let blocked = true
try {
  const payload = object(readFileSync(0, 'utf8'))
  const call = payload.toolCall ?? payload.tool_call ?? payload
  const input = object(
    call.tool_input ??
      call.toolInput ??
      call.args ??
      call.arguments ??
      call.input ??
      call.parameters,
  )
  blocked = dangerous(call.tool_name ?? call.toolName ?? call.name, input)
} catch {
  /* malformed hook input fails closed */
}
if (blocked) {
  console.error(reason)
  process.exitCode = 2
}
