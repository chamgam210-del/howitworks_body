import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './ui/styles.css'
import { BodyExplorer } from './ui/BodyExplorer'
import { ZoomView } from './zoom/ZoomView'
import { useZoom, STAGES, type Stage } from './zoom/zoomStore'
import { stopSpeaking } from './narration'
import './sample.css'

function notify(action: 'ready' | 'turn' | 'rear' | 'backbone' | 'part' | 'deeper' | 'bend' | 'blink' | 'grip' | 'exit' | 'failed' | 'eligible' | 'hinted' | 'explored') {
  window.parent.postMessage({ milo: action }, window.origin)
}
const ready = () => notify('ready')
const turn = () => notify('turn')
const rear = () => notify('rear')
// Coarse navigation state stays inside this page and only drives the clue bar.
function reportPlace(place: 'front' | 'rear' | 'side' | 'head' | 'hand' | 'back' | 'inside') {
  window.parent.postMessage({ milo: 'place', place }, window.origin)
}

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

// The optional family activity compares the same first close-up with and
// without a delayed example. Only a manual step from that view counts.
const examples: Partial<Record<Stage, string>> = {
  head: 'Ear', chest: 'Heart', tummy: 'Stomach', arm: 'Muscle',
  hand: 'Thumb', back: 'Disc', neck: 'Disc', legs: 'Knee', foot: 'Toes',
}
function runExample(withHint: boolean) {
  let firstPath: Stage[] | undefined
  let covered = false
  let updateVisibility = () => {}
  let cleanup = () => {}
  const watch = useZoom.subscribe(s => {
    if (!firstPath && s.path.length === 1 && s.painted && !s.tour && !s.round) {
      const part = s.path[0]
      const label = examples[part]
      if (!label) return
      firstPath = s.path
      notify('eligible')
      let timer: number | undefined
      let pin: Element | null = null
      let shown = false
      const hide = () => {
        window.clearTimeout(timer)
        pin?.removeAttribute('data-example')
        pin = null
      }
      const schedule = () => {
        hide()
        if (covered || document.hidden || !withHint || shown) return
        timer = window.setTimeout(() => {
          pin = document.querySelector(`[data-stage="${part}"] .zpin-tap[data-pin="${label}"]`)
          if (!pin || !pin.getClientRects().length) return
          pin.setAttribute('data-example', '')
          shown = true
          notify('hinted')
          timer = window.setTimeout(hide, 5500)
        }, 5200)
      }
      updateVisibility = schedule
      document.addEventListener('visibilitychange', schedule)
      schedule()
      cleanup = () => {
        hide()
        document.removeEventListener('visibilitychange', schedule)
      }
    } else if (firstPath) {
      if (s.path.length === 1 && !s.tour && !s.round && s.path === firstPath) return
      if (s.path.length === 2 && s.path[0] === firstPath[0] && !s.tour && !s.round) notify('explored')
      cleanup()
      updateVisibility = () => {}
      watch()
    }
  })
  return {
    stop() { cleanup(); updateVisibility = () => {}; watch() },
    cover(next: boolean) {
      covered = next
      updateVisibility()
    },
  }
}

function Sample() {
  const zoomed = useZoom(s => s.path.length > 0 && s.painted)
  const [goal, setGoal] = useState('none')
  const [offscreen, setOffscreen] = useState(false)
  const [spineCue, showSpineCue] = useState(false)
  useEffect(() => {
    if (!spineCue) return
    const timer = window.setTimeout(() => showSpineCue(false), 4600)
    return () => window.clearTimeout(timer)
  }, [spineCue])
  useEffect(() => {
    const unsubscribe = useZoom.subscribe((s, prev) => {
      const stage = s.path.at(-1)
      if (stage !== prev.path.at(-1)) {
        showHint(stage)
        if (stage) reportPlace(stage === 'head' || stage === 'hand' || stage === 'back' ? stage : 'inside')
      }
      if (s.path.length > 0 && !prev.path.length) {
        showSpineCue(false)
        notify('part')
      }
      if (s.path.at(-1) === 'back' && prev.path.at(-1) !== 'back') notify('backbone')
      if (s.path.length > 1 && prev.path.length === 1) notify('deeper')
      if (s.action !== prev.action && s.action > 0 && !s.tour) {
        const stage = s.path.at(-1)
        if (stage === 'back' && s.action % 2) notify('bend')
        if (stage === 'head') notify('blink')
        if (stage === 'hand' && s.action % 2) notify('grip')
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
    let example: ReturnType<typeof runExample> | undefined
    let covered = false
    let requestedClue = false
    const message = (event: MessageEvent) => {
      if (event.origin !== window.origin || event.source !== window.parent) return
      const value = event.data?.milo
      if (typeof value === 'string' && /^help-(none|move|head|turn|face|hand|back|home)$/.test(value)) {
        setGoal(value.slice(5))
        // Explicit help ends the unaided attempt. Opening the guide alone
        // just pauses the timer and never consumes the example while covered.
        if (value !== 'help-none') {
          requestedClue = true
          example?.stop()
        }
        return
      }
      switch (value) {
        case 'example':
        case 'usual':
          if (!requestedClue) {
            example ??= runExample(value === 'example')
            example.cover(covered)
          }
          break
        case 'guideOpen':
        case 'guideClosed':
          covered = event.data.milo === 'guideOpen'
          if (covered) stopSpeaking()
          if (!requestedClue) example?.cover(covered)
          break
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
      example?.stop()
      unsubscribe()
      window.removeEventListener('message', message)
      window.removeEventListener('contextmenu', menu)
      window.removeEventListener('keydown', key)
      document.removeEventListener('visibilitychange', visibility)
      document.removeEventListener('webglcontextlost', failed, true)
    }
  }, [])
  return <div className="app" data-help={goal} data-spine-cue={spineCue || undefined}>
    <div inert={zoomed} style={zoomed ? { visibility:'hidden' } : undefined}>
      <BodyExplorer paused={zoomed || offscreen} onReady={ready} onTurn={turn} onRearShown={rear} onFacing={reportPlace} />
    </div>
    <ZoomView/>
  </div>
}

createRoot(document.getElementById('root')!, {
  onUncaughtError: () => notify('failed'),
}).render(<Sample/>)
