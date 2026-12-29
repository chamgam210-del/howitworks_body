import * as THREE from 'three'
import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, OrbitControls, PerformanceMonitor } from '@react-three/drei'
import { Bloom, EffectComposer, SMAA, ToneMapping } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { useState } from 'react'
import { pinReg } from '../pins'
import { Body } from './Body'
import { HeadDepth } from './HeadDepth'
import { FeedTrail } from './FeedTrail'
import { HeartLungSpark } from './HeartLungSpark'
import { RestTrail } from './RestTrail'
import { CompareTrail } from './CompareTrail'
import { JumpTrail } from './JumpTrail'
import { SenseTrails } from './SenseTrails'
import { Organs } from './Organs'
import { Flash } from './Flash'
import { lubDub, breathSound } from '../audio'
import { applyAlpha, applyShell, clipPlane, heartPlane, cur, highlight, tap, world, type Sys } from '../materials'
import { bodyFaceFocus, focusFor, PARTS, visFor } from '../data'
import { life, updateLife } from '../life'
import { useStore } from '../store'

const SYSTEMS: Sys[] = ['trunk', 'skull', 'spine', 'ribs', 'limbBones', 'muscles', 'vessels', 'nerves', 'heart', 'lungs', 'brain', 'gut', 'kidneys', 'ears', 'mouth', 'dermis', 'sweat', 'immune', 'hormones', 'eyeIn', 'air']

const PORTRAIT: Record<string, number> = { body: 1.3, arm: 1.55, muscles: 1.15, heart: 1.05, blood: 1.1, lungs: 1.15, eye: 2.0, brain: 1.45, nerves: 1.25, hormones: 1.2, tummy: 1.35, bones: 1.25, kidneys: 1.3, ears: 1.85, mouth: 2.1, skin: 1.2 }

const hud: Record<string, HTMLElement | null> = {}
const ease = (x: number) => x * x * (3 - 2 * x)

function Driver() {
  const { camera, size } = useThree()
  const center = useMemo(() => new THREE.Vector3(0, 1.7, 0), [])
  const n = useMemo(() => new THREE.Vector3(), [])
  const q = useMemo(() => new THREE.Vector3(), [])
  const inited = useRef(false)
  const vo = useRef(0.1)
  const heartOff = useRef(0.6)
  const hc = useMemo(() => new THREE.Vector3(), [])

  useFrame((state, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05)
    const st = useStore.getState()
    const prevBeat = life.beatT % 1
    const prevBreath = life.breathT % 1
    updateLife(dt, st.excite || st.feverWarm > 0.15 || st.goosebump > 0.2)
    if (st.feverWarm > 0) {
      const nextWarm = Math.max(0, st.feverWarm - dt * 0.12)
      if (nextWarm !== st.feverWarm) useStore.setState({ feverWarm: nextWarm })
    }
    if (st.goosebump > 0) {
      const nextBump = Math.max(0, st.goosebump - dt * 0.18)
      if (nextBump !== st.goosebump) useStore.setState({ goosebump: nextBump })
    }
    if (st.sound) {
      const nb = life.beatT % 1
      if (prevBeat > nb || (prevBeat < 0.1 && nb >= 0.1)) lubDub()
      const nr = life.breathT % 1
      if (prevBreath > nr) breathSound(true)
      else if (prevBreath < 0.5 && nr >= 0.5) breathSound(false)
    }

    const vis = visFor(st.part, st.sub)
    if (!inited.current) {
      Object.assign(cur, vis)
      inited.current = true
    }
    const k = 1 - Math.exp(-dt * 5)
    for (const key of Object.keys(vis)) cur[key] += (vis[key as Sys] - cur[key]) * k

    const want = st.part !== 'body' ? 1 : st.peelTarget
    const peelK = want < world.peel ? 4.5 : 2.6
    world.peel += (want - world.peel) * (1 - Math.exp(-dt * peelK))
    if (Math.abs(want - world.peel) < 0.002) world.peel = want
    const p = world.peel
    const pe = ease(THREE.MathUtils.clamp((p - 0.12) / 0.75, 0, 1))

    const time = state.clock.elapsedTime
    highlight.clear()
    const hl = st.sub ? PARTS[st.part].subs.find((s) => s.id === st.sub)?.hl : undefined
    hl?.forEach((h) => highlight.add(h))
    for (const s of SYSTEMS) applyAlpha(s, cur[s] * pe, time)
    applyAlpha('eyeOut', 1 + (cur.eyeOut - 1) * pe, time)
    applyShell(1 + (cur.skin - 1) * pe)

    const f = focusFor(st.part, st.side, st.sub)
    const c = f.cut ?? f.target
    center.lerp(q.set(c[0], c[1], c[2]), 1 - Math.exp(-dt * 4))
    n.copy(camera.position).sub(center).normalize()
    const off = f.cutOff + (1 - ease(p)) * 0.7
    clipPlane.setFromNormalAndCoplanarPoint(n.clone().negate(), q.copy(center).addScaledVector(n, off))

    hud.heart ??= document.getElementById('hud-heart')
    hud.lung ??= document.getElementById('hud-lung')
    hud.bpm ??= document.getElementById('hud-bpm')
    hud.br ??= document.getElementById('hud-br')
    if (hud.heart) hud.heart.style.transform = `scale(${1 + 0.45 * life.vent + 0.1 * life.atria})`
    if (hud.lung) hud.lung.style.transform = `scale(${0.85 + 0.45 * life.breath})`
    const stressHUD =
      life.excite > 0.25 &&
      ((st.part === 'hormones' && (st.sub === 'stress' || st.sub === 'adrenal')) ||
        st.part === 'heart' ||
        st.part === 'lungs')
    const feverBump = st.feverWarm > 0 ? 0.12 + st.feverWarm * 0.22 : 0
    if (hud.bpm) hud.bpm.textContent = String(Math.round(75 * (1 + life.excite * 1.1 + feverBump)))
    if (hud.br) hud.br.textContent = String(Math.round(14 * (1 + life.excite * 1.6)))
    const root = document.querySelector('.ui') as HTMLElement | null
    if (root) root.dataset.fever = st.feverWarm > 0.08 ? '1' : '0'
    const twoLoopHUD =
      (st.part === 'heart' && st.sub === 'circulation') || (st.part === 'blood' && st.sub === 'pulmonary')
    const adhHUD = (st.part === 'kidneys' && st.sub === 'adh') || (st.part === 'skin' && st.sub === 'sweat')
    const metaHUD =
      (st.part === 'hormones' && st.sub === 'thyroid') ||
      (st.part === 'heart' && st.sub === 'circulation') ||
      (st.part === 'blood' && st.sub === 'cells')
    const broadcastHUD =
      (st.part === 'hormones' && (st.sub === 'messengers' || st.sub === 'thyroid'))
    const cageHUD =
      (st.part === 'bones' && st.sub === 'ribs') || (st.part === 'lungs' && st.sub === 'diaphragm')
    const atriaAirHUD =
      (st.part === 'heart' && st.sub === 'atria') ||
      (st.part === 'lungs' && (st.sub === 'airways' || st.sub === 'diaphragm'))
    const valveAtriaHUD = st.part === 'heart' && (st.sub === 'valves' || st.sub === 'atria')
    const ribAirHUD =
      (st.part === 'bones' && st.sub === 'ribs') || (st.part === 'lungs' && st.sub === 'airways')
    const ventPulmHUD =
      (st.part === 'heart' && st.sub === 'ventricles') || (st.part === 'blood' && st.sub === 'pulmonary')
    const ventRibHUD =
      (st.part === 'heart' && st.sub === 'ventricles') || (st.part === 'bones' && st.sub === 'ribs')
    const artCircHUD =
      (st.part === 'blood' && st.sub === 'arteries') || (st.part === 'heart' && st.sub === 'circulation')
    const ribAtriaHUD =
      (st.part === 'bones' && st.sub === 'ribs') || (st.part === 'heart' && st.sub === 'atria')
    const paceValveHUD = st.part === 'heart' && (st.sub === 'pacemaker' || st.sub === 'valves')
    const pulmDiaphHUD =
      (st.part === 'blood' && st.sub === 'pulmonary') || (st.part === 'lungs' && st.sub === 'diaphragm')
    const vessAtriaHUD = st.part === 'heart' && (st.sub === 'vessels' || st.sub === 'atria')
    const stressPaceJumpHUD =
      st.excite &&
      ((st.part === 'heart' && st.sub === 'pacemaker') ||
        (st.part === 'hormones' && (st.sub === 'stress' || st.sub === 'adrenal')))
    const cardioPulmJumpHUD =
      st.excite &&
      ((st.part === 'muscles' && st.sub === 'cardiac') || (st.part === 'blood' && st.sub === 'pulmonary'))
    let heartFilter = ''
    let lungFilter = ''
    if (stressHUD) {
      heartFilter = `brightness(${1 + 0.15 * life.excite})`
      lungFilter = `brightness(${1 + 0.12 * life.excite})`
    } else if (twoLoopHUD) {
      heartFilter = `sepia(0.12) brightness(${1.02 + 0.07 * life.vent})`
      lungFilter = `hue-rotate(-6deg) brightness(${0.96 + 0.1 * life.breath})`
    } else if (metaHUD) {
      heartFilter = `sepia(0.1) brightness(${1.03 + 0.08 * life.vent})`
      lungFilter = `brightness(${0.98 + 0.06 * life.breath})`
    } else if (broadcastHUD) {
      heartFilter = `sepia(0.08) brightness(${1.02 + 0.05 * life.vent})`
      lungFilter = `hue-rotate(4deg) brightness(${0.99 + 0.05 * life.breath})`
    } else if (cageHUD) {
      lungFilter = `brightness(${0.96 + 0.12 * life.breath})`
    } else if (valveAtriaHUD) {
      heartFilter = `sepia(0.06) brightness(${0.97 + 0.12 * life.atria + 0.14 * life.vent})`
      lungFilter = `brightness(${0.96 + 0.08 * life.breath})`
    } else if (atriaAirHUD) {
      heartFilter = `brightness(${0.98 + 0.1 * life.atria + 0.06 * life.breath})`
      lungFilter = `hue-rotate(-4deg) brightness(${0.97 + 0.1 * life.breath})`
    } else if (ribAirHUD && st.part === 'bones' && st.sub === 'ribs') {
      lungFilter = `brightness(${0.96 + 0.11 * life.breath})`
    } else if (cardioPulmJumpHUD) {
      heartFilter = `brightness(${1 + 0.18 * life.excite + 0.08 * life.vent})`
      lungFilter = `hue-rotate(-8deg) brightness(${1 + 0.14 * life.excite})`
    } else if (stressPaceJumpHUD) {
      heartFilter = `brightness(${1 + 0.2 * life.excite + 0.12 * life.atria})`
      lungFilter = `brightness(${1 + 0.1 * life.excite})`
    } else if (vessAtriaHUD) {
      heartFilter = `hue-rotate(4deg) brightness(${0.97 + 0.12 * life.atria + 0.06 * life.breath})`
      lungFilter = `brightness(${0.96 + 0.08 * life.breath})`
    } else if (paceValveHUD) {
      heartFilter = `sepia(0.08) brightness(${0.98 + 0.1 * life.atria + 0.16 * life.vent})`
      lungFilter = `brightness(${0.96 + 0.07 * life.breath})`
    } else if (ribAtriaHUD) {
      heartFilter = `brightness(${0.97 + 0.1 * life.atria + 0.08 * life.breath})`
      lungFilter = `brightness(${0.96 + 0.1 * life.breath})`
    } else if (pulmDiaphHUD) {
      heartFilter = `brightness(${0.96 + 0.08 * life.vent})`
      lungFilter = `hue-rotate(-5deg) brightness(${0.93 + 0.16 * life.breath})`
    } else if (ventRibHUD) {
      heartFilter = `brightness(${1 + 0.12 * life.vent})`
      lungFilter = `brightness(${0.96 + 0.08 * life.breath + 0.06 * life.vent})`
    } else if (artCircHUD && st.part === 'blood' && st.sub === 'arteries') {
      heartFilter = `sepia(0.1) brightness(${1.02 + 0.14 * life.vent})`
      lungFilter = `brightness(${0.97 + 0.05 * life.breath})`
    } else if (ventPulmHUD) {
      heartFilter = `brightness(${1 + 0.1 * life.vent})`
      lungFilter = `brightness(${0.94 + 0.14 * life.breath + 0.06 * life.vent})`
    } else if (adhHUD) {
      lungFilter = `brightness(${0.92 + 0.08 * Math.sin(life.t * 2)})`
    }
    if (hud.heart) hud.heart.style.filter = heartFilter
    if (hud.lung) hud.lung.style.filter = lungFilter
    const nephAdhHUD = st.part === 'kidneys' && (st.sub === 'adh' || st.sub === 'nephron' || st.sub === 'filter')
    if (nephAdhHUD && hud.heart && !stressHUD) {
      const ring = 2 + 1.5 * (0.5 + 0.5 * Math.sin(life.t * 2.8))
      hud.heart.style.boxShadow = `0 0 0 ${ring}px rgba(116,192,252,0.45)`
    } else if (hud.heart && !stressHUD) hud.heart.style.boxShadow = ''
    if (adhHUD && hud.br && !st.excite) {
      hud.br.textContent = String(Math.round(12 * (st.part === 'kidneys' && st.sub === 'adh' ? 0.88 : 0.92)))
    } else if (adhHUD && hud.br && st.excite) {
      hud.br.textContent = String(Math.round(14 * (1 + life.excite * 1.2)))
    }
    const puff = document.getElementById('hud-breath-puff')
    if (puff) {
      const onBody = st.part === 'body' && world.peel < 0.2
      const pupilChip = st.part === 'eye' && st.sub === 'pupil'
      const stressHorm = st.part === 'hormones' && (st.sub === 'stress' || st.sub === 'adrenal')
      if (stressHUD && pupilChip)
        puff.textContent =
          st.excite && life.blink > 0.32 ? '👁 arc blink' : st.excite ? '👁 dilate · sprint' : '👁 dilate preview'
      else if (stressHUD && stressHorm && st.excite)
        puff.textContent =
          life.blink > 0.32 ? '👁 blink arc' : life.vent > 0.42 ? '⚡ dub arc' : '⚡ sprint arc'
      else if (twoLoopHUD && st.part === 'heart' && st.sub === 'circulation')
        puff.textContent =
          life.breath > 0.58 && life.atria > 0.45 && life.vent > 0.42
            ? '🫀 root surge'
            : life.breath > 0.52 && life.breath < 0.58 && life.atria > 0.42 && life.vent < 0.48
              ? '🫀 echo return'
              : '🫀 sternum pump'
      else if (twoLoopHUD) puff.textContent = '🔁 two loops'
      else if (st.part === 'heart' && st.sub === 'vessels')
        puff.textContent =
          life.vent > 0.48 && life.atria > 0.42
            ? '🫀 wave surge'
            : life.breath > 0.55 && life.atria > 0.44 && life.vent < 0.46
              ? '💧 wave return'
              : life.breath > 0.55 && life.atria > 0.42
                ? '🫀 wave echo'
                : '💧 return wave'
      else if (
        st.excite &&
        ((st.part === 'blood' && st.sub === 'cells') || (st.part === 'bones' && st.sub === 'marrow'))
      )
        puff.textContent = '🩸 factory surge'
      else if (
        (st.part === 'blood' && st.sub === 'cells') ||
        (st.part === 'bones' && st.sub === 'marrow')
      )
        puff.textContent = '🏭 marrow factory'
      else if (st.part === 'mouth' && st.sub === 'saliva')
        puff.textContent = st.excite ? '💧 dry · conserve' : life.chew > 0.35 ? '💧 wet foam' : life.chew > 0.12 ? '💧 wet gate' : '💧 rinse wet'
      else if (st.part === 'hormones' && (st.sub === 'stress' || st.sub === 'pituitary') && !st.excite)
        puff.textContent = '🌿 calm · feedback'
      else if (st.part === 'bones' && st.sub === 'ribs')
        puff.textContent =
          life.breath > 0.58
            ? '↑ cage fill'
            : life.breath < 0.42
              ? 'cage settle'
              : life.breath > 0.45
                ? '🪜 stack recall'
                : '🛡️ cage breeze'
      else if (atriaAirHUD)
        puff.textContent =
          st.part === 'lungs' && st.sub === 'airways' && life.breath > 0.58
            ? '↑ cage breeze · inhale'
            : life.breath > 0.58
              ? '↑ inhale return'
              : life.breath < 0.42
                ? 'wind out'
                : '🫁 air meets heart'
      else if (st.part === 'eye' && (st.sub === 'cornea' || st.sub === 'lens'))
        puff.textContent = st.flash ? '✨ glare focus' : st.sub === 'lens' ? '🔍 focus fovea' : '💎 bend light'
      else if (st.part === 'blood' && st.sub === 'platelets') puff.textContent = st.excite ? '🛡️ chase germ' : '🛡️ steady patrol'
      else if (st.part === 'blood' && st.sub === 'lymph' && !st.excite) puff.textContent = '🛡️ tonsil gate'
      else if (st.part === 'skin' && st.sub === 'defense') puff.textContent = st.excite ? '🛡️ rush nodes' : '🛡️ steady patrol'
      else if (st.part === 'tummy' && st.sub === 'bile') puff.textContent = '🍋 emulsify team'
      else if (st.part === 'tummy' && st.sub === 'pancreas') puff.textContent = '🦋 throttle meet'
      else if (st.part === 'mouth' && st.sub === 'enamel')
        puff.textContent = life.chew > 0.35 ? '🛡️ wet grind' : life.chew > 0.12 ? '👅 taste rinse' : '💧 rinse wet'
      else if (st.part === 'skin' && st.sub === 'melanin') puff.textContent = st.excite ? '☀️ UV shield' : '☀️ vitamin trail'
      else if (st.part === 'tummy' && st.sub === 'gut') puff.textContent = '🔄 waste return'
      else if (st.part === 'blood' && st.sub === 'arteries' && !st.excite)
        puff.textContent =
          life.vent > 0.48 && life.atria > 0.42
            ? '💓 aortic surge'
            : life.vent > 0.42
              ? '🫀 aortic root'
              : '🕸️ mesh leg'
      else if (st.part === 'ears' && st.sub === 'balance')
        puff.textContent =
          st.excite
            ? '🤸 spin coach'
            : life.vent > 0.42 && life.vent < 0.5
              ? '🌀 weave spin'
              : life.vent > 0.48 && life.vent < 0.54
                ? '🥁 dub weave'
                : life.vent > 0.5
                  ? '🥁 dub spin'
                : life.vent > 0.42
                  ? '🥁 lub spin'
                  : '🤸 balance coach'
      else if (st.part === 'brain' && st.sub === 'sensory')
        puff.textContent = life.breath > 0.55 ? '👃 sniff trail' : life.vent > 0.42 ? '🗺️ eye-ear map' : '🗺️ head portals'
      else if (st.part === 'lungs' && st.sub === 'smell')
        puff.textContent =
          life.breath > 0.55 ? '👃 scent memory' : life.breath > 0.35 ? '🌬️ sniff breeze' : '👃 sniff trail'
      else if (st.part === 'ears' && st.sub === 'ossicles')
        puff.textContent = life.soundRipple > 0.35 ? '🔗 bone amp' : '🔗 cochlea leap'
      else if (st.part === 'eye' && st.sub === 'chiasm') puff.textContent = '✖️ L/R split'
      else if (st.part === 'eye' && st.sub === 'tears') puff.textContent = life.blink > 0.32 ? '💧 blink wash' : '💧 tear film'
      else if (st.part === 'lungs' && st.sub === 'sinuses') puff.textContent = life.breath > 0.4 ? '🫧 sinus haze' : '🌬️ sniff breeze'
      else if (st.part === 'mouth' && st.sub === 'tongue') puff.textContent = life.breath > 0.45 ? '👅 flavor team' : '👅 taste foam'
      else if (st.part === 'ears' && st.sub === 'vestibule') puff.textContent = st.excite ? '⚖️ vest sway' : '🧠 stem sway'
      else if (st.part === 'mouth' && st.sub === 'glands') puff.textContent = '🫧 gland drip'
      else if (st.part === 'ears' && st.sub === 'brain' && st.sound) puff.textContent = '🎹 live map'
      else if (st.part === 'hormones' && st.sub === 'pituitary') puff.textContent = '🎛️ head stem'
      else if (st.part === 'brain' && st.sub === 'sensory' && life.vent > 0.4) puff.textContent = '🎛️ stem mission'
      else if (st.part === 'ears' && st.sub === 'canal') puff.textContent = life.soundRipple > 0.3 ? '🚇 canal boost' : '🚇 wave drum'
      else if (st.part === 'skin' && st.sub === 'face') puff.textContent = '😊 cheek spark'
      else if (st.part === 'mouth' && st.sub === 'tonsils') puff.textContent = '🟢 throat patrol'
      else if (st.part === 'brain' && st.sub === 'zaps' && st.sound) puff.textContent = '⚡ audio zaps'
      else if (st.part === 'bones' && st.sub === 'jaw') puff.textContent = life.chew > 0.4 ? '🦴 hinge chew' : '🦴 jaw hinge'
      else if (st.part === 'nerves' && st.sub === 'trigeminal') puff.textContent = '〰️ V-fork zip'
      else if (st.part === 'mouth' && st.sub === 'chew' && life.chew > 0.35) puff.textContent = '🦴 hinge chew'
      else if (st.part === 'eye' && st.sub === 'fovea') puff.textContent = st.flash ? '🎯 focus fovea' : '🎯 fovea pin'
      else if (st.part === 'brain' && st.sub === 'cerebellum') puff.textContent = '🎳 canal coach'
      else if (st.part === 'mouth' && st.sub === 'taste') puff.textContent = life.breath > 0.4 ? '👅 flavor team' : '🫧 bud zip'
      else if (st.part === 'mouth' && st.sub === 'palate') puff.textContent = '🏛️ seal foam'
      else if (st.part === 'mouth' && st.sub === 'swallow') puff.textContent = life.chew > 0.35 ? '⬇️ bolus drop' : '⬇️ throat wave'
      else if (st.part === 'nerves' && st.sub === 'oculomotor') puff.textContent = life.blink > 0.3 ? '👀 blink steer' : '👀 orbit steer'
      else if (st.part === 'eye' && st.sub === 'lacrimal') puff.textContent = life.blink > 0.32 ? '💧 duct drip' : '🏝️ tear island'
      else if (st.part === 'mouth' && st.sub === 'epiglottis') puff.textContent = life.chew > 0.35 ? '🛡️ lid flip' : '🛡️ airway lid'
      else if (st.part === 'nerves' && st.sub === 'facial') puff.textContent = life.blink > 0.3 ? '😊 smile duct' : '😊 cheek spark'
      else if (st.part === 'brain' && st.sub === 'thalamus') puff.textContent = life.vent > 0.4 ? '🔀 relay flash' : '🔀 switchboard'
      else if (st.part === 'blood' && st.sub === 'carotid') puff.textContent = life.vent > 0.4 ? '🫀 neck pulse' : '🫀 relay flash'
      else if (st.part === 'blood' && st.sub === 'jugular') puff.textContent = life.breath > 0.45 ? '💠 neck return' : '💠 drain flash'
      else if (st.part === 'lungs' && st.sub === 'larynx') puff.textContent = life.breath > 0.4 ? '🎤 hum breeze' : '🎤 voice box'
      else if (st.part === 'ears' && st.sub === 'eustachian') puff.textContent = life.chew > 0.25 ? '🔗 ear pop' : '🔗 vent tube'
      else if (st.part === 'eye' && st.sub === 'meibomian') puff.textContent = life.blink > 0.3 ? '🛢️ oil slick' : '🛢️ lash bead'
      else if (st.part === 'nerves' && st.sub === 'hypoglossal') puff.textContent = life.chew > 0.35 ? '👅 bolus shape' : '👅 tongue steer'
      else if (st.part === 'lungs' && st.sub === 'turbinates') puff.textContent = life.breath > 0.4 ? '🌀 turb swirl' : '🌬️ sniff breeze'
      else if (st.part === 'mouth' && st.sub === 'adenoids') puff.textContent = life.breath > 0.35 ? '🛡️ node sniff' : '🛡️ nasal guard'
      else if (st.part === 'eye' && st.sub === 'opticnerve') puff.textContent = '📡 nerve cable'
      else if (st.part === 'nerves' && st.sub === 'vagus') puff.textContent = st.excite ? '🫁 wander surge' : '🫁 wander calm'
      else if (st.part === 'brain' && st.sub === 'meninges') puff.textContent = '🛡️ csf float'
      else if (st.part === 'lungs' && st.sub === 'septum') puff.textContent = life.breath > 0.4 ? '📏 split breeze' : '📏 mid sniff'
      else if (st.part === 'mouth' && st.sub === 'uvula') puff.textContent = life.chew > 0.3 ? '🔔 bell seal' : '🔔 gag spark'
      else if (st.part === 'nerves' && st.sub === 'glossopharyngeal') puff.textContent = '👅 back taste'
      else if (st.part === 'brain' && st.sub === 'hypothalamus') puff.textContent = '🌡️ thermo nudge'
      else if (st.part === 'brain' && st.sub === 'pineal') puff.textContent = '🌙 melatonin hush'
      else if (st.part === 'ears' && st.sub === 'roundwindow') puff.textContent = life.soundRipple > 0.3 ? '🥏 round vent' : '🥏 oval tap'
      else if (st.part === 'eye' && st.sub === 'sclera') puff.textContent = '⚪ white guard'
      else if (st.part === 'eye' && st.sub === 'ciliary') puff.textContent = st.flash ? '💧 aqueous drip' : '💧 focus crown'
      else if (st.part === 'ears' && st.sub === 'ovalwindow') puff.textContent = life.soundRipple > 0.3 ? '🎯 oval tap' : '🎯 stapes tap'
      else if (st.part === 'ears' && st.sub === 'mastoid') puff.textContent = '🫧 honey vent'
      else if (st.part === 'nerves' && st.sub === 'accessory') puff.textContent = st.excite ? '💪 shrug zip' : '💪 neck steer'
      else if (st.part === 'brain' && st.sub === 'brainstem') puff.textContent = '🪵 stem split'
      else if (st.part === 'blood' && st.sub === 'willis') puff.textContent = life.vent > 0.4 ? '⭕ ring surge' : '⭕ neck pulse'
      else if (st.part === 'mouth' && st.sub === 'buccinator') puff.textContent = life.chew > 0.35 ? '😗 cheek squeeze' : '😊 cheek spark'
      else if (st.part === 'eye' && st.sub === 'iris') puff.textContent = st.flash ? '🌈 iris flare' : '⚫ arc blink'
      else if (st.part === 'ears' && st.sub === 'stapedius') puff.textContent = life.soundRipple > 0.35 ? '🤏 snap clamp' : '🔗 bone amp'
      else if (st.part === 'nerves' && st.sub === 'trochlear') puff.textContent = '🔄 tilt steer'
      else if (st.part === 'brain' && st.sub === 'corpus') puff.textContent = '🌉 bridge band'
      else if (st.part === 'lungs' && st.sub === 'cribriform') puff.textContent = life.breath > 0.4 ? '🕳️ scent sieve' : '👃 sniff trail'
      else if (st.part === 'bones' && st.sub === 'foramen') puff.textContent = '🚪 neck door'
      else if (st.part === 'mouth' && st.sub === 'temporalis') puff.textContent = life.chew > 0.35 ? '⏱️ temple clench' : '🦴 hinge chew'
      else if (st.part === 'mouth' && st.sub === 'chorda') puff.textContent = '👅 front taste'
      else if (st.part === 'mouth' && st.sub === 'masseter') puff.textContent = life.chew > 0.35 ? '💪 masseter bite' : '🦴 hinge chew'
      else if (st.part === 'ears' && st.sub === 'tensortympani') puff.textContent = life.chew > 0.25 ? '🎯 drum tug' : life.soundRipple > 0.3 ? '🚇 wave drum' : '🎯 drum tug'
      else if (st.part === 'nerves' && st.sub === 'abducens') puff.textContent = life.blink > 0.3 ? '↔️ side steer' : '👀 orbit steer'
      else if (st.part === 'lungs' && st.sub === 'ethmoid') puff.textContent = life.breath > 0.4 ? '🐝 hive drip' : '🫧 sinus haze'
      else if (st.part === 'bones' && st.sub === 'zygomatic') puff.textContent = life.chew > 0.35 ? '🌉 cheek bridge' : '⛑️ stack helmet'
      else if (st.part === 'mouth' && st.sub === 'scm') puff.textContent = st.excite ? '🔄 neck turn' : '💪 shrug zip'
      else if (st.part === 'brain' && st.sub === 'olfactorytract') puff.textContent = life.breath > 0.45 ? '👃 scent highway' : '👃 sniff trail'
      else if (st.part === 'eye' && st.sub === 'vitreous') puff.textContent = st.flash ? '🔍 focus fovea' : '🫧 gel float'
      else if (st.part === 'eye' && st.sub === 'nasolacrimal') puff.textContent = life.blink > 0.3 ? '🚰 duct sip' : '💧 blink wash'
      else if (st.part === 'mouth' && st.sub === 'parotid') puff.textContent = life.chew > 0.25 ? '🍋 cheek squirt' : '🫧 gland drip'
      else if (st.part === 'ears' && st.sub === 'malleus') puff.textContent = life.soundRipple > 0.3 ? '🔨 hammer amp' : '🚇 wave drum'
      else if (st.part === 'ears' && st.sub === 'stapes') puff.textContent = life.soundRipple > 0.3 ? '🦶 stirrup tap' : '🎯 oval tap'
      else if (st.part === 'ears' && st.sub === 'incus') puff.textContent = life.soundRipple > 0.3 ? '⚒️ anvil link' : '🔗 bone amp'
      else if (st.part === 'mouth' && st.sub === 'submandibular') puff.textContent = life.chew > 0.25 ? '💧 jaw drip' : '🫧 gland drip'
      else if (st.part === 'lungs' && st.sub === 'frontal') puff.textContent = life.breath > 0.4 ? '🧊 brow haze' : '🫧 sinus haze'
      else if (st.part === 'eye' && st.sub === 'aqueous') puff.textContent = st.flash ? '💦 aqueous drip' : '💦 chamber drip'
      else if (st.part === 'mouth' && st.sub === 'sublingual') puff.textContent = life.chew > 0.25 ? '👅 floor bead' : '👅 taste foam'
      else if (st.part === 'brain' && st.sub === 'olfactorybulb') puff.textContent = life.breath > 0.45 ? '💡 bulb spark' : '👃 sniff trail'
      else if (st.part === 'ears' && st.sub === 'cerumen') puff.textContent = '🟤 wax guard'
      else if (st.part === 'lungs' && st.sub === 'maxillary') puff.textContent = life.breath > 0.4 ? '😷 cheek vault' : '🫧 sinus haze'
      else if (st.part === 'ears' && st.sub === 'pinna') puff.textContent = life.soundRipple > 0.3 ? '🌀 auricle curl' : '👂 canal boost'
      else if (st.part === 'eye' && st.sub === 'choroid') puff.textContent = '🩸 vein coat'
      else if (st.part === 'lungs' && st.sub === 'sphenoid') puff.textContent = life.breath > 0.4 ? '🦋 skull cave' : '👃 sniff breeze'
      else if (st.part === 'bones' && st.sub === 'hyoid') puff.textContent = life.chew > 0.3 ? '🪝 U-neck float' : '⬇️ throat wave'
      else if (st.part === 'bones' && st.sub === 'tmj') puff.textContent = life.chew > 0.35 ? '💿 hinge slip' : '🦴 jaw hinge'
      else if (st.part === 'ears' && st.sub === 'tragus') puff.textContent = '🪭 flap hinge'
      else if (st.part === 'ears' && st.sub === 'tympanic') puff.textContent = life.soundRipple > 0.3 ? '✨ membrane shimmer' : '🚇 wave drum'
      else if (st.part === 'ears' && st.sub === 'utricle') puff.textContent = st.excite ? '⬆️ tilt pouch' : '⚖️ vest sway'
      else if (st.part === 'ears' && st.sub === 'saccule') puff.textContent = st.excite ? '⤴️ lift pouch' : '🧠 stem sway'
      else if (st.part === 'lungs' && st.sub === 'vomer') puff.textContent = life.breath > 0.4 ? '📐 keel plate' : '📏 mid sniff'
      else if (st.part === 'eye' && st.sub === 'schlemm') puff.textContent = '⭕ drain ring'
      else if (st.part === 'eye' && st.sub === 'macula') puff.textContent = st.flash ? '🟡 macula disc' : '🎯 fovea pin'
      else if (st.part === 'ears' && st.sub === 'endolymph') puff.textContent = life.soundRipple > 0.3 ? '🌊 spiral bath' : '🐚 cochlea leap'
      else if (st.part === 'eye' && st.sub === 'limbus') puff.textContent = '⭕ rim seam'
      else if (st.part === 'eye' && st.sub === 'rpe') puff.textContent = '🛡️ pigment shield'
      else if (st.part === 'ears' && st.sub === 'perilymph') puff.textContent = life.soundRipple > 0.3 ? '💧 bony bath' : '🥏 round vent'
      else if (st.part === 'ears' && st.sub === 'tympaniccavity') puff.textContent = life.chew > 0.25 ? '🫧 air box' : '🔗 ear pop'
      else if (st.part === 'ears' && st.sub === 'otoliths') puff.textContent = st.excite ? '💎 crystal grit' : '⬆️ tilt pouch'
      else if (st.part === 'ears' && st.sub === 'haircells') puff.textContent = life.soundRipple > 0.3 ? '🪮 hair comb' : '⚡ audio zaps'
      else if (st.part === 'ears' && st.sub === 'canalloops') puff.textContent = st.excite ? '🔁 loop swirl' : '🎳 canal coach'
      else if (st.part === 'brain' && st.sub === 'csf') puff.textContent = '💧 csf float'
      else if (st.part === 'eye' && st.sub === 'conjunctiva') puff.textContent = '💧 blink wash'
      else if (st.part === 'eye' && st.sub === 'opticdisc') puff.textContent = '📡 chiasm trace'
      else if (st.part === 'ears' && st.sub === 'stria') puff.textContent = life.soundRipple > 0.3 ? '🩸 ion rail' : '🪮 hair comb'
      else if (st.part === 'ears' && st.sub === 'cupula') puff.textContent = st.excite ? '🚩 flag tuft' : '🔁 loop swirl'
      else if (st.part === 'eye' && st.sub === 'zonules') puff.textContent = st.flash ? '🕸️ suspender web' : '💧 aqueous drip'
      else if (st.part === 'bones' && st.sub === 'sella') puff.textContent = '🎛️ head stem'
      else if (st.part === 'ears' && st.sub === 'organofcorti') puff.textContent = life.soundRipple > 0.3 ? '🎹 piano strip' : '🐚 cochlea leap'
      else if (st.part === 'mouth' && st.sub === 'gingiva') puff.textContent = life.chew > 0.3 ? '🩷 gum cuff' : '🛡️ taste rinse'
      else if (st.part === 'ears' && st.sub === 'drum' && life.soundRipple > 0.3) puff.textContent = '🔗 bone amp'
      else if (st.part === 'brain' && st.sub === 'cerebellum') puff.textContent = '🤸 canal coach'
      else if (st.part === 'skin' && st.sub === 'sweat') puff.textContent = st.excite ? '💦 cool' : '💦 water budget'
      else if (st.part === 'muscles' && st.sub === 'smooth') puff.textContent = '🌊 post-meal wave'
      else if (st.part === 'eye' && st.sub === 'retina') puff.textContent = '↩️ ray trace out'
      else if (st.part === 'blood' && st.sub === 'veins')
        puff.textContent =
          life.breath > 0.58 && life.atria > 0.45 && life.vent > 0.42
            ? '🫀 root surge'
            : life.breath > 0.58 && life.atria > 0.45
              ? '🫀 echo surge'
              : life.breath > 0.55 && life.atria > 0.42
                ? '🫀 wave echo'
                : life.atria > 0.42
                  ? '🫀 root echo'
                  : '🍽️ post-meal return'
      else if (st.part === 'kidneys' && st.sub === 'filter')
        puff.textContent =
          life.bladderT % 1 >= 0.55
            ? '💜 purple drain'
            : life.bladder > 0.42
              ? '💧 coil drain'
              : life.bladder > 0.38 && life.bladder < 0.52
                ? '💜 purple hold'
                : life.bladder > 0.38
                  ? '💧 drain ring'
                  : life.vent > 0.45
                    ? '💜 pressure coil'
                    : life.vent > 0.42 && life.vent < 0.52 && life.bladder < 0.48
                      ? '💜 reclaim coil'
                      : '💧 coach ring'
      else if (st.part === 'kidneys' && st.sub === 'nephron')
        puff.textContent =
          life.bladder > 0.38 || life.bladderT % 1 >= 0.55
            ? '💧 tubule drain'
            : life.bladder < 0.45 && life.vent > 0.4
              ? '💧 tubule reclaim'
              : life.vent > 0.45
                ? '💜 pressure coil'
                : '💓 pressure pulse'
      else if (st.part === 'mouth' && st.sub === 'tongue')
        puff.textContent =
          life.chew > 0.35 ? '👅 taste foam' : life.chew > 0.2 ? '🫧 gate foam' : life.chew > 0.12 ? '💧 wet gate' : '👅 taste rinse'
      else if (st.part === 'bones' && st.sub === 'skull')
        puff.textContent =
          life.breath > 0.48 && life.breath < 0.55
            ? '🛡️ cage helmet'
            : life.breath > 0.45 && life.breath < 0.58
              ? '⛑️ stack helmet'
              : life.breath > 0.45 && life.breath < 0.62
                ? '🪖 crest recall'
                : '⛑️ helmet crest'
      else if (st.part === 'blood' && st.sub === 'arteries' && st.excite) puff.textContent = '💓 sprint pressure'
      else if (st.part === 'ears' && st.sub === 'cochlea' && st.excite) puff.textContent = '🎹 spin weave'
      else if (st.part === 'ears' && st.sub === 'cochlea' && !st.sound && !st.excite && life.vent > 0.4)
        puff.textContent = '🌀 ripple spin'
      else if (st.part === 'ears' && st.sub === 'balance' && st.excite) puff.textContent = '🌀 spin weave'
      else if (st.part === 'ears' && st.sub === 'balance' && !st.excite && life.vent > 0.4)
        puff.textContent = life.vent > 0.42 && life.vent < 0.5 ? '🥁 lub spin' : '🌀 ripple spin'
      else if (st.part === 'brain' && st.sub === 'memory' && !st.sound)
        puff.textContent =
          st.excite
            ? '↔️ recall split'
            : life.breath > 0.48 && life.breath < 0.58
              ? '🛡️ cage recall'
              : life.breath > 0.45 && life.breath < 0.62
                ? '🪜 canal recall'
                : '🪖 crest stack'
      else if (st.part === 'skin' && st.sub === 'touch') puff.textContent = st.excite ? '🌡️ heat flush' : life.bladder > 0.38 ? '🏜️ dry skin' : '🌡️ thermal zip'
      else if (st.part === 'kidneys' && st.sub === 'adh')
        puff.textContent =
          life.bladderT % 1 >= 0.55
            ? '💦 cool drain'
            : life.bladder > 0.55
              ? '💧 hold ring'
              : life.bladder > 0.42 && life.bladder < 0.58
                ? '💧 hold reclaim'
                : life.bladder < 0.45 && life.vent > 0.4
                  ? '💧 tubule reclaim'
                : life.vent > 0.42 && life.vent < 0.52 && life.bladder < 0.48
                  ? '💜 reclaim coil'
                  : life.bladder > 0.38
                    ? '💧 tubule ring'
                    : '🏜️ dry skin zip'
      else if (st.part === 'heart' && st.sub === 'valves')
        puff.textContent =
          life.vent > 0.52
            ? '🥁 dub wiggle'
            : life.vent > 0.51 && life.vent < 0.55
              ? '🥁 dub phase'
              : life.vent > 0.5
                ? '🥁 dub spin'
                : life.vent > 0.48
                  ? '🥁 dub lub'
                  : life.vent > 0.45
                    ? '🥁 dub phase'
                    : '🚪 dub · fill'
      else if (st.part === 'heart' && st.sub === 'atria')
        puff.textContent =
          life.breath > 0.55 && life.atria > 0.44 && life.vent < 0.46
            ? '💧 wave return'
            : life.breath > 0.52 && life.breath < 0.58 && life.atria > 0.42 && life.vent < 0.48
              ? '🫀 echo return'
              : life.breath > 0.55 && life.atria > 0.44
                ? '🫀 return surge'
              : life.breath > 0.58 && life.atria > 0.45
                ? '🫀 echo surge'
              : life.atria > 0.45 && life.vent > 0.46
              ? '💧 fill surge'
              : life.breath > 0.58 && life.atria > 0.48
                ? '💧 fill echo'
                : life.breath > 0.58 && life.atria > 0.45
                  ? '↑ return echo'
                  : life.breath > 0.58
                    ? '↑ inhale fill'
                    : life.breath > 0.55 && life.atria > 0.42
                      ? '🫀 return echo'
                      : life.vent > 0.42
                        ? '↓ fill ventricles'
                        : life.atria > 0.42 && life.vent < 0.46
                          ? '💧 fill wave'
                          : '💧 fill drip'
      else if (st.part === 'lungs' && st.sub === 'diaphragm')
        puff.textContent = life.breath > 0.58 ? '↑ inhale fill' : life.breath < 0.42 ? '↓ cage drop' : '🫁 dome breeze'
      else if (st.part === 'heart' && st.sub === 'ventricles')
        puff.textContent = st.excite
          ? '💨 vent surge'
          : life.vent > 0.48 && life.atria > 0.42
            ? '💓 aortic surge'
            : life.vent > 0.54
              ? '🛡️ cage pump'
              : life.vent > 0.5 && life.breath < 0.48
                ? '💨 surge return'
              : life.vent > 0.52
                ? '💨 surge echo'
                : life.vent < 0.48 && life.atria > 0.4 && life.breath < 0.48
                  ? '💨 vent return'
                : life.vent > 0.48 && life.atria > 0.42
                  ? '🫀 wave surge'
                  : life.atria > 0.45 && life.vent > 0.48
                    ? '💧 fill surge'
                    : life.vent > 0.48
                      ? '🦋 metabolic squeeze'
                    : life.atria > 0.42 && life.vent < 0.48
                      ? '💧 fill wave'
                      : life.breath > 0.58
                        ? '↑ inhale surge'
                        : life.breath < 0.42
                          ? 'squeeze out'
                          : '💨 lung surge'
      else if (st.part === 'nerves' && st.sub === 'signals')
        puff.textContent = st.excite ? (life.vent > 0.42 ? '⚡ dub arc' : '⚡ sprint arc') : '⚡ stem arc'
      else if (st.part === 'blood' && st.sub === 'pulmonary' && !st.excite)
        puff.textContent = life.breath > 0.58 ? '🫁 dome sync' : '↑ O₂ return'
      else if (stressPaceJumpHUD && st.part === 'heart' && st.sub === 'pacemaker')
        puff.textContent = life.vent > 0.42 ? '🥁 lub sprint' : '🥁 sprint dub'
      else if (st.part === 'heart' && st.sub === 'pacemaker')
        puff.textContent =
          life.blink > 0.32 && life.vent > 0.42
            ? '👁 blink lub'
            : st.excite && life.vent > 0.42
              ? '🥁 sprint dub'
              : life.vent > 0.54
                ? '🥁 ripple dub'
                : life.vent > 0.42 && life.vent < 0.48 && life.breath > 0.45
                  ? '🥁 spin lub'
                  : life.vent > 0.48 && life.vent < 0.52 && life.atria > 0.42
                  ? '🥁 phase lub'
                  : life.vent > 0.51 && life.vent < 0.55
                    ? '🥁 dub phase'
                    : life.vent > 0.48 && life.vent < 0.54
                      ? '🥁 lub dub'
                      : life.atria > 0.42 && life.vent < 0.48
                        ? '🥁 ripple phase'
                        : life.atria > 0.42
                          ? '🥁 lub phase'
                          : '🥁 lub · dub'
      else if (st.part === 'ears' && st.sub === 'drum')
        puff.textContent =
          life.vent > 0.54
            ? '🥁 ripple dub'
            : life.vent > 0.48 && life.vent < 0.54
              ? '🥁 dub weave'
              : life.vent > 0.42 && life.vent < 0.48 && life.breath > 0.45
                ? '🥁 spin lub'
                : life.vent > 0.45 && life.vent < 0.52
                  ? '🥁 ripple lub'
              : life.vent > 0.48 && life.vent < 0.54
                ? '🥁 lub dub'
                : life.vent > 0.5
                  ? '🥁 dub lub'
                  : life.vent > 0.48
                    ? '🥁 dub spin'
                    : life.vent > 0.42
                      ? '🥁 spin lub'
                      : '🥁 lub · dub'
      else if (st.part === 'nerves' && (st.sub === 'spinal' || st.sub === 'myelin'))
        puff.textContent = life.blink > 0.32 ? '👁 blink coach' : '↔️ L/R highway'
      else if (st.part === 'bones' && st.sub === 'ribs')
        puff.textContent =
          life.breath > 0.48 && life.breath < 0.55
            ? '🛡️ cage helmet'
            : life.breath > 0.48 && life.breath < 0.58
              ? '🛡️ cage recall'
              : life.vent > 0.5
              ? '🛡️ cage pump'
              : life.breath > 0.58
                ? '↑ cage lift'
                : '🛡️ rib breath'
      else if (st.part === 'tummy' && st.sub === 'stomach') puff.textContent = '🔵 slow · mesh'
      else if (st.part === 'brain' && st.sub === 'zaps') puff.textContent = st.excite ? '🏃 motor recall' : '⚡ zap train'
      else if (st.part === 'brain' && st.sub === 'hemispheres')
        puff.textContent =
          st.excite ? '↔️ recall split' : life.breath > 0.45 && life.breath < 0.62 ? '⛑️ helmet split' : '↔️ L/R highway'
      else if (st.part === 'brain' && st.sub === 'memory' && st.sound) puff.textContent = '↔️ L/R recall'
      else if (st.excite && ((st.part === 'muscles' && st.sub === 'cardiac') || (st.part === 'blood' && st.sub === 'pulmonary')))
        puff.textContent = '🔁 sprint loops'
      else if (st.part === 'nerves' && st.sub === 'reflex')
        puff.textContent =
          st.excite
            ? life.blink > 0.32
              ? '👁 blink arc'
              : life.vent > 0.42
                ? '🥁 lub sprint'
                : '⚡ stem sprint'
            : life.blink > 0.32 && life.vent > 0.42
              ? '👁 stem dub'
              : life.blink > 0.35
                ? '👁 blink arc'
                : '👁 stem blink'
      else if (st.part === 'eye' && st.sub === 'pupil')
        puff.textContent = st.excite
          ? life.blink > 0.32
            ? '👁 arc blink'
            : '👁 sprint dub'
          : life.blink > 0.32
            ? life.vent > 0.42
              ? '👁 stem dub'
              : '👁 stem blink'
            : '⚫ brightness'
      else if (st.part === 'mouth' && st.sub === 'teeth')
        puff.textContent = life.chew > 0.35 ? (life.chew > 0.5 ? '🛡️ grind foam' : '👅 taste foam') : '💧 rinse gate'
      else if (st.part === 'bones' && st.sub === 'spine')
        puff.textContent =
          life.breath > 0.45 && life.breath < 0.58
            ? '⛑️ stack helmet'
            : life.breath > 0.45 && life.breath < 0.62
              ? '🪜 canal recall'
              : '🪜 stack recall'
      else if (st.part === 'blood' && st.sub === 'capillaries')
        puff.textContent = st.excite ? '🕸️ factory mesh' : '🕸️ stomach mesh'
      else if (st.part === 'blood' && st.sub === 'lymph') puff.textContent = '💧 tonsil patrol'
      else if (st.part === 'mouth' && st.sub === 'chew')
        puff.textContent =
          st.excite ? '🛡️ chew shield' : life.chew > 0.35 ? '🛡️ wet grind' : life.chew > 0.2 ? '🫧 gate foam' : '🫧 bubble gate'
      else if (st.part === 'mouth' && st.sub === 'teeth' && st.excite) puff.textContent = '🛡️ chew shield'
      else if (st.part === 'ears' && st.sub === 'cochlea' && !st.sound && !st.excite)
        puff.textContent =
          life.vent > 0.52
            ? '🥁 dub wiggle'
            : life.vent > 0.42 && life.vent < 0.5
              ? '🌀 weave spin'
              : life.vent > 0.48 && life.vent < 0.52 && life.atria > 0.42
                ? '🥁 phase lub'
              : life.vent > 0.45 && life.vent < 0.52
                ? '🥁 ripple lub'
                : life.vent > 0.5
                  ? '🥁 dub lub'
                  : life.vent > 0.42
                    ? '🥁 lub spin'
                    : life.atria > 0.42
                      ? '🥁 ripple phase'
                      : '🎹 pitch map'
      else if (st.part === 'heart' && st.sub === 'circulation' && !twoLoopHUD)
        puff.textContent =
          life.vent > 0.52
            ? '💨 surge echo'
            : life.vent > 0.5 && life.breath < 0.48
              ? '💨 surge return'
              : life.vent < 0.48 && life.atria > 0.4 && life.breath < 0.48
                ? '💨 vent return'
              : life.breath > 0.55 && life.atria > 0.44
                ? '🫀 return surge'
              : life.breath > 0.55 && life.atria > 0.45
                ? '💧 fill echo'
                : life.atria > 0.42
                  ? '🫀 root echo'
                  : '🫀 two loops'
      else if (st.part === 'kidneys' && st.sub === 'bladder' && (life.bladderT % 1 >= 0.55 || life.bladder > 0.38))
        puff.textContent =
          life.bladder > 0.55
            ? '💧 hold drain'
            : life.bladder > 0.38 && life.bladder < 0.52
              ? '💜 purple hold'
              : life.bladder > 0.42 && life.bladder < 0.58
                ? '💧 hold reclaim'
                : life.bladder > 0.42
                  ? '💧 coil drain'
                : life.bladder > 0.38
                  ? '💧 tubule drain'
                  : '💧 drain ring'
      else if (st.part === 'ears' && st.sub === 'cochlea' && st.sound) puff.textContent = '🎹 live map'
      else if (cageHUD)
        puff.textContent = life.breath > 0.58 ? '↑ cage lift' : life.breath < 0.42 ? '↓ cage drop' : '🛡️ rib breath'
      else if (broadcastHUD && st.part === 'hormones' && st.sub === 'messengers') puff.textContent = '📡 broadcast'
      else if (broadcastHUD && st.part === 'hormones' && st.sub === 'thyroid') puff.textContent = '🦋 metabolic squeeze'
      else if (st.part === 'kidneys' && st.sub === 'out') {
        const draining = life.bladderT % 1 >= 0.55
        const fillPct = Math.round(32 + 63 * life.bladder)
        puff.textContent = draining
          ? '💜 purple drain'
          : life.bladder > 0.55
            ? '💧 hold drain'
            : life.bladder > 0.42
              ? '💧 tubule drain'
              : st.excite
              ? '💦 cool · drain'
              : `💦 cool budget · ${fillPct}%`
      } else if (st.part === 'kidneys' && st.sub === 'bladder')
        puff.textContent = `🫧 ${Math.round(32 + 63 * life.bladder)}%`
      else if (nephAdhHUD && st.sub === 'nephron') puff.textContent = '💧 reclaim coach'
      else if (adhHUD && st.part === 'kidneys' && st.sub === 'adh')
        puff.textContent = life.bladder > 0.55 ? '💧 conserve · hold · dry' : '💧 reclaim coach'
      else if (adhHUD && st.part === 'skin' && st.sub === 'sweat') puff.textContent = st.excite ? '💦 cool' : '💧 budget'
      else puff.textContent = onBody ? (life.breath > 0.62 ? '↑ Air in' : life.breath < 0.38 ? '↓ Air out' : '') : ''
    }

    const open = st.part === 'heart' && (st.sub === 'atria' || st.sub === 'ventricles') ? 0 : 0.6
    heartOff.current += (open - heartOff.current) * (1 - Math.exp(-dt * 4))
    heartPlane.setFromNormalAndCoplanarPoint(n.clone().negate(), hc.set(0.1, 1.98, 0.1).addScaledVector(n, heartOff.current))

    const portrait = size.width < size.height
    const wide = size.width >= 760 && !portrait
    const voT = st.part === 'body' ? 0.08 : portrait ? 0.32 : 0.2
    vo.current += (voT - vo.current) * (1 - Math.exp(-dt * 4))
    camera.setViewOffset(size.width, size.height, wide ? -150 : 0, portrait ? size.height * vo.current : 0, size.width, size.height)
    camera.updateMatrixWorld()
    const placed: { x: number; y: number }[] = []
    const entries = [...pinReg.entries()]
      .filter(([, v]) => v.el.isConnected)
      .map(([key, v]) => {
        q.copy(v.pos).project(camera)
        let x = (q.x * 0.5 + 0.5) * size.width
        if (portrait) x = THREE.MathUtils.clamp(x, 34, size.width - 78)
        return { key, el: v.el, x, y: (-q.y * 0.5 + 0.5) * size.height, z: q.z }
      })
      .sort((a, b) => a.y - b.y)
    for (const e of entries) {
      const icon = e.el.classList.contains('pin-icon-only')
      if (icon) {
        placed.push(e)
        continue
      }
      for (const o of placed) {
        if (Math.abs(o.x - e.x) < (portrait ? 70 : 130) && Math.abs(o.y - e.y) < (portrait ? 54 : 46)) e.y = o.y + (portrait ? 54 : 46)
      }
      placed.push(e)
    }
    for (const { key, el, x, y, z } of entries) {
      el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`
      const vis = z < 1 && y > 70
      el.style.opacity = vis ? '1' : '0'
      el.style.pointerEvents = vis ? 'auto' : 'none'
      if (key.endsWith('biceps') || key.endsWith('triceps')) {
        const em = el.querySelector('em')
        const b = key.endsWith('biceps')
        const f = life.flex
        if (em) em.textContent = b ? (f > 0.45 ? 'Biceps SQUEEZE!' : 'Biceps relax') : f > 0.45 ? 'Triceps relax' : 'Triceps pull'
      }
    }
  })
  return null
}

function CameraRig() {
  const controls = useRef<any>(null)
  const { camera, size } = useThree()
  const goal = useRef({ target: new THREE.Vector3(0, 1.65, 0), dist: 7.2, dir: null as THREE.Vector3 | null, t: 0 })
  const tmp = useMemo(() => new THREE.Vector3(), [])

  useEffect(() => {
    const portrait = size.width < size.height
    camera.position.set(0.12 * 7.5, 1.65 + 0.5, (portrait ? 7.8 : 6.0))
    return useStore.subscribe((s, prev) => {
      if (s.part === prev.part && s.side === prev.side && s.sub === prev.sub && s.faceIntro === prev.faceIntro) return
      const f = s.faceIntro && s.part === 'body' ? bodyFaceFocus() : focusFor(s.part, s.side, s.sub)
      const portrait = size.width < size.height
      goal.current.target.set(...f.target)
      goal.current.dist = f.dist * (portrait ? PORTRAIT[s.part] : 1)
      goal.current.dir = new THREE.Vector3(...f.dir).normalize()
      goal.current.t = 0
    })
  }, [camera, size])

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05)
    const c = controls.current
    if (!c) return
    const g = goal.current
    if (g.t < 1.8) {
      g.t += dt
      const k = 1 - Math.exp(-dt * 3.2)
      c.target.lerp(g.target, k)
      tmp.copy(camera.position).sub(c.target)
      const len = THREE.MathUtils.lerp(tmp.length(), g.dist, k)
      tmp.normalize()
      if (g.dir) tmp.lerp(g.dir, k).normalize()
      camera.position.copy(c.target).addScaledVector(tmp, len)
    }
    c.update()
  })

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      minDistance={0.45}
      maxDistance={11}
      rotateSpeed={0.8}
      zoomSpeed={0.8}
      target={[0, 1.65, 0]}
    />
  )
}

function Backdrop() {
  const scene = useThree((t) => t.scene)
  useEffect(() => {
    const c = document.createElement('canvas')
    c.width = 512
    c.height = 512
    const x = c.getContext('2d')!
    const lin = x.createLinearGradient(0, 0, 0, 512)
    lin.addColorStop(0, '#8fd8ff')
    lin.addColorStop(0.55, '#c9f0ff')
    lin.addColorStop(1, '#ffeccf')
    x.fillStyle = lin
    x.fillRect(0, 0, 512, 512)
    const blob = (cx: number, cy: number, r: number, rgb: string) => {
      const g = x.createRadialGradient(cx, cy, 0, cx, cy, r)
      g.addColorStop(0, `rgba(${rgb},1)`)
      g.addColorStop(1, `rgba(${rgb},0)`)
      x.fillStyle = g
      x.fillRect(0, 0, 512, 512)
    }
    blob(102, 77, 150, '255,247,194')
    blob(435, 128, 155, '255,214,240')
    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    scene.background = tex
    return () => {
      scene.background = null
      tex.dispose()
    }
  }, [scene])
  return null
}

function ChestFill() {
  const light = useRef<THREE.PointLight>(null!)
  useFrame(() => {
    const st = useStore.getState()
    const peel = world.peel * (st.inside ? 1 : 0.35)
    const l = light.current
    l.intensity = 0.35 + peel * 1.1 + life.vent * 0.65 + life.breath * 0.15
    l.color.setRGB(1, 0.72 + life.breath * 0.08, 0.78 + life.breath * 0.12)
  })
  return <pointLight ref={light} position={[0.08, 1.92, 0.42]} distance={4.2} decay={2} />
}

function SkinRim() {
  const light = useRef<THREE.DirectionalLight>(null!)
  const off = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ camera }) => {
    const outside = 1 - THREE.MathUtils.smoothstep(world.peel, 0.15, 0.55)
    const l = light.current
    l.intensity = 0.2 + outside * 0.75
    off.set(1.2, 0.5, -1).applyQuaternion(camera.quaternion)
    l.position.copy(camera.position).add(off)
  })
  return <directionalLight ref={light} color="#fff9f0" />
}

function Floor() {
  return (
    <group position={[0, -0.02, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.7, 48]} />
        <meshStandardMaterial color="#ffe8c9" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]}>
        <ringGeometry args={[1.55, 1.7, 48]} />
        <meshStandardMaterial color="#ffb86b" roughness={1} />
      </mesh>
    </group>
  )
}

export default function Scene({ paused = false }: { paused?: boolean }) {
  const [dpr, setDpr] = useState(() => Math.min(Math.max(window.devicePixelRatio || 1, 1.25), 2))
  const param = new URLSearchParams(location.search).get('fx')
  const [fx, setFx] = useState(() => (param ? param === '1' : !matchMedia('(pointer: coarse)').matches))
  return (
    <Canvas
      dpr={dpr}
      frameloop={paused ? 'never' : 'always'}
      camera={{ fov: 36, near: 0.05, far: 60, position: [1, 2, 7.2] }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: true }}
      onCreated={({ gl }) => {
        gl.localClippingEnabled = true
        ;(window as any).__gl = gl
        gl.setClearColor(0x000000, 0)
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.08
        const el = gl.domElement
        let sx = 0, sy = 0
        el.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; tap.moved = false })
        el.addEventListener('pointermove', (e) => { if (e.buttons && Math.hypot(e.clientX - sx, e.clientY - sy) > 8) tap.moved = true })
      }}
    >
      <hemisphereLight args={['#fff8ee', '#9ec4ff', 1.15]} />
      <directionalLight position={[3, 6, 5]} intensity={2.25} color="#fff4e6" castShadow={false} />
      <directionalLight position={[-5, 3, 3]} intensity={1.0} color="#cfe3ff" />
      <directionalLight position={[0, 4, -6]} intensity={0.85} color="#ffd6f0" />
      <ChestFill />
      <SkinRim />
      <PerformanceMonitor
        onDecline={() => {
          if (param) return
          if (fx) setFx(false)
          else setDpr((d) => Math.max(1, d - 0.5))
        }}
        flipflops={3}
      />
      <Environment resolution={64} environmentIntensity={0.62}>
        <Lightformer form="rect" intensity={3.2} color="#fff1dd" position={[3, 5, 4]} scale={[6, 4, 1]} onUpdate={(l) => l.lookAt(0, 0, 0)} />
        <Lightformer form="rect" intensity={1.6} color="#bcd8ff" position={[-5, 2, 2]} scale={[4, 5, 1]} onUpdate={(l) => l.lookAt(0, 0, 0)} />
        <Lightformer form="ring" intensity={1.4} color="#ffd0ec" position={[0, 3, -6]} scale={5} onUpdate={(l) => l.lookAt(0, 0, 0)} />
        <Lightformer form="rect" intensity={0.8} color="#ffffff" position={[0, -4, 3]} scale={[8, 2, 1]} onUpdate={(l) => l.lookAt(0, 0, 0)} />
      </Environment>
      <ContactShadows position={[0, 0.01, 0]} opacity={0.42} scale={5} blur={2.6} far={1.6} resolution={256} color="#3b2766" />
      <Driver />
      <CameraRig />
      <Floor />
      <Body />
      <FeedTrail />
      <JumpTrail />
      <RestTrail />
      <CompareTrail />
      <HeartLungSpark />
      <SenseTrails />
      <HeadDepth />
      <Organs />
      <Flash />
      {fx && <Backdrop />}
      {fx && (
        <EffectComposer multisampling={dpr >= 1.75 ? 4 : 0} enableNormalPass={false}>
          <Bloom mipmapBlur luminanceThreshold={0.86} luminanceSmoothing={0.18} intensity={0.42} radius={0.75} />
          <ToneMapping mode={ToneMappingMode.NEUTRAL} />
          <SMAA />
        </EffectComposer>
      )}
    </Canvas>
  )
}
