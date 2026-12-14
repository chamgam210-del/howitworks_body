import { Suspense } from 'react'
import Scene from './scene/Scene'
import { UI } from './ui/UI'
import { ZoomView } from './zoom/ZoomView'
import { useZoom } from './zoom/zoomStore'

export default function App() {
  const zoomed = useZoom((s) => s.path.length > 0)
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
      {zoomed ? <ZoomView /> : null}
    </div>
  )
}
