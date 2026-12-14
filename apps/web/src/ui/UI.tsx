import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { pinReg } from '../pins'
import { useStore, type Part } from '../store'
import { PARTS } from '../data'
import { unlockAudio } from '../audio'
import { canSpeak, speak, stopSpeaking } from '../speech'

interface PinDef { id: string; emoji: string; label: string; pos: [number, number, number]; inOnly?: boolean; onTap: () => void }

function PinLayer() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const inside = useStore((s) => s.inside)
  const side = useStore((s) => s.side)

  const pins: PinDef[] = useMemo(() => {
    const st = useStore.getState
    const go = (p: Part, s?: 1 | -1) => () => {
      st().focusPart(p, s)
      useStore.setState({ inside: true })
    }
    if (part === 'body') {
      return [
        { id: 'arm', emoji: '💪', label: 'Arm', pos: [0.78, 1.75, 0.2], onTap: go('arm', 1) },
        { id: 'eye', emoji: '👁️', label: 'Eyes', pos: [0.62, 2.9, 0.42], onTap: go('eye') },
        { id: 'heart', emoji: '❤️', label: 'Heart', pos: [0.1, 1.98, 0.42], onTap: go('heart') },
        { id: 'lungs', emoji: '🫁', label: 'Lungs', pos: [-0.5, 2.0, 0.3], inOnly: true, onTap: go('lungs') },
        { id: 'brain', emoji: '🧠', label: 'Brain', pos: [-0.55, 3.15, 0.0], inOnly: true, onTap: go('brain') },
        { id: 'tummy', emoji: '🍎', label: 'Tummy', pos: [0.45, 1.55, 0.35], inOnly: true, onTap: go('tummy') },
      ]
    }
    const subPos: Record<string, [number, number, number]> = {
      atria: [0.0, 2.2, 0.3], ventricles: [0.28, 1.84, 0.3], 'heart:vessels': [-0.2, 2.3, 0.2],
      airways: [0, 2.35, 0.2], sacs: [0.45, 1.75, 0.2],
      pupil: [0.19, 2.85, 0.5], lens: [0.35, 2.7, 0.4], retina: [0.17, 2.97, 0.3],
      bones: [side * 0.95, 2.05, 0.1], muscles: [side * 0.95, 1.85, 0.1], blood: [side * 0.95, 1.65, 0.1], nerves: [side * 0.95, 1.45, 0.1],
      zaps: [0.3, 3.1, 0.2], stomach: [0.38, 1.78, 0.3], gut: [-0.38, 1.45, 0.3],
    }
    const extra: PinDef[] =
      part === 'arm' && st().sub === 'muscles'
        ? [
            { id: 'biceps', emoji: '💪', label: 'Biceps', pos: [side * 0.8, 1.98, 0.3], onTap: () => {} },
            { id: 'triceps', emoji: '🔶', label: 'Triceps', pos: [side * 0.8, 1.72, -0.3], onTap: () => {} },
          ]
        : []
    return [...extra, ...PARTS[part].subs.filter((s) => !(extra.length && s.id === 'muscles')).map((s) => ({
      id: s.id, emoji: s.emoji, label: s.title,
      pos: subPos[part === 'heart' && s.id === 'vessels' ? 'heart:vessels' : s.id] ?? [0, 2, 0.3],
      onTap: () => st().setSub(s.id === st().sub ? null : s.id),
    }))]
  }, [part, side, sub])

  useEffect(() => () => pinReg.clear(), [])
  return (
    <div className="pins">
      {pins.map((p) => {
        if (p.inOnly && !inside) return null
        return (
          <button
            key={part + p.id}
            ref={(el) => {
              if (el) pinReg.set(part + p.id, { el, pos: new THREE.Vector3(...p.pos) })
              else pinReg.delete(part + p.id)
            }}
            className={'pin' + (sub === p.id ? ' active' : '')}
            onClick={p.onTap}
            aria-label={p.label}
          >
            <span>{p.emoji}</span>
            <em>{p.label}</em>
          </button>
        )
      })}
    </div>
  )
}

export function UI() {
  const { part, sub, inside, excite, flash, reading, sound, peelTarget } = useStore()
  const st = useStore.getState()
  const info = PARTS[part]
  const subInfo = info.subs.find((s) => s.id === sub)
  const text = subInfo ? subInfo.text : info.text
  const title = subInfo ? `${info.title}: ${subInfo.title}` : info.title

  useEffect(() => {
    stopSpeaking()
    useStore.getState().setReading(false)
  }, [part, sub])

  const read = () => {
    if (reading) {
      stopSpeaking()
      st.setReading(false)
    } else {
      st.setReading(true)
      speak(`${title}. ${text}`, () => useStore.getState().setReading(false))
    }
  }

  const focused = part !== 'body'
  void inside

  return (
    <div className="ui">
      <PinLayer />
      {!focused && (
        <div className="peel">
          <span>🔍</span>
          <input
            id="peel-slider"
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={peelTarget}
            onChange={(e) => st.setPeel(+e.target.value)}
            aria-label="Peel the skin"
          />
          <span>🧒</span>
        </div>
      )}
      <div className="top">
        {focused || sub ? (
          <button className="btn round back" onClick={() => st.back()} aria-label="Back">
            <span>◀</span>
          </button>
        ) : (
          <div className="logo">
            <span className="logo-top">How it works</span>
            <span className="logo-main">My Body</span>
          </div>
        )}
        <div className="hud" aria-hidden>
          <div className="hud-item"><span id="hud-heart">❤️</span><b id="hud-bpm">75</b><small>beats/min</small></div>
          <div className="hud-item"><span id="hud-lung">🫁</span><b id="hud-br">15</b><small>breaths/min</small></div>
        </div>
        <div className="crumbs">
          {focused && (
            <>
              <button className="crumb" onClick={() => st.focusPart('body')}>🧒 Body</button>
              <span>›</span>
              <button className={'crumb' + (sub ? '' : ' on')} onClick={() => st.setSub(null)}>{info.emoji} {info.title}</button>
              {subInfo && (
                <>
                  <span>›</span>
                  <span className="crumb on">{subInfo.emoji} {subInfo.title}</span>
                </>
              )}
            </>
          )}
        </div>
      </div>

      <div className="bottom">
        <div className="card" style={{ ['--accent' as any]: info.color }}>
          <div className="card-head">
            <span className="card-emoji">{subInfo ? subInfo.emoji : info.emoji}</span>
            <h2>{title}</h2>
            {canSpeak && (
              <button className={'btn round speak' + (reading ? ' on' : '')} onClick={read} aria-label="Read aloud">
                {reading ? '⏹' : '🔊'}
              </button>
            )}
          </div>
          <p>{text}</p>
          {info.subs.length > 0 && (
            <div className="chips">
              {info.subs.map((s) => (
                <button key={s.id} className={'chip' + (sub === s.id ? ' on' : '')} onClick={() => st.setSub(sub === s.id ? null : s.id)}>
                  <span>{s.emoji}</span> {s.title}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="actions">
          {part === 'eye' && (
            <button className={'btn big' + (flash ? ' on' : '')} onClick={st.toggleFlash}>
              🔦 <b>{flash ? 'Lights off' : 'Flashlight'}</b>
            </button>
          )}
          <button className={'btn big snd' + (sound ? ' on' : '')} onClick={() => { st.toggleSound(); unlockAudio() }} aria-label="Body sounds">
            {sound ? '🔔' : '🔕'} <b>Sounds</b>
          </button>
          <button className={'btn big jump' + (excite ? ' on' : '')} onClick={st.toggleExcite}>
            🏃 <b>{excite ? 'Rest' : 'Jump!'}</b>
          </button>
          <button className={'btn big inside' + (inside || focused ? ' on' : '')} onClick={() => (focused ? st.focusPart('body') : st.toggleInside())}>
            {focused ? '🧒' : inside ? '🙈' : '🔍'} <b>{focused ? 'Whole body' : inside ? 'Cover up' : 'Look inside'}</b>
          </button>
        </div>
      </div>
    </div>
  )
}
