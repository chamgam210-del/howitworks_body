import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './ui/styles.css'
import { BodyExplorer } from './ui/BodyExplorer'
import { ZoomView } from './zoom/ZoomView'
import { useZoom, STAGES, type Stage } from './zoom/zoomStore'
import { stopSpeaking } from './narration'
import './sample.css'

function notify(action: 'ready' | 'turn' | 'rear' | 'backbone' | 'part' | 'deeper' | 'bend' | 'blink' | 'grip' | 'exit' | 'failed') {
  window.parent.postMessage({ milo: action }, window.origin)
}
const ready = () => notify('ready')
const turn = () => notify('turn')
const rear = () => notify('rear')

// Short hints fit the shared activity bar on narrow phones. Keep them local
// to the player. The host records no stage identifiers or hint contents.
const hints: Partial<Record<Stage, string>> = {
  head: 'Tap a face part or label.',
  chest: 'Pick a label or tap my shirt.',
  ear: 'Ring the bell. Follow the sound.',
  back: 'Try Bend or tap a bone.',
  hand: 'Try Grip or tap a finger.',
  heart: 'Tap a room in my heart.',
  tummy: 'Tap the food trail.',
  disc: 'Press and watch the cushion.',
  vertebra: 'Try stacking the bones.',
  thigh: 'Watch my leg straighten.',
  muscular: 'Tap my upper arm.',
  synapse: 'Watch the dots cross the gap.',
  skeleton: 'Can you find a joint that bends?',
  skull: 'Which bone moves when I chew?',
  pelvis: 'Watch the ball in the hip socket.',
  circulation: 'Trace the arrows.',
  artery: 'Watch the walls stretch.',
  bodyCaps: 'Follow the yellow oxygen.',
  cochlea: 'Try a high note, then a low one.',
  hairCells: 'Watch the bristles bend.',
  capillary: 'Watch the red cells brighten.',
  liver: 'Follow the bile to the intestine.',
  villi: 'Follow the gold dots.',
}
function showHint(stage?: Stage) {
  const hint = stage ? hints[stage] ?? STAGES[stage].prompt : ''
  window.parent.postMessage({ milo: 'tip', hint: hint.length > 38 ? 'Back takes you out one step.' : hint }, window.origin)
}

function Sample() {
  const zoomed = useZoom(s => s.path.length > 0 && s.painted)
  const [offscreen, setOffscreen] = useState(false)
  const [spineCue, showSpineCue] = useState(false)
  useEffect(() => {
    if (!spineCue) return
    const timer = window.setTimeout(() => showSpineCue(false), 4600)
    return () => window.clearTimeout(timer)
  }, [spineCue])
  useEffect(() => {
    const unsubscribe = useZoom.subscribe((s, prev) => {
      if (s.path.at(-1) !== prev.path.at(-1)) showHint(s.path.at(-1))
      if (s.path.length > 0 && !prev.path.length) {
        showSpineCue(false)
        notify('part')
      }
      if (s.path.at(-1) === 'back' && prev.path.at(-1) !== 'back') notify('backbone')
      if (s.path.length > 1 && prev.path.length === 1) notify('deeper')
      if (s.action === 1 && prev.action === 0) {
        const stage = s.path.at(-1)
        if (stage === 'back') notify('bend')
        if (stage === 'head') notify('blink')
        if (stage === 'hand') notify('grip')
      }
    })
    const back = () => {
      const z = useZoom.getState()
      if (z.path.length) z.back()
      else notify('exit')
    }
    const key = (event: KeyboardEvent) => {
      if (event.repeat || !['Escape', 'Backspace'].includes(event.key)) return
      event.preventDefault()
      back()
    }
    const menu = (event: MouseEvent) => { event.preventDefault(); back() }
    const message = (event: MessageEvent) => {
      if (event.origin !== window.origin || event.source !== window.parent) return
      switch (event.data?.milo) {
        case 'spineCue':
          if (!useZoom.getState().path.length) showSpineCue(true)
          break
        case 'reset':
          useZoom.getState().jump(0)
          stopSpeaking()
          break
        case 'hush': stopSpeaking(); break
        case 'idle': setOffscreen(true); stopSpeaking(); break
        case 'resume': setOffscreen(false); break
      }
    }
    const visibility = () => { if (document.hidden) stopSpeaking() }
    const failed = () => notify('failed')
    window.addEventListener('message', message)
    window.addEventListener('contextmenu', menu)
    window.addEventListener('keydown', key)
    document.addEventListener('visibilitychange', visibility)
    document.addEventListener('webglcontextlost', failed, true)
    return () => {
      unsubscribe()
      window.removeEventListener('message', message)
      window.removeEventListener('contextmenu', menu)
      window.removeEventListener('keydown', key)
      document.removeEventListener('visibilitychange', visibility)
      document.removeEventListener('webglcontextlost', failed, true)
    }
  }, [])
  return <div className="app" data-spine-cue={spineCue || undefined}>
    <div inert={zoomed} style={zoomed ? { visibility:'hidden' } : undefined}>
      <BodyExplorer paused={zoomed || offscreen} onReady={ready} onTurn={turn} onRearShown={rear} />
    </div>
    <ZoomView/>
  </div>
}

createRoot(document.getElementById('root')!, {
  onUncaughtError: () => notify('failed'),
}).render(<Sample/>)
