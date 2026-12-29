import { createHash } from 'node:crypto'
import { readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

export const port = 5184
export const host = '127.0.0.1'
const root = realpathSync(process.cwd())
const id = createHash('sha256').update(root).digest('hex').slice(0,24)
const cache = join(root, 'node_modules', '.milo-port')
const header = 'X-Milo-App'

export function localOptions(mode) {
  return { host, port, headers: { [header]: id + '-' + mode } }
}

// Check only our usual address and the last port Vite selected for this
// checkout. A different checkout may have exactly the same page title.
export async function runningApp(preview = false) {
  const ports = new Set([port])
  try {
    const previous = Number(readFileSync(cache,'utf8'))
    if (Number.isInteger(previous) && previous > port && previous <= 65535) ports.add(previous)
  } catch { /* First run or dependencies refreshed. */ }
  for (const p of ports) {
    const url = 'http://' + host + ':' + p + '/'
    try {
      const response = await fetch(url, {
        method: 'HEAD', redirect: 'error', signal: AbortSignal.timeout(1600),
      })
      const tag = response.headers.get(header)
      if (response.ok && (tag === id+'-dev' || (preview && tag === id+'-preview'))) return url
    } catch { /* No matching server here. */ }
  }
}

export function rememberPort(p) {
  try { writeFileSync(cache, String(p)) } catch { /* Read-only installation. */ }
}
