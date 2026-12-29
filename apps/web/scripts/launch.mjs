import { spawn } from 'node:child_process'
import { host, rememberPort, runningApp } from './milo-server.mjs'

const previewMode = process.argv.includes('--preview')
let url = await runningApp(previewMode)
if (process.argv.includes('--check')) {
  console.log(url || 'No matching app is running.')
  process.exitCode = url ? 0 : 1
} else {
  if (!url) {
    const { createServer, preview } = await import('vite')
    const server = previewMode ? await preview() : await createServer()
    if (!previewMode) await server.listen()
    const { port } = server.httpServer.address()
    rememberPort(port)
    url = 'http://' + host + ':' + port + '/'
    console.log('Leave this window open. Press Ctrl+C to stop Milo.')
  }
  console.log('How It Works: My Body', url)
  if (!process.argv.includes('--no-open')) {
    const win = process.platform === 'win32'
    const opener = win ? 'rundll32.exe' : process.platform === 'darwin' ? 'open' : 'xdg-open'
    const child = spawn(opener, win ? ['url.dll,FileProtocolHandler', url] : [url], {
      windowsHide: true, stdio: 'ignore',
    })
    child.on('error', () => console.log('Open this in your browser', url))
    child.unref()
  }
}
