import { lazy, Suspense, useEffect } from 'react'
import { BodyExplorer } from './ui/BodyExplorer'
import { ZoomView } from './zoom/ZoomView'
import { useZoom } from './zoom/zoomStore'
import { useStore } from './store'

const Scene = lazy(() => import('./scene/Scene'))
const InsideUI = lazy(() => import('./ui/UI').then(m => ({ default: m.UI })))

function backOneLayer() {
  const zoom = useZoom.getState()
  if (zoom.path.length) return zoom.back()
  const st = useStore.getState()
  if (st.sub || st.part !== 'body') st.back()
  else if (st.peelTarget > 0) st.setPeel(0)
}

export default function App() {
  const zoomed = useZoom(s => s.path.length > 0 && s.painted)
  const inside = useStore(s => s.part !== 'body' || s.peelTarget > 0 || s.welcome || s.ending || s.playlist != null)
  useEffect(() => {
    const blockMenu = (e: Event) => e.preventDefault()
    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 2 || document.querySelector('dialog[open]')) return
      e.preventDefault()
      backOneLayer()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Backspace' && e.key !== 'Escape') return
      if (document.querySelector('dialog[open]') || e.defaultPrevented || e.repeat) return
      if (e.target instanceof HTMLElement && (e.target.isContentEditable || e.target.matches('textarea, input[type=text]'))) return
      e.preventDefault()
      backOneLayer()
    }
    window.addEventListener('contextmenu', blockMenu)
    window.addEventListener('pointerdown', onPointerDown, true)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('contextmenu', blockMenu)
      window.removeEventListener('pointerdown', onPointerDown, true)
      window.removeEventListener('keydown', onKey)
    }
  }, [])
  return (
    <div className="app">
      <div inert={zoomed} style={zoomed ? { visibility: 'hidden' } : undefined}>
        {inside ? (
          <Suspense fallback={<div className="loading-body">Looking inside…</div>}>
            <div className="stage"><Scene paused={zoomed} /></div>
            <InsideUI />
          </Suspense>
        ) : <BodyExplorer paused={zoomed} />}
      </div>
      <ZoomView />
    </div>
  )
}
