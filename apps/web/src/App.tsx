import { Suspense } from 'react'
import Scene from './scene/Scene'
import { UI } from './ui/UI'

export default function App() {
  return (
    <div className="app">
      <div className="stage">
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </div>
      <UI />
    </div>
  )
}
