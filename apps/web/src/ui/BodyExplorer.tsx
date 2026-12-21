import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import * as THREE from 'three'
import { Milo } from '../scene/Milo'
import { life, updateLife } from '../life'
import { getVoice, preloadNarration, setVoice, speakLine, stopSpeaking, useVoice, type VoiceId } from '../narration'
import { useStore } from '../store'
import { useZoom, type Stage } from '../zoom/zoomStore'
import { Icon } from './Icon'
import { TourPicker } from './TourPicker'
import './explorer.css'

const parts = [
  { id: 'head', title: 'Head', x: -0.32, y: 2.44, color: '#9162e8' },
  { id: 'chest', title: 'Chest', x: 0.12, y: 1.79, color: '#f25b70' },
  { id: 'arm', title: 'Arms', x: -0.42, y: 1.46, color: '#f6982b' },
  { id: 'tummy', title: 'Tummy', x: 0.11, y: 1.34, color: '#10af8d' },
  { id: 'legs', title: 'Legs & feet', x: -0.18, y: 0.51, color: '#4285ea' },
] as const
const FRAME = 3.28
const FLOOR = 0.93

function open(stage: Stage) {
  stopSpeaking()
  useZoom.getState().open([stage])
}

function RestingKid() {
  const { camera, size, gl } = useThree()
  const pose = useRef<THREE.Group>(null!)
  const first = useRef(true)
  const turn = useRef({ x: 0, yaw: 0, dragging: false })
  useEffect(() => {
    const canvas = gl.domElement
    const down = (e: PointerEvent) => {
      if (e.button !== 0 || !e.isPrimary) return
      turn.current = { dragging: true, x: e.clientX, yaw: 0 }
      canvas.setPointerCapture(e.pointerId)
    }
    const move = (e: PointerEvent) => {
      const drag = turn.current
      if (drag.dragging) drag.yaw = THREE.MathUtils.clamp((e.clientX - drag.x) / 145, -1.05, 1.05)
    }
    const release = () => { turn.current.dragging = false }
    canvas.addEventListener('pointerdown', down)
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('lostpointercapture', release)
    return () => {
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('lostpointercapture', release)
    }
  }, [gl])
  useLayoutEffect(() => {
    camera.zoom = size.height / FRAME
    camera.position.set(0, FRAME * (FLOOR - 0.5), 6)
    camera.rotation.set(0, 0, 0)
    camera.updateProjectionMatrix()
  }, [camera, size.height, size.width])
  useFrame((state, delta) => {
    const st = useStore.getState()
    updateLife(Math.min(delta, 0.12), st.excite)
    const drag = turn.current
    if (!drag.dragging) drag.yaw = THREE.MathUtils.damp(drag.yaw, 0, 5, delta)
    pose.current.rotation.y = drag.yaw + 0.036 + Math.sin(life.t * 0.82) * (st.reducedMotion ? 0 : 0.065)
    if (first.current) {
      first.current = false
      state.gl.domElement.dataset.ready = 'true'
    }
  })
  return (
    <group ref={pose}>
      <Milo home onTap={open} />
    </group>
  )
}

function PartLabels() {
  return (
    <div className="part-labels" aria-label="Explore Milo">
      {parts.map(p => (
        <div key={p.id} data-part={p.id} className={'body-label ' + (p.x < 0 ? 'to-left' : 'to-right')}
          style={{
            '--accent': p.color, '--anchor': Math.abs(p.x) / FRAME,
            top: (FLOOR - p.y / FRAME) * 100 + '%',
          } as CSSProperties}>
          <button className="part-chip" type="button" onClick={() => open(p.id)}>
            <Icon name={p.id} size={33} />{p.title}
          </button>
          <i aria-hidden="true" />
          <button tabIndex={-1} type="button" className="hot-dot" aria-label={'Explore ' + p.title} onClick={() => open(p.id)} />
        </div>
      ))}
    </div>
  )
}

export function ExplorerDialog({ title, onClose, children }: {
  title: string; onClose: () => void; children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null!)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog className="explorer-dialog" ref={ref} aria-label={title}
      onCancel={onClose} onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="dialog-body">
        <header><h2>{title}</h2>
          <button className="round-tool" aria-label="Close" onClick={onClose}><Icon name="close" /></button>
        </header>
        {children}
      </div>
    </dialog>
  )
}

export function SoundButton() {
  const { muted, toggle } = useVoice()
  return (
    <button type="button" className="round-tool" aria-label={muted ? 'Unmute voice' : 'Mute voice'} onClick={toggle}>
      <Icon name={muted ? 'muted' : 'sound'} />
    </button>
  )
}

function Settings({ labels, toggleLabels, classic }: { classic: () => void; labels: boolean; toggleLabels: () => void }) {
  const [voice, pick] = useState(getVoice)
  const reduced = useStore(s => s.reducedMotion)
  const toggleMotion = useStore(s => s.toggleReducedMotion)
  const choose = (v: VoiceId) => {
    setVoice(v)
    pick(v)
    if (useVoice.getState().muted) useVoice.getState().toggle()
    speakLine('hello')
  }
  return (
    <>
      <h3>Milo’s voice</h3>
      <div className="voice-choices">
        {(['kid', 'kokoro', 'warm'] as const).map(id => (
          <button key={id} aria-pressed={voice === id} onClick={() => choose(id)}>
            <Icon name="sound" size={20} /> {id === 'kid' ? 'Kid' : id === 'kokoro' ? 'Bright' : 'Warm'}
          </button>
        ))}
      </div>
      <label>Body labels <input type="checkbox" checked={labels} onChange={toggleLabels} /></label>
      <button className="tour-choice" onClick={classic}><Icon name="inside" /> Classic peel view</button>
      <label>Less motion <input type="checkbox" checked={reduced} onChange={toggleMotion} /></label>
    </>
  )
}

function JumpMeter() {
  const [rates, set] = useState([75, 14])
  useEffect(() => {
    const timer = window.setInterval(() => {
      set([Math.round(75 * (1 + life.excite)), Math.round(14 * (1 + life.excite * 1.6))])
    }, 300)
    return () => window.clearInterval(timer)
  }, [])
  return (
    <button className="jump-meter" onClick={() => open('chest')} aria-label="Look inside my chest">
      <span><Icon name="heart" /> {rates[0]} beats/min</span>
      <span><Icon name="chest" /> {rates[1]} breaths/min</span>
    </button>
  )
}

export function BodyExplorer({ paused }: { paused: boolean }) {
  const [panel, setPanel] = useState<'settings' | 'tours' | 'feed' | null>(null)
  const [labels, showLabels] = useState(true)
  const [turning, setTurning] = useState(false)
  const release = useRef(0)
  useEffect(() => () => window.clearTimeout(release.current), [])
  const jumping = useStore(s => s.excite)
  const toggleJump = useStore(s => s.toggleExcite)
  const reduced = useStore(s => s.reducedMotion)
  const talking = useVoice(s => s.playing)
  useEffect(() => {
    preloadNarration()
    return () => stopSpeaking()
  }, [])
  const close = () => {
    stopSpeaking()
    setPanel(null)
  }
  const classic = () => {
    close()
    useStore.getState().toggleInside()
  }
  return (
    <main className="body-explorer" data-reduced={reduced}>
      <div className="sky-art" aria-hidden="true" />
      <header className="explorer-header">
        <h1><small>How It Works:</small>My <span>Body</span></h1>
        <div className="header-tools">
          <SoundButton />
          <button type="button" className="round-tool" onClick={() => setPanel('settings')} aria-label="Settings">
            <Icon name="settings" />
          </button>
        </div>
      </header>
      <div className="play-space" onPointerMove={e => {
        if (e.buttons === 1 && e.target instanceof HTMLCanvasElement && Math.abs(e.movementX) > 2) setTurning(true)
      }} onLostPointerCapture={() => {
        window.clearTimeout(release.current)
        release.current = window.setTimeout(() => setTurning(false), 480)
      }}>
        <div className="floor-pad" aria-hidden="true" />
        <Canvas orthographic camera={{ near: 0.01, far: 20, position: [0, 1.4, 6] }}
          dpr={[1, 1.75]} gl={{ antialias: true, alpha: true }}
          frameloop={paused ? 'never' : 'always'}>
          <hemisphereLight args={['#fff6ec', '#d0ddff', 1.75]} />
          <directionalLight position={[3, 5, 6]} intensity={2.15} color="#fff1e0" />
          <directionalLight position={[-4, 2.4, 3]} intensity={0.85} color="#d6e2ff" />
          <directionalLight position={[-3, 4, -4]} intensity={2.1} color="#ffecbf" />
          <RestingKid />
        </Canvas>
        {labels && !turning && !talking && !jumping && <PartLabels />}
      </div>
      {jumping ? <JumpMeter /> : (
        <button className="milo-hello" onClick={() => {
          if (talking) stopSpeaking()
          else {
            if (useVoice.getState().muted) useVoice.getState().toggle()
            life.greetAt = life.t
            speakLine('hello')
          }
        }}>
          <Icon name={talking ? 'stop' : 'sound'} size={21} />
          <span>Hi, I’m Milo! <b>Tap a body part.</b></span>
        </button>
      )}
      <nav className="explore-dock" aria-label="Activities">
        <button className="start-tours" onClick={() => setPanel('tours')}><Icon name="tour" /> Tours</button>
        <button onClick={() => setPanel('feed')}><Icon name="feed" /> Feed</button>
        <button onClick={toggleJump} aria-pressed={jumping}><Icon name="jump" /> {jumping ? 'Rest' : 'Jump!'}</button>
        <button onClick={() => open('insideBody')}><Icon name="inside" /> Inside</button>
      </nav>
      {panel && (
        <ExplorerDialog title={panel === 'settings' ? 'Settings' : panel === 'tours' ? 'Pick a tour' : 'Feed Milo'} onClose={close}>
          {panel === 'settings' ? <Settings classic={classic} labels={labels} toggleLabels={() => showLabels(!labels)} /> :
            <TourPicker feed={panel === 'feed'} onClose={close} />}
        </ExplorerDialog>
      )}
    </main>
  )
}
