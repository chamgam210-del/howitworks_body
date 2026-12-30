import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import * as THREE from 'three'
import { Milo } from '../scene/Milo'
import { life, updateLife } from '../life'
import { getVoice, preloadNarration, setVoice, speakLine, stopSpeaking, useVoice, type VoiceId } from '../narration'
import { useStore } from '../store'
import { STAGES, useZoom, type Stage } from '../zoom/zoomStore'
import { Icon } from './Icon'
import { TourPicker } from './TourPicker'
import './explorer.css'

const parts = [
  { id: 'head', title: 'Head', x: -0.32, y: 2.44, color: '#9162e8' },
  { id: 'chest', title: 'Chest', x: 0.12, y: 1.79, color: '#f25b70' },
  { id: 'arm', title: 'Arms', x: -0.337, y: 1.8, color: '#f6982b' },
  { id: 'tummy', title: 'Tummy', x: 0.155, y: 1.34, color: '#10af8d' },
  { id: 'legs', title: 'Legs & feet', x: -0.18, y: 0.51, color: '#4285ea' },
] as const
const rearParts = [
  { id: 'hair', icon: 'head', title: 'Hair', x: -0.23, y: 2.53, color: '#9162e8' },
  { id: 'shoulder', icon: 'arm', title: 'Shoulder', x: 0.24, y: 1.88, color: '#f6982b' },
  { id: 'back', icon: 'inside', title: 'Backbone', x: -0.04, y: 1.66, color: '#2879d7' },
  { id: 'hand', icon: 'grip', title: 'Hand', x: 0.465, y: 1.035, color: '#10af8d' },
  { id: 'calf', icon: 'legs', title: 'Calf', x: -0.16, y: 0.4, color: '#9162e8' },
] as const
const FRAME = 3.28
const FLOOR = 0.93

function open(stage: Stage) {
  stopSpeaking()
  useZoom.getState().open([stage])
}

type Facing = 'front' | 'side' | 'rear' | 'turning'
type Rotation = { yaw: number; target: number; dragging: boolean }
function RestingKid({ turn, setFacing, highlight, onHighlight, onReady }: {
  onReady?: () => void
  turn: React.RefObject<Rotation>
  setFacing: (view: Facing) => void
  highlight?: Stage
  onHighlight: (part?: Stage) => void
}) {
  const { camera, size, gl } = useThree()
  const pose = useRef<THREE.Group>(null!)
  const first = useRef(true)
  const facing = useRef<Facing>('front')
  useEffect(() => {
    const canvas = gl.domElement
    let x = 0, start = 0
    const down = (e: PointerEvent) => {
      if (e.button !== 0 || !e.isPrimary) return
      x = e.clientX
      start = turn.current.yaw
      turn.current.dragging = true
      turn.current.target = start
      canvas.setPointerCapture(e.pointerId)
    }
    const move = (e: PointerEvent) => {
      const drag = turn.current
      if (!drag.dragging || Math.abs(e.clientX - x) < 5) return
      const halfTurn = Math.min(canvas.clientWidth * 0.62, canvas.clientHeight * 0.52)
      drag.target = start + (e.clientX - x) * Math.PI / halfTurn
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
    drag.yaw = drag.dragging || st.reducedMotion ? drag.target : THREE.MathUtils.damp(drag.yaw, drag.target, 9, delta)
    const z = Math.cos(drag.yaw)
    const view = z > 0.95 ? 'front' : z < -0.95 ? 'rear' : Math.abs(Math.cos(drag.target)) > 0.95 ? 'turning' : 'side'
    if (view !== facing.current) {
      facing.current = view
      setFacing(view)
    }
    pose.current.rotation.y = drag.yaw + 0.036 + Math.sin(life.t * 0.82) * (st.reducedMotion ? 0 : 0.065)
    if (first.current) {
      first.current = false
      state.gl.domElement.dataset.ready = 'true'
      onReady?.()
    }
  })
  return (
    <group ref={pose}>
      <Milo home onTap={open} highlight={highlight} onHighlight={onHighlight} />
    </group>
  )
}

function PartLabels({ rear, highlight, onHighlight }: { rear: boolean; highlight?: Stage; onHighlight: (part?: Stage) => void }) {
  return (
    <div className="part-labels" aria-label="Explore Milo">
      {(rear ? rearParts : parts).map(p => (
        <div key={p.id} data-part={p.id} data-active={highlight === p.id}
          onPointerMove={() => onHighlight(p.id)} onPointerEnter={() => onHighlight(p.id)} onPointerLeave={() => onHighlight(undefined)} className={'body-label ' + (p.x < 0 ? 'to-left' : 'to-right')}
          style={{
            '--accent': p.color, '--anchor': Math.abs(p.x) / FRAME,
            top: (FLOOR - p.y / FRAME) * 100 + '%',
          } as CSSProperties}>
          <button className="part-chip" type="button" onClick={() => open(p.id)}>
            <Icon name={'icon' in p ? p.icon : p.id} size={33} />{p.title}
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

export function BodyExplorer({ paused, onReady, onTurn, onRearShown, onFacing }: {
  paused: boolean
  onReady?: () => void
  onTurn?: () => void
  onRearShown?: () => void
  onFacing?: (facing: Exclude<Facing, 'turning'>) => void
}) {
  const [panel, setPanel] = useState<'settings' | 'tours' | 'feed' | null>(null)
  const [labels, showLabels] = useState(true)
  const turn = useRef<Rotation>({ yaw: 0, target: 0, dragging: false })
  const [facing, setFacing] = useState<Facing>('front')
  useEffect(() => { if (facing !== 'front') onTurn?.() }, [facing, onTurn])
  const [highlight, setHighlight] = useState<Stage>()
  useEffect(() => {
    if (!paused && facing !== 'turning') onFacing?.(facing)
  }, [paused, facing, onFacing])
  const aim = (goal: number) => {
    setHighlight(undefined)
    const t = turn.current
    t.target = goal + 2 * Math.PI * Math.round((t.yaw - goal) / (2 * Math.PI))
  }
  useEffect(() => { if (paused) setHighlight(undefined) }, [paused])
  // A stopped drag between the two labelled views needs both destinations.
  // Keep the control still while a single click is turning Milo automatically.
  const sideways = facing === 'side'
  const [turning, setTurning] = useState(false)
  const release = useRef(0)
  useEffect(() => () => window.clearTimeout(release.current), [])
  const jumping = useStore(s => s.excite)
  // A side-on drag counts as a turn, but there are no labels at that angle.
  useEffect(() => {
    if (!paused && !turning && !jumping && labels && facing === 'rear') onRearShown?.()
  }, [paused, turning, jumping, labels, facing, onRearShown])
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
        {import.meta.env.MODE !== 'sample' && <h1><small>How It Works:</small>My <span>Body</span></h1>}
        <div className="header-tools">
          <SoundButton />
          {import.meta.env.MODE !== 'sample' && <button type="button" className="round-tool" onClick={() => setPanel('settings')} aria-label="Settings">
            <Icon name="settings" />
          </button>}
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
          <RestingKid onReady={onReady} turn={turn} setFacing={setFacing} highlight={turning ? undefined : highlight} onHighlight={setHighlight} />
        </Canvas>
        {labels && !turning && !jumping && (facing === 'front' || facing === 'rear') &&
          <PartLabels rear={facing === 'rear'} highlight={highlight} onHighlight={setHighlight} />}
      </div>
      <div className="turn-options" role="group" aria-label="Turn Milo" onKeyDown={e => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
        e.preventDefault()
        const step = Math.PI / 2
        aim((Math.round(turn.current.target / step) + (e.key === 'ArrowRight' ? 1 : -1)) * step)
      }}>
        <button className="turn-milo" aria-keyshortcuts="ArrowLeft ArrowRight" onClick={() => aim(sideways || facing === 'front' ? Math.PI : 0)}>
          <Icon name="replay" size={21} /> {sideways ? 'See back' : facing === 'front' ? 'Turn around' : 'Face front'}
        </button>
        {sideways && <button className="turn-milo" onClick={() => aim(0)}>Face front</button>}
      </div>
      {highlight && !turning && !paused && <div className="part-name">
        {highlight === 'head' ? 'Face' : STAGES[highlight].crumb}
      </div>}
      {import.meta.env.MODE !== 'sample' && <>{jumping ? <JumpMeter /> : (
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
        <button className="start-tours" onClick={() => setPanel('tours')}><Icon name="tour" /> How it works</button>
        <button onClick={() => setPanel('feed')}><Icon name="feed" /> Feed</button>
        <button onClick={toggleJump} aria-pressed={jumping}><Icon name="jump" /> {jumping ? 'Rest' : 'Jump!'}</button>
        <button onClick={() => open('insideBody')}><Icon name="inside" /> Inside</button>
      </nav>
      {panel && (
        <ExplorerDialog title={panel === 'settings' ? 'Settings' : panel === 'tours' ? 'How it works' : 'Feed Milo'} onClose={close}>
          {panel === 'settings' ? <Settings classic={classic} labels={labels} toggleLabels={() => showLabels(!labels)} /> :
            <TourPicker feed={panel === 'feed'} onClose={close} />}
        </ExplorerDialog>
      )}
      </>}
    </main>
  )
}
