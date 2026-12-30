import { spawn } from 'node:child_process'
import { createInterface } from 'node:readline'
import { once } from 'node:events'

// Correlate concurrent requests and keep one core process for connection and job handles.
export class Stdio {
  constructor(entry, timeout = 90000, command = process.execPath) {
    this.entry = entry
    this.timeout = timeout
    this.command = command
    this.pending = new Map()
    this.sequence = 0
  }
  start() {
    if (this.closed) throw Error('MCP disposed')
    if (this.ready) return this.ready
    const proc = (this.child = spawn(this.command, [this.entry], {
      stdio: ['pipe', 'pipe', 'ignore'],
      windowsHide: true,
    }))
    const lines = createInterface({ input: proc.stdout })
    const stop = () => {
      this.closed = true
      for (const request of this.pending.values()) request.reject(Error('MCP disconnected'))
      this.pending.clear()
    }
    proc.on('error', stop).once('close', stop)
    proc.stdin.on('error', stop)
    lines.on('line', (line) => {
      let message
      try {
        message = JSON.parse(line)
      } catch {
        stop()
        proc.kill()
        return
      }
      const item = this.pending.get(message.id)
      if (!item) return
      this.pending.delete(message.id)
      if (message.error) item.reject(Error('MCP error ' + message.error.code))
      else item.resolve(message.result)
    })
    this.ready = this.request('initialize', {
      protocolVersion: '2025-03-26',
      capabilities: {},
      clientInfo: { name: 'rdk-plugin', version: '1.0.1' },
    }).then((info) => {
      if (!info.capabilities.tools) throw Error('Missing tools')
      proc.stdin.write(
        JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n',
      )
      return info
    })
    return this.ready
  }
  request(method, params) {
    if (this.closed) return Promise.reject(Error('MCP disposed'))
    const id = ++this.sequence
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id)
        reject(Error('MCP timed out; check operation status before retrying'))
      }, this.timeout)
      this.pending.set(id, {
        resolve: (value) => {
          clearTimeout(timer)
          resolve(value)
        },
        reject: (e) => {
          clearTimeout(timer)
          reject(e)
        },
      })
      this.child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n')
    })
  }
  async call(name, args) {
    await this.start()
    return this.request('tools/call', { name, arguments: args })
  }
  async dispose() {
    this.closed = true
    const p = this.child
    if (!p || p.exitCode !== null || p.signalCode !== null || !p.pid) return
    const done = once(p, 'close')
    p.stdin.end()
    const timer = setTimeout(() => p.kill(), 2500)
    try {
      await done
    } finally {
      clearTimeout(timer)
    }
  }
}
