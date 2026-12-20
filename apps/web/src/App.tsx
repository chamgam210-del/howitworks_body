import { Suspense, useEffect } from 'react'
import Scene from './scene/Scene'
import { UI } from './ui/UI'
import { ZoomView } from './zoom/ZoomView'
import { useZoom } from './zoom/zoomStore'

export default function App() {
  const zoomed = useZoom((s) => s.path.length > 0 && s.painted)
  useEffect(() => {
    const blockMenu = (e: Event) => e.preventDefault()
    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 2) return
      e.preventDefault()
      if (useZoom.getState().path.length) useZoom.getState().back()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Backspace') return
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      e.preventDefault()
      if (useZoom.getState().path.length) useZoom.getState().back()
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
      <div className="stage" style={zoomed ? { visibility: 'hidden' } : undefined}>
        <Suspense fallback={null}>
          <Scene paused={zoomed} />
        </Suspense>
      </div>
      <div style={zoomed ? { visibility: 'hidden' } : undefined}>
        <UI />
      </div>
      <ZoomView />
    </div>
  )
}
