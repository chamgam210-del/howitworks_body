// Produce only the self-directed version for the public Milo preview.
// Copy dist/sample/* to the site's static root. No other app assets needed.
import { build } from 'vite'
import { cp, mkdir, readFile, access } from 'node:fs/promises'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'

const out = resolve('dist/sample')
const lines = JSON.parse(await readFile('src/zoom/lines.json', 'utf8'))
for (const key of Object.keys(lines)) await access('public/audio/zoom/kid/' + key + '.mp3')
await build({
  configFile: false, mode: 'sample', publicDir: false, base: '/', plugins: [react()],
  build: {
    outDir: out, emptyOutDir: true, chunkSizeWarningLimit: 1500,
    rolldownOptions: {
      input: 'src/sample.tsx',
      output: {
        entryFileNames: 'try3d/milo.js',
        chunkFileNames: 'try3d/[name]-[hash].js',
        assetFileNames: asset => asset.names[0]?.endsWith('.css') ? 'try3d/milo.css' : 'try3d/[name]-[hash][extname]',
        codeSplitting: { groups: [{ name: 'three', test: /node_modules[\\/]three[\\/]build[\\/]/ }] },
      }
    }
  }
})
for (const path of ['sky.svg', 'models/kid-shell.glb', 'audio/zoom/kid']) {
  const dest = resolve(out, path)
  await mkdir(resolve(dest,'..'), {recursive:true})
  await cp('public/' + path, dest, {recursive:true})
}
console.log('Verified ' + Object.keys(lines).length + ' voice clips.')
