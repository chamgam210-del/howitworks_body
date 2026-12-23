import { chromium } from 'playwright-core'
import { existsSync } from 'node:fs'

import { host, port, runningApp } from './milo-server.mjs'

export const url = process.env.URL ?? await runningApp() ?? `http://${host}:${port}/`
export function launchBrowser() {
  const executablePath = process.env.CHROME_PATH || [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/local/bin/google-chrome', '/usr/bin/google-chrome', '/usr/bin/chromium',
  ].find(existsSync)
  return chromium.launch({
    executablePath,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  })
}
