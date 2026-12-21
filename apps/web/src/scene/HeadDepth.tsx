import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { sysMat, world } from '../materials'
import { life } from '../life'
import { useStore } from '../store'
import { Pulses, V, headPortalTap, hover, insideTap, unhover } from './common'

const portalMat = () =>
  sysMat('brain', '#b197fc', {
    opacity: 0.35,
    transparent: true,
    depthWrite: false,
    emissiveIntensity: 0.45,
  })

function SmellAirwaysLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const smell = part === 'lungs' && sub === 'smell'
  const air = part === 'lungs' && sub === 'airways'
  if (!smell && !air) return null
  const path = [V(0, 2.72, 0.36), V(0.02, 2.58, 0.22), V(0.06, 2.38, 0.14), V(0.08, 2.12, 0.1)]
  const spd = 0.16 + life.breath * 0.22
  return <Pulses poly={path} count={smell || air ? 5 : 3} speed={spd} size={0.012} color="#c8f7c5" sys="air" phase={0.1} />
}

function SmellMemoryLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const smell = part === 'lungs' && sub === 'smell'
  const mem = part === 'brain' && sub === 'memory'
  const sensory = part === 'brain' && sub === 'sensory'
  if (!smell && !mem && !sensory) return null
  const sniff = [V(0, 2.72, 0.34), V(0.04, 2.86, 0.18), V(0.1, 2.94, 0.08), V(0.06, 2.98, 0.02)]
  const deep = life.breath > 0.55
  return (
    <>
      <Pulses poly={sniff} count={deep ? 6 : 5} speed={deep ? 0.48 : 0.32} size={0.013} color="#ffe066" sys="nerves" phase={0.15} />
      <Pulses poly={sniff} count={4} speed={0.28} size={0.011} color="#fff3bf" sys="brain" phase={0.42} />
    </>
  )
}

function SensoryEyeEarWeaveLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const sensory = part === 'brain' && sub === 'sensory'
  const eye = part === 'eye'
  const ears = part === 'ears'
  if (!sensory && !eye && !ears) return null
  const weave = [V(-0.13, 2.83, 0.42), V(-0.32, 2.86, 0.12), V(-0.38, 2.82, -0.04), V(0, 2.95, -0.06)]
  return (
    <>
      <Pulses poly={weave} count={sensory ? 6 : 4} speed={0.38} size={0.012} color="#74c0fc" sys="eyeOut" phase={0.08} />
      <Pulses poly={weave} count={sensory ? 5 : 3} speed={0.34} size={0.011} color="#ffc9de" sys="ears" phase={0.35} />
    </>
  )
}

function OssicleDrumCochleaLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const oss = part === 'ears' && sub === 'ossicles'
  const drum = part === 'ears' && sub === 'drum'
  const coch = part === 'ears' && sub === 'cochlea'
  if (!oss && !drum && !coch) return null
  const amp = [V(-0.38, 2.8, -0.02), V(-0.36, 2.81, -0.04), V(-0.33, 2.83, -0.06), V(-0.33, 2.84, -0.05)]
  const ripple = life.soundRipple * (drum || oss ? 1.4 : 1)
  const spd = 0.35 + ripple * 0.55 + (oss ? 0.12 : 0)
  return (
    <>
      <Pulses poly={amp} count={oss || drum ? 6 : 4} speed={spd} size={0.011} color="#ffe8cc" sys="ears" phase={0.1} />
      <Pulses poly={amp} count={coch || oss ? 5 : 3} speed={spd * 0.9} size={0.01} color="#fff36b" sys="nerves" phase={0.4} />
    </>
  )
}

function ChiasmHemisphereLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const chiasm = part === 'eye' && sub === 'chiasm'
  const retina = part === 'eye' && sub === 'retina'
  const hemi = part === 'brain' && sub === 'hemispheres'
  const sensory = part === 'brain' && sub === 'sensory'
  if (!chiasm && !retina && !hemi && !sensory) return null
  const splitL = [V(0, 2.88, 0.1), V(-0.08, 2.92, 0.06), V(-0.12, 2.96, 0.04)]
  const splitR = [V(0, 2.88, 0.1), V(0.08, 2.92, 0.06), V(0.12, 2.96, 0.04)]
  return (
    <>
      <Pulses poly={splitL} count={chiasm || hemi ? 5 : 4} speed={0.36} size={0.012} color="#ff9ecf" sys="brain" />
      <Pulses poly={splitR} count={chiasm || hemi ? 5 : 4} speed={0.36} size={0.012} color="#9ecbff" sys="brain" phase={0.2} />
    </>
  )
}

function FlavorSmellTongueLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const smell = part === 'lungs' && (sub === 'smell' || sub === 'sinuses')
  const tongue = part === 'mouth' && (sub === 'tongue' || sub === 'taste')
  const taste = part === 'mouth' && sub === 'taste'
  const sensory = part === 'brain' && sub === 'sensory'
  if (!smell && !tongue && !sensory) return null
  const path = [V(0, 2.72, 0.36), V(0.02, 2.66, 0.4), V(0.04, 2.62, 0.42), V(0.06, 2.58, 0.38)]
  return (
    <>
      <Pulses poly={path} count={smell && tongue ? 6 : taste ? 5 : 4} speed={0.32} size={0.012} color="#ffa8c2" sys="mouth" phase={0.1} />
      <Pulses poly={path} count={4} speed={0.28} size={0.011} color="#b2f2bb" sys="air" phase={0.45} />
    </>
  )
}

function SinusHazeLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const sin = part === 'lungs' && sub === 'sinuses'
  const smell = part === 'lungs' && sub === 'smell'
  const air = part === 'lungs' && sub === 'airways'
  const turb = part === 'lungs' && sub === 'turbinates'
  if (!sin && !smell && !air && !turb) return null
  const haze = [V(0.05, 2.78, 0.28), V(0.03, 2.74, 0.34), V(0, 2.72, 0.36)]
  return <Pulses poly={haze} count={sin || smell ? 5 : 3} speed={0.14 + life.breath * 0.18} size={0.011} color="#96f2d7" sys="air" />
}

function HeadPortals() {
  const mat = useMemo(() => portalMat(), [])
  const refs = useRef<THREE.Mesh[]>([])
  const headFocus = useStore((s) => {
    if (s.part === 'brain' && s.sub === 'sensory') return true
    return (
      s.part === 'eye' ||
      s.part === 'ears' ||
      s.part === 'mouth' ||
      s.part === 'hormones' ||
      s.part === 'skin' ||
      s.part === 'nerves' ||
      (s.part === 'lungs' &&
        (s.sub === 'smell' ||
          s.sub === 'sinuses' ||
          s.sub === 'larynx' ||
          s.sub === 'turbinates' ||
          s.sub === 'septum' ||
          s.sub === 'cribriform' ||
          s.sub === 'ethmoid' ||
          s.sub === 'frontal' ||
          s.sub === 'maxillary' ||
          s.sub === 'sphenoid' ||
          s.sub === 'vomer' ||
          s.sub === 'nares' ||
          s.sub === 'vocalfolds' ||
          s.sub === 'bronchioles' ||
          s.sub === 'alveolarduct' ||
          s.sub === 'surfactant' ||
          s.sub === 'type2' ||
          s.sub === 'type1' ||
          s.sub === 'macrophage' ||
          s.sub === 'lamellar' ||
          s.sub === 'bloodair' ||
          s.sub === 'endothelium' ||
          s.sub === 'basement' ||
          s.sub === 'pericyte' ||
          s.sub === 'tightjunc' ||
          s.sub === 'claudin' ||
          s.sub === 'occludin' ||
          s.sub === 'zo1' ||
          s.sub === 'actinlink' ||
          s.sub === 'vinculin' ||
          s.sub === 'talin' ||
          s.sub === 'integrin' ||
          s.sub === 'collagen' ||
          s.sub === 'laminin' ||
          s.sub === 'nidogen' || s.sub === 'perlecan' || s.sub === 'heparan' || s.sub === 'sulfation' || s.sub === 'fgfbind' || s.sub === 'fgfr' || s.sub === 'rasmapk' || s.sub === 'erk' || s.sub === 'creb' || s.sub === 'fos' || s.sub === 'jun' || s.sub === 'ap1' || s.sub === 'txnprog' || s.sub === 'matrixgene' || s.sub === 'collsyn' || s.sub === 'fibassemble' || s.sub === 'crosslink' || s.sub === 'basesheet' || s.sub === 'sheetseal' || s.sub === 'sealclamp' || s.sub === 'edgeglue' || s.sub === 'rimweld' || s.sub === 'seamcure' || s.sub === 'flexskin' || s.sub === 'gaspass' || s.sub === 'o2lane' || s.sub === 'transferok' || s.sub === 'crosscheck' || s.sub === 'barrierok' || s.sub === 'exchangefix' || s.sub === 'airbloodfix' || s.sub === 'planelock' || s.sub === 'gasready' || s.sub === 'o2ready' || s.sub === 'breathok' || s.sub === 'inhalego' || s.sub === 'fillready' || s.sub === 'airin' || s.sub === 'cyclearm')) ||
      (s.part === 'bones' && (s.sub === 'skull' || s.sub === 'jaw' || s.sub === 'foramen' || s.sub === 'zygomatic' || s.sub === 'hyoid' || s.sub === 'tmj' || s.sub === 'sella')) ||
      (s.part === 'brain' && (s.sub === 'olfactorytract' || s.sub === 'olfactorybulb')) ||
      (s.part === 'brain' && (s.sub === 'thalamus' || s.sub === 'meninges' || s.sub === 'dura' || s.sub === 'falx' || s.sub === 'tentorium' || s.sub === 'sagittalsinus' || s.sub === 'arachnoidgran' || s.sub === 'arachnoid' || s.sub === 'pia' || s.sub === 'choroidplexus' || s.sub === 'csf' || s.sub === 'aqueduct' || s.sub === 'fourthventricle' || s.sub === 'magendie' || s.sub === 'luschka' || s.sub === 'cisternamagna' || s.sub === 'hypothalamus' || s.sub === 'pineal' || s.sub === 'brainstem' || s.sub === 'midbrain' || s.sub === 'colliculus' || s.sub === 'incolliculus' || s.sub === 'lemniscus' || s.sub === 'llnuclei' || s.sub === 'ildmap' || s.sub === 'itdmap' || s.sub === 'delayline' || s.sub === 'coincell' || s.sub === 'mso' || s.sub === 'lso' || s.sub === 'soc' || s.sub === 'trapz' || s.sub === 'mntb' || s.sub === 'glycine' || s.sub === 'glyrec' || s.sub === 'gephyrin' || s.sub === 'clion' || s.sub === 'kcc2' || s.sub === 'nkcc1' || s.sub === 'ecl' || s.sub === 'shunt' || s.sub === 'ildhush' || s.sub === 'sidebias' || s.sub === 'spacecode' || s.sub === 'wherecue' || s.sub === 'audspace' || s.sub === 'locmap' || s.sub === 'hemifield' || s.sub === 'laterality' || s.sub === 'sideselect' || s.sub === 'wherelock' || s.sub === 'placelock' || s.sub === 'mapanchor' || s.sub === 'gridstake' || s.sub === 'placepeg' || s.sub === 'cellfix' || s.sub === 'cellseal' || s.sub === 'mapcell' || s.sub === 'wherecell' || s.sub === 'nametag' || s.sub === 'wheretag' || s.sub === 'sideok' || s.sub === 'whereok' || s.sub === 'mapready' || s.sub === 'spacego' || s.sub === 'placego' || s.sub === 'audok' || s.sub === 'locgo' || s.sub === 'mapdone' || s.sub === 'wheredone' || s.sub === 'locok' || s.sub === 'nigra' || s.sub === 'rednucleus' || s.sub === 'pons' || s.sub === 'medulla' || s.sub === 'corpus')) ||
      (s.part === 'blood' && (s.sub === 'jugular' || s.sub === 'carotid' || s.sub === 'willis'))
    )
  })

  useFrame(() => {
    const peel = world.peel
    const on = peel > 0.45
    const pulse = headFocus ? 0.55 + 0.25 * Math.sin(life.t * 3.5) : 0.25 + 0.1 * Math.sin(life.t * 2)
    for (const m of refs.current) {
      if (!m) continue
      m.visible = on
      const matObj = m.material as THREE.MeshStandardMaterial
      matObj.opacity = headFocus ? 0.42 : 0.22
      matObj.emissiveIntensity = pulse
    }
  })

  const portals: { pos: [number, number, number]; scale: number; part: Parameters<typeof headPortalTap>[0]; sub?: string; side?: 1 | -1 }[] = [
    { pos: [-0.13, 2.83, 0.4], scale: 0.065, part: 'eye', sub: 'cornea' },
    { pos: [0.13, 2.83, 0.4], scale: 0.065, part: 'eye', sub: 'cornea' },
    { pos: [-0.4, 2.8, 0.02], scale: 0.07, part: 'ears', sub: 'outer', side: -1 },
    { pos: [0.4, 2.8, 0.02], scale: 0.07, part: 'ears', sub: 'outer', side: 1 },
    { pos: [-0.35, 2.81, -0.03], scale: 0.045, part: 'ears', sub: 'ossicles', side: -1 },
    { pos: [0.35, 2.81, -0.03], scale: 0.045, part: 'ears', sub: 'ossicles', side: 1 },
    { pos: [0, 2.88, 0.11], scale: 0.05, part: 'eye', sub: 'chiasm' },
    { pos: [0, 2.72, 0.38], scale: 0.055, part: 'lungs', sub: 'smell' },
    { pos: [0, 2.66, 0.44], scale: 0.05, part: 'mouth', sub: 'tongue' },
    { pos: [0.05, 2.78, 0.3], scale: 0.04, part: 'lungs', sub: 'sinuses' },
    { pos: [-0.05, 2.78, 0.3], scale: 0.04, part: 'lungs', sub: 'sinuses' },
    { pos: [0, 3.02, 0.08], scale: 0.055, part: 'bones', sub: 'skull' },
    { pos: [-0.33, 2.84, -0.05], scale: 0.042, part: 'ears', sub: 'cochlea', side: -1 },
    { pos: [0.1, 2.84, 0.36], scale: 0.035, part: 'eye', sub: 'tears' },
    { pos: [-0.3, 2.87, -0.05], scale: 0.04, part: 'ears', sub: 'vestibule', side: -1 },
    { pos: [-0.42, 2.74, 0.18], scale: 0.038, part: 'mouth', sub: 'glands' },
    { pos: [0, 2.93, -0.04], scale: 0.045, part: 'ears', sub: 'brain' },
    { pos: [0.04, 2.91, 0.06], scale: 0.04, part: 'hormones', sub: 'pituitary' },
    { pos: [-0.28, 2.88, -0.06], scale: 0.038, part: 'ears', sub: 'balance', side: -1 },
    { pos: [-0.39, 2.805, 0.02], scale: 0.038, part: 'ears', sub: 'canal', side: -1 },
    { pos: [0, 2.54, 0.34], scale: 0.045, part: 'hormones', sub: 'thyroid' },
    { pos: [0.22, 2.78, 0.34], scale: 0.038, part: 'skin', sub: 'face' },
    { pos: [0.04, 2.68, 0.43], scale: 0.036, part: 'mouth', sub: 'enamel' },
    { pos: [0, 2.6, 0.37], scale: 0.034, part: 'mouth', sub: 'tonsils' },
    { pos: [0, 2.64, 0.4], scale: 0.042, part: 'bones', sub: 'jaw' },
    { pos: [0.06, 2.66, 0.42], scale: 0.038, part: 'mouth', sub: 'chew' },
    { pos: [0.1, 2.9, 0.08], scale: 0.04, part: 'nerves', sub: 'trigeminal' },
    { pos: [0.12, 2.84, 0.36], scale: 0.032, part: 'eye', sub: 'fovea' },
    { pos: [0.08, 2.86, -0.1], scale: 0.042, part: 'brain', sub: 'cerebellum' },
    { pos: [0.05, 2.64, 0.43], scale: 0.034, part: 'mouth', sub: 'taste' },
    { pos: [0, 2.7, 0.36], scale: 0.04, part: 'mouth', sub: 'palate' },
    { pos: [0.02, 2.58, 0.36], scale: 0.036, part: 'mouth', sub: 'swallow' },
    { pos: [0.14, 2.85, 0.28], scale: 0.038, part: 'nerves', sub: 'oculomotor' },
    { pos: [0.17, 2.87, 0.36], scale: 0.032, part: 'eye', sub: 'lacrimal' },
    { pos: [0, 2.59, 0.33], scale: 0.034, part: 'mouth', sub: 'epiglottis' },
    { pos: [0.09, 2.84, 0.24], scale: 0.036, part: 'nerves', sub: 'facial' },
    { pos: [0.04, 2.91, 0.06], scale: 0.04, part: 'brain', sub: 'thalamus' },
    { pos: [0.12, 2.56, 0.22], scale: 0.038, part: 'blood', sub: 'carotid', side: 1 },
    { pos: [-0.12, 2.56, 0.22], scale: 0.038, part: 'blood', sub: 'carotid', side: -1 },
    { pos: [0.08, 2.54, 0.24], scale: 0.038, part: 'blood', sub: 'jugular', side: 1 },
    { pos: [-0.08, 2.54, 0.24], scale: 0.038, part: 'blood', sub: 'jugular', side: -1 },
    { pos: [0, 2.54, 0.3], scale: 0.04, part: 'lungs', sub: 'larynx' },
    { pos: [-0.3, 2.76, 0.1], scale: 0.036, part: 'ears', sub: 'eustachian', side: -1 },
    { pos: [0.11, 2.845, 0.41], scale: 0.028, part: 'eye', sub: 'meibomian' },
    { pos: [0.03, 2.64, 0.41], scale: 0.034, part: 'nerves', sub: 'hypoglossal' },
    { pos: [0.04, 2.75, 0.34], scale: 0.036, part: 'lungs', sub: 'turbinates' },
    { pos: [0, 2.69, 0.3], scale: 0.034, part: 'mouth', sub: 'adenoids' },
    { pos: [-0.12, 2.84, 0.26], scale: 0.03, part: 'eye', sub: 'opticnerve' },
    { pos: [0.12, 2.84, 0.26], scale: 0.03, part: 'eye', sub: 'opticnerve' },
    { pos: [0.05, 2.91, 0.02], scale: 0.038, part: 'nerves', sub: 'vagus' },
    { pos: [0, 2.95, 0.04], scale: 0.048, part: 'brain', sub: 'meninges' },
    { pos: [0, 2.73, 0.33], scale: 0.034, part: 'lungs', sub: 'septum' },
    { pos: [0, 2.63, 0.37], scale: 0.032, part: 'mouth', sub: 'uvula' },
    { pos: [0.07, 2.83, 0.14], scale: 0.034, part: 'nerves', sub: 'glossopharyngeal' },
    { pos: [0.03, 2.89, 0.05], scale: 0.036, part: 'brain', sub: 'hypothalamus' },
    { pos: [0, 2.92, -0.02], scale: 0.032, part: 'brain', sub: 'pineal' },
    { pos: [-0.34, 2.82, -0.05], scale: 0.03, part: 'ears', sub: 'roundwindow', side: -1 },
    { pos: [0.14, 2.84, 0.4], scale: 0.04, part: 'eye', sub: 'sclera' },
    { pos: [0.11, 2.855, 0.36], scale: 0.032, part: 'eye', sub: 'ciliary' },
    { pos: [-0.33, 2.83, -0.04], scale: 0.03, part: 'ears', sub: 'ovalwindow', side: -1 },
    { pos: [-0.42, 2.78, -0.08], scale: 0.036, part: 'ears', sub: 'mastoid', side: -1 },
    { pos: [0.05, 2.88, -0.02], scale: 0.034, part: 'nerves', sub: 'accessory' },
    { pos: [0, 2.91, -0.02], scale: 0.042, part: 'brain', sub: 'brainstem' },
    { pos: [0.06, 2.86, 0.08], scale: 0.038, part: 'blood', sub: 'willis' },
    { pos: [0.18, 2.72, 0.36], scale: 0.034, part: 'mouth', sub: 'buccinator' },
    { pos: [0.16, 2.85, 0.39], scale: 0.036, part: 'eye', sub: 'iris' },
    { pos: [-0.35, 2.81, -0.03], scale: 0.028, part: 'ears', sub: 'stapedius', side: -1 },
    { pos: [0.13, 2.87, 0.28], scale: 0.03, part: 'nerves', sub: 'trochlear' },
    { pos: [0.02, 2.96, 0.05], scale: 0.038, part: 'brain', sub: 'corpus' },
    { pos: [0.02, 2.79, 0.2], scale: 0.034, part: 'lungs', sub: 'cribriform' },
    { pos: [0, 2.87, -0.07], scale: 0.04, part: 'bones', sub: 'foramen' },
    { pos: [0.2, 2.86, 0.18], scale: 0.036, part: 'mouth', sub: 'temporalis' },
    { pos: [-0.34, 2.805, -0.01], scale: 0.028, part: 'mouth', sub: 'chorda', side: -1 },
    { pos: [0.22, 2.7, 0.34], scale: 0.034, part: 'mouth', sub: 'masseter' },
    { pos: [-0.36, 2.8, 0.0], scale: 0.028, part: 'ears', sub: 'tensortympani', side: -1 },
    { pos: [0.14, 2.86, 0.3], scale: 0.03, part: 'nerves', sub: 'abducens' },
    { pos: [0.04, 2.77, 0.26], scale: 0.034, part: 'lungs', sub: 'ethmoid' },
    { pos: [0.22, 2.8, 0.14], scale: 0.038, part: 'bones', sub: 'zygomatic', side: 1 },
    { pos: [0.1, 2.57, 0.2], scale: 0.036, part: 'mouth', sub: 'scm', side: 1 },
    { pos: [0.06, 2.94, 0.12], scale: 0.034, part: 'brain', sub: 'olfactorytract' },
    { pos: [0.13, 2.84, 0.34], scale: 0.04, part: 'eye', sub: 'vitreous' },
    { pos: [0.08, 2.845, 0.35], scale: 0.028, part: 'eye', sub: 'nasolacrimal' },
    { pos: [-0.44, 2.76, 0.14], scale: 0.036, part: 'mouth', sub: 'parotid', side: -1 },
    { pos: [-0.37, 2.805, -0.025], scale: 0.03, part: 'ears', sub: 'malleus', side: -1 },
    { pos: [-0.332, 2.824, -0.048], scale: 0.026, part: 'ears', sub: 'stapes', side: -1 },
    { pos: [-0.35, 2.812, -0.038], scale: 0.028, part: 'ears', sub: 'incus', side: -1 },
    { pos: [0.08, 2.6, 0.34], scale: 0.034, part: 'mouth', sub: 'submandibular' },
    { pos: [0.06, 2.85, 0.24], scale: 0.036, part: 'lungs', sub: 'frontal' },
    { pos: [0.12, 2.852, 0.37], scale: 0.03, part: 'eye', sub: 'aqueous' },
    { pos: [0.02, 2.63, 0.42], scale: 0.03, part: 'mouth', sub: 'sublingual' },
    { pos: [0.04, 2.93, 0.14], scale: 0.034, part: 'brain', sub: 'olfactorybulb' },
    { pos: [-0.39, 2.802, 0.01], scale: 0.028, part: 'ears', sub: 'cerumen', side: -1 },
    { pos: [0.1, 2.76, 0.3], scale: 0.036, part: 'lungs', sub: 'maxillary' },
    { pos: [0.4, 2.8, 0.02], scale: 0.04, part: 'ears', sub: 'pinna', side: 1 },
    { pos: [0.15, 2.84, 0.32], scale: 0.032, part: 'eye', sub: 'choroid' },
    { pos: [0.02, 2.82, 0.16], scale: 0.034, part: 'lungs', sub: 'sphenoid' },
    { pos: [0, 2.56, 0.28], scale: 0.038, part: 'bones', sub: 'hyoid' },
    { pos: [0.08, 2.66, 0.36], scale: 0.034, part: 'bones', sub: 'tmj', side: 1 },
    { pos: [0.39, 2.805, 0.04], scale: 0.026, part: 'ears', sub: 'tragus', side: 1 },
    { pos: [-0.38, 2.8, -0.02], scale: 0.036, part: 'ears', sub: 'tympanic', side: -1 },
    { pos: [-0.3, 2.87, -0.06], scale: 0.03, part: 'ears', sub: 'utricle', side: -1 },
    { pos: [-0.29, 2.865, -0.055], scale: 0.028, part: 'ears', sub: 'saccule', side: -1 },
    { pos: [0, 2.72, 0.3], scale: 0.032, part: 'lungs', sub: 'vomer' },
    { pos: [0.17, 2.848, 0.4], scale: 0.028, part: 'eye', sub: 'schlemm' },
    { pos: [0.14, 2.85, 0.35], scale: 0.034, part: 'eye', sub: 'macula' },
    { pos: [-0.33, 2.84, -0.045], scale: 0.032, part: 'ears', sub: 'endolymph', side: -1 },
    { pos: [0.17, 2.842, 0.41], scale: 0.028, part: 'eye', sub: 'limbus' },
    { pos: [0.15, 2.845, 0.33], scale: 0.03, part: 'eye', sub: 'rpe' },
    { pos: [-0.335, 2.835, -0.05], scale: 0.03, part: 'ears', sub: 'perilymph', side: -1 },
    { pos: [-0.36, 2.81, -0.01], scale: 0.038, part: 'ears', sub: 'tympaniccavity', side: -1 },
    { pos: [-0.295, 2.875, -0.065], scale: 0.026, part: 'ears', sub: 'otoliths', side: -1 },
    { pos: [-0.328, 2.838, -0.042], scale: 0.028, part: 'ears', sub: 'haircells', side: -1 },
    { pos: [-0.27, 2.89, -0.07], scale: 0.034, part: 'ears', sub: 'canalloops', side: -1 },
    { pos: [0, 2.93, 0.03], scale: 0.036, part: 'brain', sub: 'csf' },
    { pos: [0.18, 2.855, 0.44], scale: 0.03, part: 'eye', sub: 'conjunctiva' },
    { pos: [0.12, 2.86, 0.28], scale: 0.028, part: 'eye', sub: 'opticdisc' },
    { pos: [-0.325, 2.832, -0.04], scale: 0.026, part: 'ears', sub: 'stria', side: -1 },
    { pos: [-0.265, 2.892, -0.072], scale: 0.024, part: 'ears', sub: 'cupula', side: -1 },
    { pos: [0.13, 2.848, 0.38], scale: 0.026, part: 'eye', sub: 'zonules' },
    { pos: [0.03, 2.9, 0.1], scale: 0.038, part: 'bones', sub: 'sella' },
    { pos: [-0.326, 2.836, -0.041], scale: 0.025, part: 'ears', sub: 'organofcorti', side: -1 },
    { pos: [0.06, 2.68, 0.46], scale: 0.032, part: 'mouth', sub: 'gingiva' },
    { pos: [0, 2.74, 0.42], scale: 0.034, part: 'lungs', sub: 'nares' },
    { pos: [0.08, 2.848, 0.38], scale: 0.024, part: 'eye', sub: 'caruncle' },
    { pos: [-0.262, 2.888, -0.068], scale: 0.022, part: 'ears', sub: 'ampulla', side: -1 },
    { pos: [0, 2.945, 0.05], scale: 0.04, part: 'brain', sub: 'dura' },
    { pos: [0, 2.545, 0.285], scale: 0.028, part: 'lungs', sub: 'vocalfolds' },
    { pos: [0.05, 2.678, 0.425], scale: 0.028, part: 'mouth', sub: 'dentin' },
    { pos: [-0.326, 2.838, -0.04], scale: 0.022, part: 'ears', sub: 'tectorial', side: -1 },
    { pos: [0, 2.938, 0.045], scale: 0.036, part: 'brain', sub: 'arachnoid' },
    { pos: [0.12, 2.05, 0.18], scale: 0.04, part: 'lungs', sub: 'bronchioles' },
    { pos: [0.05, 2.675, 0.42], scale: 0.022, part: 'mouth', sub: 'pulp' },
    { pos: [-0.263, 2.89, -0.07], scale: 0.02, part: 'ears', sub: 'crista', side: -1 },
    { pos: [0, 2.932, 0.04], scale: 0.032, part: 'brain', sub: 'pia' },
    { pos: [0.28, 1.88, 0.2], scale: 0.036, part: 'lungs', sub: 'alveolarduct' },
    { pos: [-0.327, 2.834, -0.042], scale: 0.024, part: 'ears', sub: 'basilar', side: -1 },
    { pos: [0.055, 2.67, 0.45], scale: 0.028, part: 'mouth', sub: 'periodontal' },
    { pos: [0.02, 2.925, 0.035], scale: 0.03, part: 'brain', sub: 'choroidplexus' },
    { pos: [0.14, 2.845, 0.36], scale: 0.028, part: 'eye', sub: 'lenscapsule' },
    { pos: [-0.318, 2.842, -0.038], scale: 0.02, part: 'ears', sub: 'helicotrema', side: -1 },
    { pos: [0.05, 2.665, 0.44], scale: 0.024, part: 'mouth', sub: 'cementum' },
    { pos: [0, 2.895, -0.03], scale: 0.034, part: 'brain', sub: 'medulla' },
    { pos: [0.42, 1.72, 0.22], scale: 0.038, part: 'lungs', sub: 'surfactant' },
    { pos: [-0.329, 2.835, -0.043], scale: 0.022, part: 'ears', sub: 'scalamedia', side: -1 },
    { pos: [0, 2.915, 0.0], scale: 0.028, part: 'brain', sub: 'aqueduct' },
    { pos: [0, 2.905, -0.02], scale: 0.036, part: 'brain', sub: 'pons' },
    { pos: [0.4, 1.7, 0.24], scale: 0.03, part: 'lungs', sub: 'type2' },
    { pos: [-0.328, 2.837, -0.042], scale: 0.02, part: 'ears', sub: 'reissner', side: -1 },
    { pos: [0, 2.96, 0.02], scale: 0.034, part: 'brain', sub: 'falx' },
    { pos: [0, 2.92, -0.01], scale: 0.032, part: 'brain', sub: 'midbrain' },
    { pos: [0.43, 1.74, 0.21], scale: 0.032, part: 'lungs', sub: 'type1' },
    { pos: [-0.322, 2.836, -0.045], scale: 0.022, part: 'ears', sub: 'spiralganglion', side: -1 },
    { pos: [0, 3.0, 0.0], scale: 0.03, part: 'brain', sub: 'sagittalsinus' },
    { pos: [0, 2.9, -0.04], scale: 0.032, part: 'brain', sub: 'fourthventricle' },
    { pos: [0.44, 1.73, 0.23], scale: 0.028, part: 'lungs', sub: 'macrophage' },
    { pos: [-0.32, 2.834, -0.048], scale: 0.02, part: 'ears', sub: 'modiolus', side: -1 },
    { pos: [0, 3.01, 0.01], scale: 0.026, part: 'brain', sub: 'arachnoidgran' },
    { pos: [0, 2.888, -0.05], scale: 0.026, part: 'brain', sub: 'magendie' },
    { pos: [0.395, 1.695, 0.25], scale: 0.024, part: 'lungs', sub: 'lamellar' },
    { pos: [-0.327, 2.837, -0.041], scale: 0.018, part: 'ears', sub: 'innerhc', side: -1 },
    { pos: [0, 2.93, -0.06], scale: 0.034, part: 'brain', sub: 'tentorium' },
    { pos: [0, 2.875, -0.06], scale: 0.028, part: 'brain', sub: 'cisternamagna' },
    { pos: [0.435, 1.745, 0.215], scale: 0.026, part: 'lungs', sub: 'bloodair' },
    { pos: [-0.325, 2.838, -0.04], scale: 0.018, part: 'ears', sub: 'outerhc', side: -1 },
    { pos: [0.025, 2.895, -0.045], scale: 0.024, part: 'brain', sub: 'luschka' },
    { pos: [0.015, 2.918, -0.015], scale: 0.026, part: 'brain', sub: 'nigra' },
    { pos: [0.438, 1.748, 0.218], scale: 0.024, part: 'lungs', sub: 'endothelium' },
    { pos: [-0.326, 2.839, -0.039], scale: 0.016, part: 'ears', sub: 'stereocilia', side: -1 },
    { pos: [0.048, 2.676, 0.422], scale: 0.02, part: 'mouth', sub: 'odontoblast' },
    { pos: [-0.012, 2.916, -0.012], scale: 0.024, part: 'brain', sub: 'rednucleus' },
    { pos: [0.436, 1.746, 0.216], scale: 0.022, part: 'lungs', sub: 'basement' },
    { pos: [-0.3255, 2.84, -0.0385], scale: 0.014, part: 'ears', sub: 'tiplinks', side: -1 },
    { pos: [0.052, 2.677, 0.428], scale: 0.02, part: 'mouth', sub: 'denttubules' },
    { pos: [0, 2.925, -0.005], scale: 0.028, part: 'brain', sub: 'colliculus' },
    { pos: [0.44, 1.75, 0.22], scale: 0.022, part: 'lungs', sub: 'pericyte' },
    { pos: [-0.325, 2.841, -0.038], scale: 0.014, part: 'ears', sub: 'metchannel', side: -1 },
    { pos: [0.049, 2.677, 0.424], scale: 0.018, part: 'mouth', sub: 'predentin' },
    { pos: [0, 2.918, -0.008], scale: 0.026, part: 'brain', sub: 'incolliculus' },
    { pos: [0.442, 1.752, 0.222], scale: 0.02, part: 'lungs', sub: 'tightjunc' },
    { pos: [-0.3245, 2.842, -0.0375], scale: 0.012, part: 'ears', sub: 'kentry', side: -1 },
    { pos: [0.05, 2.678, 0.426], scale: 0.016, part: 'mouth', sub: 'mineralfront' },
    { pos: [0.02, 2.912, -0.01], scale: 0.024, part: 'brain', sub: 'lemniscus' },
    { pos: [0.444, 1.754, 0.224], scale: 0.018, part: 'lungs', sub: 'claudin' },
    { pos: [-0.324, 2.843, -0.037], scale: 0.011, part: 'ears', sub: 'hcdepol', side: -1 },
    { pos: [0.051, 2.679, 0.428], scale: 0.014, part: 'mouth', sub: 'hapcrystal' },
    { pos: [0.025, 2.908, -0.012], scale: 0.022, part: 'brain', sub: 'llnuclei' },
    { pos: [0.446, 1.756, 0.226], scale: 0.016, part: 'lungs', sub: 'occludin' },
    { pos: [-0.3235, 2.844, -0.0365], scale: 0.01, part: 'ears', sub: 'ribbonsyn', side: -1 },
    { pos: [0.052, 2.68, 0.43], scale: 0.013, part: 'mouth', sub: 'fluorapat' },
    { pos: [0.03, 2.905, -0.014], scale: 0.02, part: 'brain', sub: 'ildmap' },
    { pos: [0.448, 1.758, 0.228], scale: 0.015, part: 'lungs', sub: 'zo1' },
    { pos: [-0.323, 2.845, -0.036], scale: 0.009, part: 'ears', sub: 'glutves', side: -1 },
    { pos: [0.053, 2.681, 0.432], scale: 0.012, part: 'mouth', sub: 'remin' },
    { pos: [0.035, 2.902, -0.016], scale: 0.018, part: 'brain', sub: 'itdmap' },
    { pos: [0.45, 1.76, 0.23], scale: 0.014, part: 'lungs', sub: 'actinlink' },
    { pos: [-0.3225, 2.846, -0.0355], scale: 0.008, part: 'ears', sub: 'amparec', side: -1 },
    { pos: [0.054, 2.682, 0.434], scale: 0.011, part: 'mouth', sub: 'salivamin' },
    { pos: [0.04, 2.9, -0.018], scale: 0.016, part: 'brain', sub: 'delayline' },
    { pos: [0.452, 1.762, 0.232], scale: 0.013, part: 'lungs', sub: 'vinculin' },
    { pos: [-0.322, 2.847, -0.035], scale: 0.007, part: 'ears', sub: 'nmdarec', side: -1 },
    { pos: [0.055, 2.683, 0.436], scale: 0.01, part: 'mouth', sub: 'enamelpell' },
    { pos: [0.045, 2.898, -0.02], scale: 0.015, part: 'brain', sub: 'coincell' },
    { pos: [0.454, 1.764, 0.234], scale: 0.012, part: 'lungs', sub: 'talin' },
    { pos: [-0.3215, 2.848, -0.0345], scale: 0.0065, part: 'ears', sub: 'cacurrent', side: -1 },
    { pos: [0.056, 2.684, 0.438], scale: 0.009, part: 'mouth', sub: 'plaque' },
    { pos: [0.05, 2.896, -0.022], scale: 0.014, part: 'brain', sub: 'mso' },
    { pos: [0.456, 1.766, 0.236], scale: 0.011, part: 'lungs', sub: 'integrin' },
    { pos: [-0.321, 2.849, -0.034], scale: 0.006, part: 'ears', sub: 'anspike', side: -1 },
    { pos: [0.057, 2.685, 0.44], scale: 0.0085, part: 'mouth', sub: 'plaqueacid' },
    { pos: [0.055, 2.894, -0.024], scale: 0.013, part: 'brain', sub: 'lso' },
    { pos: [0.458, 1.768, 0.238], scale: 0.01, part: 'lungs', sub: 'collagen' },
    { pos: [-0.3205, 2.85, -0.0335], scale: 0.0055, part: 'ears', sub: 'cochnuc', side: -1 },
    { pos: [0.058, 2.686, 0.442], scale: 0.008, part: 'mouth', sub: 'whitespot' },
    { pos: [0.06, 2.892, -0.026], scale: 0.012, part: 'brain', sub: 'soc' },
    { pos: [0.46, 1.77, 0.24], scale: 0.0095, part: 'lungs', sub: 'laminin' },
    { pos: [-0.32, 2.851, -0.033], scale: 0.005, part: 'ears', sub: 'bushycell', side: -1 },
    { pos: [0.059, 2.687, 0.444], scale: 0.0075, part: 'mouth', sub: 'enamelpore' },
    { pos: [0.065, 2.89, -0.028], scale: 0.011, part: 'brain', sub: 'trapz' },
    { pos: [0.462, 1.772, 0.242], scale: 0.009, part: 'lungs', sub: 'nidogen' },
    { pos: [-0.3195, 2.852, -0.0325], scale: 0.0045, part: 'ears', sub: 'endbulb', side: -1 },
    { pos: [0.06, 2.688, 0.446], scale: 0.007, part: 'mouth', sub: 'porefluid' },
    { pos: [0.07, 2.888, -0.03], scale: 0.01, part: 'brain', sub: 'mntb' },
    { pos: [0.464, 1.774, 0.244], scale: 0.0085, part: 'lungs', sub: 'perlecan' },
    { pos: [-0.319, 2.853, -0.032], scale: 0.004, part: 'ears', sub: 'activezone', side: -1 },
    { pos: [0.061, 2.689, 0.448], scale: 0.0065, part: 'mouth', sub: 'caion' },
    { pos: [0.075, 2.886, -0.032], scale: 0.0095, part: 'brain', sub: 'glycine' },
    { pos: [0.466, 1.776, 0.246], scale: 0.008, part: 'lungs', sub: 'heparan' },
    { pos: [-0.3185, 2.854, -0.0315], scale: 0.0038, part: 'ears', sub: 'snare', side: -1 },
    { pos: [0.062, 2.69, 0.45], scale: 0.006, part: 'mouth', sub: 'phosphate' },
    { pos: [0.08, 2.884, -0.034], scale: 0.009, part: 'brain', sub: 'glyrec' },
    { pos: [0.468, 1.778, 0.248], scale: 0.0075, part: 'lungs', sub: 'sulfation' },
    { pos: [-0.318, 2.855, -0.031], scale: 0.0035, part: 'ears', sub: 'syt', side: -1 },
    { pos: [0.063, 2.691, 0.452], scale: 0.0055, part: 'mouth', sub: 'apatite' },
    { pos: [0.085, 2.882, -0.036], scale: 0.0085, part: 'brain', sub: 'gephyrin' },
    { pos: [0.47, 1.78, 0.25], scale: 0.007, part: 'lungs', sub: 'fgfbind' },
    { pos: [-0.3175, 2.856, -0.0305], scale: 0.0032, part: 'ears', sub: 'complexin', side: -1 },
    { pos: [0.064, 2.692, 0.454], scale: 0.005, part: 'mouth', sub: 'lattice' },
    { pos: [0.09, 2.88, -0.038], scale: 0.008, part: 'brain', sub: 'clion' },
    { pos: [0.472, 1.782, 0.252], scale: 0.0065, part: 'lungs', sub: 'fgfr' },
    { pos: [-0.317, 2.857, -0.03], scale: 0.003, part: 'ears', sub: 'munc18', side: -1 },
    { pos: [0.065, 2.693, 0.456], scale: 0.0048, part: 'mouth', sub: 'fluseed' },
    { pos: [0.095, 2.878, -0.04], scale: 0.0075, part: 'brain', sub: 'kcc2' },
    { pos: [0.474, 1.784, 0.254], scale: 0.006, part: 'lungs', sub: 'rasmapk' },
    { pos: [-0.3165, 2.858, -0.0295], scale: 0.0028, part: 'ears', sub: 'munc13', side: -1 },
    { pos: [0.066, 2.694, 0.458], scale: 0.0045, part: 'mouth', sub: 'caf2' },
    { pos: [0.1, 2.876, -0.042], scale: 0.007, part: 'brain', sub: 'nkcc1' },
    { pos: [0.476, 1.786, 0.256], scale: 0.0055, part: 'lungs', sub: 'erk' },
    { pos: [-0.316, 2.859, -0.029], scale: 0.0026, part: 'ears', sub: 'snap25', side: -1 },
    { pos: [0.067, 2.695, 0.46], scale: 0.0042, part: 'mouth', sub: 'frelease' },
    { pos: [0.105, 2.874, -0.044], scale: 0.0065, part: 'brain', sub: 'ecl' },
    { pos: [0.478, 1.788, 0.258], scale: 0.005, part: 'lungs', sub: 'creb' },
    { pos: [-0.3155, 2.86, -0.0285], scale: 0.0024, part: 'ears', sub: 'vamp', side: -1 },
    { pos: [0.068, 2.696, 0.462], scale: 0.004, part: 'mouth', sub: 'acidbuf' },
    { pos: [0.11, 2.872, -0.046], scale: 0.006, part: 'brain', sub: 'shunt' },
    { pos: [0.48, 1.79, 0.26], scale: 0.0048, part: 'lungs', sub: 'fos' },
    { pos: [-0.315, 2.861, -0.028], scale: 0.0022, part: 'ears', sub: 'fport', side: -1 },
    { pos: [0.069, 2.697, 0.464], scale: 0.0038, part: 'mouth', sub: 'phguard' },
    { pos: [0.115, 2.87, -0.048], scale: 0.0055, part: 'brain', sub: 'ildhush' },
    { pos: [0.482, 1.792, 0.262], scale: 0.0045, part: 'lungs', sub: 'jun' },
    { pos: [-0.3145, 2.862, -0.0275], scale: 0.002, part: 'ears', sub: 'glutout', side: -1 },
    { pos: [0.07, 2.698, 0.466], scale: 0.0035, part: 'mouth', sub: 'reminlock' },
    { pos: [0.12, 2.868, -0.05], scale: 0.005, part: 'brain', sub: 'sidebias' },
    { pos: [0.484, 1.794, 0.264], scale: 0.0042, part: 'lungs', sub: 'ap1' },
    { pos: [-0.314, 2.863, -0.027], scale: 0.0018, part: 'ears', sub: 'spill', side: -1 },
    { pos: [0.071, 2.699, 0.468], scale: 0.0032, part: 'mouth', sub: 'chalkheal' },
    { pos: [0.125, 2.866, -0.052], scale: 0.0048, part: 'brain', sub: 'spacecode' },
    { pos: [0.486, 1.796, 0.266], scale: 0.004, part: 'lungs', sub: 'txnprog' },
    { pos: [-0.3135, 2.864, -0.0265], scale: 0.0016, part: 'ears', sub: 'extrasyn', side: -1 },
    { pos: [0.072, 2.7, 0.47], scale: 0.003, part: 'mouth', sub: 'enamelshine' },
    { pos: [0.13, 2.864, -0.054], scale: 0.0045, part: 'brain', sub: 'wherecue' },
    { pos: [0.488, 1.798, 0.268], scale: 0.0038, part: 'lungs', sub: 'matrixgene' },
    { pos: [-0.313, 2.865, -0.026], scale: 0.0015, part: 'ears', sub: 'nmdaextra', side: -1 },
    { pos: [0.073, 2.701, 0.472], scale: 0.0028, part: 'mouth', sub: 'hardface' },
    { pos: [0.135, 2.862, -0.056], scale: 0.0042, part: 'brain', sub: 'audspace' },
    { pos: [0.49, 1.8, 0.27], scale: 0.0035, part: 'lungs', sub: 'collsyn' },
    { pos: [-0.3125, 2.866, -0.0255], scale: 0.0014, part: 'ears', sub: 'caextra', side: -1 },
    { pos: [0.074, 2.702, 0.474], scale: 0.0026, part: 'mouth', sub: 'acidresist' },
    { pos: [0.14, 2.86, -0.058], scale: 0.004, part: 'brain', sub: 'locmap' },
    { pos: [0.492, 1.802, 0.272], scale: 0.0032, part: 'lungs', sub: 'fibassemble' },
    { pos: [-0.312, 2.867, -0.025], scale: 0.0013, part: 'ears', sub: 'plastictune', side: -1 },
    { pos: [0.075, 2.703, 0.476], scale: 0.0024, part: 'mouth', sub: 'fluorarmor' },
    { pos: [0.145, 2.858, -0.06], scale: 0.0038, part: 'brain', sub: 'hemifield' },
    { pos: [0.494, 1.804, 0.274], scale: 0.003, part: 'lungs', sub: 'crosslink' },
    { pos: [-0.3115, 2.868, -0.0245], scale: 0.0012, part: 'ears', sub: 'gainset', side: -1 },
    { pos: [0.076, 2.704, 0.478], scale: 0.0022, part: 'mouth', sub: 'plaqueblock' },
    { pos: [0.15, 2.856, -0.062], scale: 0.0035, part: 'brain', sub: 'laterality' },
    { pos: [0.496, 1.806, 0.276], scale: 0.0028, part: 'lungs', sub: 'basesheet' },
    { pos: [-0.311, 2.869, -0.024], scale: 0.0011, part: 'ears', sub: 'endgain', side: -1 },
    { pos: [0.077, 2.705, 0.48], scale: 0.002, part: 'mouth', sub: 'sugarguard' },
    { pos: [0.155, 2.854, -0.064], scale: 0.0032, part: 'brain', sub: 'sideselect' },
    { pos: [0.498, 1.808, 0.278], scale: 0.0026, part: 'lungs', sub: 'sheetseal' },
    { pos: [-0.3105, 2.87, -0.0235], scale: 0.001, part: 'ears', sub: 'spikeamp', side: -1 },
    { pos: [0.078, 2.706, 0.482], scale: 0.0018, part: 'mouth', sub: 'mealguard' },
    { pos: [0.16, 2.852, -0.066], scale: 0.003, part: 'brain', sub: 'wherelock' },
    { pos: [0.5, 1.81, 0.28], scale: 0.0024, part: 'lungs', sub: 'sealclamp' },
    { pos: [-0.31, 2.871, -0.023], scale: 0.0009, part: 'ears', sub: 'bushydrive', side: -1 },
    { pos: [0.079, 2.707, 0.484], scale: 0.0016, part: 'mouth', sub: 'biteguard' },
    { pos: [0.165, 2.85, -0.068], scale: 0.0028, part: 'brain', sub: 'placelock' },
    { pos: [0.502, 1.812, 0.282], scale: 0.0022, part: 'lungs', sub: 'edgeglue' },
    { pos: [-0.3095, 2.872, -0.0225], scale: 0.00085, part: 'ears', sub: 'timingpush', side: -1 },
    { pos: [0.08, 2.708, 0.486], scale: 0.0015, part: 'mouth', sub: 'chewshield' },
    { pos: [0.17, 2.848, -0.07], scale: 0.0026, part: 'brain', sub: 'mapanchor' },
    { pos: [0.504, 1.814, 0.284], scale: 0.002, part: 'lungs', sub: 'rimweld' },
    { pos: [-0.309, 2.873, -0.022], scale: 0.0008, part: 'ears', sub: 'coincidelock', side: -1 },
    { pos: [0.081, 2.709, 0.488], scale: 0.0014, part: 'mouth', sub: 'grindpad' },
    { pos: [0.175, 2.846, -0.072], scale: 0.0024, part: 'brain', sub: 'gridstake' },
    { pos: [0.506, 1.816, 0.286], scale: 0.0018, part: 'lungs', sub: 'seamcure' },
    { pos: [-0.3085, 2.874, -0.0215], scale: 0.00075, part: 'ears', sub: 'beatsnap', side: -1 },
    { pos: [0.082, 2.71, 0.49], scale: 0.0013, part: 'mouth', sub: 'forceface' },
    { pos: [0.18, 2.844, -0.074], scale: 0.0022, part: 'brain', sub: 'placepeg' },
    { pos: [0.508, 1.818, 0.288], scale: 0.0016, part: 'lungs', sub: 'flexskin' },
    { pos: [-0.308, 2.875, -0.021], scale: 0.0007, part: 'ears', sub: 'zerolat', side: -1 },
    { pos: [0.083, 2.711, 0.492], scale: 0.0012, part: 'mouth', sub: 'bitebrace' },
    { pos: [0.185, 2.842, -0.076], scale: 0.002, part: 'brain', sub: 'cellfix' },
    { pos: [0.51, 1.82, 0.29], scale: 0.0015, part: 'lungs', sub: 'gaspass' },
    { pos: [-0.3075, 2.876, -0.0205], scale: 0.00065, part: 'ears', sub: 'phasefit', side: -1 },
    { pos: [0.084, 2.712, 0.494], scale: 0.0011, part: 'mouth', sub: 'axisring' },
    { pos: [0.19, 2.84, -0.078], scale: 0.0018, part: 'brain', sub: 'cellseal' },
    { pos: [0.512, 1.822, 0.292], scale: 0.0014, part: 'lungs', sub: 'o2lane' },
    { pos: [-0.307, 2.877, -0.02], scale: 0.0006, part: 'ears', sub: 'syncpad', side: -1 },
    { pos: [0.085, 2.713, 0.496], scale: 0.001, part: 'mouth', sub: 'biteaxis' },
    { pos: [0.195, 2.838, -0.08], scale: 0.0016, part: 'brain', sub: 'mapcell' },
    { pos: [0.514, 1.824, 0.294], scale: 0.0013, part: 'lungs', sub: 'transferok' },
    { pos: [-0.3065, 2.878, -0.0195], scale: 0.00055, part: 'ears', sub: 'latlock', side: -1 },
    { pos: [0.086, 2.714, 0.498], scale: 0.00095, part: 'mouth', sub: 'holdface' },
    { pos: [0.2, 2.836, -0.082], scale: 0.0015, part: 'brain', sub: 'wherecell' },
    { pos: [0.516, 1.826, 0.296], scale: 0.0012, part: 'lungs', sub: 'crosscheck' },
    { pos: [-0.306, 2.879, -0.019], scale: 0.0005, part: 'ears', sub: 'holdlat', side: -1 },
    { pos: [0.087, 2.715, 0.5], scale: 0.0009, part: 'mouth', sub: 'gripset' },
    { pos: [0.205, 2.834, -0.084], scale: 0.0014, part: 'brain', sub: 'nametag' },
    { pos: [0.518, 1.828, 0.298], scale: 0.0011, part: 'lungs', sub: 'barrierok' },
    { pos: [-0.3055, 2.88, -0.0185], scale: 0.00048, part: 'ears', sub: 'beatsafe', side: -1 },
    { pos: [0.088, 2.716, 0.502], scale: 0.00085, part: 'mouth', sub: 'enamelok' },
    { pos: [0.21, 2.832, -0.086], scale: 0.0013, part: 'brain', sub: 'wheretag' },
    { pos: [0.52, 1.83, 0.3], scale: 0.001, part: 'lungs', sub: 'exchangefix' },
    { pos: [-0.305, 2.881, -0.018], scale: 0.00045, part: 'ears', sub: 'timingok', side: -1 },
    { pos: [0.089, 2.717, 0.504], scale: 0.0008, part: 'mouth', sub: 'biteok' },
    { pos: [0.215, 2.83, -0.088], scale: 0.0012, part: 'brain', sub: 'sideok' },
    { pos: [0.522, 1.832, 0.302], scale: 0.00095, part: 'lungs', sub: 'airbloodfix' },
    { pos: [-0.3045, 2.882, -0.0175], scale: 0.00042, part: 'ears', sub: 'coincok', side: -1 },
    { pos: [0.09, 2.718, 0.506], scale: 0.00075, part: 'mouth', sub: 'chewok' },
    { pos: [0.22, 2.828, -0.09], scale: 0.0011, part: 'brain', sub: 'whereok' },
    { pos: [0.524, 1.834, 0.304], scale: 0.0009, part: 'lungs', sub: 'planelock' },
    { pos: [-0.304, 2.883, -0.017], scale: 0.0004, part: 'ears', sub: 'firego', side: -1 },
    { pos: [0.091, 2.719, 0.508], scale: 0.0007, part: 'mouth', sub: 'chewrun' },
    { pos: [0.225, 2.826, -0.092], scale: 0.001, part: 'brain', sub: 'mapready' },
    { pos: [0.526, 1.836, 0.306], scale: 0.00085, part: 'lungs', sub: 'gasready' },
    { pos: [-0.3035, 2.884, -0.0165], scale: 0.00038, part: 'ears', sub: 'burstok', side: -1 },
    { pos: [0.092, 2.72, 0.51], scale: 0.00065, part: 'mouth', sub: 'loadgo' },
    { pos: [0.23, 2.824, -0.094], scale: 0.00095, part: 'brain', sub: 'spacego' },
    { pos: [0.528, 1.838, 0.308], scale: 0.0008, part: 'lungs', sub: 'o2ready' },
    { pos: [-0.303, 2.885, -0.016], scale: 0.00035, part: 'ears', sub: 'spikeok', side: -1 },
    { pos: [0.093, 2.721, 0.512], scale: 0.0006, part: 'mouth', sub: 'forceok' },
    { pos: [0.235, 2.822, -0.096], scale: 0.0009, part: 'brain', sub: 'placego' },
    { pos: [0.53, 1.84, 0.31], scale: 0.00075, part: 'lungs', sub: 'breathok' },
    { pos: [-0.3025, 2.886, -0.0155], scale: 0.00032, part: 'ears', sub: 'nerveok', side: -1 },
    { pos: [0.094, 2.722, 0.514], scale: 0.00055, part: 'mouth', sub: 'enamelgo' },
    { pos: [0.24, 2.82, -0.098], scale: 0.00085, part: 'brain', sub: 'audok' },
    { pos: [0.532, 1.842, 0.312], scale: 0.0007, part: 'lungs', sub: 'inhalego' },
    { pos: [-0.302, 2.887, -0.015], scale: 0.0003, part: 'ears', sub: 'traingo', side: -1 },
    { pos: [0.095, 2.723, 0.516], scale: 0.0005, part: 'mouth', sub: 'surfaceok' },
    { pos: [0.245, 2.818, -0.1], scale: 0.0008, part: 'brain', sub: 'locgo' },
    { pos: [0.534, 1.844, 0.314], scale: 0.00065, part: 'lungs', sub: 'fillready' },
    { pos: [-0.3015, 2.888, -0.0145], scale: 0.00028, part: 'ears', sub: 'axonrun', side: -1 },
    { pos: [0.096, 2.724, 0.518], scale: 0.00048, part: 'mouth', sub: 'bitenext' },
    { pos: [0.25, 2.816, -0.102], scale: 0.00075, part: 'brain', sub: 'mapdone' },
    { pos: [0.536, 1.846, 0.316], scale: 0.0006, part: 'lungs', sub: 'airin' },
    { pos: [-0.301, 2.889, -0.014], scale: 0.00026, part: 'ears', sub: 'hearready', side: -1 },
    { pos: [0.097, 2.725, 0.52], scale: 0.00045, part: 'mouth', sub: 'chewnext' },
    { pos: [0.255, 2.814, -0.104], scale: 0.0007, part: 'brain', sub: 'wheredone' },
    { pos: [0.538, 1.848, 0.318], scale: 0.00055, part: 'lungs', sub: 'cyclearm' },
    { pos: [-0.3005, 2.89, -0.0135], scale: 0.00024, part: 'ears', sub: 'hearok', side: -1 },
    { pos: [0.098, 2.726, 0.522], scale: 0.00042, part: 'mouth', sub: 'mouthok' },
    { pos: [0.26, 2.812, -0.106], scale: 0.00065, part: 'brain', sub: 'locok' },
  ]

  return (
    <>
      {portals.map((p, i) => (
        <mesh
          key={p.part + (p.sub ?? '') + i}
          ref={(el) => {
            if (el) refs.current[i] = el
          }}
          position={p.pos}
          scale={p.scale}
          material={mat}
          onClick={headPortalTap(p.part, p.sub, p.side)}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 12, 10]} />
        </mesh>
      ))}
    </>
  )
}

function NoseOlfactory() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('air', '#b2f2bb', { opacity: 0.82, emissiveIntensity: 0.35 }), [])
  const bulb = useMemo(() => sysMat('brain', '#fff3bf', { emissiveIntensity: 0.4 }), [])
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = (part === 'lungs' && sub === 'smell') || (part === 'brain' && sub === 'sensory')
  const sniffTap = insideTap('air', 'lungs', undefined, 'smell')
  const sensoryTap = insideTap('brain', 'brain', undefined, 'sensory')

  useFrame(() => {
    root.current.visible = world.peel > 0.35
    mat.emissiveIntensity = on ? 0.42 + 0.2 * life.breath : 0.12
    mat.userData.mult = on ? 1 : 0.35
    bulb.emissiveIntensity = on ? 0.5 + 0.15 * Math.sin(life.t * 2.5) : 0.15
  })

  return (
    <group ref={root} position={[0, 2.74, 0.3]}>
      <mesh scale={[0.05, 0.04, 0.035]} material={mat} onClick={sniffTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 14, 10]} />
      </mesh>
      <mesh position={[0.04, 0.06, -0.12]} scale={0.028} material={bulb} onClick={sensoryTap} onPointerOver={hover} onPointerOut={unhover}>
        <icosahedronGeometry args={[1, 0]} />
      </mesh>
      <SmellAirwaysLink />
      <SmellMemoryLink />
      <SensoryEyeEarWeaveLink />
      <SinusHazeLink />
      <FlavorSmellTongueLink />
    </group>
  )
}

function MiddleEarBones() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#ffc9a0', { emissiveIntensity: 0.4 }), [])
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'ossicles' || sub === 'drum' || sub === 'cochlea')
  const ossTap = insideTap('ears', 'ears', undefined, 'ossicles')
  const positions: [number, number, number][] = [
    [-0.37, 2.805, -0.025],
    [-0.35, 2.812, -0.038],
    [-0.332, 2.824, -0.048],
  ]

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    const wiggle = on ? 0.08 + life.soundRipple * 0.14 : 0.02
    mat.emissiveIntensity = on ? 0.45 + wiggle * Math.sin(life.t * 12) : 0.15
    mat.userData.mult = on ? 1 : 0.4
  })

  return (
    <group ref={root}>
      {([-1, 1] as const).flatMap((side) =>
        positions.map((pos, i) => (
          <mesh
            key={`${side}-${i}`}
            position={[side * Math.abs(pos[0]), pos[1], pos[2]]}
            scale={0.012 - i * 0.0015}
            material={mat}
            onClick={ossTap}
            onPointerOver={hover}
            onPointerOut={unhover}
          >
            <sphereGeometry args={[1, 10, 8]} />
          </mesh>
        )),
      )}
      <OssicleDrumCochleaLink />
    </group>
  )
}

function OpticNerveCableLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const cable = part === 'eye' && (sub === 'opticnerve' || sub === 'retina' || sub === 'chiasm')
  const thal = part === 'brain' && sub === 'thalamus'
  if (!cable && !thal) return null
  const pathL = [V(-0.12, 2.84, 0.34), V(-0.08, 2.86, 0.22), V(0, 2.88, 0.1)]
  const pathR = [V(0.12, 2.84, 0.34), V(0.08, 2.86, 0.22), V(0, 2.88, 0.1)]
  return (
    <>
      <Pulses poly={pathL} count={cable ? 5 : 4} speed={0.36} size={0.011} color="#fff36b" sys="nerves" phase={0.1} />
      <Pulses poly={pathR} count={cable ? 5 : 4} speed={0.36} size={0.011} color="#fff36b" sys="nerves" phase={0.22} />
    </>
  )
}

function OpticNerveCablePair() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('nerves', '#fff36b', { emissiveIntensity: 0.45 }), [])
  const cableTap = insideTap('nerves', 'eye', undefined, 'opticnerve')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'eye' && (sub === 'opticnerve' || sub === 'retina' || sub === 'chiasm')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.emissiveIntensity = on ? 0.58 : 0.18
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root}>
      {([-0.12, 0.12] as const).map((x) => (
        <mesh key={x} position={[x, 2.84, 0.3]} scale={0.016} material={mat} onClick={cableTap} onPointerOver={hover} onPointerOut={unhover}>
          <capsuleGeometry args={[1, 0.5, 4, 8]} />
        </mesh>
      ))}
      <OpticNerveCableLink />
    </group>
  )
}

function SeptumSplitSniffLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const sept = part === 'lungs' && sub === 'septum'
  const turb = part === 'lungs' && sub === 'turbinates'
  const smell = part === 'lungs' && sub === 'smell'
  if (!sept && !turb && !smell) return null
  const split = [V(0, 2.73, 0.33), V(0.03, 2.75, 0.35), V(0.05, 2.76, 0.34)]
  return <Pulses poly={split} count={sept || smell ? 5 : 3} speed={0.2 + life.breath * 0.22} size={0.011} color="#e9ecef" sys="air" phase={0.12} />
}

function NasalSeptumPlate() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('air', '#f1f3f5', { emissiveIntensity: 0.32 }), [])
  const septTap = insideTap('air', 'lungs', undefined, 'septum')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'septum' || sub === 'smell' || sub === 'turbinates')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.42 + life.breath * 0.2 : 0.12
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0, 2.73, 0.32]}>
      <mesh scale={[0.02, 0.12, 0.06]} material={mat} onClick={septTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <SeptumSplitSniffLink />
    </group>
  )
}

function UvulaSwallowSealLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const uv = part === 'mouth' && sub === 'uvula'
  const swallow = part === 'mouth' && sub === 'swallow'
  const epig = part === 'mouth' && sub === 'epiglottis'
  if (!uv && !swallow && !epig) return null
  const bell = [V(0, 2.63, 0.37), V(0.02, 2.6, 0.34), V(0.03, 2.57, 0.32)]
  return <Pulses poly={bell} count={uv || swallow ? 5 : 3} speed={0.28 + life.chew * 0.3} size={0.011} color="#ffa8c2" sys="mouth" phase={0.1} />
}

function UvulaBellMesh() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('mouth', '#ffa8c2', { emissiveIntensity: 0.45 }), [])
  const uvTap = insideTap('mouth', 'mouth', undefined, 'uvula')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'uvula' || sub === 'swallow' || sub === 'palate')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    const wag = on ? Math.sin(life.t * 5) * 0.06 : 0
    root.current.rotation.z = wag
    mat.emissiveIntensity = on ? 0.55 : 0.16
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0, 2.63, 0.36]}>
      <mesh scale={[0.012, 0.022, 0.01]} material={mat} onClick={uvTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
      <UvulaSwallowSealLink />
    </group>
  )
}

function GlossoParotidTonsilLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const gloss = part === 'nerves' && sub === 'glossopharyngeal'
  const tonsil = part === 'mouth' && sub === 'tonsils'
  const glands = part === 'mouth' && sub === 'glands'
  if (!gloss && !tonsil && !glands) return null
  const fork = [V(0.07, 2.82, 0.14), V(0.04, 2.7, 0.26), V(-0.38, 2.74, 0.18)]
  return <Pulses poly={fork} count={gloss || tonsil ? 5 : 4} speed={0.32} size={0.011} color="#f783ac" sys="nerves" phase={0.14} />
}

function GlossopharyngealThroatForkHub() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('nerves', '#f783ac', { emissiveIntensity: 0.48 }), [])
  const glossTap = insideTap('nerves', 'nerves', undefined, 'glossopharyngeal')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'nerves' && (sub === 'glossopharyngeal' || sub === 'vagus')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.emissiveIntensity = on ? 0.62 : 0.2
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.07, 2.83, 0.12]}>
      <mesh scale={0.022} material={mat} onClick={glossTap} onPointerOver={hover} onPointerOut={unhover}>
        <tetrahedronGeometry args={[1, 0]} />
      </mesh>
      <GlossoParotidTonsilLink />
    </group>
  )
}

function HypothalamusPituitaryNudgeLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const hypo = part === 'brain' && sub === 'hypothalamus'
  const pit = part === 'hormones' && sub === 'pituitary'
  const stress = part === 'hormones' && sub === 'stress'
  if (!hypo && !pit && !stress) return null
  const nudge = [V(0.03, 2.89, 0.05), V(0.04, 2.91, 0.07), V(0.04, 2.9, 0.08)]
  return <Pulses poly={nudge} count={hypo || pit ? 5 : 4} speed={0.3} size={0.011} color="#ff8fab" sys="hormones" phase={0.1} />
}

function HypothalamusThermoKnob() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#ff8fab', { emissiveIntensity: 0.45 }), [])
  const hypoTap = insideTap('brain', 'brain', undefined, 'hypothalamus')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'hypothalamus' || sub === 'sensory')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.emissiveIntensity = on ? 0.55 + 0.12 * Math.sin(life.t * 2.5) : 0.18
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.03, 2.89, 0.04]}>
      <mesh scale={0.024} material={mat} onClick={hypoTap} onPointerOver={hover} onPointerOut={unhover}>
        <cylinderGeometry args={[1, 1, 0.5, 10]} />
      </mesh>
      <HypothalamusPituitaryNudgeLink />
    </group>
  )
}

function PinealMelatoninHushLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const pineal = part === 'brain' && sub === 'pineal'
  const mel = part === 'skin' && sub === 'melanin'
  const pupil = part === 'eye' && sub === 'pupil'
  if (!pineal && !mel && !pupil) return null
  const hush = [V(0, 2.92, -0.02), V(0.04, 2.9, 0.04), V(0.08, 2.88, 0.08)]
  return <Pulses poly={hush} count={pineal || mel ? 4 : 3} speed={0.22} size={0.01} color="#748ffc" sys="brain" phase={0.18} />
}

function PinealNightBead() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('hormones', '#748ffc', { emissiveIntensity: 0.42 }), [])
  const pineTap = insideTap('brain', 'brain', undefined, 'pineal')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'pineal' || sub === 'thalamus')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.emissiveIntensity = on ? 0.52 + 0.15 * Math.sin(life.t * 1.5) : 0.16
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0, 2.92, -0.02]}>
      <mesh scale={0.02} material={mat} onClick={pineTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 10, 8]} />
      </mesh>
      <PinealMelatoninHushLink />
    </group>
  )
}

function RoundWindowOvalVentLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const round = part === 'ears' && sub === 'roundwindow'
  const oval = part === 'ears' && sub === 'ovalwindow'
  const oss = part === 'ears' && sub === 'ossicles'
  const coch = part === 'ears' && sub === 'cochlea'
  if (!round && !oval && !oss && !coch) return null
  const vent = [V(-0.34, 2.82, -0.05), V(-0.33, 2.83, -0.06), V(-0.32, 2.84, -0.05)]
  const spd = 0.32 + life.soundRipple * 0.5
  return <Pulses poly={vent} count={round || oval || oss ? 5 : 3} speed={spd} size={0.01} color="#96f2d7" sys="ears" phase={0.12} />
}

function OvalWindowStapesTap() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#ffc078', { emissiveIntensity: 0.45 }), [])
  const ovalTap = insideTap('ears', 'ears', undefined, 'ovalwindow')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'ovalwindow' || sub === 'ossicles' || sub === 'drum')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.55 + life.soundRipple * 0.35 : 0.18
    mat.userData.mult = on ? 1 : 0.4
  })

  return (
    <group ref={root}>
      {([-1, 1] as const).map((side) => (
        <mesh key={side} position={[side * 0.33, 2.83, -0.04]} scale={0.014} material={mat} onClick={ovalTap} onPointerOver={hover} onPointerOut={unhover}>
          <circleGeometry args={[1, 10]} />
        </mesh>
      ))}
    </group>
  )
}

function RoundWindowVentMembrane() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#96f2d7', { opacity: 0.8, emissiveIntensity: 0.4 }), [])
  const roundTap = insideTap('ears', 'ears', undefined, 'roundwindow')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'roundwindow' || sub === 'ossicles' || sub === 'cochlea')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    const bulge = on ? 1 + life.soundRipple * 0.15 : 1
    root.current.scale.set(bulge, bulge, 1)
    mat.emissiveIntensity = on ? 0.52 : 0.16
    mat.userData.mult = on ? 1 : 0.4
  })

  return (
    <group ref={root}>
      {([-1, 1] as const).map((side) => (
        <mesh
          key={side}
          position={[side * 0.34, 2.82, -0.05]}
          rotation={[0, side * 0.2, 0]}
          scale={0.018}
          material={mat}
          onClick={roundTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <circleGeometry args={[1, 12]} />
        </mesh>
      ))}
      <RoundWindowOvalVentLink />
    </group>
  )
}

function NasalTurbinateScrolls() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('air', '#8ce99a', { emissiveIntensity: 0.38 }), [])
  const turbTap = insideTap('air', 'lungs', undefined, 'turbinates')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'turbinates' || sub === 'smell' || sub === 'sinuses')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.48 + life.breath * 0.25 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  const scrolls: [number, number, number, number][] = [
    [-0.03, 2.74, 0.34, 0.04],
    [0.04, 2.76, 0.33, 0.035],
    [0.01, 2.72, 0.35, 0.03],
  ]

  return (
    <group ref={root}>
      {scrolls.map(([x, y, z, s], i) => (
        <mesh key={i} position={[x, y, z]} scale={[s, s * 0.6, s * 0.4]} rotation={[0, 0.3, 0.6]} material={mat} onClick={turbTap} onPointerOver={hover} onPointerOut={unhover}>
          <torusGeometry args={[1, 0.22, 6, 10, Math.PI * 1.1]} />
        </mesh>
      ))}
    </group>
  )
}

function AdenoidSniffGuardLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const aden = part === 'mouth' && sub === 'adenoids'
  const tonsil = part === 'mouth' && sub === 'tonsils'
  const turb = part === 'lungs' && sub === 'turbinates'
  if (!aden && !tonsil && !turb) return null
  const sniff = [V(0, 2.69, 0.3), V(0.02, 2.72, 0.34), V(0.04, 2.74, 0.36)]
  return <Pulses poly={sniff} count={aden || tonsil ? 5 : 4} speed={0.26 + life.breath * 0.18} size={0.011} color="#b197fc" sys="immune" phase={0.1} />
}

function AdenoidNasalGuardNest() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('immune', '#b197fc', { emissiveIntensity: 0.42 }), [])
  const adenTap = insideTap('immune', 'mouth', undefined, 'adenoids')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'adenoids' || sub === 'tonsils')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.55 : 0.16
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0, 2.68, 0.3]}>
      <mesh scale={0.026} material={mat} onClick={adenTap} onPointerOver={hover} onPointerOut={unhover}>
        <icosahedronGeometry args={[1, 0]} />
      </mesh>
      <AdenoidSniffGuardLink />
    </group>
  )
}

function VagusCalmHeartLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const vagus = part === 'nerves' && sub === 'vagus'
  const swallow = part === 'mouth' && sub === 'swallow'
  const heart = part === 'heart' && (sub === 'atria' || !sub)
  if (!vagus && !swallow && !heart) return null
  const wander = [V(0.06, 2.9, 0.02), V(0.08, 2.72, 0.12), V(0.1, 2.48, 0.18), V(0.1, 2.1, 0.28)]
  const spd = life.excite > 0.35 ? 0.42 : 0.26
  return <Pulses poly={wander} count={vagus ? 6 : 4} speed={spd} size={0.012} color="#38d9a9" sys="nerves" phase={0.12} />
}

function VagusWanderCordHub() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('nerves', '#38d9a9', { emissiveIntensity: 0.45 }), [])
  const vagusTap = insideTap('nerves', 'nerves', undefined, 'vagus')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'nerves' && sub === 'vagus'

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.emissiveIntensity = on ? 0.58 + 0.1 * Math.sin(life.t * 2) : 0.18
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.06, 2.9, 0.02]}>
      <mesh scale={[0.012, 0.012, 0.04]} material={mat} onClick={vagusTap} onPointerOver={hover} onPointerOut={unhover}>
        <capsuleGeometry args={[1, 0.8, 4, 8]} />
      </mesh>
      <VagusCalmHeartLink />
    </group>
  )
}

function MeningesCsfFloatLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const men = part === 'brain' && sub === 'meninges'
  const dura = part === 'brain' && sub === 'dura'
  const ara = part === 'brain' && sub === 'arachnoid'
  const pia = part === 'brain' && sub === 'pia'
  const plexus = part === 'brain' && sub === 'choroidplexus'
  const csf = part === 'brain' && sub === 'csf'
  const stem = part === 'brain' && sub === 'brainstem'
  const skull = part === 'bones' && sub === 'skull'
  const spine = part === 'bones' && sub === 'spine'
  if (!men && !dura && !ara && !pia && !plexus && !csf && !stem && !skull && !spine) return null
  const float = [V(0, 2.95, 0.04), V(0.02, 2.925, 0.035), V(0, 2.88, 0.02), V(0, 2.72, -0.02), V(0, 2.35, -0.04)]
  return <Pulses poly={float} count={men || dura || ara || pia || plexus || csf ? 5 : 3} speed={0.18} size={0.01} color="#a5d8ff" sys="brain" phase={0.15} />
}

function MeningesBrainWrapShell() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('brain', '#a5d8ff', {
        opacity: 0.22,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.35,
      }),
    [],
  )
  const menTap = insideTap('brain', 'brain', undefined, 'meninges')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'meninges' || sub === 'dura' || sub === 'falx' || sub === 'arachnoid' || sub === 'pia' || sub === 'csf' || sub === 'sensory')

  useFrame(() => {
    root.current.visible = world.peel > 0.42
    mat.opacity = on ? 0.28 : 0.14
    mat.emissiveIntensity = on ? 0.45 : 0.15
    mat.userData.mult = on ? 1 : 0.4
  })

  return (
    <group ref={root} position={[0, 2.92, 0.02]}>
      <mesh scale={0.19} material={mat} onClick={menTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 14, 12]} />
      </mesh>
      <MeningesCsfFloatLink />
    </group>
  )
}

function OpticChiasmHub() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('nerves', '#fff36b', { emissiveIntensity: 0.5 }), [])
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on =
    (part === 'eye' && (sub === 'chiasm' || sub === 'retina' || sub === 'opticnerve')) ||
    (part === 'brain' && (sub === 'hemispheres' || sub === 'sensory'))
  const chiasmTap = insideTap('nerves', 'eye', undefined, 'chiasm')
  const hemiTap = insideTap('brain', 'brain', undefined, 'hemispheres')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.emissiveIntensity = on ? 0.6 + 0.2 * Math.sin(life.t * 3.5) : 0.2
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0, 2.88, 0.1]}>
      <mesh scale={0.032} material={mat} onClick={chiasmTap} onPointerOver={hover} onPointerOut={unhover}>
        <octahedronGeometry args={[1, 0]} />
      </mesh>
      <mesh position={[0.06, 0.04, -0.06]} scale={0.022} material={mat} onClick={hemiTap} onPointerOver={hover} onPointerOut={unhover}>
        <icosahedronGeometry args={[1, 0]} />
      </mesh>
      <ChiasmHemisphereLink />
    </group>
  )
}

function CochleaSpiralNest() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#ffb3d9', { emissiveIntensity: 0.45 }), [])
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'cochlea' || sub === 'haircells' || sub === 'endolymph' || sub === 'ossicles' || sub === 'brain')
  const cochTap = insideTap('ears', 'ears', undefined, 'cochlea')
  const pts = useMemo(() => {
    const rel: [number, number, number][] = []
    for (let i = 0; i < 8; i++) {
      const a = i * 0.55
      rel.push([Math.cos(a) * 0.022, Math.sin(a) * 0.018, -0.05 - i * 0.004])
    }
    return rel
  }, [])

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    const ripple = life.soundRipple
    mat.emissiveIntensity = on ? 0.5 + ripple * 0.35 + 0.1 * Math.sin(life.t * 4) : 0.18
    mat.userData.mult = on ? 1 : 0.45
  })

  return (
    <group ref={root}>
      {([-1, 1] as const).flatMap((side) =>
        pts.map((rel, i) => (
          <mesh
            key={`${side}-${i}`}
            position={[side * 0.33 + rel[0], 2.84 + rel[1], rel[2]]}
            scale={0.014 - i * 0.0008}
            material={mat}
            onClick={cochTap}
            onPointerOver={hover}
            onPointerOut={unhover}
          >
            <sphereGeometry args={[1, 8, 6]} />
          </mesh>
        )),
      )}
    </group>
  )
}

function SinusPockets() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('air', '#96f2d7', { opacity: 0.75, emissiveIntensity: 0.35 }), [])
  const sinTap = insideTap('air', 'lungs', undefined, 'sinuses')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'sinuses' || sub === 'smell' || sub === 'airways')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.4 + 0.15 * life.breath : 0.12
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root}>
      {([-0.05, 0.05] as const).map((x) => (
        <mesh key={x} position={[x, 2.78, 0.28]} scale={[0.028, 0.022, 0.02]} material={mat} onClick={sinTap} onPointerOver={hover} onPointerOut={unhover}>
          <sphereGeometry args={[1, 10, 8]} />
        </mesh>
      ))}
    </group>
  )
}

function VestibuleBalanceStemLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const vest = part === 'ears' && sub === 'vestibule'
  const otol = part === 'ears' && sub === 'otoliths'
  const loops = part === 'ears' && sub === 'canalloops'
  const cup = part === 'ears' && sub === 'cupula'
  const bal = part === 'ears' && sub === 'balance'
  const brainBal = part === 'brain' && sub === 'balance'
  const earBrain = part === 'ears' && sub === 'brain'
  if (!vest && !otol && !loops && !cup && !bal && !brainBal && !earBrain) return null
  const sway = [V(-0.3, 2.86, -0.07), V(-0.2, 2.9, -0.06), V(-0.08, 2.94, -0.05), V(0, 2.95, -0.06)]
  const wobble = life.excite > 0.3 ? 0.55 + life.excite * 0.25 : 0.32
  return (
    <>
      <Pulses poly={sway} count={vest || otol || loops || cup || bal ? 6 : 4} speed={wobble} size={0.012} color="#ffe066" sys="ears" phase={0.12} />
      <Pulses poly={sway} count={earBrain || brainBal ? 5 : 3} speed={wobble * 0.85} size={0.011} color="#fff36b" sys="nerves" phase={0.38} />
    </>
  )
}

function GlandSalivaDripLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const gland = part === 'mouth' && sub === 'glands'
  const saliva = part === 'mouth' && sub === 'saliva'
  const chew = part === 'mouth' && sub === 'chew'
  if (!gland && !saliva && !chew) return null
  const drip = [V(-0.42, 2.74, 0.2), V(-0.2, 2.68, 0.32), V(-0.04, 2.64, 0.4)]
  return <Pulses poly={drip} count={gland || saliva ? 5 : 4} speed={0.28} size={0.011} color="#ffa8c2" sys="mouth" phase={0.15} />
}

function PituitaryHeadStemLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const pit = part === 'hormones' && sub === 'pituitary'
  const sella = part === 'bones' && sub === 'sella'
  const sphen = part === 'lungs' && sub === 'sphenoid'
  const sensory = part === 'brain' && sub === 'sensory'
  const mem = part === 'brain' && sub === 'memory'
  if (!pit && !sella && !sphen && !sensory && !mem) return null
  const stem = [V(0.02, 2.9, 0.06), V(0.03, 2.92, 0.04), V(0.05, 2.94, 0.02), V(0.06, 2.98, 0.02)]
  return (
    <>
      <Pulses poly={stem} count={pit || sella ? 5 : 4} speed={0.24} size={0.012} color="#da77f2" sys="hormones" />
      <Pulses poly={stem} count={3} speed={0.2} size={0.01} color="#fff3bf" sys="brain" phase={0.4} />
    </>
  )
}

function VestibuleOtolithNest() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#ffe066', { emissiveIntensity: 0.45 }), [])
  const vestTap = insideTap('ears', 'ears', undefined, 'vestibule')
  const balTap = insideTap('ears', 'ears', undefined, 'balance')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'vestibule' || sub === 'otoliths' || sub === 'balance' || sub === 'brain')
  const otolTap = insideTap('ears', 'ears', undefined, 'otoliths')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    const tilt = on ? 0.12 * Math.sin(life.t * 2.2) : 0
    root.current.rotation.z = tilt
    mat.emissiveIntensity = on ? 0.5 + 0.15 * Math.sin(life.t * 3) : 0.16
    mat.userData.mult = on ? 1 : 0.4
  })

  return (
    <group ref={root}>
      {([-1, 1] as const).flatMap((side) =>
        [0, 1, 2].map((i) => (
          <mesh
            key={`${side}-${i}`}
            position={[side * (0.3 + i * 0.012), 2.87 - i * 0.008, -0.07 + i * 0.006]}
            scale={0.011 - i * 0.001}
            material={mat}
            onClick={i === 0 ? vestTap : i === 1 ? otolTap : balTap}
            onPointerOver={hover}
            onPointerOut={unhover}
          >
            <sphereGeometry args={[1, 8, 6]} />
          </mesh>
        )),
      )}
      <VestibuleBalanceStemLink />
    </group>
  )
}

function SalivaryGlandBeads() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('mouth', '#ffa8c2', { emissiveIntensity: 0.4 }), [])
  const glandTap = insideTap('mouth', 'mouth', undefined, 'glands')
  const salivaTap = insideTap('mouth', 'mouth', undefined, 'saliva')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'glands' || sub === 'saliva' || sub === 'chew')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.48 + 0.12 * Math.sin(life.t * 2.8) : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  const sites: [number, number, number][] = [
    [-0.42, 2.74, 0.18],
    [0.42, 2.74, 0.18],
    [0, 2.62, 0.4],
  ]

  return (
    <group ref={root}>
      {sites.map((pos, i) => (
        <mesh key={i} position={pos} scale={0.013} material={mat} onClick={i < 2 ? glandTap : salivaTap} onPointerOver={hover} onPointerOut={unhover}>
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
      <GlandSalivaDripLink />
    </group>
  )
}

function CanalDrumWaveLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const canal = part === 'ears' && sub === 'canal'
  const drum = part === 'ears' && sub === 'drum'
  const outer = part === 'ears' && sub === 'outer'
  if (!canal && !drum && !outer) return null
  const wave = [V(-0.4, 2.8, 0.06), V(-0.39, 2.8, 0.0), V(-0.38, 2.8, -0.02)]
  const spd = 0.4 + life.soundRipple * 0.7
  return <Pulses poly={wave} count={canal || drum ? 6 : 4} speed={spd} size={0.012} color="#b8f2ff" sys="ears" phase={0.1} />
}

function CochleaAudioZapLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const sound = useStore((s) => s.sound)
  const coch = part === 'ears' && sub === 'cochlea'
  const zaps = part === 'brain' && sub === 'zaps'
  const earBrain = part === 'ears' && sub === 'brain'
  if (!coch && !zaps && !earBrain && !sound) return null
  const audio = [V(-0.33, 2.84, -0.05), V(-0.2, 2.9, -0.04), V(-0.1, 2.95, -0.05), V(0.08, 3.0, 0.0)]
  const spd = sound ? 0.55 + life.soundRipple * 0.4 : 0.32
  return <Pulses poly={audio} count={sound || coch ? 6 : 4} speed={spd} size={0.012} color="#fff36b" sys="nerves" phase={0.15} />
}

function FaceTouchSensoryLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const face = part === 'skin' && sub === 'face'
  const sensory = part === 'brain' && sub === 'sensory'
  const touch = part === 'skin' && sub === 'touch'
  if (!face && !sensory && !touch) return null
  const cheek = [V(-0.24, 2.78, 0.34), V(-0.12, 2.86, 0.2), V(-0.06, 2.94, 0.08)]
  return <Pulses poly={cheek} count={face ? 5 : 3} speed={0.34} size={0.011} color="#ffc9a8" sys="dermis" phase={0.2} />
}

function TonsilLymphGateLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const tonsil = part === 'mouth' && sub === 'tonsils'
  const lymph = part === 'blood' && sub === 'lymph'
  const enamel = part === 'mouth' && sub === 'enamel'
  if (!tonsil && !lymph && !enamel) return null
  const gate = [V(0.06, 2.6, 0.36), V(0.04, 2.58, 0.3), V(0.02, 2.55, 0.22)]
  return <Pulses poly={gate} count={tonsil || lymph ? 5 : 4} speed={0.26} size={0.012} color="#69db7c" sys="immune" phase={0.12} />
}

function EarCanalTubes() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#b8f2ff', { opacity: 0.7, emissiveIntensity: 0.45 }), [])
  const canalTap = insideTap('ears', 'ears', undefined, 'canal')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'canal' || sub === 'outer' || sub === 'drum')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.5 + life.soundRipple * 0.35 : 0.2
    mat.userData.mult = on ? 1 : 0.4
  })

  return (
    <group ref={root}>
      {([-1, 1] as const).map((side) => (
        <mesh
          key={side}
          position={[side * 0.39, 2.805, 0.02]}
          rotation={[0, side * 0.5, 0]}
          scale={[0.018, 0.012, 0.035]}
          material={mat}
          onClick={canalTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <capsuleGeometry args={[1, 0.8, 4, 8]} />
        </mesh>
      ))}
      <CanalDrumWaveLink />
    </group>
  )
}

function FaceTouchSpots() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('dermis', '#ffc9a8', { emissiveIntensity: 0.35 }), [])
  const faceTap = insideTap('dermis', 'skin', undefined, 'face')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'skin' && (sub === 'face' || sub === 'touch')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.45 + 0.1 * Math.sin(life.t * 2.5) : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  const spots: [number, number, number][] = [
    [-0.24, 2.78, 0.34],
    [0.24, 2.78, 0.34],
    [0, 2.82, 0.36],
  ]

  return (
    <group ref={root}>
      {spots.map((pos, i) => (
        <mesh key={i} position={pos} scale={0.012} material={mat} onClick={faceTap} onPointerOver={hover} onPointerOut={unhover}>
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
      <FaceTouchSensoryLink />
    </group>
  )
}

function EnamelTonsilNest() {
  const root = useRef<THREE.Group>(null!)
  const enamelMat = useMemo(() => sysMat('mouth', '#f8f0ff', { emissiveIntensity: 0.4 }), [])
  const tonsilMat = useMemo(() => sysMat('immune', '#69db7c', { emissiveIntensity: 0.45 }), [])
  const enamelTap = insideTap('mouth', 'mouth', undefined, 'enamel')
  const tonsilTap = insideTap('mouth', 'mouth', undefined, 'tonsils')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const gingTap = insideTap('mouth', 'mouth', undefined, 'gingiva')
  const gingMat = useMemo(() => sysMat('mouth', '#ff8fab', { emissiveIntensity: 0.42 }), [])
  const on = part === 'mouth' && (sub === 'enamel' || sub === 'tonsils' || sub === 'teeth' || sub === 'gingiva' || sub === 'periodontal' || sub === 'dentin' || sub === 'denttubules' || sub === 'pulp' || sub === 'odontoblast' || sub === 'predentin' || sub === 'mineralfront' || sub === 'hapcrystal' || sub === 'fluorapat' || sub === 'remin' || sub === 'salivamin' || sub === 'enamelpell' || sub === 'plaque' || sub === 'plaqueacid' || sub === 'whitespot' || sub === 'enamelpore' || sub === 'porefluid' || sub === 'caion' || sub === 'phosphate' || sub === 'apatite' || sub === 'lattice' || sub === 'fluseed' || sub === 'caf2' || sub === 'frelease' || sub === 'acidbuf' || sub === 'phguard' || sub === 'reminlock' || sub === 'chalkheal' || sub === 'enamelshine' || sub === 'hardface' || sub === 'acidresist' || sub === 'fluorarmor' || sub === 'plaqueblock' || sub === 'sugarguard' || sub === 'mealguard' || sub === 'biteguard' || sub === 'chewshield' || sub === 'grindpad' || sub === 'forceface' || sub === 'bitebrace' || sub === 'axisring' || sub === 'biteaxis' || sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    enamelMat.userData.mult = on ? 1 : 0.35
    tonsilMat.userData.mult = on ? 1 : 0.3
    gingMat.userData.mult = on ? 1 : 0.32
  })

  return (
    <group ref={root}>
      {([-0.04, 0.04] as const).map((x) => (
        <group key={x}>
          <mesh position={[x, 2.68, 0.42]} scale={0.01} material={enamelMat} onClick={enamelTap} onPointerOver={hover} onPointerOut={unhover}>
            <boxGeometry args={[1, 0.6, 0.5]} />
          </mesh>
          <mesh position={[x, 2.675, 0.415]} scale={[0.014, 0.005, 0.012]} material={gingMat} onClick={gingTap} onPointerOver={hover} onPointerOut={unhover}>
            <torusGeometry args={[1, 0.22, 6, 12]} />
          </mesh>
        </group>
      ))}
      {([-0.06, 0.06] as const).map((x) => (
        <mesh key={'t' + x} position={[x, 2.6, 0.35]} scale={0.011} material={tonsilMat} onClick={tonsilTap} onPointerOver={hover} onPointerOut={unhover}>
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
      <TonsilLymphGateLink />
      <GingivaEnamelCuffLink />
    </group>
  )
}

function TrigeminalFaceJawLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const tri = part === 'nerves' && sub === 'trigeminal'
  const face = part === 'skin' && sub === 'face'
  const jaw = part === 'bones' && sub === 'jaw'
  const chew = part === 'mouth' && sub === 'chew'
  if (!tri && !face && !jaw && !chew) return null
  const vFork = [V(0.06, 2.92, 0.02), V(0.12, 2.86, 0.14), V(0.2, 2.78, 0.32)]
  const vJaw = [V(0.06, 2.92, 0.02), V(0.04, 2.72, 0.28), V(0, 2.62, 0.38)]
  return (
    <>
      <Pulses poly={vFork} count={tri || face ? 5 : 3} speed={0.36} size={0.012} color="#fff36b" sys="nerves" phase={0.1} />
      <Pulses poly={vJaw} count={tri || jaw || chew ? 5 : 3} speed={0.32} size={0.011} color="#fff0c0" sys="skull" phase={0.35} />
    </>
  )
}

function FoveaChiasmPinLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const fov = part === 'eye' && sub === 'fovea'
  const lens = part === 'eye' && sub === 'lens'
  const chiasm = part === 'eye' && sub === 'chiasm'
  const flash = useStore((s) => s.flash)
  if (!fov && !lens && !chiasm && !flash) return null
  const pin = [V(0.13, 2.83, 0.35), V(0.1, 2.86, 0.2), V(0.06, 2.88, 0.1)]
  return <Pulses poly={pin} count={fov || flash ? 6 : 4} speed={flash ? 0.65 : 0.38} size={0.011} color="#ffe066" sys="eyeIn" phase={0.12} />
}

function CerebellumVestibuleCoachLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const cere = part === 'brain' && sub === 'cerebellum'
  const bal = part === 'brain' && sub === 'balance'
  const vest = part === 'ears' && sub === 'vestibule'
  if (!cere && !bal && !vest) return null
  const coach = [V(0.08, 2.86, -0.14), V(0.04, 2.88, -0.08), V(-0.28, 2.87, -0.06)]
  const wobble = life.excite > 0.3 ? 0.6 : 0.38
  return <Pulses poly={coach} count={cere || bal ? 6 : 4} speed={wobble} size={0.012} color="#b197fc" sys="brain" phase={0.15} />
}

function FoveaRetinaPin() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('eyeIn', '#ffe066', { emissiveIntensity: 0.65 }), [])
  const fovTap = insideTap('eyeIn', 'eye', undefined, 'fovea')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const flash = useStore((s) => s.flash)
  const on = part === 'eye' && (sub === 'fovea' || sub === 'lens' || sub === 'retina' || !sub)

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.emissiveIntensity = flash ? 0.9 : on ? 0.7 + 0.2 * Math.sin(life.t * 3) : 0.25
    mat.userData.mult = on || flash ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.12, 2.83, 0.34]}>
      <mesh scale={0.014} material={mat} onClick={fovTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 10, 8]} />
      </mesh>
      <FoveaChiasmPinLink />
    </group>
  )
}

function CerebellumHeadPortalMesh() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#b197fc', { emissiveIntensity: 0.45 }), [])
  const cereTap = insideTap('brain', 'brain', undefined, 'cerebellum')
  const balTap = insideTap('brain', 'brain', undefined, 'balance')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'cerebellum' || sub === 'balance' || sub === 'sensory')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    const wobble = on ? Math.sin(life.t * 4) * 0.08 : 0
    root.current.rotation.z = wobble
    mat.emissiveIntensity = on ? 0.55 + Math.abs(wobble) * 2 : 0.18
  })

  return (
    <group ref={root} position={[0.08, 2.86, -0.12]}>
      <mesh scale={0.032} material={mat} onClick={cereTap} onPointerOver={hover} onPointerOut={unhover}>
        <icosahedronGeometry args={[1, 0]} />
      </mesh>
      <mesh position={[-0.04, 0.02, 0.05]} scale={0.02} material={mat} onClick={balTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
      <CerebellumVestibuleCoachLink />
    </group>
  )
}

function PalateSealAirLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const palate = part === 'mouth' && sub === 'palate'
  const taste = part === 'mouth' && sub === 'taste'
  const sin = part === 'lungs' && sub === 'sinuses'
  if (!palate && !taste && !sin) return null
  const seal = [V(0, 2.7, 0.36), V(0.02, 2.68, 0.34), V(0.04, 2.66, 0.42)]
  return <Pulses poly={seal} count={palate || taste ? 5 : 3} speed={0.22 + life.breath * 0.12} size={0.011} color="#f8f0ff" sys="mouth" phase={0.18} />
}

function SwallowBolusGutLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const swallow = part === 'mouth' && sub === 'swallow'
  const chew = part === 'mouth' && sub === 'chew'
  const stomach = part === 'tummy' && sub === 'stomach'
  const tonsil = part === 'mouth' && sub === 'tonsils'
  if (!swallow && !chew && !stomach && !tonsil) return null
  const drop = [V(0.04, 2.62, 0.38), V(0.06, 2.48, 0.28), V(0.08, 2.28, 0.22), V(0.12, 1.88, 0.28)]
  const spd = 0.24 + life.chew * 0.35 + (swallow ? 0.1 : 0)
  return (
    <>
      <Pulses poly={drop} count={swallow || stomach ? 6 : 4} speed={spd} size={0.012} color="#ffc43d" sys="gut" phase={0.1} />
      <Pulses poly={drop} count={swallow ? 4 : 3} speed={spd * 0.85} size={0.01} color="#ffa8a8" sys="mouth" phase={0.35} />
    </>
  )
}

function OculomotorOrbitSteerLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const oculo = part === 'nerves' && sub === 'oculomotor'
  const pupil = part === 'eye' && (sub === 'pupil' || sub === 'lens' || sub === 'fovea')
  const reflex = part === 'nerves' && sub === 'reflex'
  if (!oculo && !pupil && !reflex) return null
  const steerL = [V(0.1, 2.86, 0.18), V(-0.1, 2.84, 0.38), V(-0.13, 2.83, 0.4)]
  const steerR = [V(0.1, 2.86, 0.18), V(0.12, 2.84, 0.38), V(0.13, 2.83, 0.4)]
  const spd = life.blink > 0.3 ? 0.55 : 0.36
  return (
    <>
      <Pulses poly={steerL} count={oculo || pupil ? 5 : 4} speed={spd} size={0.011} color="#ffd43b" sys="nerves" phase={0.1} />
      <Pulses poly={steerR} count={oculo || pupil ? 5 : 4} speed={spd} size={0.011} color="#ffd43b" sys="nerves" phase={0.25} />
    </>
  )
}

function TastePalateSwallowNest() {
  const root = useRef<THREE.Group>(null!)
  const tasteMat = useMemo(() => sysMat('mouth', '#ff8fab', { emissiveIntensity: 0.5 }), [])
  const palateMat = useMemo(() => sysMat('mouth', '#f8f0ff', { emissiveIntensity: 0.35 }), [])
  const throatMat = useMemo(() => sysMat('gut', '#ffc43d', { emissiveIntensity: 0.42 }), [])
  const tasteTap = insideTap('mouth', 'mouth', undefined, 'taste')
  const palateTap = insideTap('mouth', 'mouth', undefined, 'palate')
  const swallowTap = insideTap('mouth', 'mouth', undefined, 'swallow')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'taste' || sub === 'palate' || sub === 'swallow' || sub === 'tongue')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    tasteMat.emissiveIntensity = on ? 0.55 + 0.15 * Math.sin(life.t * 3) : 0.2
    palateMat.emissiveIntensity = on ? 0.4 : 0.15
    throatMat.emissiveIntensity = sub === 'swallow' || life.chew > 0.45 ? 0.55 : 0.2
    tasteMat.userData.mult = on ? 1 : 0.35
  })

  const papillae: [number, number, number][] = [
    [-0.03, 2.65, 0.44],
    [0.02, 2.64, 0.45],
    [0.06, 2.63, 0.43],
  ]

  return (
    <group ref={root}>
      {papillae.map((pos, i) => (
        <mesh key={i} position={pos} scale={0.011} material={tasteMat} onClick={tasteTap} onPointerOver={hover} onPointerOut={unhover}>
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
      <mesh position={[0, 2.7, 0.35]} scale={[0.14, 0.035, 0.08]} material={palateMat} onClick={palateTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <mesh position={[0.03, 2.57, 0.34]} scale={0.016} material={throatMat} onClick={swallowTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 10, 8]} />
      </mesh>
      <PalateSealAirLink />
      <SwallowBolusGutLink />
    </group>
  )
}

function OculomotorOrbitRingHub() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('nerves', '#ffd43b', { emissiveIntensity: 0.45 }), [])
  const oculoTap = insideTap('nerves', 'nerves', undefined, 'oculomotor')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'nerves' && sub === 'oculomotor'

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    root.current.rotation.y = Math.sin(life.t * 0.8) * 0.12
    mat.emissiveIntensity = on ? 0.6 + 0.15 * Math.sin(life.t * 4) : 0.2
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.1, 2.85, 0.26]}>
      <mesh scale={0.028} material={mat} onClick={oculoTap} onPointerOver={hover} onPointerOut={unhover}>
        <torusGeometry args={[1, 0.22, 8, 16]} />
      </mesh>
      <OculomotorOrbitSteerLink />
    </group>
  )
}

function JawHingeNest() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('skull', '#fff0c0', { emissiveIntensity: 0.35 }), [])
  const jawTap = insideTap('skull', 'bones', undefined, 'jaw')
  const chewTap = insideTap('mouth', 'mouth', undefined, 'chew')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = (part === 'bones' && (sub === 'jaw' || sub === 'skull')) || (part === 'mouth' && (sub === 'chew' || sub === 'teeth'))

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    const c = on ? life.chew : life.chew * 0.2
    root.current.rotation.x = c * 0.18
    root.current.position.y = -c * 0.02
    mat.emissiveIntensity = on ? 0.42 + c * 0.2 : 0.14
    mat.userData.mult = on ? 1 : 0.4
  })

  return (
    <group ref={root} position={[0, 2.64, 0.4]}>
      <mesh scale={[0.09, 0.025, 0.05]} material={mat} onClick={jawTap} onPointerOver={hover} onPointerOut={unhover}>
        <torusGeometry args={[1, 0.22, 8, 16, Math.PI]} />
      </mesh>
      <mesh position={[0, -0.02, 0]} scale={[0.04, 0.015, 0.03]} material={mat} onClick={chewTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <TrigeminalFaceJawLink />
    </group>
  )
}

function TrigeminalForkHub() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('nerves', '#fff36b', { emissiveIntensity: 0.55 }), [])
  const triTap = insideTap('nerves', 'nerves', undefined, 'trigeminal')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'nerves' && (sub === 'trigeminal' || sub === 'myelin' || sub === 'reflex')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.emissiveIntensity = on ? 0.65 + 0.15 * Math.sin(life.t * 4) : 0.2
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.08, 2.9, 0.06]}>
      <mesh scale={0.026} material={mat} onClick={triTap} onPointerOver={hover} onPointerOut={unhover}>
        <octahedronGeometry args={[1, 0]} />
      </mesh>
      <TrigeminalFaceJawLink />
    </group>
  )
}

function CranialStemHub() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('nerves', '#fff36b', { emissiveIntensity: 0.5 }), [])
  const pitMat = useMemo(() => sysMat('hormones', '#da77f2', { emissiveIntensity: 0.45 }), [])
  const earBrainTap = insideTap('nerves', 'ears', undefined, 'brain')
  const pitTap = insideTap('hormones', 'hormones', undefined, 'pituitary')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on =
    (part === 'ears' && sub === 'brain') ||
    (part === 'hormones' && sub === 'pituitary') ||
    (part === 'brain' && sub === 'sensory')

  useFrame(() => {
    root.current.visible = world.peel > 0.42
    mat.emissiveIntensity = on ? 0.62 + 0.18 * Math.sin(life.t * 3) : 0.22
    pitMat.emissiveIntensity = on ? 0.55 : 0.18
  })

  return (
    <group ref={root} position={[0, 2.93, -0.05]}>
      <mesh scale={0.028} material={mat} onClick={earBrainTap} onPointerOver={hover} onPointerOut={unhover}>
        <icosahedronGeometry args={[1, 0]} />
      </mesh>
      <mesh position={[0.04, -0.03, 0.04]} scale={0.022} material={pitMat} onClick={pitTap} onPointerOver={hover} onPointerOut={unhover}>
        <icosahedronGeometry args={[1, 0]} />
      </mesh>
      <PituitaryHeadStemLink />
    </group>
  )
}

function LacrimalDuctDripLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const lac = part === 'eye' && (sub === 'lacrimal' || sub === 'tears')
  const facial = part === 'nerves' && sub === 'facial'
  if (!lac && !facial) return null
  const duct = [V(0.16, 2.87, 0.36), V(0.08, 2.85, 0.37), V(-0.1, 2.84, 0.36)]
  const spd = life.blink > 0.32 ? 0.48 : 0.28
  return <Pulses poly={duct} count={lac || facial ? 5 : 3} speed={spd} size={0.011} color="#74c0fc" sys="eyeOut" phase={0.14} />
}

function LacrimalGlandNest() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('eyeOut', '#63e6be', { emissiveIntensity: 0.45 }), [])
  const lacTap = insideTap('eyeOut', 'eye', undefined, 'lacrimal')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'eye' && (sub === 'lacrimal' || sub === 'tears' || sub === 'cornea')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.55 + 0.12 * Math.sin(life.t * 2.5) : 0.18
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.16, 2.87, 0.34]}>
      <mesh scale={0.022} material={mat} onClick={lacTap} onPointerOver={hover} onPointerOut={unhover}>
        <icosahedronGeometry args={[1, 0]} />
      </mesh>
      <LacrimalDuctDripLink />
    </group>
  )
}

function EpiglottisLidFlipLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const epig = part === 'mouth' && sub === 'epiglottis'
  const swallow = part === 'mouth' && sub === 'swallow'
  const air = part === 'lungs' && sub === 'airways'
  if (!epig && !swallow && !air) return null
  const lid = [V(0, 2.58, 0.32), V(0.02, 2.54, 0.24), V(0.04, 2.48, 0.18)]
  const spd = life.chew > 0.4 ? 0.42 : 0.24
  return <Pulses poly={lid} count={epig || swallow ? 5 : 3} speed={spd} size={0.012} color="#ff8fab" sys="air" phase={0.1} />
}

function EpiglottisFlapNest() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('mouth', '#ff8fab', { emissiveIntensity: 0.4 }), [])
  const epigTap = insideTap('mouth', 'mouth', undefined, 'epiglottis')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'epiglottis' || sub === 'swallow' || sub === 'tonsils')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    const flip = on && life.chew > 0.35 ? -0.55 : -0.25
    root.current.rotation.x = flip + Math.sin(life.t * 2) * 0.04
    mat.emissiveIntensity = on ? 0.5 : 0.16
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0, 2.58, 0.32]}>
      <mesh scale={[0.06, 0.035, 0.02]} material={mat} onClick={epigTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <EpiglottisLidFlipLink />
    </group>
  )
}

function FacialSmileCheekLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const facial = part === 'nerves' && sub === 'facial'
  const face = part === 'skin' && sub === 'face'
  const taste = part === 'mouth' && sub === 'taste'
  if (!facial && !face && !taste) return null
  const smile = [V(0.08, 2.88, 0.14), V(0.2, 2.8, 0.34), V(0.04, 2.64, 0.42)]
  return <Pulses poly={smile} count={facial || face ? 5 : 4} speed={0.34} size={0.011} color="#ffa8c8" sys="nerves" phase={0.12} />
}

function FacialSmileArcHub() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('nerves', '#ff8fab', { emissiveIntensity: 0.45 }), [])
  const facialTap = insideTap('nerves', 'nerves', undefined, 'facial')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'nerves' && (sub === 'facial' || sub === 'trigeminal')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.emissiveIntensity = on ? 0.58 + 0.1 * Math.sin(life.t * 3) : 0.2
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.08, 2.87, 0.18]}>
      <mesh scale={0.024} material={mat} onClick={facialTap} onPointerOver={hover} onPointerOut={unhover}>
        <torusGeometry args={[1, 0.18, 6, 12, Math.PI * 0.65]} />
      </mesh>
      <FacialSmileCheekLink />
    </group>
  )
}

function ThalamusRelayScentLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const thal = part === 'brain' && sub === 'thalamus'
  const sensory = part === 'brain' && sub === 'sensory'
  const smell = part === 'lungs' && sub === 'smell'
  const chiasm = part === 'eye' && sub === 'chiasm'
  if (!thal && !sensory && !smell && !chiasm) return null
  const relay = [V(0.04, 2.9, 0.08), V(0.06, 2.94, 0.1), V(0.08, 2.98, 0.06)]
  return (
    <>
      <Pulses poly={relay} count={thal || sensory ? 6 : 4} speed={0.36} size={0.012} color="#ffe066" sys="brain" phase={0.1} />
      <Pulses poly={relay} count={chiasm || thal ? 5 : 3} speed={0.32} size={0.011} color="#ff9ecf" sys="eyeIn" phase={0.35} />
    </>
  )
}

function ThalamusSwitchboardHub() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#ffe066', { emissiveIntensity: 0.5 }), [])
  const thalTap = insideTap('brain', 'brain', undefined, 'thalamus')
  const sensoryTap = insideTap('brain', 'brain', undefined, 'sensory')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'thalamus' || sub === 'sensory' || sub === 'hemispheres')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.emissiveIntensity = on ? 0.62 + 0.15 * Math.sin(life.t * 4) : 0.18
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.04, 2.9, 0.06]}>
      <mesh scale={0.026} material={mat} onClick={thalTap} onPointerOver={hover} onPointerOut={unhover}>
        <dodecahedronGeometry args={[1, 0]} />
      </mesh>
      <mesh position={[0.03, 0.04, 0.02]} scale={0.018} material={mat} onClick={sensoryTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
      <ThalamusRelayScentLink />
    </group>
  )
}

function CarotidThalamusPulseLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const carotid = part === 'blood' && sub === 'carotid'
  const art = part === 'blood' && sub === 'arteries'
  const thal = part === 'brain' && sub === 'thalamus'
  const heart = part === 'heart' && (sub === 'ventricles' || !sub)
  if (!carotid && !art && !thal && !heart) return null
  const neck = [V(0.12, 2.56, 0.22), V(0.08, 2.72, 0.18), V(0.06, 2.88, 0.1), V(0.04, 2.92, 0.06)]
  const spd = 0.28 + life.vent * 0.45
  return <Pulses poly={neck} count={carotid || thal ? 6 : 4} speed={spd} size={0.012} color="#ff6b6b" sys="vessels" phase={0.08} />
}

function JugularDrainFlashLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const jug = part === 'blood' && sub === 'jugular'
  const veins = part === 'blood' && sub === 'veins'
  const car = part === 'blood' && sub === 'carotid'
  if (!jug && !veins && !car) return null
  const drain = [V(-0.1, 2.55, 0.18), V(-0.06, 2.68, 0.14), V(-0.02, 2.82, 0.08), V(0.04, 2.92, 0.04)]
  const spd = 0.22 + life.breath * 0.28
  return <Pulses poly={drain} count={jug || veins ? 5 : 3} speed={spd} size={0.011} color="#74c0fc" sys="vessels" phase={0.22} />
}

function JugularNeckTubes() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('vessels', '#74c0fc', { emissiveIntensity: 0.38 }), [])
  const jugTap = insideTap('vessels', 'blood', undefined, 'jugular')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'blood' && (sub === 'jugular' || sub === 'veins' || sub === 'carotid')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.48 + life.breath * 0.25 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root}>
      {([-1, 1] as const).map((side) => (
        <mesh
          key={side}
          position={[side * 0.08, 2.54, 0.2]}
          rotation={[0.25, side * 0.12, 0]}
          scale={[0.012, 0.012, 0.048]}
          material={mat}
          onClick={jugTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <capsuleGeometry args={[1, 0.55, 4, 8]} />
        </mesh>
      ))}
      <JugularDrainFlashLink />
    </group>
  )
}

function LarynxHumBreezeLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const lary = part === 'lungs' && sub === 'larynx'
  const folds = part === 'lungs' && sub === 'vocalfolds'
  const air = part === 'lungs' && sub === 'airways'
  const epig = part === 'mouth' && sub === 'epiglottis'
  if (!lary && !folds && !air && !epig) return null
  const hum = [V(0, 2.54, 0.28), V(0.02, 2.48, 0.2), V(0.04, 2.38, 0.14)]
  const spd = 0.18 + life.breath * 0.35
  return <Pulses poly={hum} count={lary || folds || air ? 5 : 3} speed={spd} size={0.012} color="#ffa8c8" sys="air" phase={0.1} />
}

function LarynxVoiceRingNest() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('air', '#ffa8c8', { emissiveIntensity: 0.4 }), [])
  const laryTap = insideTap('air', 'lungs', undefined, 'larynx')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'larynx' || sub === 'vocalfolds' || sub === 'airways')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    const hum = on ? Math.sin(life.t * 12) * 0.02 : 0
    root.current.scale.set(1 + hum, 1 + hum * 0.5, 1)
    mat.emissiveIntensity = on ? 0.52 + life.breath * 0.3 : 0.16
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0, 2.54, 0.28]}>
      <mesh scale={0.032} material={mat} onClick={laryTap} onPointerOver={hover} onPointerOut={unhover}>
        <torusGeometry args={[1, 0.2, 8, 16]} />
      </mesh>
      <LarynxHumBreezeLink />
    </group>
  )
}

function EustachianEarPopLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const eus = part === 'ears' && sub === 'eustachian'
  const swallow = part === 'mouth' && sub === 'swallow'
  const oss = part === 'ears' && sub === 'ossicles'
  if (!eus && !swallow && !oss) return null
  const vent = [V(-0.32, 2.78, 0.08), V(-0.2, 2.7, 0.18), V(-0.08, 2.62, 0.3), V(-0.05, 2.58, 0.34)]
  const spd = life.chew > 0.3 || swallow ? 0.4 : 0.24
  return <Pulses poly={vent} count={eus || swallow ? 5 : 3} speed={spd} size={0.011} color="#96f2d7" sys="ears" phase={0.15} />
}

function EustachianVentTubes() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#96f2d7', { opacity: 0.75, emissiveIntensity: 0.42 }), [])
  const eusTap = insideTap('ears', 'ears', undefined, 'eustachian')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'eustachian' || sub === 'ossicles' || sub === 'drum')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.55 : 0.18
    mat.userData.mult = on ? 1 : 0.4
  })

  return (
    <group ref={root}>
      {([-1, 1] as const).map((side) => (
        <mesh
          key={side}
          position={[side * 0.3, 2.76, 0.1]}
          rotation={[0.2, side * 0.35, side * 0.15]}
          scale={[0.01, 0.01, 0.04]}
          material={mat}
          onClick={eusTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <capsuleGeometry args={[1, 0.7, 4, 8]} />
        </mesh>
      ))}
      <EustachianEarPopLink />
    </group>
  )
}

function MeibomianOilSlickLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const mei = part === 'eye' && sub === 'meibomian'
  const tears = part === 'eye' && (sub === 'tears' || sub === 'lacrimal')
  if (!mei && !tears) return null
  const slick = [V(0.11, 2.845, 0.4), V(0.04, 2.845, 0.42), V(-0.05, 2.845, 0.4)]
  return <Pulses poly={slick} count={mei || tears ? 4 : 3} speed={life.blink > 0.3 ? 0.45 : 0.25} size={0.01} color="#fab005" sys="eyeOut" phase={0.1} />
}

function MeibomianLashBeads() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('eyeOut', '#fab005', { emissiveIntensity: 0.42 }), [])
  const meiTap = insideTap('eyeOut', 'eye', undefined, 'meibomian')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'eye' && (sub === 'meibomian' || sub === 'tears' || sub === 'cornea')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.5 + 0.1 * Math.sin(life.t * 2) : 0.16
    mat.userData.mult = on ? 1 : 0.35
  })

  const beads: [number, number, number][] = [
    [-0.1, 2.845, 0.4],
    [0, 2.846, 0.41],
    [0.1, 2.845, 0.4],
  ]

  return (
    <group ref={root}>
      {beads.map((pos, i) => (
        <mesh key={i} position={pos} scale={0.008} material={mat} onClick={meiTap} onPointerOver={hover} onPointerOut={unhover}>
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
      <MeibomianOilSlickLink />
    </group>
  )
}

function HypoglossalTongueSteerLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const hypo = part === 'nerves' && sub === 'hypoglossal'
  const tongue = part === 'mouth' && (sub === 'tongue' || sub === 'swallow' || sub === 'taste')
  const chew = part === 'mouth' && sub === 'chew'
  if (!hypo && !tongue && !chew) return null
  const steer = [V(0.06, 2.88, 0.1), V(0.05, 2.74, 0.28), V(0.04, 2.64, 0.42)]
  const spd = 0.3 + life.chew * 0.35
  return <Pulses poly={steer} count={hypo || chew ? 5 : 4} speed={spd} size={0.011} color="#ffd43b" sys="nerves" phase={0.12} />
}

function HypoglossalTongueRootHub() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('nerves', '#ffe066', { emissiveIntensity: 0.5 }), [])
  const hypoTap = insideTap('nerves', 'nerves', undefined, 'hypoglossal')
  const tongueTap = insideTap('mouth', 'mouth', undefined, 'tongue')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'nerves' && sub === 'hypoglossal'

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.emissiveIntensity = on ? 0.62 : 0.2
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.04, 2.65, 0.4]}>
      <mesh scale={0.02} material={mat} onClick={hypoTap} onPointerOver={hover} onPointerOut={unhover}>
        <coneGeometry args={[1, 1.4, 6]} />
      </mesh>
      <mesh position={[0, -0.03, 0.02]} scale={0.014} material={mat} onClick={tongueTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
      <HypoglossalTongueSteerLink />
    </group>
  )
}

function CarotidNeckTubes() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('vessels', '#ff6b6b', { emissiveIntensity: 0.42 }), [])
  const carTap = insideTap('vessels', 'blood', undefined, 'carotid')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'blood' && (sub === 'carotid' || sub === 'arteries')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    const pulse = on ? 1 + life.vent * 0.12 : 1
    root.current.scale.setScalar(pulse)
    mat.emissiveIntensity = on ? 0.5 + life.vent * 0.35 : 0.16
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root}>
      {([-1, 1] as const).map((side) => (
        <mesh
          key={side}
          position={[side * 0.12, 2.56, 0.22]}
          rotation={[0.35, side * 0.15, 0]}
          scale={[0.014, 0.014, 0.055]}
          material={mat}
          onClick={carTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <capsuleGeometry args={[1, 0.6, 4, 8]} />
        </mesh>
      ))}
      <CarotidThalamusPulseLink />
    </group>
  )
}

function ScleraWhiteGuardLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const scl = part === 'eye' && sub === 'sclera'
  const cable = part === 'eye' && sub === 'opticnerve'
  if (!scl && !cable) return null
  const guard = [V(0.14, 2.84, 0.4), V(0.1, 2.85, 0.28), V(0.06, 2.86, 0.18)]
  return <Pulses poly={guard} count={scl || cable ? 4 : 3} speed={0.3} size={0.01} color="#f8f9fa" sys="eyeOut" phase={0.1} />
}

function ScleraWhiteRing() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('eyeOut', '#f8f9fa', { emissiveIntensity: 0.28 }), [])
  const sclTap = insideTap('eyeOut', 'eye', undefined, 'sclera')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'eye' && (sub === 'sclera' || sub === 'cornea' || !sub)

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.38 : 0.12
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.14, 2.84, 0.38]}>
      <mesh rotation={[0, 0, 0]} scale={0.055} material={mat} onClick={sclTap} onPointerOver={hover} onPointerOut={unhover}>
        <torusGeometry args={[1, 0.12, 8, 20]} />
      </mesh>
      <ScleraWhiteGuardLink />
    </group>
  )
}

function CiliaryAqueousDripLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const cil = part === 'eye' && sub === 'ciliary'
  const lens = part === 'eye' && sub === 'lens'
  const flash = useStore((s) => s.flash)
  if (!cil && !lens && !flash) return null
  const drip = [V(0.11, 2.855, 0.36), V(0.1, 2.85, 0.38), V(0.09, 2.84, 0.4)]
  return <Pulses poly={drip} count={cil || flash ? 5 : 3} speed={0.28} size={0.01} color="#63e6be" sys="eyeIn" phase={0.12} />
}

function CiliaryAqueousCrown() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('eyeIn', '#63e6be', { emissiveIntensity: 0.42 }), [])
  const cilTap = insideTap('eyeIn', 'eye', undefined, 'ciliary')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'eye' && (sub === 'ciliary' || sub === 'lens' || sub === 'pupil')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.emissiveIntensity = on ? 0.52 + 0.1 * Math.sin(life.t * 3) : 0.16
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.11, 2.855, 0.35]}>
      <mesh scale={0.028} material={mat} onClick={cilTap} onPointerOver={hover} onPointerOut={unhover}>
        <torusGeometry args={[1, 0.2, 6, 14]} />
      </mesh>
      <CiliaryAqueousDripLink />
    </group>
  )
}

function MastoidHoneyVentLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const mast = part === 'ears' && sub === 'mastoid'
  const eus = part === 'ears' && sub === 'eustachian'
  if (!mast && !eus) return null
  const honey = [V(-0.42, 2.78, -0.08), V(-0.36, 2.8, -0.02), V(-0.3, 2.76, 0.1)]
  return <Pulses poly={honey} count={mast || eus ? 4 : 3} speed={0.24} size={0.011} color="#e9ecef" sys="air" phase={0.15} />
}

function MastoidHoneycombBumps() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('skull', '#e9ecef', { emissiveIntensity: 0.32 }), [])
  const mastTap = insideTap('skull', 'ears', undefined, 'mastoid')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'mastoid' || sub === 'outer')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.42 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[-0.42, 2.78, -0.06]}>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0.02 * i, 0.015 * i, -0.01 * i]} scale={0.01 + i * 0.002} material={mat} onClick={mastTap} onPointerOver={hover} onPointerOut={unhover}>
          <sphereGeometry args={[1, 6, 5]} />
        </mesh>
      ))}
      <MastoidHoneyVentLink />
    </group>
  )
}

function AccessoryShrugNeckLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const acc = part === 'nerves' && sub === 'accessory'
  const stem = part === 'brain' && sub === 'brainstem'
  const muscles = part === 'muscles' && !sub
  if (!acc && !stem && !muscles) return null
  const shrug = [V(0.05, 2.88, -0.02), V(0.12, 2.78, 0.18), V(0.18, 2.62, 0.22)]
  const spd = life.excite > 0.35 ? 0.48 : 0.3
  return <Pulses poly={shrug} count={acc ? 5 : 3} speed={spd} size={0.011} color="#ced4da" sys="nerves" phase={0.1} />
}

function AccessoryShrugZipHub() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('nerves', '#ced4da', { emissiveIntensity: 0.45 }), [])
  const accTap = insideTap('nerves', 'nerves', undefined, 'accessory')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'nerves' && (sub === 'accessory' || sub === 'signals')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.emissiveIntensity = on ? 0.58 : 0.18
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.05, 2.88, -0.02]}>
      <mesh scale={0.022} material={mat} onClick={accTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1.6]} />
      </mesh>
      <AccessoryShrugNeckLink />
    </group>
  )
}

function BrainstemStemSplitLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const stem = part === 'brain' && sub === 'brainstem'
  const reflex = part === 'nerves' && sub === 'reflex'
  const spinal = part === 'nerves' && sub === 'spinal'
  if (!stem && !reflex && !spinal) return null
  const split = [V(0, 2.91, -0.02), V(0, 2.75, -0.04), V(0, 2.45, -0.02)]
  return <Pulses poly={split} count={stem || spinal ? 6 : 4} speed={0.32} size={0.012} color="#e9ecef" sys="nerves" phase={0.08} />
}

function BrainstemTrunkHub() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#d0bfff', { emissiveIntensity: 0.42 }), [])
  const stemTap = insideTap('brain', 'brain', undefined, 'brainstem')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'brainstem' || sub === 'midbrain' || sub === 'pons' || sub === 'medulla' || sub === 'sensory')

  useFrame(() => {
    root.current.visible = world.peel > 0.42
    mat.emissiveIntensity = on ? 0.55 + 0.12 * Math.sin(life.t * 2.5) : 0.16
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0, 2.91, -0.02]}>
      <mesh scale={[0.02, 0.055, 0.02]} material={mat} onClick={stemTap} onPointerOver={hover} onPointerOut={unhover}>
        <cylinderGeometry args={[1, 1, 1, 10]} />
      </mesh>
      <BrainstemStemSplitLink />
    </group>
  )
}

function WillisRingSurgeLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const willis = part === 'blood' && sub === 'willis'
  const car = part === 'blood' && sub === 'carotid'
  const thal = part === 'brain' && sub === 'thalamus'
  if (!willis && !car && !thal) return null
  const ring = [V(0.06, 2.86, 0.08), V(0.04, 2.9, 0.06), V(0, 2.92, 0.04), V(-0.04, 2.9, 0.06)]
  const spd = 0.28 + life.vent * 0.4
  return <Pulses poly={ring} count={willis || car ? 6 : 4} speed={spd} size={0.011} color="#ff6b6b" sys="vessels" phase={0.1} />
}

function CircleWillisBrainRing() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('vessels', '#ff6b6b', { opacity: 0.85, emissiveIntensity: 0.4 }), [])
  const willTap = insideTap('vessels', 'blood', undefined, 'willis')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'blood' && (sub === 'willis' || sub === 'carotid')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    root.current.rotation.y += 0.004
    mat.emissiveIntensity = on ? 0.52 + life.vent * 0.3 : 0.16
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.06, 2.86, 0.06]}>
      <mesh rotation={[0.35, 0, 0]} scale={0.038} material={mat} onClick={willTap} onPointerOver={hover} onPointerOut={unhover}>
        <torusGeometry args={[1, 0.16, 8, 18]} />
      </mesh>
      <WillisRingSurgeLink />
    </group>
  )
}

function BuccinatorCheekSqueezeLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const bucc = part === 'mouth' && sub === 'buccinator'
  const chew = part === 'mouth' && sub === 'chew'
  const face = part === 'skin' && sub === 'face'
  if (!bucc && !chew && !face) return null
  const squeeze = [V(0.18, 2.72, 0.36), V(0.1, 2.68, 0.4), V(0.04, 2.64, 0.42)]
  const spd = 0.3 + life.chew * 0.4
  return <Pulses poly={squeeze} count={bucc || chew ? 5 : 3} speed={spd} size={0.011} color="#ffa8c2" sys="muscles" phase={0.1} />
}

function BuccinatorCheekBand() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('muscles', '#ffa8c2', { emissiveIntensity: 0.38 }), [])
  const buccTap = insideTap('mouth', 'mouth', undefined, 'buccinator')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'buccinator' || sub === 'chew')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    const pinch = on && life.chew > 0.2 ? 1.08 : 1
    root.current.scale.set(pinch, 1, 1)
    mat.emissiveIntensity = on ? 0.48 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.18, 2.72, 0.34]}>
      <mesh scale={[0.04, 0.02, 0.03]} material={mat} onClick={buccTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <BuccinatorCheekSqueezeLink />
    </group>
  )
}

function IrisFlarePupilLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const iris = part === 'eye' && (sub === 'iris' || sub === 'pupil')
  const flash = useStore((s) => s.flash)
  if (!iris && !flash) return null
  const flare = [V(0.16, 2.85, 0.39), V(0.15, 2.85, 0.41), V(0.14, 2.84, 0.4)]
  return <Pulses poly={flare} count={iris || flash ? 5 : 3} speed={flash ? 0.55 : 0.3} size={0.01} color="#9775fa" sys="eyeIn" phase={0.1} />
}

function IrisRingDonut() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('eyeIn', '#9775fa', { emissiveIntensity: 0.45 }), [])
  const irisTap = insideTap('eyeIn', 'eye', undefined, 'iris')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const flash = useStore((s) => s.flash)
  const on = part === 'eye' && (sub === 'iris' || sub === 'pupil' || sub === 'lens')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    const pinch = flash ? 0.85 : on ? 0.92 + 0.04 * Math.sin(life.t * 4) : 1
    root.current.scale.setScalar(pinch)
    mat.emissiveIntensity = on || flash ? 0.6 : 0.18
    mat.userData.mult = on || flash ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.15, 2.85, 0.39]}>
      <mesh scale={0.032} material={mat} onClick={irisTap} onPointerOver={hover} onPointerOut={unhover}>
        <torusGeometry args={[1, 0.22, 8, 20]} />
      </mesh>
      <IrisFlarePupilLink />
    </group>
  )
}

function StapediusSnapClampLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const stap = part === 'ears' && sub === 'stapedius'
  const oss = part === 'ears' && sub === 'ossicles'
  if (!stap && !oss) return null
  const clamp = [V(-0.35, 2.81, -0.03), V(-0.34, 2.82, -0.04)]
  const spd = 0.35 + life.soundRipple * 0.55
  return <Pulses poly={clamp} count={stap ? 4 : 3} speed={spd} size={0.009} color="#ff6b6b" sys="muscles" phase={0.1} />
}

function StapediusSnapClamp() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('muscles', '#ff6b6b', { emissiveIntensity: 0.42 }), [])
  const stapTap = insideTap('muscles', 'ears', undefined, 'stapedius')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'stapedius' || sub === 'ossicles')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.55 + life.soundRipple * 0.35 : 0.16
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[-0.35, 2.81, -0.03]}>
      <mesh scale={0.012} material={mat} onClick={stapTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 0.4, 0.6]} />
      </mesh>
      <StapediusSnapClampLink />
    </group>
  )
}

function TrochlearTiltSteerLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const troch = part === 'nerves' && sub === 'trochlear'
  const oculo = part === 'nerves' && sub === 'oculomotor'
  if (!troch && !oculo) return null
  const tilt = [V(0.13, 2.87, 0.26), V(-0.1, 2.85, 0.38)]
  return <Pulses poly={tilt} count={troch || oculo ? 4 : 3} speed={0.34} size={0.01} color="#ffd43b" sys="nerves" phase={0.15} />
}

function TrochlearTiltZipHub() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('nerves', '#ffd43b', { emissiveIntensity: 0.45 }), [])
  const trochTap = insideTap('nerves', 'nerves', undefined, 'trochlear')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'nerves' && (sub === 'trochlear' || sub === 'oculomotor')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.emissiveIntensity = on ? 0.58 : 0.18
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.13, 2.87, 0.24]}>
      <mesh scale={0.018} material={mat} onClick={trochTap} onPointerOver={hover} onPointerOut={unhover}>
        <coneGeometry args={[1, 1.2, 5]} />
      </mesh>
      <TrochlearTiltSteerLink />
    </group>
  )
}

function CorpusBridgeBandLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const corpus = part === 'brain' && sub === 'corpus'
  const hemi = part === 'brain' && sub === 'hemispheres'
  const chiasm = part === 'eye' && sub === 'chiasm'
  if (!corpus && !hemi && !chiasm) return null
  const band = [V(0.02, 2.96, 0.05), V(0.06, 2.94, 0.08), V(0.08, 2.92, 0.06)]
  return <Pulses poly={band} count={corpus || hemi ? 5 : 3} speed={0.32} size={0.011} color="#f8f9fa" sys="nerves" phase={0.1} />
}

function CorpusCallosumBridgeBand() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('nerves', '#f8f9fa', { emissiveIntensity: 0.38 }), [])
  const corpusTap = insideTap('brain', 'brain', undefined, 'corpus')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'corpus' || sub === 'hemispheres')

  useFrame(() => {
    root.current.visible = world.peel > 0.42
    mat.emissiveIntensity = on ? 0.5 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.02, 2.96, 0.04]}>
      <mesh rotation={[0.35, 0, 0]} scale={[0.1, 0.02, 0.04]} material={mat} onClick={corpusTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <CorpusBridgeBandLink />
    </group>
  )
}

function CribriformSniffSieveLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const crib = part === 'lungs' && sub === 'cribriform'
  const smell = part === 'lungs' && sub === 'smell'
  if (!crib && !smell) return null
  const sieve = [V(0.02, 2.79, 0.2), V(0.04, 2.86, 0.14), V(0.06, 2.94, 0.08)]
  return <Pulses poly={sieve} count={crib || smell ? 5 : 3} speed={0.28 + life.breath * 0.2} size={0.011} color="#fff3bf" sys="nerves" phase={0.12} />
}

function CribriformScentSieve() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('skull', '#dee2e6', { emissiveIntensity: 0.32 }), [])
  const cribTap = insideTap('skull', 'lungs', undefined, 'cribriform')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'cribriform' || sub === 'smell')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.emissiveIntensity = on ? 0.45 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.02, 2.79, 0.18]}>
      <mesh scale={[0.08, 0.02, 0.05]} material={mat} onClick={cribTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <CribriformSniffSieveLink />
    </group>
  )
}

function ForamenStemDoorLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const foramen = part === 'bones' && sub === 'foramen'
  const stem = part === 'brain' && sub === 'brainstem'
  const spine = part === 'bones' && sub === 'spine'
  if (!foramen && !stem && !spine) return null
  const door = [V(0, 2.87, -0.07), V(0, 2.72, -0.05), V(0, 2.45, -0.02)]
  return <Pulses poly={door} count={foramen || stem ? 5 : 3} speed={0.28} size={0.012} color="#e9ecef" sys="spine" phase={0.08} />
}

function ForamenMagnumNeckDoor() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('skull', '#e9ecef', { emissiveIntensity: 0.35 }), [])
  const forTap = insideTap('skull', 'bones', undefined, 'foramen')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'bones' && (sub === 'foramen' || sub === 'skull' || sub === 'spine')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.emissiveIntensity = on ? 0.48 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0, 2.87, -0.07]}>
      <mesh scale={[0.05, 0.03, 0.04]} material={mat} onClick={forTap} onPointerOver={hover} onPointerOut={unhover}>
        <cylinderGeometry args={[1, 1, 0.6, 12]} />
      </mesh>
      <ForamenStemDoorLink />
    </group>
  )
}

function TemporalisClenchJawLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const temp = part === 'mouth' && sub === 'temporalis'
  const chew = part === 'mouth' && sub === 'chew'
  const jaw = part === 'bones' && sub === 'jaw'
  if (!temp && !chew && !jaw) return null
  const clench = [V(0.2, 2.86, 0.18), V(0.1, 2.72, 0.32), V(0, 2.64, 0.38)]
  const spd = 0.3 + life.chew * 0.4
  return <Pulses poly={clench} count={temp || chew ? 5 : 3} speed={spd} size={0.011} color="#ff6b6b" sys="muscles" phase={0.1} />
}

function TemporalisTempleFan() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('muscles', '#ff6b6b', { emissiveIntensity: 0.4 }), [])
  const tempTap = insideTap('muscles', 'mouth', undefined, 'temporalis')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'temporalis' || sub === 'chew')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.52 + life.chew * 0.25 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.2, 2.86, 0.16]}>
      <mesh scale={[0.035, 0.05, 0.02]} rotation={[0, -0.3, 0.2]} material={mat} onClick={tempTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <TemporalisClenchJawLink />
    </group>
  )
}

function ChordaFrontTasteLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const chorda = part === 'mouth' && sub === 'chorda'
  const facial = part === 'nerves' && sub === 'facial'
  const taste = part === 'mouth' && sub === 'taste'
  if (!chorda && !facial && !taste) return null
  const string = [V(-0.34, 2.805, -0.01), V(-0.2, 2.78, 0.2), V(0.05, 2.66, 0.42)]
  return <Pulses poly={string} count={chorda || taste ? 5 : 3} speed={0.32} size={0.01} color="#ffa8c8" sys="nerves" phase={0.14} />
}

function ChordaTympaniTasteString() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('nerves', '#ffa8c8', { opacity: 0.9, emissiveIntensity: 0.4 }), [])
  const chordaTap = insideTap('nerves', 'mouth', undefined, 'chorda')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'chorda' || sub === 'taste')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.5 : 0.16
    mat.userData.mult = on ? 1 : 0.4
  })

  return (
    <group ref={root}>
      <mesh
        position={[-0.34, 2.805, -0.01]}
        rotation={[0.2, 0.4, 0.1]}
        scale={[0.008, 0.008, 0.035]}
        material={mat}
        onClick={chordaTap}
        onPointerOver={hover}
        onPointerOut={unhover}
      >
        <capsuleGeometry args={[1, 0.8, 4, 8]} />
      </mesh>
      <ChordaFrontTasteLink />
    </group>
  )
}

function TearBeads() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('eyeOut', '#74c0fc', { opacity: 0.85, emissiveIntensity: 0.4 }), [])
  const tearTap = insideTap('eyeOut', 'eye', undefined, 'tears')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'eye' && (sub === 'tears' || sub === 'cornea' || sub === 'pupil' || sub === 'lacrimal')
  const blink = life.blink > 0.35

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? (blink ? 0.65 : 0.42) : 0.15
    mat.userData.mult = on ? 1 : 0.4
  })

  return (
    <group ref={root}>
      {([-0.11, 0.11] as const).map((x) => (
        <mesh key={x} position={[x, 2.84, 0.36]} scale={blink && on ? 0.014 : 0.01} material={mat} onClick={tearTap} onPointerOver={hover} onPointerOut={unhover}>
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
      <LacrimalDuctDripLink />
    </group>
  )
}

function MasseterBiteJawLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const mass = part === 'mouth' && sub === 'masseter'
  const chew = part === 'mouth' && sub === 'chew'
  const tensor = part === 'ears' && sub === 'tensortympani'
  if (!mass && !chew && !tensor) return null
  const bite = [V(0.22, 2.7, 0.34), V(0.12, 2.66, 0.38), V(0, 2.64, 0.4)]
  return <Pulses poly={bite} count={mass || chew ? 5 : 3} speed={0.3 + life.chew * 0.4} size={0.011} color="#ff6b6b" sys="muscles" phase={0.1} />
}

function MasseterBiteBlock() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('muscles', '#ff6b6b', { emissiveIntensity: 0.42 }), [])
  const massTap = insideTap('muscles', 'mouth', undefined, 'masseter')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'masseter' || sub === 'chew' || sub === 'temporalis')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.55 + life.chew * 0.3 : 0.16
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.22, 2.7, 0.32]}>
      <mesh scale={[0.028, 0.04, 0.02]} material={mat} onClick={massTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <MasseterBiteJawLink />
    </group>
  )
}

function TensorDrumTugLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const tensor = part === 'ears' && sub === 'tensortympani'
  const drum = part === 'ears' && sub === 'drum'
  const chew = part === 'mouth' && sub === 'chew'
  if (!tensor && !drum && !chew) return null
  const tug = [V(-0.36, 2.8, 0.0), V(-0.37, 2.8, 0.02)]
  return <Pulses poly={tug} count={tensor || chew ? 4 : 3} speed={0.32 + life.chew * 0.25} size={0.01} color="#ffa94d" sys="muscles" phase={0.12} />
}

function TensorTympaniDrumTug() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('muscles', '#ffa94d', { emissiveIntensity: 0.4 }), [])
  const tensorTap = insideTap('muscles', 'ears', undefined, 'tensortympani')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'tensortympani' || sub === 'ossicles' || sub === 'drum')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.52 + life.chew * 0.2 : 0.16
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[-0.36, 2.8, 0.0]}>
      <mesh scale={0.014} material={mat} onClick={tensorTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 0.5, 0.8]} />
      </mesh>
      <TensorDrumTugLink />
    </group>
  )
}

function AbducensSideSteerLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const ab = part === 'nerves' && sub === 'abducens'
  const oculo = part === 'nerves' && sub === 'oculomotor'
  if (!ab && !oculo) return null
  const side = [V(0.14, 2.86, 0.28), V(0.16, 2.85, 0.4)]
  return <Pulses poly={side} count={ab ? 4 : 3} speed={0.34} size={0.01} color="#74c0fc" sys="nerves" phase={0.15} />
}

function AbducensSideSteerZip() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('nerves', '#74c0fc', { emissiveIntensity: 0.45 }), [])
  const abTap = insideTap('nerves', 'nerves', undefined, 'abducens')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'nerves' && (sub === 'abducens' || sub === 'oculomotor' || sub === 'trochlear')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.emissiveIntensity = on ? 0.58 : 0.18
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.14, 2.86, 0.26]}>
      <mesh scale={0.018} material={mat} onClick={abTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
      <AbducensSideSteerLink />
    </group>
  )
}

function EthmoidHiveDripLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const eth = part === 'lungs' && sub === 'ethmoid'
  const sin = part === 'lungs' && sub === 'sinuses'
  if (!eth && !sin) return null
  const drip = [V(0.04, 2.77, 0.26), V(0.02, 2.74, 0.32)]
  return <Pulses poly={drip} count={eth || sin ? 4 : 3} speed={0.22 + life.breath * 0.18} size={0.011} color="#fab005" sys="air" phase={0.1} />
}

function EthmoidHoneycombNest() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('air', '#fab005', { emissiveIntensity: 0.38 }), [])
  const ethTap = insideTap('air', 'lungs', undefined, 'ethmoid')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'ethmoid' || sub === 'sinuses')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.48 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.04, 2.77, 0.24]}>
      <mesh scale={0.022} material={mat} onClick={ethTap} onPointerOver={hover} onPointerOut={unhover}>
        <dodecahedronGeometry args={[1, 0]} />
      </mesh>
      <EthmoidHiveDripLink />
    </group>
  )
}

function ZygomaticCheekBridgeNest() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('skull', '#f8f0c8', { emissiveIntensity: 0.35 }), [])
  const zygTap = insideTap('skull', 'bones', undefined, 'zygomatic')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'bones' && (sub === 'zygomatic' || sub === 'skull' || sub === 'jaw')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.45 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root}>
      {([-1, 1] as const).map((side) => (
        <mesh
          key={side}
          position={[side * 0.22, 2.8, 0.14]}
          rotation={[0, side * 0.25, side * 0.15]}
          scale={[0.055, 0.012, 0.02]}
          material={mat}
          onClick={zygTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
    </group>
  )
}

function ScmNeckTurnLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const scm = part === 'mouth' && sub === 'scm'
  const acc = part === 'nerves' && sub === 'accessory'
  const car = part === 'blood' && sub === 'carotid'
  if (!scm && !acc && !car) return null
  const turn = [V(0.1, 2.57, 0.2), V(0.14, 2.62, 0.24), V(0.16, 2.72, 0.22)]
  return <Pulses poly={turn} count={scm || acc ? 5 : 3} speed={0.3} size={0.011} color="#adb5bd" sys="muscles" phase={0.1} />
}

function ScmNeckCordMesh() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('muscles', '#adb5bd', { emissiveIntensity: 0.38 }), [])
  const scmTap = insideTap('muscles', 'mouth', undefined, 'scm')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && sub === 'scm'

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.5 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root}>
      {([-1, 1] as const).map((side) => (
        <mesh
          key={side}
          position={[side * 0.1, 2.57, 0.2]}
          rotation={[0.4, side * 0.2, side * 0.25]}
          scale={[0.012, 0.012, 0.05]}
          material={mat}
          onClick={scmTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <capsuleGeometry args={[1, 0.6, 4, 8]} />
        </mesh>
      ))}
      <ScmNeckTurnLink />
    </group>
  )
}

function OlfactoryScentHighwayLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const olf = part === 'brain' && sub === 'olfactorytract'
  const smell = part === 'lungs' && sub === 'smell'
  const mem = part === 'brain' && sub === 'memory'
  if (!olf && !smell && !mem) return null
  const hwy = [V(0.06, 2.94, 0.12), V(0.08, 2.98, 0.08), V(-0.2, 3.02, 0.1)]
  return <Pulses poly={hwy} count={olf || smell ? 5 : 3} speed={0.3 + life.breath * 0.25} size={0.012} color="#fff3bf" sys="brain" phase={0.1} />
}

function OlfactoryTractHighway() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#fff3bf', { emissiveIntensity: 0.42 }), [])
  const olfTap = insideTap('brain', 'brain', undefined, 'olfactorytract')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'olfactorytract' || sub === 'memory' || sub === 'sensory')

  useFrame(() => {
    root.current.visible = world.peel > 0.42
    mat.emissiveIntensity = on ? 0.55 : 0.16
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.06, 2.94, 0.1]}>
      <mesh scale={[0.045, 0.01, 0.02]} rotation={[0, 0.3, 0]} material={mat} onClick={olfTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <OlfactoryScentHighwayLink />
    </group>
  )
}

function VitreousGelFloatLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const vit = part === 'eye' && sub === 'vitreous'
  const lens = part === 'eye' && sub === 'lens'
  if (!vit && !lens) return null
  const float = [V(0.13, 2.84, 0.34), V(0.11, 2.84, 0.36)]
  return <Pulses poly={float} count={3} speed={0.14} size={0.009} color="#e9ecef" sys="eyeIn" phase={0.2} />
}

function VitreousGelGlobe() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('eyeIn', '#e9ecef', {
        opacity: 0.15,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.25,
      }),
    [],
  )
  const vitTap = insideTap('eyeIn', 'eye', undefined, 'vitreous')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'eye' && (sub === 'vitreous' || sub === 'sclera' || sub === 'retina')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.opacity = on ? 0.22 : 0.1
    mat.emissiveIntensity = on ? 0.32 : 0.12
    mat.userData.mult = on ? 1 : 0.4
  })

  return (
    <group ref={root} position={[0.13, 2.84, 0.34]}>
      <mesh scale={0.048} material={mat} onClick={vitTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 12, 10]} />
      </mesh>
      <VitreousGelFloatLink />
    </group>
  )
}

function NasolacrimalDuctSipLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const naso = part === 'eye' && sub === 'nasolacrimal'
  const tears = part === 'eye' && sub === 'tears'
  const smell = part === 'lungs' && sub === 'smell'
  if (!naso && !tears && !smell) return null
  const sip = [V(0.08, 2.845, 0.35), V(0.04, 2.82, 0.34), V(0, 2.78, 0.32)]
  return <Pulses poly={sip} count={naso || tears ? 5 : 3} speed={0.26 + life.blink * 0.2} size={0.01} color="#74c0fc" sys="eyeOut" phase={0.1} />
}

function NasolacrimalDuctSip() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('eyeOut', '#74c0fc', { emissiveIntensity: 0.4 }), [])
  const nasoTap = insideTap('eyeOut', 'eye', undefined, 'nasolacrimal')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'eye' && (sub === 'nasolacrimal' || sub === 'tears' || sub === 'lacrimal')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.52 + life.blink * 0.25 : 0.16
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.08, 2.845, 0.33]}>
      <mesh scale={[0.008, 0.008, 0.03]} rotation={[0.3, 0.2, 0]} material={mat} onClick={nasoTap} onPointerOver={hover} onPointerOut={unhover}>
        <capsuleGeometry args={[1, 0.5, 4, 8]} />
      </mesh>
      <NasolacrimalDuctSipLink />
    </group>
  )
}

function ParotidGlossoSquirtLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const par = part === 'mouth' && sub === 'parotid'
  const gloss = part === 'nerves' && sub === 'glossopharyngeal'
  const glands = part === 'mouth' && sub === 'glands'
  if (!par && !gloss && !glands) return null
  const squirt = [V(-0.44, 2.76, 0.14), V(-0.2, 2.74, 0.28), V(0, 2.72, 0.36)]
  return <Pulses poly={squirt} count={par || gloss ? 5 : 3} speed={0.28 + life.chew * 0.2} size={0.011} color="#ffd43b" sys="mouth" phase={0.12} />
}

function ParotidCheekSquirtNest() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('mouth', '#ffd43b', { emissiveIntensity: 0.42 }), [])
  const parTap = insideTap('mouth', 'mouth', undefined, 'parotid')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'parotid' || sub === 'glands' || sub === 'saliva')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.55 + life.chew * 0.15 : 0.16
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root}>
      {([-1, 1] as const).map((side) => (
        <mesh
          key={side}
          position={[side * 0.44, 2.76, 0.14]}
          scale={0.022}
          material={mat}
          onClick={parTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 10, 8]} />
        </mesh>
      ))}
      <ParotidGlossoSquirtLink />
    </group>
  )
}

function MalleusHammerAmpLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const mal = part === 'ears' && sub === 'malleus'
  const tensor = part === 'ears' && sub === 'tensortympani'
  const drum = part === 'ears' && sub === 'drum'
  if (!mal && !tensor && !drum) return null
  const amp = [V(-0.37, 2.805, -0.025), V(-0.38, 2.8, 0.02)]
  return <Pulses poly={amp} count={mal || drum ? 4 : 3} speed={0.34 + life.soundRipple * 0.4} size={0.01} color="#ffc9a0" sys="ears" phase={0.1} />
}

function MalleusHammerBead() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#ffc9a0', { emissiveIntensity: 0.45 }), [])
  const malTap = insideTap('ears', 'ears', undefined, 'malleus')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'malleus' || sub === 'ossicles' || sub === 'tensortympani')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    const wiggle = on ? 0.1 + life.soundRipple * 0.2 : 0.02
    mat.emissiveIntensity = on ? 0.5 + wiggle * Math.sin(life.t * 14) : 0.16
    mat.userData.mult = on ? 1 : 0.4
  })

  return (
    <group ref={root}>
      {([-1, 1] as const).map((side) => (
        <mesh
          key={side}
          position={[side * 0.37, 2.805, -0.025]}
          scale={0.016}
          material={mat}
          onClick={malTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 10, 8]} />
        </mesh>
      ))}
      <MalleusHammerAmpLink />
    </group>
  )
}

function StapesOvalStirrupLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const stap = part === 'ears' && sub === 'stapes'
  const oval = part === 'ears' && sub === 'ovalwindow'
  const stapMus = part === 'ears' && sub === 'stapedius'
  if (!stap && !oval && !stapMus) return null
  const tap = [V(-0.332, 2.824, -0.048), V(-0.33, 2.83, -0.04)]
  return <Pulses poly={tap} count={stap || oval ? 5 : 3} speed={0.36 + life.soundRipple * 0.45} size={0.009} color="#ffc078" sys="ears" phase={0.14} />
}

function StapesStirrupTap() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#ffc078', { emissiveIntensity: 0.48 }), [])
  const stapTap = insideTap('ears', 'ears', undefined, 'stapes')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'stapes' || sub === 'ovalwindow' || sub === 'stapedius')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.emissiveIntensity = on ? 0.58 + life.soundRipple * 0.3 : 0.18
    mat.userData.mult = on ? 1 : 0.4
  })

  return (
    <group ref={root}>
      {([-1, 1] as const).map((side) => (
        <mesh
          key={side}
          position={[side * 0.332, 2.824, -0.048]}
          scale={[0.01, 0.01, 0.018]}
          material={mat}
          onClick={stapTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
      <StapesOvalStirrupLink />
    </group>
  )
}

function IncusAnvilChainLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const inc = part === 'ears' && sub === 'incus'
  const mal = part === 'ears' && sub === 'malleus'
  const oss = part === 'ears' && sub === 'ossicles'
  if (!inc && !mal && !oss) return null
  const chain = [V(-0.37, 2.805, -0.025), V(-0.35, 2.812, -0.038), V(-0.332, 2.824, -0.048)]
  return <Pulses poly={chain} count={inc || oss ? 5 : 3} speed={0.35 + life.soundRipple * 0.4} size={0.01} color="#e5995c" sys="ears" phase={0.11} />
}

function IncusAnvilLinkBead() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#e5995c', { emissiveIntensity: 0.44 }), [])
  const incTap = insideTap('ears', 'ears', undefined, 'incus')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'incus' || sub === 'ossicles' || sub === 'malleus')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    const wiggle = on ? 0.08 + life.soundRipple * 0.18 : 0.02
    mat.emissiveIntensity = on ? 0.52 + wiggle * Math.sin(life.t * 13) : 0.16
    mat.userData.mult = on ? 1 : 0.4
  })

  return (
    <group ref={root}>
      {([-1, 1] as const).map((side) => (
        <mesh
          key={side}
          position={[side * 0.35, 2.812, -0.038]}
          scale={0.014}
          material={mat}
          onClick={incTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 10, 8]} />
        </mesh>
      ))}
      <IncusAnvilChainLink />
    </group>
  )
}

function SubmandibularJawDripLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const subm = part === 'mouth' && sub === 'submandibular'
  const saliva = part === 'mouth' && sub === 'saliva'
  const par = part === 'mouth' && sub === 'parotid'
  if (!subm && !saliva && !par) return null
  const drip = [V(0.08, 2.6, 0.34), V(0.06, 2.62, 0.4), V(0.04, 2.64, 0.42)]
  return <Pulses poly={drip} count={subm || saliva ? 5 : 3} speed={0.26 + life.chew * 0.22} size={0.011} color="#63e6be" sys="mouth" phase={0.1} />
}

function SubmandibularJawDripNest() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('mouth', '#63e6be', { emissiveIntensity: 0.4 }), [])
  const submTap = insideTap('mouth', 'mouth', undefined, 'submandibular')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'submandibular' || sub === 'saliva' || sub === 'glands')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.52 + life.chew * 0.15 : 0.16
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root}>
      {([-1, 1] as const).map((side) => (
        <mesh
          key={side}
          position={[side * 0.08, 2.6, 0.34]}
          scale={0.018}
          material={mat}
          onClick={submTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 10, 8]} />
        </mesh>
      ))}
      <SubmandibularJawDripLink />
    </group>
  )
}

function FrontalBrowHazeLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const front = part === 'lungs' && sub === 'frontal'
  const sin = part === 'lungs' && sub === 'sinuses'
  const eth = part === 'lungs' && sub === 'ethmoid'
  if (!front && !sin && !eth) return null
  const haze = [V(0.06, 2.85, 0.24), V(0.04, 2.82, 0.3), V(0.02, 2.78, 0.32)]
  return <Pulses poly={haze} count={front || sin ? 4 : 3} speed={0.16 + life.breath * 0.2} size={0.011} color="#a5d8ff" sys="air" phase={0.12} />
}

function FrontalSinusBrowVault() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('air', '#a5d8ff', { opacity: 0.35, transparent: true, depthWrite: false, emissiveIntensity: 0.35 }), [])
  const frontTap = insideTap('air', 'lungs', undefined, 'frontal')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'frontal' || sub === 'sinuses' || sub === 'ethmoid')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.opacity = on ? 0.42 : 0.2
    mat.emissiveIntensity = on ? 0.48 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root}>
      {([-1, 1] as const).map((side) => (
        <mesh
          key={side}
          position={[side * 0.06, 2.85, 0.24]}
          scale={[0.04, 0.02, 0.03]}
          material={mat}
          onClick={frontTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
      <FrontalBrowHazeLink />
    </group>
  )
}

function AqueousChamberDripLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const aq = part === 'eye' && sub === 'aqueous'
  const cil = part === 'eye' && sub === 'ciliary'
  const lens = part === 'eye' && sub === 'lens'
  if (!aq && !cil && !lens) return null
  const drip = [V(0.12, 2.852, 0.37), V(0.14, 2.85, 0.39)]
  return <Pulses poly={drip} count={aq || cil ? 4 : 3} speed={0.22} size={0.009} color="#66d9e8" sys="eyeIn" phase={0.15} />
}

function AqueousChamberDrip() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('eyeIn', '#66d9e8', {
        opacity: 0.2,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.32,
      }),
    [],
  )
  const aqTap = insideTap('eyeIn', 'eye', undefined, 'aqueous')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'eye' && (sub === 'aqueous' || sub === 'ciliary' || sub === 'cornea')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.opacity = on ? 0.28 : 0.12
    mat.emissiveIntensity = on ? 0.42 : 0.14
    mat.userData.mult = on ? 1 : 0.4
  })

  return (
    <group ref={root} position={[0.12, 2.85, 0.36]}>
      <mesh scale={[0.035, 0.025, 0.04]} material={mat} onClick={aqTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 10, 8]} />
      </mesh>
      <AqueousChamberDripLink />
    </group>
  )
}

function SublingualFloorBeadLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const subl = part === 'mouth' && sub === 'sublingual'
  const taste = part === 'mouth' && sub === 'taste'
  const saliva = part === 'mouth' && sub === 'saliva'
  if (!subl && !taste && !saliva) return null
  const bead = [V(0.02, 2.63, 0.42), V(0.04, 2.64, 0.44)]
  return <Pulses poly={bead} count={subl || taste ? 4 : 3} speed={0.26 + life.chew * 0.2} size={0.01} color="#ffa8c8" sys="mouth" phase={0.1} />
}

function SublingualFloorBeadNest() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('mouth', '#ffa8c8', { emissiveIntensity: 0.4 }), [])
  const sublTap = insideTap('mouth', 'mouth', undefined, 'sublingual')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'sublingual' || sub === 'taste' || sub === 'saliva')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.52 + life.chew * 0.12 : 0.16
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.02, 2.63, 0.4]}>
      <mesh scale={0.016} material={mat} onClick={sublTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 10, 8]} />
      </mesh>
      <SublingualFloorBeadLink />
    </group>
  )
}

function OlfactoryBulbSparkLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const bulb = part === 'brain' && sub === 'olfactorybulb'
  const tract = part === 'brain' && sub === 'olfactorytract'
  const smell = part === 'lungs' && sub === 'smell'
  if (!bulb && !tract && !smell) return null
  const spark = [V(0.04, 2.93, 0.14), V(0.02, 2.79, 0.2), V(0, 2.74, 0.32)]
  return <Pulses poly={spark} count={bulb || smell ? 5 : 3} speed={0.3 + life.breath * 0.25} size={0.012} color="#ffe066" sys="brain" phase={0.1} />
}

function OlfactoryBulbSparkNest() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#ffe066', { emissiveIntensity: 0.45 }), [])
  const bulbTap = insideTap('brain', 'brain', undefined, 'olfactorybulb')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'olfactorybulb' || sub === 'olfactorytract' || sub === 'memory')

  useFrame(() => {
    root.current.visible = world.peel > 0.42
    mat.emissiveIntensity = on ? 0.58 + life.breath * 0.2 : 0.16
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.04, 2.93, 0.12]}>
      <mesh scale={0.026} material={mat} onClick={bulbTap} onPointerOver={hover} onPointerOut={unhover}>
        <icosahedronGeometry args={[1, 0]} />
      </mesh>
      <OlfactoryBulbSparkLink />
    </group>
  )
}

function CerumenWaxGuardLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const wax = part === 'ears' && sub === 'cerumen'
  const canal = part === 'ears' && sub === 'canal'
  const outer = part === 'ears' && sub === 'outer'
  if (!wax && !canal && !outer) return null
  const guard = [V(-0.39, 2.802, 0.01), V(-0.385, 2.8, -0.01)]
  return <Pulses poly={guard} count={wax || canal ? 4 : 3} speed={0.28} size={0.009} color="#d9480f" sys="ears" phase={0.12} />
}

function CerumenWaxGuardBeads() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#d9480f', { emissiveIntensity: 0.38 }), [])
  const waxTap = insideTap('ears', 'ears', undefined, 'cerumen')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'cerumen' || sub === 'canal' || sub === 'outer')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.48 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root}>
      {([-1, 1] as const).map((side) => (
        <group key={side}>
          {[0, 1, 2].map((i) => (
            <mesh
              key={i}
              position={[side * (0.38 + i * 0.008), 2.802 - i * 0.004, 0.02 - i * 0.01]}
              scale={0.007 + i * 0.002}
              material={mat}
              onClick={waxTap}
              onPointerOver={hover}
              onPointerOut={unhover}
            >
              <sphereGeometry args={[1, 8, 6]} />
            </mesh>
          ))}
        </group>
      ))}
      <CerumenWaxGuardLink />
    </group>
  )
}

function MaxillaryCheekVaultLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const max = part === 'lungs' && sub === 'maxillary'
  const sin = part === 'lungs' && sub === 'sinuses'
  const front = part === 'lungs' && sub === 'frontal'
  if (!max && !sin && !front) return null
  const vault = [V(0.1, 2.76, 0.3), V(0.06, 2.78, 0.32)]
  return <Pulses poly={vault} count={max || sin ? 4 : 3} speed={0.18 + life.breath * 0.16} size={0.011} color="#38d9a9" sys="air" phase={0.1} />
}

function MaxillarySinusCheekVault() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('air', '#38d9a9', {
        opacity: 0.32,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.36,
      }),
    [],
  )
  const maxTap = insideTap('air', 'lungs', undefined, 'maxillary')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'maxillary' || sub === 'sinuses' || sub === 'ethmoid')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.opacity = on ? 0.4 : 0.18
    mat.emissiveIntensity = on ? 0.46 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root}>
      {([-1, 1] as const).map((side) => (
        <mesh
          key={side}
          position={[side * 0.1, 2.76, 0.3]}
          scale={[0.045, 0.028, 0.035]}
          material={mat}
          onClick={maxTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
      <MaxillaryCheekVaultLink />
    </group>
  )
}

function PinnaAuricleCurlLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const pin = part === 'ears' && sub === 'pinna'
  const outer = part === 'ears' && sub === 'outer'
  const canal = part === 'ears' && sub === 'canal'
  if (!pin && !outer && !canal) return null
  const curl = [V(0.4, 2.8, 0.02), V(0.39, 2.805, 0.02)]
  return <Pulses poly={curl} count={pin || outer ? 4 : 3} speed={0.32 + life.soundRipple * 0.3} size={0.01} color="#ffc9de" sys="ears" phase={0.1} />
}

function PinnaAuricleCurlNest() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#ffc9de', { emissiveIntensity: 0.42 }), [])
  const pinTap = insideTap('ears', 'ears', undefined, 'pinna')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'pinna' || sub === 'outer' || sub === 'canal')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.52 + life.soundRipple * 0.2 : 0.16
    mat.userData.mult = on ? 1 : 0.4
  })

  return (
    <group ref={root}>
      {([-1, 1] as const).map((side) => (
        <mesh
          key={side}
          position={[side * 0.4, 2.8, 0.02]}
          rotation={[0, side * 0.35, side * 0.1]}
          scale={[0.03, 0.045, 0.012]}
          material={mat}
          onClick={pinTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
      <PinnaAuricleCurlLink />
    </group>
  )
}

function ChoroidVeinCoatLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const chor = part === 'eye' && sub === 'choroid'
  const ret = part === 'eye' && sub === 'retina'
  const scl = part === 'eye' && sub === 'sclera'
  if (!chor && !ret && !scl) return null
  const coat = [V(0.15, 2.84, 0.32), V(0.13, 2.84, 0.34)]
  return <Pulses poly={coat} count={chor || ret ? 4 : 3} speed={0.24} size={0.009} color="#c92a2a" sys="vessels" phase={0.12} />
}

function ChoroidVeinCoatLayer() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('vessels', '#c92a2a', {
        opacity: 0.25,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.35,
      }),
    [],
  )
  const chorTap = insideTap('vessels', 'eye', undefined, 'choroid')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'eye' && (sub === 'choroid' || sub === 'retina' || sub === 'sclera')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.opacity = on ? 0.32 : 0.14
    mat.emissiveIntensity = on ? 0.45 : 0.14
    mat.userData.mult = on ? 1 : 0.4
  })

  return (
    <group ref={root} position={[0.14, 2.84, 0.33]}>
      <mesh scale={0.046} material={mat} onClick={chorTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 12, 10]} />
      </mesh>
      <ChoroidVeinCoatLink />
    </group>
  )
}

function SphenoidSkullCaveLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const sph = part === 'lungs' && sub === 'sphenoid'
  const pit = part === 'hormones' && sub === 'pituitary'
  const crib = part === 'lungs' && sub === 'cribriform'
  if (!sph && !pit && !crib) return null
  const cave = [V(0.02, 2.82, 0.16), V(0.04, 2.9, 0.08)]
  return <Pulses poly={cave} count={sph || pit ? 5 : 3} speed={0.2 + life.breath * 0.18} size={0.011} color="#9775fa" sys="air" phase={0.14} />
}

function SphenoidSinusSkullCave() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('air', '#9775fa', {
        opacity: 0.34,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.38,
      }),
    [],
  )
  const sphTap = insideTap('air', 'lungs', undefined, 'sphenoid')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'sphenoid' || sub === 'sinuses' || sub === 'cribriform')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.opacity = on ? 0.42 : 0.18
    mat.emissiveIntensity = on ? 0.48 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.02, 2.82, 0.14]}>
      <mesh scale={[0.05, 0.03, 0.04]} material={mat} onClick={sphTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <SphenoidSkullCaveLink />
    </group>
  )
}

function HyoidSwallowFloatLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const hy = part === 'bones' && sub === 'hyoid'
  const sw = part === 'mouth' && sub === 'swallow'
  const lar = part === 'lungs' && sub === 'larynx'
  if (!hy && !sw && !lar) return null
  const float = [V(0, 2.56, 0.28), V(0, 2.54, 0.3), V(0.02, 2.58, 0.32)]
  return <Pulses poly={float} count={hy || sw ? 5 : 3} speed={0.28 + life.chew * 0.2} size={0.011} color="#f8f0c8" sys="skull" phase={0.1} />
}

function HyoidUNeckFloat() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('skull', '#f8f0c8', { emissiveIntensity: 0.36 }), [])
  const hyTap = insideTap('skull', 'bones', undefined, 'hyoid')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'bones' && (sub === 'hyoid' || sub === 'jaw') || (part === 'mouth' && sub === 'swallow')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.48 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0, 2.56, 0.26]}>
      <mesh scale={[0.05, 0.012, 0.02]} rotation={[0.2, 0, 0]} material={mat} onClick={hyTap} onPointerOver={hover} onPointerOut={unhover}>
        <torusGeometry args={[1, 0.35, 6, 12, Math.PI]} />
      </mesh>
      <HyoidSwallowFloatLink />
    </group>
  )
}

function TmjHingeSlipLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const tmj = part === 'bones' && sub === 'tmj'
  const jaw = part === 'bones' && sub === 'jaw'
  const chew = part === 'mouth' && sub === 'chew'
  if (!tmj && !jaw && !chew) return null
  const slip = [V(0.08, 2.66, 0.36), V(0.04, 2.64, 0.38)]
  return <Pulses poly={slip} count={tmj || chew ? 4 : 3} speed={0.3 + life.chew * 0.35} size={0.01} color="#e9ecef" sys="skull" phase={0.1} />
}

function TmjHingeSlipDisc() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('skull', '#e9ecef', { opacity: 0.85, emissiveIntensity: 0.38 }), [])
  const tmjTap = insideTap('skull', 'bones', undefined, 'tmj')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'bones' && (sub === 'tmj' || sub === 'jaw') || (part === 'mouth' && sub === 'chew')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    const slip = on ? life.chew * 0.08 : 0
    root.current.position.y = 2.66 + slip
    mat.emissiveIntensity = on ? 0.5 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.08, 2.66, 0.34]}>
      <mesh scale={[0.022, 0.006, 0.014]} rotation={[0, 0.3, 0]} material={mat} onClick={tmjTap} onPointerOver={hover} onPointerOut={unhover}>
        <cylinderGeometry args={[1, 1, 0.4, 10]} />
      </mesh>
      <TmjHingeSlipLink />
    </group>
  )
}

function TragusFlapCanalLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const tra = part === 'ears' && sub === 'tragus'
  const pin = part === 'ears' && sub === 'pinna'
  const wax = part === 'ears' && sub === 'cerumen'
  if (!tra && !pin && !wax) return null
  const flap = [V(0.39, 2.805, 0.04), V(0.38, 2.8, 0.0)]
  return <Pulses poly={flap} count={tra || pin ? 4 : 3} speed={0.28} size={0.009} color="#ffc9de" sys="ears" phase={0.12} />
}

function TragusFlapHinge() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#ffc9de', { emissiveIntensity: 0.4 }), [])
  const traTap = insideTap('ears', 'ears', undefined, 'tragus')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'tragus' || sub === 'pinna' || sub === 'canal')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.48 : 0.14
    mat.userData.mult = on ? 1 : 0.4
  })

  return (
    <group ref={root}>
      {([-1, 1] as const).map((side) => (
        <mesh
          key={side}
          position={[side * 0.39, 2.805, 0.04]}
          rotation={[0, side * 0.4, side * 0.15]}
          scale={[0.008, 0.014, 0.006]}
          material={mat}
          onClick={traTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
      <TragusFlapCanalLink />
    </group>
  )
}

function TympanicMembraneShimmerLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const tym = part === 'ears' && sub === 'tympanic'
  const drum = part === 'ears' && sub === 'drum'
  const mal = part === 'ears' && sub === 'malleus'
  if (!tym && !drum && !mal) return null
  const shim = [V(-0.38, 2.8, -0.02), V(-0.37, 2.805, -0.025)]
  const spd = 0.34 + life.soundRipple * 0.55
  return <Pulses poly={shim} count={tym || drum ? 5 : 3} speed={spd} size={0.01} color="#f8f9fa" sys="ears" phase={0.1} />
}

function TympanicMembraneShimmer() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('ears', '#f8f9fa', {
        opacity: 0.75,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.42,
      }),
    [],
  )
  const tymTap = insideTap('ears', 'ears', undefined, 'tympanic')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'tympanic' || sub === 'drum' || sub === 'ossicles')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    const wob = on ? 1 + life.soundRipple * 0.12 * Math.sin(life.t * 18) : 1
    root.current.scale.set(wob, wob, 1)
    mat.emissiveIntensity = on ? 0.55 + life.soundRipple * 0.35 : 0.16
    mat.userData.mult = on ? 1 : 0.4
  })

  return (
    <group ref={root}>
      {([-1, 1] as const).map((side) => (
        <mesh
          key={side}
          position={[side * 0.38, 2.8, -0.02]}
          rotation={[0, side * 0.15, 0]}
          scale={0.02}
          material={mat}
          onClick={tymTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <circleGeometry args={[1, 12]} />
        </mesh>
      ))}
      <TympanicMembraneShimmerLink />
    </group>
  )
}

function UtricleTiltVestLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const utr = part === 'ears' && sub === 'utricle'
  const sac = part === 'ears' && sub === 'saccule'
  const vest = part === 'ears' && sub === 'vestibule'
  if (!utr && !sac && !vest) return null
  const tilt = [V(-0.3, 2.87, -0.06), V(-0.28, 2.88, -0.06)]
  return <Pulses poly={tilt} count={utr || vest ? 4 : 3} speed={0.26 + life.vent * 0.2} size={0.01} color="#ffe066" sys="ears" phase={0.14} />
}

function UtricleTiltPouch() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#ffe066', { emissiveIntensity: 0.44 }), [])
  const utrTap = insideTap('ears', 'ears', undefined, 'utricle')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'utricle' || sub === 'vestibule' || sub === 'balance')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.emissiveIntensity = on ? 0.52 : 0.16
    mat.userData.mult = on ? 1 : 0.4
  })

  return (
    <group ref={root}>
      {([-1, 1] as const).map((side) => (
        <mesh
          key={side}
          position={[side * 0.3, 2.87, -0.06]}
          scale={[0.018, 0.012, 0.01]}
          material={mat}
          onClick={utrTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 10, 8]} />
        </mesh>
      ))}
      <UtricleTiltVestLink />
    </group>
  )
}

function SacculeLiftStemLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const sac = part === 'ears' && sub === 'saccule'
  const utr = part === 'ears' && sub === 'utricle'
  const bal = part === 'brain' && sub === 'balance'
  if (!sac && !utr && !bal) return null
  const lift = [V(-0.29, 2.865, -0.055), V(-0.2, 2.9, -0.05)]
  return <Pulses poly={lift} count={sac || bal ? 5 : 3} speed={0.28 + life.vent * 0.22} size={0.01} color="#ffc078" sys="ears" phase={0.16} />
}

function SacculeLiftPouch() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#ffc078', { emissiveIntensity: 0.42 }), [])
  const sacTap = insideTap('ears', 'ears', undefined, 'saccule')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'saccule' || sub === 'utricle' || sub === 'vestibule')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.emissiveIntensity = on ? 0.5 : 0.16
    mat.userData.mult = on ? 1 : 0.4
  })

  return (
    <group ref={root}>
      {([-1, 1] as const).map((side) => (
        <mesh
          key={side}
          position={[side * 0.29, 2.865, -0.055]}
          scale={0.014}
          material={mat}
          onClick={sacTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
      <SacculeLiftStemLink />
    </group>
  )
}

function VomerSeptumKeelLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const vom = part === 'lungs' && sub === 'vomer'
  const sep = part === 'lungs' && sub === 'septum'
  const pal = part === 'mouth' && sub === 'palate'
  if (!vom && !sep && !pal) return null
  const keel = [V(0, 2.72, 0.3), V(0, 2.73, 0.33)]
  return <Pulses poly={keel} count={vom || sep ? 4 : 3} speed={0.22 + life.breath * 0.16} size={0.01} color="#f8f0c8" sys="skull" phase={0.1} />
}

function VomerSeptumKeelPlate() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('skull', '#f8f0c8', { emissiveIntensity: 0.36 }), [])
  const vomTap = insideTap('skull', 'lungs', undefined, 'vomer')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'vomer' || sub === 'septum')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.46 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0, 2.72, 0.28]}>
      <mesh scale={[0.012, 0.04, 0.02]} material={mat} onClick={vomTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <VomerSeptumKeelLink />
    </group>
  )
}

function SchlemmAqueousDrainLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const sch = part === 'eye' && sub === 'schlemm'
  const aq = part === 'eye' && sub === 'aqueous'
  const cil = part === 'eye' && sub === 'ciliary'
  if (!sch && !aq && !cil) return null
  const ring = [V(0.17, 2.848, 0.4), V(0.15, 2.846, 0.39)]
  return <Pulses poly={ring} count={sch || aq ? 4 : 3} speed={0.2} size={0.009} color="#20c997" sys="eyeIn" phase={0.15} />
}

function SchlemmDrainRing() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('eyeIn', '#20c997', {
        opacity: 0.55,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.4,
      }),
    [],
  )
  const schTap = insideTap('eyeIn', 'eye', undefined, 'schlemm')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'eye' && (sub === 'schlemm' || sub === 'aqueous' || sub === 'ciliary')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.52 : 0.16
    mat.userData.mult = on ? 1 : 0.4
  })

  return (
    <group ref={root} position={[0.16, 2.847, 0.38]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} scale={0.042} material={mat} onClick={schTap} onPointerOver={hover} onPointerOut={unhover}>
        <torusGeometry args={[1, 0.08, 8, 24]} />
      </mesh>
      <SchlemmAqueousDrainLink />
    </group>
  )
}

function MaculaFoveaDiscLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const mac = part === 'eye' && sub === 'macula'
  const fov = part === 'eye' && sub === 'fovea'
  const lens = part === 'eye' && sub === 'lens'
  if (!mac && !fov && !lens) return null
  const disc = [V(0.14, 2.85, 0.35), V(0.13, 2.85, 0.36)]
  return <Pulses poly={disc} count={mac || fov ? 4 : 3} speed={0.26} size={0.01} color="#ffe066" sys="eyeIn" phase={0.12} />
}

function MaculaRetinaDisc() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('eyeIn', '#ffe066', {
        opacity: 0.35,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.42,
      }),
    [],
  )
  const macTap = insideTap('eyeIn', 'eye', undefined, 'macula')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'eye' && (sub === 'macula' || sub === 'fovea' || sub === 'retina')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.55 : 0.16
    mat.userData.mult = on ? 1 : 0.4
  })

  return (
    <group ref={root} position={[0.14, 2.85, 0.33]}>
      <mesh rotation={[0, 0, 0]} scale={0.022} material={mat} onClick={macTap} onPointerOver={hover} onPointerOut={unhover}>
        <circleGeometry args={[1, 14]} />
      </mesh>
      <MaculaFoveaDiscLink />
    </group>
  )
}

function EndolymphCochleaBathLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const endo = part === 'ears' && sub === 'endolymph'
  const coch = part === 'ears' && sub === 'cochlea'
  const round = part === 'ears' && sub === 'roundwindow'
  if (!endo && !coch && !round) return null
  const bath = [V(-0.33, 2.84, -0.045), V(-0.32, 2.845, -0.05)]
  const spd = 0.3 + life.soundRipple * 0.35
  return <Pulses poly={bath} count={endo || coch ? 5 : 3} speed={spd} size={0.01} color="#9775fa" sys="ears" phase={0.1} />
}

function EndolymphSpiralBath() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('ears', '#9775fa', {
        opacity: 0.28,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.4,
      }),
    [],
  )
  const endoTap = insideTap('ears', 'ears', undefined, 'endolymph')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'endolymph' || sub === 'cochlea' || sub === 'vestibule')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.opacity = on ? 0.36 : 0.14
    mat.emissiveIntensity = on ? 0.52 + life.soundRipple * 0.25 : 0.14
    mat.userData.mult = on ? 1 : 0.4
  })

  return (
    <group ref={root} position={[-0.33, 2.84, -0.05]}>
      <mesh scale={[0.02, 0.03, 0.025]} rotation={[0, 0.5, 0.2]} material={mat} onClick={endoTap} onPointerOver={hover} onPointerOut={unhover}>
        <capsuleGeometry args={[1, 0.8, 4, 8]} />
      </mesh>
      <EndolymphCochleaBathLink />
    </group>
  )
}

function PerilymphEndoBathLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const peri = part === 'ears' && sub === 'perilymph'
  const endo = part === 'ears' && sub === 'endolymph'
  const coch = part === 'ears' && sub === 'cochlea'
  if (!peri && !endo && !coch) return null
  const bath = [V(-0.335, 2.835, -0.05), V(-0.33, 2.84, -0.045)]
  return <Pulses poly={bath} count={peri || endo ? 4 : 3} speed={0.28 + life.soundRipple * 0.3} size={0.01} color="#66d9e8" sys="ears" phase={0.11} />
}

function PerilymphBonyBath() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('ears', '#66d9e8', {
        opacity: 0.22,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.36,
      }),
    [],
  )
  const periTap = insideTap('ears', 'ears', undefined, 'perilymph')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'perilymph' || sub === 'endolymph' || sub === 'cochlea')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.opacity = on ? 0.3 : 0.12
    mat.emissiveIntensity = on ? 0.48 : 0.14
    mat.userData.mult = on ? 1 : 0.4
  })

  return (
    <group ref={root} position={[-0.335, 2.835, -0.06]}>
      <mesh scale={0.05} material={mat} onClick={periTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 10, 8]} />
      </mesh>
      <PerilymphEndoBathLink />
    </group>
  )
}

function TympanicCavityAirBoxLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const cav = part === 'ears' && sub === 'tympaniccavity'
  const eust = part === 'ears' && sub === 'eustachian'
  const oss = part === 'ears' && sub === 'ossicles'
  if (!cav && !eust && !oss) return null
  const box = [V(-0.36, 2.81, -0.01), V(-0.32, 2.78, 0.08)]
  return <Pulses poly={box} count={cav || eust ? 5 : 3} speed={0.26 + life.chew * 0.15} size={0.011} color="#a5d8ff" sys="air" phase={0.1} />
}

function TympanicCavityAirBox() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('air', '#a5d8ff', {
        opacity: 0.18,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.32,
      }),
    [],
  )
  const cavTap = insideTap('air', 'ears', undefined, 'tympaniccavity')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'tympaniccavity' || sub === 'ossicles' || sub === 'eustachian' || sub === 'drum')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.opacity = on ? 0.26 : 0.1
    mat.emissiveIntensity = on ? 0.42 : 0.12
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root}>
      {([-1, 1] as const).map((side) => (
        <mesh
          key={side}
          position={[side * 0.36, 2.81, -0.01]}
          scale={[0.04, 0.03, 0.025]}
          material={mat}
          onClick={cavTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
      <TympanicCavityAirBoxLink />
    </group>
  )
}

function LimbusSchlemmRimLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const lim = part === 'eye' && sub === 'limbus'
  const sch = part === 'eye' && sub === 'schlemm'
  const cor = part === 'eye' && sub === 'cornea'
  if (!lim && !sch && !cor) return null
  const rim = [V(0.17, 2.842, 0.41), V(0.16, 2.84, 0.4)]
  return <Pulses poly={rim} count={lim || sch ? 4 : 3} speed={0.22} size={0.009} color="#e9ecef" sys="eyeOut" phase={0.14} />
}

function LimbusCorneaRimSeam() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('eyeOut', '#e9ecef', {
        opacity: 0.6,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.38,
      }),
    [],
  )
  const limTap = insideTap('eyeOut', 'eye', undefined, 'limbus')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'eye' && (sub === 'limbus' || sub === 'cornea' || sub === 'sclera' || sub === 'schlemm')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.48 : 0.14
    mat.userData.mult = on ? 1 : 0.4
  })

  return (
    <group ref={root} position={[0.16, 2.841, 0.39]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} scale={0.045} material={mat} onClick={limTap} onPointerOver={hover} onPointerOut={unhover}>
        <torusGeometry args={[1, 0.06, 8, 20]} />
      </mesh>
      <LimbusSchlemmRimLink />
    </group>
  )
}

function RpeMaculaShieldLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const rpe = part === 'eye' && sub === 'rpe'
  const mac = part === 'eye' && sub === 'macula'
  const ret = part === 'eye' && sub === 'retina'
  if (!rpe && !mac && !ret) return null
  const shield = [V(0.15, 2.845, 0.33), V(0.14, 2.85, 0.35)]
  return <Pulses poly={shield} count={rpe || mac ? 4 : 3} speed={0.2} size={0.009} color="#495057" sys="eyeIn" phase={0.12} />
}

function RpePigmentShieldLayer() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('eyeIn', '#495057', {
        opacity: 0.45,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.32,
      }),
    [],
  )
  const rpeTap = insideTap('eyeIn', 'eye', undefined, 'rpe')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'eye' && (sub === 'rpe' || sub === 'macula' || sub === 'retina' || sub === 'choroid')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.45 : 0.14
    mat.userData.mult = on ? 1 : 0.4
  })

  return (
    <group ref={root} position={[0.15, 2.844, 0.31]}>
      <mesh scale={0.044} material={mat} onClick={rpeTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 12, 10]} />
      </mesh>
      <RpeMaculaShieldLink />
    </group>
  )
}

function OtolithUtricleGritLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const otol = part === 'ears' && sub === 'otoliths'
  const utr = part === 'ears' && sub === 'utricle'
  const sac = part === 'ears' && sub === 'saccule'
  const vest = part === 'ears' && sub === 'vestibule'
  if (!otol && !utr && !sac && !vest) return null
  const grit = [V(-0.295, 2.875, -0.065), V(-0.3, 2.87, -0.06)]
  return <Pulses poly={grit} count={otol || utr ? 5 : 3} speed={0.24 + life.vent * 0.18} size={0.009} color="#ffe066" sys="ears" phase={0.13} />
}

function OtolithCrystalGritNest() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#fff3bf', { emissiveIntensity: 0.5 }), [])
  const otolTap = insideTap('ears', 'ears', undefined, 'otoliths')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'otoliths' || sub === 'utricle' || sub === 'saccule' || sub === 'vestibule')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.emissiveIntensity = on ? 0.58 + 0.12 * Math.sin(life.t * 4.5) : 0.18
    mat.userData.mult = on ? 1 : 0.4
  })

  return (
    <group ref={root}>
      {([-1, 1] as const).flatMap((side) =>
        [0, 1, 2].map((i) => (
          <mesh
            key={`otl-${side}-${i}`}
            position={[side * (0.295 + i * 0.004), 2.875 - i * 0.003, -0.065 + i * 0.002]}
            scale={0.007 - i * 0.0005}
            material={mat}
            onClick={otolTap}
            onPointerOver={hover}
            onPointerOut={unhover}
          >
            <octahedronGeometry args={[1, 0]} />
          </mesh>
        )),
      )}
      <OtolithUtricleGritLink />
    </group>
  )
}

function HairCellCochleaAudioLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const hair = part === 'ears' && sub === 'haircells'
  const corti = part === 'ears' && sub === 'organofcorti'
  const stria = part === 'ears' && sub === 'stria'
  const coch = part === 'ears' && sub === 'cochlea'
  const endo = part === 'ears' && sub === 'endolymph'
  const earBrain = part === 'ears' && sub === 'brain'
  if (!hair && !corti && !stria && !coch && !endo && !earBrain) return null
  const comb = [V(-0.328, 2.838, -0.042), V(-0.2, 2.9, -0.05)]
  const spd = 0.32 + life.soundRipple * 0.45
  return (
    <>
      <Pulses poly={comb} count={hair || corti || coch ? 6 : 4} speed={spd} size={0.01} color="#ff8fab" sys="ears" phase={0.1} />
      <Pulses poly={comb} count={earBrain ? 4 : 2} speed={spd * 0.9} size={0.009} color="#fff36b" sys="nerves" phase={0.35} />
    </>
  )
}

function CochlearHairCellComb() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#ff8fab', { emissiveIntensity: 0.48 }), [])
  const hairTap = insideTap('ears', 'ears', undefined, 'haircells')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'haircells' || sub === 'innerhc' || sub === 'organofcorti' || sub === 'stria' || sub === 'cochlea' || sub === 'endolymph')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.emissiveIntensity = on ? 0.55 + life.soundRipple * 0.4 : 0.16
    mat.userData.mult = on ? 1 : 0.42
  })

  return (
    <group ref={root} position={[-0.328, 2.838, -0.042]}>
      {([0, 1, 2, 3, 4] as const).map((i) => (
        <mesh
          key={i}
          position={[i * 0.004 - 0.008, 0.012 - i * 0.002, i * 0.001]}
          scale={[0.006, 0.014 - i * 0.001, 0.004]}
          material={mat}
          onClick={hairTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
      <HairCellCochleaAudioLink />
    </group>
  )
}

function CanalLoopsSpinCoachLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const loops = part === 'ears' && sub === 'canalloops'
  const cup = part === 'ears' && sub === 'cupula'
  const amp = part === 'ears' && sub === 'ampulla'
  const bal = part === 'ears' && sub === 'balance'
  const cere = part === 'brain' && sub === 'cerebellum'
  const brainBal = part === 'brain' && sub === 'balance'
  if (!loops && !cup && !amp && !bal && !cere && !brainBal) return null
  const arc = [V(-0.27, 2.89, -0.07), V(-0.12, 2.94, -0.06), V(0.08, 2.86, -0.12)]
  const wobble = life.excite > 0.3 ? 0.6 + life.excite * 0.3 : 0.34
  return (
    <>
      <Pulses poly={arc} count={loops || cup || amp || bal ? 6 : 4} speed={wobble} size={0.011} color="#cc5de8" sys="ears" phase={0.11} />
      <Pulses poly={arc} count={cere || brainBal ? 5 : 2} speed={wobble * 0.85} size={0.01} color="#b197fc" sys="brain" phase={0.4} />
    </>
  )
}

function SemicircularCanalLoopArcs() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('ears', '#cc5de8', {
        opacity: 0.55,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.42,
      }),
    [],
  )
  const loopsTap = insideTap('ears', 'ears', undefined, 'canalloops')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'canalloops' || sub === 'cupula' || sub === 'ampulla' || sub === 'balance' || sub === 'vestibule')

  const arcs: { pos: [number, number, number]; rot: [number, number, number]; scale: number }[] = [
    { pos: [-0.27, 2.895, -0.07], rot: [0.5, 0.2, 0.8], scale: 0.028 },
    { pos: [-0.26, 2.88, -0.075], rot: [0.1, 0.9, 0.3], scale: 0.024 },
    { pos: [-0.28, 2.885, -0.065], rot: [0.85, 0.15, 0.4], scale: 0.022 },
  ]

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.emissiveIntensity = on ? 0.52 + 0.15 * Math.sin(life.t * 3.2) : 0.16
    mat.userData.mult = on ? 1 : 0.38
  })

  return (
    <group ref={root}>
      {arcs.map((a, i) => (
        <mesh
          key={i}
          position={a.pos}
          rotation={a.rot}
          scale={a.scale}
          material={mat}
          onClick={loopsTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <torusGeometry args={[1, 0.08, 6, 12, Math.PI * 0.65]} />
        </mesh>
      ))}
      <CanalLoopsSpinCoachLink />
    </group>
  )
}

function CsfStemFloatLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const csf = part === 'brain' && sub === 'csf'
  const men = part === 'brain' && sub === 'meninges'
  const stem = part === 'brain' && sub === 'brainstem'
  if (!csf && !men && !stem) return null
  const drip = [V(0, 2.93, 0.03), V(0, 2.91, -0.01), V(0, 2.88, -0.02)]
  return <Pulses poly={drip} count={csf || men ? 5 : 3} speed={0.16} size={0.009} color="#a5d8ff" sys="brain" phase={0.18} />
}

function CupulaLoopFlagLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const cup = part === 'ears' && sub === 'cupula'
  const cris = part === 'ears' && sub === 'crista'
  const loops = part === 'ears' && sub === 'canalloops'
  const bal = part === 'ears' && sub === 'balance'
  if (!cup && !cris && !loops && !bal) return null
  const flag = [V(-0.265, 2.892, -0.072), V(-0.263, 2.89, -0.07), V(-0.27, 2.89, -0.07)]
  const wobble = life.excite > 0.35 ? 0.65 : 0.3
  return <Pulses poly={flag} count={cup || cris || loops ? 5 : 3} speed={wobble} size={0.01} color="#ff8fab" sys="ears" phase={0.15} />
}

function CupulaCanalFlagTuft() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#ff8fab', { emissiveIntensity: 0.46 }), [])
  const cupTap = insideTap('ears', 'ears', undefined, 'cupula')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'cupula' || sub === 'ampulla' || sub === 'crista' || sub === 'canalloops' || sub === 'balance')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    const sway = on ? 0.25 * Math.sin(life.t * (life.excite > 0.3 ? 5 : 2.5)) : 0
    root.current.rotation.z = sway
    mat.emissiveIntensity = on ? 0.55 : 0.16
    mat.userData.mult = on ? 1 : 0.4
  })

  return (
    <group ref={root} position={[-0.265, 2.892, -0.072]}>
      <mesh scale={[0.008, 0.022, 0.006]} material={mat} onClick={cupTap} onPointerOver={hover} onPointerOut={unhover}>
        <coneGeometry args={[1, 1.4, 6]} />
      </mesh>
      <CupulaLoopFlagLink />
    </group>
  )
}

function StriaEndolymphIonLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const stria = part === 'ears' && sub === 'stria'
  const endo = part === 'ears' && sub === 'endolymph'
  const hair = part === 'ears' && sub === 'haircells'
  const corti = part === 'ears' && sub === 'organofcorti'
  if (!stria && !endo && !hair && !corti) return null
  const rail = [V(-0.325, 2.832, -0.04), V(-0.328, 2.838, -0.042)]
  return <Pulses poly={rail} count={stria || endo ? 5 : 3} speed={0.26 + life.soundRipple * 0.2} size={0.009} color="#e03131" sys="vessels" phase={0.12} />
}

function StriaVascularisIonRail() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('vessels', '#e03131', { emissiveIntensity: 0.44 }), [])
  const striaTap = insideTap('vessels', 'ears', undefined, 'stria')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'stria' || sub === 'endolymph' || sub === 'haircells' || sub === 'organofcorti' || sub === 'cochlea')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.emissiveIntensity = on ? 0.52 + life.soundRipple * 0.25 : 0.16
    mat.userData.mult = on ? 1 : 0.42
  })

  return (
    <group ref={root} position={[-0.325, 2.832, -0.04]}>
      <mesh rotation={[0, 0.4, 0.6]} scale={[0.022, 0.006, 0.008]} material={mat} onClick={striaTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <StriaEndolymphIonLink />
    </group>
  )
}

function ConjunctivaTearVeilLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const conj = part === 'eye' && sub === 'conjunctiva'
  const tears = part === 'eye' && sub === 'tears'
  const scl = part === 'eye' && sub === 'sclera'
  if (!conj && !tears && !scl) return null
  const veil = [V(0.18, 2.855, 0.44), V(0.16, 2.85, 0.41)]
  return <Pulses poly={veil} count={conj || tears ? 4 : 3} speed={0.2} size={0.009} color="#d0ebff" sys="eyeOut" phase={0.14} />
}

function ConjunctivaClearVeilSheath() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('eyeOut', '#d0ebff', {
        opacity: 0.2,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.32,
      }),
    [],
  )
  const conjTap = insideTap('eyeOut', 'eye', undefined, 'conjunctiva')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'eye' && (sub === 'conjunctiva' || sub === 'sclera' || sub === 'tears')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.opacity = on ? 0.28 : 0.12
    mat.emissiveIntensity = on ? 0.42 : 0.14
    mat.userData.mult = on ? 1 : 0.38
  })

  return (
    <group ref={root} position={[0.17, 2.854, 0.41]}>
      <mesh scale={0.048} material={mat} onClick={conjTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 12, 10]} />
      </mesh>
      <ConjunctivaTearVeilLink />
    </group>
  )
}

function OpticDiscNerveCableLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const disc = part === 'eye' && sub === 'opticdisc'
  const nerve = part === 'eye' && sub === 'opticnerve'
  const ret = part === 'eye' && sub === 'retina'
  const ch = part === 'eye' && sub === 'chiasm'
  if (!disc && !nerve && !ret && !ch) return null
  const dot = [V(0.12, 2.86, 0.28), V(0.1, 2.85, 0.26), V(0, 2.88, 0.1)]
  return (
    <>
      <Pulses poly={dot} count={disc || nerve ? 5 : 3} speed={0.22} size={0.01} color="#343a40" sys="eyeIn" phase={0.1} />
      <Pulses poly={dot} count={ch ? 4 : 2} speed={0.24} size={0.009} color="#fff36b" sys="nerves" phase={0.35} />
    </>
  )
}

function OpticDiscBlindSpotHub() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('eyeIn', '#343a40', { emissiveIntensity: 0.4 }), [])
  const discTap = insideTap('eyeIn', 'eye', undefined, 'opticdisc')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'eye' && (sub === 'opticdisc' || sub === 'opticnerve' || sub === 'retina')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.5 : 0.14
    mat.userData.mult = on ? 1 : 0.4
  })

  return (
    <group ref={root} position={[0.12, 2.86, 0.28]}>
      <mesh scale={0.016} material={mat} onClick={discTap} onPointerOver={hover} onPointerOut={unhover}>
        <circleGeometry args={[1, 12]} />
      </mesh>
      <OpticDiscNerveCableLink />
    </group>
  )
}

function ZonuleCiliaryFocusLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const zon = part === 'eye' && sub === 'zonules'
  const cil = part === 'eye' && sub === 'ciliary'
  const lens = part === 'eye' && sub === 'lens'
  if (!zon && !cil && !lens) return null
  const web = [V(0.13, 2.848, 0.38), V(0.11, 2.855, 0.36)]
  return <Pulses poly={web} count={zon || cil ? 4 : 3} speed={0.2} size={0.009} color="#ced4da" sys="eyeIn" phase={0.13} />
}

function ZonuleLensSuspenderWeb() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('eyeIn', '#ced4da', { emissiveIntensity: 0.38 }), [])
  const zonTap = insideTap('eyeIn', 'eye', undefined, 'zonules')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'eye' && (sub === 'zonules' || sub === 'ciliary' || sub === 'lens' || sub === 'lenscapsule')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.48 : 0.14
    mat.userData.mult = on ? 1 : 0.38
  })

  return (
    <group ref={root} position={[0.13, 2.848, 0.38]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          rotation={[0.3 + i * 0.4, i * 0.8, 0.2]}
          scale={[0.002, 0.018, 0.002]}
          material={mat}
          onClick={zonTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
      <ZonuleCiliaryFocusLink />
    </group>
  )
}

function SellaPituitaryNestLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const sella = part === 'bones' && sub === 'sella'
  const pit = part === 'hormones' && sub === 'pituitary'
  const sphen = part === 'lungs' && sub === 'sphenoid'
  if (!sella && !pit && !sphen) return null
  const pitPath = [V(0.03, 2.9, 0.1), V(0.04, 2.91, 0.06)]
  return <Pulses poly={pitPath} count={sella || pit ? 5 : 3} speed={0.22} size={0.01} color="#e9c46a" sys="skull" phase={0.12} />
}

function SellaTurcicaSaddlePit() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('skull', '#e9c46a', { emissiveIntensity: 0.42 }), [])
  const sellaTap = insideTap('skull', 'bones', undefined, 'sella')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on =
    (part === 'bones' && (sub === 'sella' || sub === 'skull')) ||
    (part === 'hormones' && sub === 'pituitary') ||
    (part === 'lungs' && sub === 'sphenoid')

  useFrame(() => {
    root.current.visible = world.peel > 0.42
    mat.emissiveIntensity = on ? 0.5 : 0.16
    mat.userData.mult = on ? 1 : 0.4
  })

  return (
    <group ref={root} position={[0.03, 2.9, 0.1]}>
      <mesh scale={[0.04, 0.012, 0.03]} material={mat} onClick={sellaTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <SellaPituitaryNestLink />
    </group>
  )
}

function OrganOfCortiStriaPianoLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const corti = part === 'ears' && sub === 'organofcorti'
  const hair = part === 'ears' && sub === 'haircells'
  const tec = part === 'ears' && sub === 'tectorial'
  const bas = part === 'ears' && sub === 'basilar'
  const stria = part === 'ears' && sub === 'stria'
  if (!corti && !hair && !tec && !bas && !stria) return null
  const strip = [V(-0.327, 2.834, -0.042), V(-0.326, 2.836, -0.041), V(-0.328, 2.838, -0.042)]
  const spd = 0.3 + life.soundRipple * 0.35
  return <Pulses poly={strip} count={corti || hair || tec || bas ? 6 : 4} speed={spd} size={0.009} color="#f06595" sys="ears" phase={0.11} />
}

function OrganOfCortiPianoStrip() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#f06595', { emissiveIntensity: 0.46 }), [])
  const cortiTap = insideTap('ears', 'ears', undefined, 'organofcorti')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'organofcorti' || sub === 'spiralganglion' || sub === 'haircells' || sub === 'tectorial' || sub === 'basilar' || sub === 'cochlea')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.emissiveIntensity = on ? 0.55 + life.soundRipple * 0.35 : 0.16
    mat.userData.mult = on ? 1 : 0.4
  })

  return (
    <group ref={root} position={[-0.326, 2.836, -0.041]}>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <mesh
          key={i}
          position={[i * 0.003 - 0.008, 0, i * 0.0008]}
          scale={[0.003, 0.01 - i * 0.0006, 0.004]}
          material={mat}
          onClick={cortiTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
      <OrganOfCortiStriaPianoLink />
    </group>
  )
}

function NaresTurbinatesSniffLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const nares = part === 'lungs' && sub === 'nares'
  const smell = part === 'lungs' && sub === 'smell'
  const turb = part === 'lungs' && sub === 'turbinates'
  if (!nares && !smell && !turb) return null
  const sniff = [V(0, 2.74, 0.42), V(0.04, 2.75, 0.34)]
  return <Pulses poly={sniff} count={nares || smell ? 4 : 3} speed={0.16 + life.breath * 0.2} size={0.01} color="#ffa8c2" sys="air" phase={0.12} />
}

function NaresNostrilPair() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('air', '#ffa8c2', { emissiveIntensity: 0.4 }), [])
  const naresTap = insideTap('air', 'lungs', undefined, 'nares')
  const smellTap = insideTap('air', 'lungs', undefined, 'smell')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'nares' || sub === 'smell' || sub === 'turbinates')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.48 + life.breath * 0.2 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root}>
      {([-0.022, 0.022] as const).map((x, i) => (
        <mesh
          key={x}
          position={[x, 2.74, 0.42]}
          scale={0.012}
          material={mat}
          onClick={i === 0 ? naresTap : smellTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
      <NaresTurbinatesSniffLink />
    </group>
  )
}

function CaruncleDuctTearLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const car = part === 'eye' && sub === 'caruncle'
  const nas = part === 'eye' && sub === 'nasolacrimal'
  const tears = part === 'eye' && sub === 'tears'
  if (!car && !nas && !tears) return null
  const bead = [V(0.08, 2.848, 0.38), V(0.08, 2.845, 0.35)]
  return <Pulses poly={bead} count={car || nas ? 3 : 2} speed={0.2} size={0.009} color="#ff8fab" sys="eyeOut" phase={0.14} />
}

function CaruncleInnerTearBead() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('eyeOut', '#ff8fab', { emissiveIntensity: 0.44 }), [])
  const carTap = insideTap('eyeOut', 'eye', undefined, 'caruncle')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'eye' && (sub === 'caruncle' || sub === 'nasolacrimal' || sub === 'tears')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.52 : 0.16
    mat.userData.mult = on ? 1 : 0.4
  })

  return (
    <group ref={root} position={[0.08, 2.848, 0.38]}>
      <mesh scale={0.012} material={mat} onClick={carTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 10, 8]} />
      </mesh>
      <CaruncleDuctTearLink />
    </group>
  )
}

function AmpullaCupulaSwellLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const amp = part === 'ears' && sub === 'ampulla'
  const cup = part === 'ears' && sub === 'cupula'
  const cris = part === 'ears' && sub === 'crista'
  const loops = part === 'ears' && sub === 'canalloops'
  if (!amp && !cup && !cris && !loops) return null
  const swell = [V(-0.262, 2.888, -0.068), V(-0.263, 2.89, -0.07), V(-0.265, 2.892, -0.072)]
  return <Pulses poly={swell} count={amp || cup || cris ? 4 : 2} speed={0.28 + life.excite * 0.2} size={0.01} color="#b197fc" sys="ears" phase={0.13} />
}

function AmpullaCanalSwellBulb() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#b197fc', { emissiveIntensity: 0.45 }), [])
  const ampTap = insideTap('ears', 'ears', undefined, 'ampulla')
  const cupTap = insideTap('ears', 'ears', undefined, 'cupula')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'ampulla' || sub === 'cupula' || sub === 'crista' || sub === 'canalloops')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.emissiveIntensity = on ? 0.54 : 0.16
    mat.userData.mult = on ? 1 : 0.4
  })

  return (
    <group ref={root} position={[-0.262, 2.888, -0.068]}>
      <mesh scale={0.014} material={mat} onClick={ampTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 10, 8]} />
      </mesh>
      <mesh position={[0, 0.008, 0]} scale={0.01} material={mat} onClick={cupTap} onPointerOver={hover} onPointerOut={unhover}>
        <coneGeometry args={[1, 1.2, 6]} />
      </mesh>
      <AmpullaCupulaSwellLink />
    </group>
  )
}

function DuraMeningesWrapLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const dura = part === 'brain' && sub === 'dura'
  const men = part === 'brain' && sub === 'meninges'
  const falx = part === 'brain' && sub === 'falx'
  const ara = part === 'brain' && sub === 'arachnoid'
  const csf = part === 'brain' && sub === 'csf'
  const pia = part === 'brain' && sub === 'pia'
  if (!dura && !men && !falx && !ara && !pia && !csf) return null
  const wrap = [V(0, 2.945, 0.05), V(0, 2.938, 0.045), V(0, 2.932, 0.04), V(0, 2.93, 0.03)]
  return <Pulses poly={wrap} count={dura || men || falx || ara || pia ? 3 : 2} speed={0.16} size={0.009} color="#f8f0c8" sys="skull" phase={0.15} />
}

function DuraMaterToughWrap() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('skull', '#f8f0c8', {
        opacity: 0.25,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.36,
      }),
    [],
  )
  const duraTap = insideTap('skull', 'brain', undefined, 'dura')
  const menTap = insideTap('brain', 'brain', undefined, 'meninges')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'dura' || sub === 'falx' || sub === 'tentorium' || sub === 'meninges' || sub === 'arachnoid' || sub === 'pia' || sub === 'csf')

  useFrame(() => {
    root.current.visible = world.peel > 0.42
    mat.opacity = on ? 0.32 : 0.14
    mat.emissiveIntensity = on ? 0.46 : 0.14
    mat.userData.mult = on ? 1 : 0.38
  })

  return (
    <group ref={root} position={[0, 2.945, 0.05]}>
      <mesh scale={0.2} material={mat} onClick={duraTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 12, 10]} />
      </mesh>
      <mesh scale={0.19} material={mat} onClick={menTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 12, 10]} />
      </mesh>
      <DuraMeningesWrapLink />
    </group>
  )
}

function GingivaEnamelCuffLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const ging = part === 'mouth' && sub === 'gingiva'
  const perio = part === 'mouth' && sub === 'periodontal'
  const enamel = part === 'mouth' && sub === 'enamel'
  const dent = part === 'mouth' && sub === 'dentin'
  const pulp = part === 'mouth' && sub === 'pulp'
  const teeth = part === 'mouth' && sub === 'teeth'
  if (!ging && !perio && !enamel && !dent && !pulp && !teeth) return null
  const cuff = [V(0.06, 2.68, 0.46), V(0.055, 2.67, 0.45), V(0.05, 2.678, 0.425), V(0.05, 2.675, 0.42), V(0.04, 2.68, 0.42)]
  return <Pulses poly={cuff} count={ging || perio || enamel || dent || pulp ? 4 : 3} speed={0.24 + life.chew * 0.12} size={0.009} color="#ff8fab" sys="mouth" phase={0.14} />
}

function VocalFoldsHumLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const folds = part === 'lungs' && sub === 'vocalfolds'
  const lary = part === 'lungs' && sub === 'larynx'
  const air = part === 'lungs' && sub === 'airways'
  if (!folds && !lary && !air) return null
  const buzz = [V(0, 2.545, 0.285), V(0, 2.54, 0.28)]
  return <Pulses poly={buzz} count={folds || lary ? 4 : 2} speed={0.22 + life.breath * 0.28} size={0.009} color="#ff8787" sys="air" phase={0.12} />
}

function VocalFoldsFoldHum() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('air', '#ff8787', { emissiveIntensity: 0.44 }), [])
  const foldsTap = insideTap('air', 'lungs', undefined, 'vocalfolds')
  const laryTap = insideTap('air', 'lungs', undefined, 'larynx')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'vocalfolds' || sub === 'larynx' || sub === 'airways')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    const buzz = on ? Math.sin(life.t * 18) * 0.015 : 0
    root.current.scale.set(1 + buzz, 1, 1)
    mat.emissiveIntensity = on ? 0.52 + life.breath * 0.25 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0, 2.545, 0.285]}>
      {([-0.01, 0.01] as const).map((x, i) => (
        <mesh
          key={x}
          position={[x, 0, 0]}
          scale={[0.006, 0.014, 0.004]}
          material={mat}
          onClick={i === 0 ? foldsTap : laryTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
      <VocalFoldsHumLink />
    </group>
  )
}

function DentinIvoryCore() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('mouth', '#ffd8a8', { emissiveIntensity: 0.4 }), [])
  const dentTap = insideTap('mouth', 'mouth', undefined, 'dentin')
  const enamelTap = insideTap('mouth', 'mouth', undefined, 'enamel')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'dentin' || sub === 'denttubules' || sub === 'enamel' || sub === 'pulp' || sub === 'odontoblast' || sub === 'teeth' || sub === 'gingiva')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.5 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root}>
      {([-0.04, 0.04] as const).map((x, i) => (
        <mesh
          key={x}
          position={[x, 2.678, 0.425]}
          scale={[0.007, 0.012, 0.006]}
          material={mat}
          onClick={i === 0 ? dentTap : enamelTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
    </group>
  )
}

function TectorialGelRoofLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const tec = part === 'ears' && sub === 'tectorial'
  const corti = part === 'ears' && sub === 'organofcorti'
  const hair = part === 'ears' && sub === 'haircells'
  if (!tec && !corti && !hair) return null
  const roof = [V(-0.326, 2.838, -0.04), V(-0.326, 2.836, -0.041)]
  return <Pulses poly={roof} count={tec || corti ? 4 : 2} speed={0.28 + life.soundRipple * 0.3} size={0.009} color="#ffe8cc" sys="ears" phase={0.13} />
}

function TectorialMembraneGelRoof() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('ears', '#ffe8cc', {
        opacity: 0.55,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.4,
      }),
    [],
  )
  const tecTap = insideTap('ears', 'ears', undefined, 'tectorial')
  const cortiTap = insideTap('ears', 'ears', undefined, 'organofcorti')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'tectorial' || sub === 'organofcorti' || sub === 'haircells')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.opacity = on ? 0.62 : 0.28
    mat.emissiveIntensity = on ? 0.5 + life.soundRipple * 0.25 : 0.14
    mat.userData.mult = on ? 1 : 0.38
  })

  return (
    <group ref={root} position={[-0.326, 2.838, -0.04]}>
      <mesh scale={[0.02, 0.003, 0.01]} material={mat} onClick={tecTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <mesh position={[0, -0.004, 0]} scale={[0.016, 0.002, 0.008]} material={mat} onClick={cortiTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <TectorialGelRoofLink />
    </group>
  )
}

function ArachnoidWebVeil() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('brain', '#ced4da', {
        opacity: 0.22,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.34,
      }),
    [],
  )
  const araTap = insideTap('brain', 'brain', undefined, 'arachnoid')
  const duraTap = insideTap('skull', 'brain', undefined, 'dura')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'arachnoid' || sub === 'dura' || sub === 'pia' || sub === 'meninges' || sub === 'csf')

  useFrame(() => {
    root.current.visible = world.peel > 0.42
    mat.opacity = on ? 0.3 : 0.12
    mat.emissiveIntensity = on ? 0.44 : 0.12
    mat.userData.mult = on ? 1 : 0.36
  })

  return (
    <group ref={root} position={[0, 2.938, 0.045]}>
      <mesh scale={0.185} material={mat} onClick={araTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 12, 10]} />
      </mesh>
      <mesh scale={0.178} material={mat} onClick={duraTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 10, 8]} />
      </mesh>
    </group>
  )
}

function PiaMaterClingFilm() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('brain', '#ffa8c2', {
        opacity: 0.2,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.36,
      }),
    [],
  )
  const piaTap = insideTap('brain', 'brain', undefined, 'pia')
  const araTap = insideTap('brain', 'brain', undefined, 'arachnoid')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'pia' || sub === 'arachnoid' || sub === 'dura' || sub === 'choroidplexus' || sub === 'csf' || sub === 'meninges')

  useFrame(() => {
    root.current.visible = world.peel > 0.42
    mat.opacity = on ? 0.28 : 0.1
    mat.emissiveIntensity = on ? 0.46 : 0.12
    mat.userData.mult = on ? 1 : 0.34
  })

  return (
    <group ref={root} position={[0, 2.932, 0.04]}>
      <mesh scale={0.17} material={mat} onClick={piaTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 12, 10]} />
      </mesh>
      <mesh scale={0.164} material={mat} onClick={araTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 10, 8]} />
      </mesh>
    </group>
  )
}

function BronchiolesTwigBreeze() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('air', '#96f2d7', { emissiveIntensity: 0.42 }), [])
  const twigTap = insideTap('air', 'lungs', undefined, 'bronchioles')
  const airTap = insideTap('air', 'lungs', undefined, 'airways')
  const sacTap = insideTap('lungs', 'lungs', undefined, 'sacs')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'bronchioles' || sub === 'alveolarduct' || sub === 'airways' || sub === 'sacs')

  useFrame(() => {
    root.current.visible = world.peel > 0.35
    mat.emissiveIntensity = on ? 0.5 + life.breath * 0.25 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  const twigs: [number, number, number][] = [
    [0.1, 2.08, 0.16],
    [0.14, 2.02, 0.18],
    [0.08, 2.0, 0.2],
    [0.16, 2.06, 0.14],
  ]

  return (
    <group ref={root}>
      {twigs.map((p, i) => (
        <mesh
          key={i}
          position={p}
          scale={0.012 - i * 0.001}
          material={mat}
          onClick={i === 0 ? twigTap : i === 1 ? airTap : sacTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
      <BronchiolesAirwaySacsLink />
    </group>
  )
}

function BronchiolesAirwaySacsLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const twig = part === 'lungs' && sub === 'bronchioles'
  const duct = part === 'lungs' && sub === 'alveolarduct'
  const air = part === 'lungs' && sub === 'airways'
  const sacs = part === 'lungs' && sub === 'sacs'
  if (!twig && !duct && !air && !sacs) return null
  const path = [V(0.12, 2.05, 0.18), V(0.28, 1.88, 0.2), V(0.35, 1.8, 0.2)]
  return <Pulses poly={path} count={twig || duct || air ? 5 : 3} speed={0.16 + life.breath * 0.22} size={0.01} color="#96f2d7" sys="air" phase={0.11} />
}

function PulpNerveGlow() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('nerves', '#ff8787', { emissiveIntensity: 0.48 }), [])
  const pulpTap = insideTap('mouth', 'mouth', undefined, 'pulp')
  const dentTap = insideTap('mouth', 'mouth', undefined, 'dentin')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'pulp' || sub === 'odontoblast' || sub === 'dentin' || sub === 'denttubules' || sub === 'enamel' || sub === 'teeth')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.55 + life.chew * 0.15 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root}>
      {([-0.04, 0.04] as const).map((x, i) => (
        <mesh
          key={x}
          position={[x, 2.675, 0.42]}
          scale={0.006}
          material={mat}
          onClick={i === 0 ? pulpTap : dentTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
    </group>
  )
}

function CristaAmpullarisCrest() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#9775fa', { emissiveIntensity: 0.46 }), [])
  const crisTap = insideTap('ears', 'ears', undefined, 'crista')
  const ampTap = insideTap('ears', 'ears', undefined, 'ampulla')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'crista' || sub === 'ampulla' || sub === 'cupula' || sub === 'canalloops')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    const sway = on ? 0.2 * Math.sin(life.t * (life.excite > 0.3 ? 4.5 : 2.2)) : 0
    root.current.rotation.x = sway
    mat.emissiveIntensity = on ? 0.54 : 0.15
    mat.userData.mult = on ? 1 : 0.38
  })

  return (
    <group ref={root} position={[-0.263, 2.89, -0.07]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[i * 0.002 - 0.003, 0.004, 0]}
          scale={[0.002, 0.01 - i * 0.0005, 0.002]}
          material={mat}
          onClick={i < 2 ? crisTap : ampTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
      <AmpullaCupulaSwellLink />
    </group>
  )
}

function AlveolarDuctFan() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('air', '#74c0fc', { emissiveIntensity: 0.42 }), [])
  const ductTap = insideTap('air', 'lungs', undefined, 'alveolarduct')
  const twigTap = insideTap('air', 'lungs', undefined, 'bronchioles')
  const sacTap = insideTap('lungs', 'lungs', undefined, 'sacs')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'alveolarduct' || sub === 'bronchioles' || sub === 'sacs' || sub === 'airways')

  useFrame(() => {
    root.current.visible = world.peel > 0.35
    mat.emissiveIntensity = on ? 0.5 + life.breath * 0.22 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  const fans: [number, number, number][] = [
    [0.26, 1.9, 0.19],
    [0.3, 1.86, 0.21],
    [0.28, 1.84, 0.17],
  ]

  return (
    <group ref={root}>
      {fans.map((p, i) => (
        <mesh
          key={i}
          position={p}
          scale={0.014 - i * 0.001}
          material={mat}
          onClick={i === 0 ? ductTap : i === 1 ? twigTap : sacTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
      <BronchiolesAirwaySacsLink />
    </group>
  )
}

function BasilarWaveFloor() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#66d9e8', { emissiveIntensity: 0.44 }), [])
  const basTap = insideTap('ears', 'ears', undefined, 'basilar')
  const cortiTap = insideTap('ears', 'ears', undefined, 'organofcorti')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'basilar' || sub === 'helicotrema' || sub === 'organofcorti' || sub === 'tectorial' || sub === 'cochlea' || sub === 'haircells')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    const wave = on ? 0.002 * Math.sin(life.t * (2.5 + life.soundRipple * 6)) : 0
    root.current.position.y = 2.834 + wave
    mat.emissiveIntensity = on ? 0.52 + life.soundRipple * 0.3 : 0.14
    mat.userData.mult = on ? 1 : 0.38
  })

  return (
    <group ref={root} position={[-0.327, 2.834, -0.042]}>
      <mesh scale={[0.022, 0.0025, 0.01]} material={mat} onClick={basTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <mesh position={[0, 0.004, 0]} scale={[0.016, 0.002, 0.008]} material={mat} onClick={cortiTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <OrganOfCortiStriaPianoLink />
    </group>
  )
}

function PeriodontalRootHammock() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('mouth', '#e9d8a6', { emissiveIntensity: 0.4 }), [])
  const perioTap = insideTap('mouth', 'mouth', undefined, 'periodontal')
  const gingTap = insideTap('mouth', 'mouth', undefined, 'gingiva')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'periodontal' || sub === 'cementum' || sub === 'gingiva' || sub === 'teeth' || sub === 'pulp' || sub === 'dentin')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.48 + life.chew * 0.12 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root}>
      {([-0.04, 0.04] as const).map((x, i) => (
        <mesh
          key={x}
          position={[x, 2.67, 0.45]}
          scale={[0.01, 0.004, 0.008]}
          material={mat}
          onClick={i === 0 ? perioTap : gingTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <torusGeometry args={[1, 0.25, 6, 10]} />
        </mesh>
      ))}
    </group>
  )
}

function ChoroidPlexusFountain() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#63e6be', { emissiveIntensity: 0.44 }), [])
  const plexTap = insideTap('brain', 'brain', undefined, 'choroidplexus')
  const csfTap = insideTap('brain', 'brain', undefined, 'csf')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'choroidplexus' || sub === 'csf' || sub === 'pia' || sub === 'meninges')

  useFrame(() => {
    root.current.visible = world.peel > 0.42
    mat.emissiveIntensity = on ? 0.52 : 0.14
    mat.userData.mult = on ? 1 : 0.36
  })

  return (
    <group ref={root} position={[0.02, 2.925, 0.035]}>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 2.1) * 0.012, -i * 0.006, Math.cos(i * 2.1) * 0.01]}
          scale={0.01 - i * 0.001}
          material={mat}
          onClick={i === 0 ? plexTap : csfTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
      <MeningesCsfFloatLink />
    </group>
  )
}

function LensCapsuleClearBag() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('eyeIn', '#e7f5ff', {
        opacity: 0.35,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.4,
      }),
    [],
  )
  const capTap = insideTap('eyeIn', 'eye', undefined, 'lenscapsule')
  const lensTap = insideTap('eyeIn', 'eye', undefined, 'lens')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'eye' && (sub === 'lenscapsule' || sub === 'lens' || sub === 'zonules')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.opacity = on ? 0.42 : 0.18
    mat.emissiveIntensity = on ? 0.5 : 0.14
    mat.userData.mult = on ? 1 : 0.38
  })

  return (
    <group ref={root} position={[0.14, 2.845, 0.36]}>
      <mesh scale={0.022} material={mat} onClick={capTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 12, 10]} />
      </mesh>
      <mesh scale={0.016} material={mat} onClick={lensTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 10, 8]} />
      </mesh>
    </group>
  )
}

function HelicotremaTipVent() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#96f2d7', { emissiveIntensity: 0.44 }), [])
  const heliTap = insideTap('ears', 'ears', undefined, 'helicotrema')
  const basTap = insideTap('ears', 'ears', undefined, 'basilar')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'helicotrema' || sub === 'basilar' || sub === 'perilymph' || sub === 'cochlea')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.emissiveIntensity = on ? 0.52 + life.soundRipple * 0.2 : 0.14
    mat.userData.mult = on ? 1 : 0.38
  })

  return (
    <group ref={root} position={[-0.318, 2.842, -0.038]}>
      <mesh scale={0.01} material={mat} onClick={heliTap} onPointerOver={hover} onPointerOut={unhover}>
        <torusGeometry args={[1, 0.28, 6, 12]} />
      </mesh>
      <mesh position={[0, -0.006, 0]} scale={0.007} material={mat} onClick={basTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
    </group>
  )
}

function CementumRootCoat() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('mouth', '#f8f0c8', { emissiveIntensity: 0.4 }), [])
  const cemTap = insideTap('mouth', 'mouth', undefined, 'cementum')
  const perioTap = insideTap('mouth', 'mouth', undefined, 'periodontal')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'cementum' || sub === 'periodontal' || sub === 'gingiva' || sub === 'pulp')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.48 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root}>
      {([-0.04, 0.04] as const).map((x, i) => (
        <mesh
          key={x}
          position={[x, 2.665, 0.44]}
          scale={[0.008, 0.014, 0.006]}
          material={mat}
          onClick={i === 0 ? cemTap : perioTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <capsuleGeometry args={[1, 0.8, 4, 8]} />
        </mesh>
      ))}
    </group>
  )
}

function MedullaBreathKnob() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#ff8787', { emissiveIntensity: 0.44 }), [])
  const medTap = insideTap('brain', 'brain', undefined, 'medulla')
  const stemTap = insideTap('brain', 'brain', undefined, 'brainstem')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'medulla' || sub === 'pons' || sub === 'brainstem' || sub === 'sensory')

  useFrame(() => {
    root.current.visible = world.peel > 0.42
    const pulse = on ? 0.01 * Math.sin(life.t * (1.8 + life.breath * 2)) : 0
    root.current.scale.setScalar(1 + pulse)
    mat.emissiveIntensity = on ? 0.52 + life.breath * 0.2 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0, 2.895, -0.03]}>
      <mesh scale={[0.018, 0.022, 0.018]} material={mat} onClick={medTap} onPointerOver={hover} onPointerOut={unhover}>
        <cylinderGeometry args={[1, 1.15, 1, 10]} />
      </mesh>
      <mesh position={[0, 0.02, 0]} scale={0.012} material={mat} onClick={stemTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
      <BrainstemStemSplitLink />
    </group>
  )
}

function PonsBridgePad() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#b197fc', { emissiveIntensity: 0.42 }), [])
  const ponsTap = insideTap('brain', 'brain', undefined, 'pons')
  const medTap = insideTap('brain', 'brain', undefined, 'medulla')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'pons' || sub === 'midbrain' || sub === 'medulla' || sub === 'brainstem')

  useFrame(() => {
    root.current.visible = world.peel > 0.42
    mat.emissiveIntensity = on ? 0.52 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0, 2.905, -0.02]}>
      <mesh scale={[0.028, 0.016, 0.022]} material={mat} onClick={ponsTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <mesh position={[0, -0.014, 0]} scale={0.012} material={mat} onClick={medTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
    </group>
  )
}

function SurfactantSoapFilm() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('lungs', '#e7f5ff', {
        opacity: 0.35,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.4,
      }),
    [],
  )
  const soapTap = insideTap('lungs', 'lungs', undefined, 'surfactant')
  const sacTap = insideTap('lungs', 'lungs', undefined, 'sacs')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'surfactant' || sub === 'type2' || sub === 'type1' || sub === 'sacs' || sub === 'alveolarduct')

  useFrame(() => {
    root.current.visible = world.peel > 0.32
    mat.opacity = on ? 0.42 + life.breath * 0.08 : 0.16
    mat.emissiveIntensity = on ? 0.5 : 0.12
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.42, 1.72, 0.22]}>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 2) * 0.03, Math.cos(i * 1.5) * 0.02, i * 0.01]}
          scale={0.028 - i * 0.004}
          material={mat}
          onClick={i === 0 ? soapTap : sacTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 10, 8]} />
        </mesh>
      ))}
    </group>
  )
}

function ScalaMediaDuctRibbon() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#da77f2', { emissiveIntensity: 0.44 }), [])
  const scalaTap = insideTap('ears', 'ears', undefined, 'scalamedia')
  const endoTap = insideTap('ears', 'ears', undefined, 'endolymph')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'scalamedia' || sub === 'reissner' || sub === 'endolymph' || sub === 'organofcorti' || sub === 'basilar')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.emissiveIntensity = on ? 0.52 + life.soundRipple * 0.2 : 0.14
    mat.userData.mult = on ? 1 : 0.38
  })

  return (
    <group ref={root} position={[-0.329, 2.835, -0.043]}>
      <mesh scale={[0.018, 0.004, 0.008]} material={mat} onClick={scalaTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <mesh position={[0.004, 0.003, 0]} scale={0.006} material={mat} onClick={endoTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
    </group>
  )
}

function MidbrainTopStem() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#fcc419', { emissiveIntensity: 0.44 }), [])
  const midTap = insideTap('brain', 'brain', undefined, 'midbrain')
  const ponsTap = insideTap('brain', 'brain', undefined, 'pons')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'midbrain' || sub === 'colliculus' || sub === 'incolliculus' || sub === 'lemniscus' || sub === 'llnuclei' || sub === 'ildmap' || sub === 'itdmap' || sub === 'delayline' || sub === 'coincell' || sub === 'mso' || sub === 'lso' || sub === 'soc' || sub === 'trapz' || sub === 'mntb' || sub === 'glycine' || sub === 'glyrec' || sub === 'gephyrin' || sub === 'clion' || sub === 'kcc2' || sub === 'nkcc1' || sub === 'ecl' || sub === 'shunt' || sub === 'ildhush' || sub === 'sidebias' || sub === 'spacecode' || sub === 'wherecue' || sub === 'audspace' || sub === 'locmap' || sub === 'hemifield' || sub === 'laterality' || sub === 'sideselect' || sub === 'wherelock' || sub === 'placelock' || sub === 'mapanchor' || sub === 'gridstake' || sub === 'placepeg' || sub === 'cellfix' || sub === 'cellseal' || sub === 'mapcell' || sub === 'wherecell' || sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'nigra' || sub === 'rednucleus' || sub === 'pons' || sub === 'aqueduct' || sub === 'brainstem')

  useFrame(() => {
    root.current.visible = world.peel > 0.42
    mat.emissiveIntensity = on ? 0.52 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0, 2.92, -0.01]}>
      <mesh scale={[0.02, 0.018, 0.02]} material={mat} onClick={midTap} onPointerOver={hover} onPointerOut={unhover}>
        <cylinderGeometry args={[1, 1.1, 1, 10]} />
      </mesh>
      <mesh position={[0, -0.014, 0]} scale={0.01} material={mat} onClick={ponsTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
    </group>
  )
}

function Type2SoapMakers() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('lungs', '#ffd43b', { emissiveIntensity: 0.46 }), [])
  const t2Tap = insideTap('lungs', 'lungs', undefined, 'type2')
  const soapTap = insideTap('lungs', 'lungs', undefined, 'surfactant')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'type2' || sub === 'lamellar' || sub === 'type1' || sub === 'surfactant' || sub === 'sacs')

  useFrame(() => {
    root.current.visible = world.peel > 0.32
    mat.emissiveIntensity = on ? 0.54 + life.breath * 0.15 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root}>
      {([0, 1, 2, 3] as const).map((i) => (
        <mesh
          key={i}
          position={[0.4 + Math.sin(i) * 0.02, 1.7 + (i % 2) * 0.015, 0.24 + Math.cos(i) * 0.015]}
          scale={0.008}
          material={mat}
          onClick={i < 2 ? t2Tap : soapTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
    </group>
  )
}

function ReissnerRoofSkin() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('ears', '#f8f0ff', {
        opacity: 0.4,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.4,
      }),
    [],
  )
  const reiTap = insideTap('ears', 'ears', undefined, 'reissner')
  const scalaTap = insideTap('ears', 'ears', undefined, 'scalamedia')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'reissner' || sub === 'scalamedia' || sub === 'endolymph' || sub === 'perilymph')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.opacity = on ? 0.48 : 0.2
    mat.emissiveIntensity = on ? 0.5 : 0.14
    mat.userData.mult = on ? 1 : 0.38
  })

  return (
    <group ref={root} position={[-0.328, 2.837, -0.042]}>
      <mesh scale={[0.02, 0.002, 0.01]} material={mat} onClick={reiTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <mesh position={[0, -0.004, 0]} scale={[0.014, 0.002, 0.007]} material={mat} onClick={scalaTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
    </group>
  )
}

function FalxCerebriMidSail() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('skull', '#f8f0c8', {
        opacity: 0.28,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.36,
      }),
    [],
  )
  const falxTap = insideTap('skull', 'brain', undefined, 'falx')
  const duraTap = insideTap('skull', 'brain', undefined, 'dura')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'falx' || sub === 'tentorium' || sub === 'sagittalsinus' || sub === 'dura' || sub === 'meninges' || sub === 'hemispheres' || sub === 'corpus')

  useFrame(() => {
    root.current.visible = world.peel > 0.42
    mat.opacity = on ? 0.36 : 0.14
    mat.emissiveIntensity = on ? 0.46 : 0.12
    mat.userData.mult = on ? 1 : 0.36
  })

  return (
    <group ref={root} position={[0, 2.96, 0.02]}>
      <mesh scale={[0.004, 0.12, 0.08]} material={mat} onClick={falxTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <mesh position={[0, 0.02, 0]} scale={0.03} material={mat} onClick={duraTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 10, 8]} />
      </mesh>
    </group>
  )
}

function CerebralAqueductMidPipe() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#74c0fc', { emissiveIntensity: 0.42 }), [])
  const aqTap = insideTap('brain', 'brain', undefined, 'aqueduct')
  const csfTap = insideTap('brain', 'brain', undefined, 'csf')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'aqueduct' || sub === 'fourthventricle' || sub === 'csf' || sub === 'choroidplexus' || sub === 'brainstem')

  useFrame(() => {
    root.current.visible = world.peel > 0.42
    mat.emissiveIntensity = on ? 0.5 : 0.14
    mat.userData.mult = on ? 1 : 0.36
  })

  return (
    <group ref={root} position={[0, 2.915, 0]}>
      <mesh rotation={[0.4, 0, 0]} scale={[0.006, 0.006, 0.04]} material={mat} onClick={aqTap} onPointerOver={hover} onPointerOut={unhover}>
        <capsuleGeometry args={[1, 1.2, 4, 8]} />
      </mesh>
      <mesh position={[0, 0.012, 0.01]} scale={0.008} material={mat} onClick={csfTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
      <MeningesCsfFloatLink />
    </group>
  )
}

function Type1GasWallSheets() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('lungs', '#e7f5ff', {
        opacity: 0.32,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.38,
      }),
    [],
  )
  const t1Tap = insideTap('lungs', 'lungs', undefined, 'type1')
  const sacTap = insideTap('lungs', 'lungs', undefined, 'sacs')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'type1' || sub === 'bloodair' || sub === 'macrophage' || sub === 'sacs' || sub === 'type2' || sub === 'surfactant')

  useFrame(() => {
    root.current.visible = world.peel > 0.32
    mat.opacity = on ? 0.4 + life.breath * 0.06 : 0.14
    mat.emissiveIntensity = on ? 0.48 : 0.12
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.43, 1.74, 0.21]}>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[Math.cos(i * 2.1) * 0.02, Math.sin(i * 1.7) * 0.015, i * 0.008]}
          scale={[0.03 - i * 0.004, 0.002, 0.022 - i * 0.003]}
          material={mat}
          onClick={i === 0 ? t1Tap : sacTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
    </group>
  )
}

function SpiralGanglionNerveHub() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#fcc419', { emissiveIntensity: 0.46 }), [])
  const gangTap = insideTap('ears', 'ears', undefined, 'spiralganglion')
  const cortiTap = insideTap('ears', 'ears', undefined, 'organofcorti')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'spiralganglion' || sub === 'modiolus' || sub === 'organofcorti' || sub === 'haircells' || sub === 'brain' || sub === 'cochlea')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.emissiveIntensity = on ? 0.54 + life.soundRipple * 0.2 : 0.14
    mat.userData.mult = on ? 1 : 0.38
  })

  return (
    <group ref={root} position={[-0.322, 2.836, -0.045]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 1.6) * 0.008, Math.cos(i * 1.2) * 0.006, i * 0.003]}
          scale={0.007}
          material={mat}
          onClick={i < 2 ? gangTap : cortiTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
    </group>
  )
}

function SagittalSinusMidVein() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('vessels', '#fa5252', { emissiveIntensity: 0.44 }), [])
  const sinTap = insideTap('vessels', 'brain', undefined, 'sagittalsinus')
  const falxTap = insideTap('skull', 'brain', undefined, 'falx')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'sagittalsinus' || sub === 'arachnoidgran' || sub === 'falx' || sub === 'dura' || sub === 'csf' || sub === 'meninges')

  useFrame(() => {
    root.current.visible = world.peel > 0.42
    mat.emissiveIntensity = on ? 0.52 : 0.14
    mat.userData.mult = on ? 1 : 0.36
  })

  return (
    <group ref={root} position={[0, 3.0, 0]}>
      <mesh scale={[0.01, 0.01, 0.09]} material={mat} onClick={sinTap} onPointerOver={hover} onPointerOut={unhover}>
        <capsuleGeometry args={[1, 1.4, 4, 8]} />
      </mesh>
      <mesh position={[0, -0.02, 0]} scale={[0.003, 0.04, 0.05]} material={mat} onClick={falxTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
    </group>
  )
}

function FourthVentricleHindBath() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('brain', '#66d9e8', {
        opacity: 0.36,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.4,
      }),
    [],
  )
  const fvTap = insideTap('brain', 'brain', undefined, 'fourthventricle')
  const aqTap = insideTap('brain', 'brain', undefined, 'aqueduct')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'fourthventricle' || sub === 'magendie' || sub === 'luschka' || sub === 'aqueduct' || sub === 'csf' || sub === 'pons' || sub === 'medulla' || sub === 'cerebellum')

  useFrame(() => {
    root.current.visible = world.peel > 0.42
    mat.opacity = on ? 0.44 : 0.16
    mat.emissiveIntensity = on ? 0.5 : 0.12
    mat.userData.mult = on ? 1 : 0.36
  })

  return (
    <group ref={root} position={[0, 2.9, -0.04]}>
      <mesh scale={[0.028, 0.012, 0.02]} material={mat} onClick={fvTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <mesh position={[0, 0.014, 0.02]} scale={0.008} material={mat} onClick={aqTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
    </group>
  )
}

function MacrophageDustEaters() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('immune', '#94d82d', { emissiveIntensity: 0.44 }), [])
  const macTap = insideTap('immune', 'lungs', undefined, 'macrophage')
  const t1Tap = insideTap('lungs', 'lungs', undefined, 'type1')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'macrophage' || sub === 'type1' || sub === 'bloodair' || sub === 'sacs' || sub === 'type2')

  useFrame(() => {
    root.current.visible = world.peel > 0.32
    mat.emissiveIntensity = on ? 0.52 + life.breath * 0.12 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root}>
      {([0, 1, 2, 3] as const).map((i) => (
        <mesh
          key={i}
          position={[0.44 + Math.sin(i * 1.8) * 0.018, 1.73 + (i % 2) * 0.012, 0.23 + Math.cos(i * 1.5) * 0.014]}
          scale={0.007}
          material={mat}
          onClick={i < 2 ? macTap : t1Tap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
    </group>
  )
}

function ModiolusBonyCore() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('skull', '#e9ecef', { emissiveIntensity: 0.38 }), [])
  const modTap = insideTap('skull', 'ears', undefined, 'modiolus')
  const gangTap = insideTap('ears', 'ears', undefined, 'spiralganglion')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'modiolus' || sub === 'spiralganglion' || sub === 'cochlea' || sub === 'organofcorti')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.emissiveIntensity = on ? 0.48 : 0.14
    mat.userData.mult = on ? 1 : 0.38
  })

  return (
    <group ref={root} position={[-0.32, 2.834, -0.048]}>
      <mesh scale={[0.012, 0.016, 0.012]} material={mat} onClick={modTap} onPointerOver={hover} onPointerOut={unhover}>
        <cylinderGeometry args={[1, 1.15, 1, 10]} />
      </mesh>
      <mesh position={[0.006, 0.008, 0]} scale={0.006} material={mat} onClick={gangTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
    </group>
  )
}

function ArachnoidGranDrainBuds() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('brain', '#ced4da', {
        opacity: 0.4,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.4,
      }),
    [],
  )
  const granTap = insideTap('brain', 'brain', undefined, 'arachnoidgran')
  const sinTap = insideTap('vessels', 'brain', undefined, 'sagittalsinus')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'arachnoidgran' || sub === 'sagittalsinus' || sub === 'csf' || sub === 'arachnoid' || sub === 'falx')

  useFrame(() => {
    root.current.visible = world.peel > 0.42
    mat.opacity = on ? 0.48 : 0.18
    mat.emissiveIntensity = on ? 0.5 : 0.14
    mat.userData.mult = on ? 1 : 0.36
  })

  return (
    <group ref={root} position={[0, 3.01, 0.01]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[(i - 1.5) * 0.012, Math.sin(i) * 0.004, (i % 2) * 0.008]}
          scale={0.006}
          material={mat}
          onClick={i < 2 ? granTap : sinTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
    </group>
  )
}

function MagendieMidExit() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#22b8cf', { emissiveIntensity: 0.44 }), [])
  const magTap = insideTap('brain', 'brain', undefined, 'magendie')
  const fvTap = insideTap('brain', 'brain', undefined, 'fourthventricle')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'magendie' || sub === 'cisternamagna' || sub === 'fourthventricle' || sub === 'csf' || sub === 'medulla' || sub === 'cerebellum')

  useFrame(() => {
    root.current.visible = world.peel > 0.42
    mat.emissiveIntensity = on ? 0.52 : 0.14
    mat.userData.mult = on ? 1 : 0.36
  })

  return (
    <group ref={root} position={[0, 2.888, -0.05]}>
      <mesh scale={[0.01, 0.008, 0.014]} material={mat} onClick={magTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <mesh position={[0, 0.01, 0.012]} scale={0.008} material={mat} onClick={fvTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
    </group>
  )
}

function LamellarSoapVaults() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('lungs', '#fab005', { emissiveIntensity: 0.46 }), [])
  const lamTap = insideTap('lungs', 'lungs', undefined, 'lamellar')
  const t2Tap = insideTap('lungs', 'lungs', undefined, 'type2')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'lamellar' || sub === 'type2' || sub === 'surfactant')

  useFrame(() => {
    root.current.visible = world.peel > 0.32
    mat.emissiveIntensity = on ? 0.54 + life.breath * 0.12 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.395, 1.695, 0.25]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 1.7) * 0.012, i * 0.004, Math.cos(i * 1.4) * 0.01]}
          scale={[0.008, 0.004, 0.008]}
          material={mat}
          onClick={i < 2 ? lamTap : t2Tap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
    </group>
  )
}

function InnerHairSignalRow() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#f06595', { emissiveIntensity: 0.48 }), [])
  const ihcTap = insideTap('ears', 'ears', undefined, 'innerhc')
  const hairTap = insideTap('ears', 'ears', undefined, 'haircells')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'innerhc' || sub === 'outerhc' || sub === 'stereocilia' || sub === 'tiplinks' || sub === 'metchannel' || sub === 'kentry' || sub === 'hcdepol' || sub === 'ribbonsyn' || sub === 'glutves' || sub === 'amparec' || sub === 'nmdarec' || sub === 'cacurrent' || sub === 'anspike' || sub === 'cochnuc' || sub === 'bushycell' || sub === 'endbulb' || sub === 'activezone' || sub === 'snare' || sub === 'syt' || sub === 'complexin' || sub === 'munc18' || sub === 'munc13' || sub === 'snap25' || sub === 'vamp' || sub === 'fport' || sub === 'glutout' || sub === 'spill' || sub === 'extrasyn' || sub === 'nmdaextra' || sub === 'caextra' || sub === 'plastictune' || sub === 'gainset' || sub === 'endgain' || sub === 'spikeamp' || sub === 'bushydrive' || sub === 'timingpush' || sub === 'coincidelock' || sub === 'beatsnap' || sub === 'zerolat' || sub === 'phasefit' || sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'haircells' || sub === 'organofcorti' || sub === 'spiralganglion' || sub === 'tectorial')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.emissiveIntensity = on ? 0.56 + life.soundRipple * 0.3 : 0.14
    mat.userData.mult = on ? 1 : 0.38
  })

  return (
    <group ref={root} position={[-0.327, 2.837, -0.041]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[i * 0.0035 - 0.005, 0.002, i * 0.0006]}
          scale={[0.004, 0.01, 0.003]}
          material={mat}
          onClick={i < 2 ? ihcTap : hairTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
    </group>
  )
}

function TentoriumShelfTent() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('skull', '#f8f0c8', {
        opacity: 0.3,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.36,
      }),
    [],
  )
  const tentTap = insideTap('skull', 'brain', undefined, 'tentorium')
  const duraTap = insideTap('skull', 'brain', undefined, 'dura')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'tentorium' || sub === 'dura' || sub === 'falx' || sub === 'cerebellum' || sub === 'meninges')

  useFrame(() => {
    root.current.visible = world.peel > 0.42
    mat.opacity = on ? 0.38 : 0.14
    mat.emissiveIntensity = on ? 0.46 : 0.12
    mat.userData.mult = on ? 1 : 0.36
  })

  return (
    <group ref={root} position={[0, 2.93, -0.06]}>
      <mesh scale={[0.12, 0.004, 0.08]} material={mat} onClick={tentTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <mesh position={[0, 0.02, 0.02]} scale={0.028} material={mat} onClick={duraTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 10, 8]} />
      </mesh>
    </group>
  )
}

function CisternaMagnaHindPool() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('brain', '#66d9e8', {
        opacity: 0.38,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.4,
      }),
    [],
  )
  const cisTap = insideTap('brain', 'brain', undefined, 'cisternamagna')
  const magTap = insideTap('brain', 'brain', undefined, 'magendie')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'cisternamagna' || sub === 'magendie' || sub === 'luschka' || sub === 'csf' || sub === 'medulla' || sub === 'cerebellum' || sub === 'fourthventricle')

  useFrame(() => {
    root.current.visible = world.peel > 0.42
    mat.opacity = on ? 0.46 : 0.16
    mat.emissiveIntensity = on ? 0.5 : 0.12
    mat.userData.mult = on ? 1 : 0.36
  })

  return (
    <group ref={root} position={[0, 2.875, -0.06]}>
      <mesh scale={[0.03, 0.014, 0.024]} material={mat} onClick={cisTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 10, 8]} />
      </mesh>
      <mesh position={[0, 0.012, 0.01]} scale={0.008} material={mat} onClick={magTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
    </group>
  )
}

function BloodAirThinCross() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('vessels', '#ff8787', {
        opacity: 0.35,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.4,
      }),
    [],
  )
  const baTap = insideTap('vessels', 'lungs', undefined, 'bloodair')
  const t1Tap = insideTap('lungs', 'lungs', undefined, 'type1')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'bloodair' || sub === 'endothelium' || sub === 'basement' || sub === 'pericyte' || sub === 'tightjunc' || sub === 'claudin' || sub === 'occludin' || sub === 'zo1' || sub === 'actinlink' || sub === 'vinculin' || sub === 'talin' || sub === 'integrin' || sub === 'collagen' || sub === 'laminin' || sub === 'nidogen' || sub === 'perlecan' || sub === 'heparan' || sub === 'sulfation' || sub === 'fgfbind' || sub === 'fgfr' || sub === 'rasmapk' || sub === 'erk' || sub === 'creb' || sub === 'fos' || sub === 'jun' || sub === 'ap1' || sub === 'txnprog' || sub === 'matrixgene' || sub === 'collsyn' || sub === 'fibassemble' || sub === 'crosslink' || sub === 'basesheet' || sub === 'sheetseal' || sub === 'sealclamp' || sub === 'edgeglue' || sub === 'rimweld' || sub === 'seamcure' || sub === 'flexskin' || sub === 'gaspass' || sub === 'o2lane' || sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'type1' || sub === 'sacs' || sub === 'surfactant')

  useFrame(() => {
    root.current.visible = world.peel > 0.32
    mat.opacity = on ? 0.42 + life.breath * 0.06 : 0.14
    mat.emissiveIntensity = on ? 0.5 : 0.12
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.435, 1.745, 0.215]}>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 2) * 0.015, i * 0.003, Math.cos(i * 1.8) * 0.012]}
          scale={[0.028 - i * 0.004, 0.0015, 0.02 - i * 0.003]}
          material={mat}
          onClick={i === 0 ? baTap : t1Tap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
    </group>
  )
}

function OuterHairAmpRow() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#ff922b', { emissiveIntensity: 0.46 }), [])
  const ohcTap = insideTap('ears', 'ears', undefined, 'outerhc')
  const ihcTap = insideTap('ears', 'ears', undefined, 'innerhc')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'outerhc' || sub === 'stereocilia' || sub === 'tiplinks' || sub === 'metchannel' || sub === 'kentry' || sub === 'hcdepol' || sub === 'ribbonsyn' || sub === 'glutves' || sub === 'amparec' || sub === 'nmdarec' || sub === 'cacurrent' || sub === 'anspike' || sub === 'cochnuc' || sub === 'bushycell' || sub === 'endbulb' || sub === 'activezone' || sub === 'snare' || sub === 'syt' || sub === 'complexin' || sub === 'munc18' || sub === 'munc13' || sub === 'snap25' || sub === 'vamp' || sub === 'fport' || sub === 'glutout' || sub === 'spill' || sub === 'extrasyn' || sub === 'nmdaextra' || sub === 'caextra' || sub === 'plastictune' || sub === 'gainset' || sub === 'endgain' || sub === 'spikeamp' || sub === 'bushydrive' || sub === 'timingpush' || sub === 'coincidelock' || sub === 'beatsnap' || sub === 'zerolat' || sub === 'phasefit' || sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'innerhc' || sub === 'haircells' || sub === 'tectorial' || sub === 'organofcorti')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.emissiveIntensity = on ? 0.54 + life.soundRipple * 0.28 : 0.14
    mat.userData.mult = on ? 1 : 0.38
  })

  return (
    <group ref={root} position={[-0.325, 2.838, -0.04]}>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh
          key={i}
          position={[i * 0.003 - 0.006, 0.004, i * 0.0005]}
          scale={[0.0035, 0.009, 0.0028]}
          material={mat}
          onClick={i < 3 ? ohcTap : ihcTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
    </group>
  )
}

function LuschkaSideExit() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#15aabf', { emissiveIntensity: 0.44 }), [])
  const lusTap = insideTap('brain', 'brain', undefined, 'luschka')
  const fvTap = insideTap('brain', 'brain', undefined, 'fourthventricle')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'luschka' || sub === 'fourthventricle' || sub === 'magendie' || sub === 'csf' || sub === 'pons' || sub === 'cerebellum')

  useFrame(() => {
    root.current.visible = world.peel > 0.42
    mat.emissiveIntensity = on ? 0.52 : 0.14
    mat.userData.mult = on ? 1 : 0.36
  })

  return (
    <group ref={root}>
      {([-1, 1] as const).map((s) => (
        <mesh
          key={s}
          position={[s * 0.025, 2.895, -0.045]}
          scale={0.009}
          material={mat}
          onClick={s < 0 ? lusTap : fvTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
    </group>
  )
}

function NigraDopamineBand() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#495057', { emissiveIntensity: 0.42 }), [])
  const nigTap = insideTap('brain', 'brain', undefined, 'nigra')
  const midTap = insideTap('brain', 'brain', undefined, 'midbrain')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'nigra' || sub === 'rednucleus' || sub === 'colliculus' || sub === 'midbrain' || sub === 'pons' || sub === 'brainstem')

  useFrame(() => {
    root.current.visible = world.peel > 0.42
    mat.emissiveIntensity = on ? 0.5 : 0.12
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.015, 2.918, -0.015]}>
      <mesh scale={[0.022, 0.006, 0.012]} material={mat} onClick={nigTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <mesh position={[-0.01, 0.008, 0]} scale={0.01} material={mat} onClick={midTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
    </group>
  )
}

function EndotheliumVesselSkin() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('vessels', '#fa5252', { emissiveIntensity: 0.44 }), [])
  const endTap = insideTap('vessels', 'lungs', undefined, 'endothelium')
  const baTap = insideTap('vessels', 'lungs', undefined, 'bloodair')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'endothelium' || sub === 'basement' || sub === 'pericyte' || sub === 'tightjunc' || sub === 'claudin' || sub === 'occludin' || sub === 'zo1' || sub === 'actinlink' || sub === 'vinculin' || sub === 'talin' || sub === 'integrin' || sub === 'collagen' || sub === 'laminin' || sub === 'nidogen' || sub === 'perlecan' || sub === 'heparan' || sub === 'sulfation' || sub === 'fgfbind' || sub === 'fgfr' || sub === 'rasmapk' || sub === 'erk' || sub === 'creb' || sub === 'fos' || sub === 'jun' || sub === 'ap1' || sub === 'txnprog' || sub === 'matrixgene' || sub === 'collsyn' || sub === 'fibassemble' || sub === 'crosslink' || sub === 'basesheet' || sub === 'sheetseal' || sub === 'sealclamp' || sub === 'edgeglue' || sub === 'rimweld' || sub === 'seamcure' || sub === 'flexskin' || sub === 'gaspass' || sub === 'o2lane' || sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'bloodair' || sub === 'type1' || sub === 'sacs')

  useFrame(() => {
    root.current.visible = world.peel > 0.32
    mat.emissiveIntensity = on ? 0.52 + life.breath * 0.1 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.438, 1.748, 0.218]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 1.9) * 0.012, (i % 2) * 0.008, Math.cos(i * 1.6) * 0.01]}
          scale={0.006}
          material={mat}
          onClick={i < 2 ? endTap : baTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
    </group>
  )
}

function StereociliaTipHairs() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#ffa8a8', { emissiveIntensity: 0.48 }), [])
  const sterTap = insideTap('ears', 'ears', undefined, 'stereocilia')
  const ihcTap = insideTap('ears', 'ears', undefined, 'innerhc')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'stereocilia' || sub === 'tiplinks' || sub === 'metchannel' || sub === 'kentry' || sub === 'hcdepol' || sub === 'ribbonsyn' || sub === 'glutves' || sub === 'amparec' || sub === 'nmdarec' || sub === 'cacurrent' || sub === 'anspike' || sub === 'cochnuc' || sub === 'bushycell' || sub === 'endbulb' || sub === 'activezone' || sub === 'snare' || sub === 'syt' || sub === 'complexin' || sub === 'munc18' || sub === 'munc13' || sub === 'snap25' || sub === 'vamp' || sub === 'fport' || sub === 'glutout' || sub === 'spill' || sub === 'extrasyn' || sub === 'nmdaextra' || sub === 'caextra' || sub === 'plastictune' || sub === 'gainset' || sub === 'endgain' || sub === 'spikeamp' || sub === 'bushydrive' || sub === 'timingpush' || sub === 'coincidelock' || sub === 'beatsnap' || sub === 'zerolat' || sub === 'phasefit' || sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'innerhc' || sub === 'outerhc' || sub === 'haircells' || sub === 'tectorial')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.emissiveIntensity = on ? 0.56 + life.soundRipple * 0.32 : 0.14
    mat.userData.mult = on ? 1 : 0.38
  })

  return (
    <group ref={root} position={[-0.326, 2.839, -0.039]}>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh
          key={i}
          position={[i * 0.0028 - 0.005, 0.006 + i * 0.001, i * 0.0004]}
          scale={[0.002, 0.008 + i * 0.0008, 0.002]}
          material={mat}
          onClick={i < 3 ? sterTap : ihcTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
    </group>
  )
}

function OdontoblastDentinMakers() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('mouth', '#ffc9c9', { emissiveIntensity: 0.44 }), [])
  const odTap = insideTap('mouth', 'mouth', undefined, 'odontoblast')
  const pulpTap = insideTap('mouth', 'mouth', undefined, 'pulp')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'odontoblast' || sub === 'predentin' || sub === 'mineralfront' || sub === 'hapcrystal' || sub === 'fluorapat' || sub === 'remin' || sub === 'salivamin' || sub === 'enamelpell' || sub === 'plaque' || sub === 'plaqueacid' || sub === 'whitespot' || sub === 'enamelpore' || sub === 'porefluid' || sub === 'caion' || sub === 'phosphate' || sub === 'apatite' || sub === 'lattice' || sub === 'fluseed' || sub === 'caf2' || sub === 'frelease' || sub === 'acidbuf' || sub === 'phguard' || sub === 'reminlock' || sub === 'chalkheal' || sub === 'enamelshine' || sub === 'hardface' || sub === 'acidresist' || sub === 'fluorarmor' || sub === 'plaqueblock' || sub === 'sugarguard' || sub === 'mealguard' || sub === 'biteguard' || sub === 'chewshield' || sub === 'grindpad' || sub === 'forceface' || sub === 'bitebrace' || sub === 'axisring' || sub === 'biteaxis' || sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'pulp' || sub === 'dentin' || sub === 'denttubules' || sub === 'teeth')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.52 + life.chew * 0.12 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.048, 2.676, 0.422]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 1.5) * 0.008, Math.cos(i) * 0.005, i * 0.002]}
          scale={0.005}
          material={mat}
          onClick={i < 2 ? odTap : pulpTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
    </group>
  )
}

function RedNucleusCrawlHub() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#fa5252', { emissiveIntensity: 0.44 }), [])
  const redTap = insideTap('brain', 'brain', undefined, 'rednucleus')
  const nigTap = insideTap('brain', 'brain', undefined, 'nigra')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'rednucleus' || sub === 'nigra' || sub === 'colliculus' || sub === 'midbrain' || sub === 'pons' || sub === 'brainstem')

  useFrame(() => {
    root.current.visible = world.peel > 0.42
    mat.emissiveIntensity = on ? 0.52 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[-0.012, 2.916, -0.012]}>
      <mesh scale={0.012} material={mat} onClick={redTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 10, 8]} />
      </mesh>
      <mesh position={[0.014, -0.004, 0]} scale={[0.016, 0.005, 0.01]} material={mat} onClick={nigTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
    </group>
  )
}

function BasementGlueSheet() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('lungs', '#e9ecef', {
        opacity: 0.34,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.38,
      }),
    [],
  )
  const baseTap = insideTap('lungs', 'lungs', undefined, 'basement')
  const endTap = insideTap('vessels', 'lungs', undefined, 'endothelium')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'basement' || sub === 'pericyte' || sub === 'tightjunc' || sub === 'claudin' || sub === 'occludin' || sub === 'zo1' || sub === 'actinlink' || sub === 'vinculin' || sub === 'talin' || sub === 'integrin' || sub === 'collagen' || sub === 'laminin' || sub === 'nidogen' || sub === 'perlecan' || sub === 'heparan' || sub === 'sulfation' || sub === 'fgfbind' || sub === 'fgfr' || sub === 'rasmapk' || sub === 'erk' || sub === 'creb' || sub === 'fos' || sub === 'jun' || sub === 'ap1' || sub === 'txnprog' || sub === 'matrixgene' || sub === 'collsyn' || sub === 'fibassemble' || sub === 'crosslink' || sub === 'basesheet' || sub === 'sheetseal' || sub === 'sealclamp' || sub === 'edgeglue' || sub === 'rimweld' || sub === 'seamcure' || sub === 'flexskin' || sub === 'gaspass' || sub === 'o2lane' || sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'endothelium' || sub === 'bloodair' || sub === 'type1')

  useFrame(() => {
    root.current.visible = world.peel > 0.32
    mat.opacity = on ? 0.42 + life.breath * 0.05 : 0.14
    mat.emissiveIntensity = on ? 0.48 : 0.12
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.436, 1.746, 0.216]}>
      {[0, 1].map((i) => (
        <mesh
          key={i}
          position={[i * 0.01 - 0.005, i * 0.002, 0]}
          scale={[0.026, 0.0012, 0.018]}
          material={mat}
          onClick={i === 0 ? baseTap : endTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
    </group>
  )
}

function TipLinksZipper() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#fcc419', { emissiveIntensity: 0.48 }), [])
  const tipTap = insideTap('ears', 'ears', undefined, 'tiplinks')
  const sterTap = insideTap('ears', 'ears', undefined, 'stereocilia')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'tiplinks' || sub === 'metchannel' || sub === 'kentry' || sub === 'hcdepol' || sub === 'ribbonsyn' || sub === 'glutves' || sub === 'amparec' || sub === 'nmdarec' || sub === 'cacurrent' || sub === 'anspike' || sub === 'cochnuc' || sub === 'bushycell' || sub === 'endbulb' || sub === 'activezone' || sub === 'snare' || sub === 'syt' || sub === 'complexin' || sub === 'munc18' || sub === 'munc13' || sub === 'snap25' || sub === 'vamp' || sub === 'fport' || sub === 'glutout' || sub === 'spill' || sub === 'extrasyn' || sub === 'nmdaextra' || sub === 'caextra' || sub === 'plastictune' || sub === 'gainset' || sub === 'endgain' || sub === 'spikeamp' || sub === 'bushydrive' || sub === 'timingpush' || sub === 'coincidelock' || sub === 'beatsnap' || sub === 'zerolat' || sub === 'phasefit' || sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'stereocilia' || sub === 'innerhc' || sub === 'outerhc' || sub === 'haircells')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.emissiveIntensity = on ? 0.56 + life.soundRipple * 0.3 : 0.14
    mat.userData.mult = on ? 1 : 0.38
  })

  return (
    <group ref={root} position={[-0.3255, 2.84, -0.0385]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[i * 0.0025 - 0.004, 0.008, i * 0.0003]}
          scale={[0.0015, 0.0015, 0.006]}
          material={mat}
          onClick={i < 2 ? tipTap : sterTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
    </group>
  )
}

function DentinalTubePaths() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('mouth', '#ffe8cc', { emissiveIntensity: 0.42 }), [])
  const tubTap = insideTap('mouth', 'mouth', undefined, 'denttubules')
  const dentTap = insideTap('mouth', 'mouth', undefined, 'dentin')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'denttubules' || sub === 'predentin' || sub === 'mineralfront' || sub === 'hapcrystal' || sub === 'fluorapat' || sub === 'remin' || sub === 'salivamin' || sub === 'enamelpell' || sub === 'plaque' || sub === 'plaqueacid' || sub === 'whitespot' || sub === 'enamelpore' || sub === 'porefluid' || sub === 'caion' || sub === 'phosphate' || sub === 'apatite' || sub === 'lattice' || sub === 'fluseed' || sub === 'caf2' || sub === 'frelease' || sub === 'acidbuf' || sub === 'phguard' || sub === 'reminlock' || sub === 'chalkheal' || sub === 'enamelshine' || sub === 'hardface' || sub === 'acidresist' || sub === 'fluorarmor' || sub === 'plaqueblock' || sub === 'sugarguard' || sub === 'mealguard' || sub === 'biteguard' || sub === 'chewshield' || sub === 'grindpad' || sub === 'forceface' || sub === 'bitebrace' || sub === 'axisring' || sub === 'biteaxis' || sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'dentin' || sub === 'odontoblast' || sub === 'pulp' || sub === 'teeth')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.5 + life.chew * 0.1 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.052, 2.677, 0.428]}>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh
          key={i}
          position={[(i - 2) * 0.003, i * 0.002 - 0.004, 0]}
          scale={[0.0015, 0.01, 0.0015]}
          material={mat}
          onClick={i < 3 ? tubTap : dentTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
    </group>
  )
}

function ColliculusGazeHill() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#fab005', { emissiveIntensity: 0.44 }), [])
  const colTap = insideTap('brain', 'brain', undefined, 'colliculus')
  const midTap = insideTap('brain', 'brain', undefined, 'midbrain')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'colliculus' || sub === 'incolliculus' || sub === 'lemniscus' || sub === 'llnuclei' || sub === 'ildmap' || sub === 'itdmap' || sub === 'delayline' || sub === 'coincell' || sub === 'mso' || sub === 'lso' || sub === 'soc' || sub === 'trapz' || sub === 'mntb' || sub === 'glycine' || sub === 'glyrec' || sub === 'gephyrin' || sub === 'clion' || sub === 'kcc2' || sub === 'nkcc1' || sub === 'ecl' || sub === 'shunt' || sub === 'ildhush' || sub === 'sidebias' || sub === 'spacecode' || sub === 'wherecue' || sub === 'audspace' || sub === 'locmap' || sub === 'hemifield' || sub === 'laterality' || sub === 'sideselect' || sub === 'wherelock' || sub === 'placelock' || sub === 'mapanchor' || sub === 'gridstake' || sub === 'placepeg' || sub === 'cellfix' || sub === 'cellseal' || sub === 'mapcell' || sub === 'wherecell' || sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'midbrain' || sub === 'nigra' || sub === 'rednucleus' || sub === 'aqueduct')

  useFrame(() => {
    root.current.visible = world.peel > 0.42
    mat.emissiveIntensity = on ? 0.52 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0, 2.925, -0.005]}>
      <mesh scale={[0.024, 0.01, 0.016]} material={mat} onClick={colTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 10, 8]} />
      </mesh>
      <mesh position={[0, -0.012, 0]} scale={0.01} material={mat} onClick={midTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
    </group>
  )
}

function PericyteCapWrap() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('vessels', '#ff8787', { emissiveIntensity: 0.44 }), [])
  const perTap = insideTap('vessels', 'lungs', undefined, 'pericyte')
  const baseTap = insideTap('lungs', 'lungs', undefined, 'basement')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'pericyte' || sub === 'tightjunc' || sub === 'claudin' || sub === 'occludin' || sub === 'zo1' || sub === 'actinlink' || sub === 'vinculin' || sub === 'talin' || sub === 'integrin' || sub === 'collagen' || sub === 'laminin' || sub === 'nidogen' || sub === 'perlecan' || sub === 'heparan' || sub === 'sulfation' || sub === 'fgfbind' || sub === 'fgfr' || sub === 'rasmapk' || sub === 'erk' || sub === 'creb' || sub === 'fos' || sub === 'jun' || sub === 'ap1' || sub === 'txnprog' || sub === 'matrixgene' || sub === 'collsyn' || sub === 'fibassemble' || sub === 'crosslink' || sub === 'basesheet' || sub === 'sheetseal' || sub === 'sealclamp' || sub === 'edgeglue' || sub === 'rimweld' || sub === 'seamcure' || sub === 'flexskin' || sub === 'gaspass' || sub === 'o2lane' || sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'basement' || sub === 'endothelium' || sub === 'bloodair')

  useFrame(() => {
    root.current.visible = world.peel > 0.32
    mat.emissiveIntensity = on ? 0.52 + life.breath * 0.1 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root}>
      {([0, 1, 2, 3] as const).map((i) => (
        <mesh
          key={i}
          position={[0.44 + Math.sin(i * 1.7) * 0.012, 1.75 + (i % 2) * 0.01, 0.22 + Math.cos(i * 1.4) * 0.01]}
          scale={0.006}
          material={mat}
          onClick={i < 2 ? perTap : baseTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
    </group>
  )
}

function MetChannelGatePore() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#22b8cf', { emissiveIntensity: 0.5 }), [])
  const metTap = insideTap('ears', 'ears', undefined, 'metchannel')
  const tipTap = insideTap('ears', 'ears', undefined, 'tiplinks')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'metchannel' || sub === 'kentry' || sub === 'hcdepol' || sub === 'ribbonsyn' || sub === 'glutves' || sub === 'amparec' || sub === 'nmdarec' || sub === 'cacurrent' || sub === 'anspike' || sub === 'cochnuc' || sub === 'bushycell' || sub === 'endbulb' || sub === 'activezone' || sub === 'snare' || sub === 'syt' || sub === 'complexin' || sub === 'munc18' || sub === 'munc13' || sub === 'snap25' || sub === 'vamp' || sub === 'fport' || sub === 'glutout' || sub === 'spill' || sub === 'extrasyn' || sub === 'nmdaextra' || sub === 'caextra' || sub === 'plastictune' || sub === 'gainset' || sub === 'endgain' || sub === 'spikeamp' || sub === 'bushydrive' || sub === 'timingpush' || sub === 'coincidelock' || sub === 'beatsnap' || sub === 'zerolat' || sub === 'phasefit' || sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'tiplinks' || sub === 'stereocilia' || sub === 'innerhc' || sub === 'haircells')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.emissiveIntensity = on ? 0.58 + life.soundRipple * 0.35 : 0.14
    mat.userData.mult = on ? 1 : 0.38
  })

  return (
    <group ref={root} position={[-0.325, 2.841, -0.038]}>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[i * 0.003 - 0.003, 0.01, i * 0.0004]}
          scale={0.004}
          material={mat}
          onClick={i < 2 ? metTap : tipTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
    </group>
  )
}

function PredentinSoftFront() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('mouth', '#fff4e6', {
        opacity: 0.4,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.4,
      }),
    [],
  )
  const preTap = insideTap('mouth', 'mouth', undefined, 'predentin')
  const odTap = insideTap('mouth', 'mouth', undefined, 'odontoblast')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'predentin' || sub === 'mineralfront' || sub === 'hapcrystal' || sub === 'fluorapat' || sub === 'remin' || sub === 'salivamin' || sub === 'enamelpell' || sub === 'plaque' || sub === 'plaqueacid' || sub === 'whitespot' || sub === 'enamelpore' || sub === 'porefluid' || sub === 'caion' || sub === 'phosphate' || sub === 'apatite' || sub === 'lattice' || sub === 'fluseed' || sub === 'caf2' || sub === 'frelease' || sub === 'acidbuf' || sub === 'phguard' || sub === 'reminlock' || sub === 'chalkheal' || sub === 'enamelshine' || sub === 'hardface' || sub === 'acidresist' || sub === 'fluorarmor' || sub === 'plaqueblock' || sub === 'sugarguard' || sub === 'mealguard' || sub === 'biteguard' || sub === 'chewshield' || sub === 'grindpad' || sub === 'forceface' || sub === 'bitebrace' || sub === 'axisring' || sub === 'biteaxis' || sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'odontoblast' || sub === 'dentin' || sub === 'denttubules' || sub === 'pulp')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.opacity = on ? 0.48 : 0.16
    mat.emissiveIntensity = on ? 0.5 + life.chew * 0.1 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.049, 2.677, 0.424]}>
      <mesh scale={[0.014, 0.003, 0.01]} material={mat} onClick={preTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <mesh position={[0, -0.006, 0]} scale={0.005} material={mat} onClick={odTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
    </group>
  )
}

function InColliculusSoundHill() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#be4bdb', { emissiveIntensity: 0.44 }), [])
  const inTap = insideTap('brain', 'brain', undefined, 'incolliculus')
  const colTap = insideTap('brain', 'brain', undefined, 'colliculus')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'incolliculus' || sub === 'lemniscus' || sub === 'llnuclei' || sub === 'ildmap' || sub === 'itdmap' || sub === 'delayline' || sub === 'coincell' || sub === 'mso' || sub === 'lso' || sub === 'soc' || sub === 'trapz' || sub === 'mntb' || sub === 'glycine' || sub === 'glyrec' || sub === 'gephyrin' || sub === 'clion' || sub === 'kcc2' || sub === 'nkcc1' || sub === 'ecl' || sub === 'shunt' || sub === 'ildhush' || sub === 'sidebias' || sub === 'spacecode' || sub === 'wherecue' || sub === 'audspace' || sub === 'locmap' || sub === 'hemifield' || sub === 'laterality' || sub === 'sideselect' || sub === 'wherelock' || sub === 'placelock' || sub === 'mapanchor' || sub === 'gridstake' || sub === 'placepeg' || sub === 'cellfix' || sub === 'cellseal' || sub === 'mapcell' || sub === 'wherecell' || sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'colliculus' || sub === 'midbrain' || sub === 'aqueduct' || sub === 'pons')

  useFrame(() => {
    root.current.visible = world.peel > 0.42
    mat.emissiveIntensity = on ? 0.52 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0, 2.918, -0.008]}>
      <mesh scale={[0.02, 0.01, 0.014]} material={mat} onClick={inTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 10, 8]} />
      </mesh>
      <mesh position={[0, 0.012, 0.004]} scale={0.01} material={mat} onClick={colTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
    </group>
  )
}

function TightJuncSealBeads() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('vessels', '#5c7cfa', { emissiveIntensity: 0.46 }), [])
  const tjTap = insideTap('vessels', 'lungs', undefined, 'tightjunc')
  const perTap = insideTap('vessels', 'lungs', undefined, 'pericyte')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'tightjunc' || sub === 'claudin' || sub === 'occludin' || sub === 'zo1' || sub === 'actinlink' || sub === 'vinculin' || sub === 'talin' || sub === 'integrin' || sub === 'collagen' || sub === 'laminin' || sub === 'nidogen' || sub === 'perlecan' || sub === 'heparan' || sub === 'sulfation' || sub === 'fgfbind' || sub === 'fgfr' || sub === 'rasmapk' || sub === 'erk' || sub === 'creb' || sub === 'fos' || sub === 'jun' || sub === 'ap1' || sub === 'txnprog' || sub === 'matrixgene' || sub === 'collsyn' || sub === 'fibassemble' || sub === 'crosslink' || sub === 'basesheet' || sub === 'sheetseal' || sub === 'sealclamp' || sub === 'edgeglue' || sub === 'rimweld' || sub === 'seamcure' || sub === 'flexskin' || sub === 'gaspass' || sub === 'o2lane' || sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'pericyte' || sub === 'basement' || sub === 'endothelium')

  useFrame(() => {
    root.current.visible = world.peel > 0.34
    mat.emissiveIntensity = on ? 0.54 + life.breath * 0.1 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root}>
      {([0, 1, 2] as const).map((i) => (
        <mesh
          key={i}
          position={[0.442 + Math.sin(i * 2.1) * 0.008, 1.752 + (i % 2) * 0.008, 0.222 + Math.cos(i * 1.8) * 0.008]}
          scale={0.005}
          material={mat}
          onClick={i < 2 ? tjTap : perTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
    </group>
  )
}

function KEntryIonRush() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#94d82d', { emissiveIntensity: 0.52 }), [])
  const kTap = insideTap('ears', 'ears', undefined, 'kentry')
  const metTap = insideTap('ears', 'ears', undefined, 'metchannel')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'kentry' || sub === 'hcdepol' || sub === 'ribbonsyn' || sub === 'glutves' || sub === 'amparec' || sub === 'nmdarec' || sub === 'cacurrent' || sub === 'anspike' || sub === 'cochnuc' || sub === 'bushycell' || sub === 'endbulb' || sub === 'activezone' || sub === 'snare' || sub === 'syt' || sub === 'complexin' || sub === 'munc18' || sub === 'munc13' || sub === 'snap25' || sub === 'vamp' || sub === 'fport' || sub === 'glutout' || sub === 'spill' || sub === 'extrasyn' || sub === 'nmdaextra' || sub === 'caextra' || sub === 'plastictune' || sub === 'gainset' || sub === 'endgain' || sub === 'spikeamp' || sub === 'bushydrive' || sub === 'timingpush' || sub === 'coincidelock' || sub === 'beatsnap' || sub === 'zerolat' || sub === 'phasefit' || sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'metchannel' || sub === 'tiplinks' || sub === 'stereocilia' || sub === 'innerhc')

  useFrame(() => {
    root.current.visible = world.peel > 0.42
    mat.emissiveIntensity = on ? 0.6 + life.soundRipple * 0.4 : 0.14
    mat.userData.mult = on ? 1 : 0.38
  })

  return (
    <group ref={root} position={[-0.3245, 2.842, -0.0375]}>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[i * 0.0025 - 0.0025, 0.012 + i * 0.002, i * 0.0003]}
          scale={0.0035}
          material={mat}
          onClick={i < 2 ? kTap : metTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
    </group>
  )
}

function MineralFrontHardBand() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('mouth', '#e9ecef', {
        opacity: 0.45,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.42,
      }),
    [],
  )
  const minTap = insideTap('mouth', 'mouth', undefined, 'mineralfront')
  const preTap = insideTap('mouth', 'mouth', undefined, 'predentin')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'mineralfront' || sub === 'hapcrystal' || sub === 'fluorapat' || sub === 'remin' || sub === 'salivamin' || sub === 'enamelpell' || sub === 'plaque' || sub === 'plaqueacid' || sub === 'whitespot' || sub === 'enamelpore' || sub === 'porefluid' || sub === 'caion' || sub === 'phosphate' || sub === 'apatite' || sub === 'lattice' || sub === 'fluseed' || sub === 'caf2' || sub === 'frelease' || sub === 'acidbuf' || sub === 'phguard' || sub === 'reminlock' || sub === 'chalkheal' || sub === 'enamelshine' || sub === 'hardface' || sub === 'acidresist' || sub === 'fluorarmor' || sub === 'plaqueblock' || sub === 'sugarguard' || sub === 'mealguard' || sub === 'biteguard' || sub === 'chewshield' || sub === 'grindpad' || sub === 'forceface' || sub === 'bitebrace' || sub === 'axisring' || sub === 'biteaxis' || sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'predentin' || sub === 'odontoblast' || sub === 'dentin' || sub === 'denttubules')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.opacity = on ? 0.52 : 0.16
    mat.emissiveIntensity = on ? 0.52 + life.chew * 0.1 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.05, 2.678, 0.426]}>
      <mesh scale={[0.012, 0.0025, 0.009]} material={mat} onClick={minTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <mesh position={[0, -0.005, 0]} scale={0.0045} material={mat} onClick={preTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
    </group>
  )
}

function LemniscusSoundHighway() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#fab005', { emissiveIntensity: 0.44 }), [])
  const lemTap = insideTap('brain', 'brain', undefined, 'lemniscus')
  const inTap = insideTap('brain', 'brain', undefined, 'incolliculus')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'lemniscus' || sub === 'llnuclei' || sub === 'ildmap' || sub === 'itdmap' || sub === 'delayline' || sub === 'coincell' || sub === 'mso' || sub === 'lso' || sub === 'soc' || sub === 'trapz' || sub === 'mntb' || sub === 'glycine' || sub === 'glyrec' || sub === 'gephyrin' || sub === 'clion' || sub === 'kcc2' || sub === 'nkcc1' || sub === 'ecl' || sub === 'shunt' || sub === 'ildhush' || sub === 'sidebias' || sub === 'spacecode' || sub === 'wherecue' || sub === 'audspace' || sub === 'locmap' || sub === 'hemifield' || sub === 'laterality' || sub === 'sideselect' || sub === 'wherelock' || sub === 'placelock' || sub === 'mapanchor' || sub === 'gridstake' || sub === 'placepeg' || sub === 'cellfix' || sub === 'cellseal' || sub === 'mapcell' || sub === 'wherecell' || sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'incolliculus' || sub === 'colliculus' || sub === 'midbrain' || sub === 'pons')

  useFrame(() => {
    root.current.visible = world.peel > 0.44
    mat.emissiveIntensity = on ? 0.54 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.02, 2.912, -0.01]}>
      <mesh scale={[0.028, 0.006, 0.01]} rotation={[0.2, 0.4, 0.1]} material={mat} onClick={lemTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <mesh position={[-0.01, 0.01, 0.004]} scale={0.009} material={mat} onClick={inTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
    </group>
  )
}

function ClaudinZipperProtein() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('vessels', '#9775fa', { emissiveIntensity: 0.48 }), [])
  const clTap = insideTap('vessels', 'lungs', undefined, 'claudin')
  const tjTap = insideTap('vessels', 'lungs', undefined, 'tightjunc')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'claudin' || sub === 'occludin' || sub === 'zo1' || sub === 'actinlink' || sub === 'vinculin' || sub === 'talin' || sub === 'integrin' || sub === 'collagen' || sub === 'laminin' || sub === 'nidogen' || sub === 'perlecan' || sub === 'heparan' || sub === 'sulfation' || sub === 'fgfbind' || sub === 'fgfr' || sub === 'rasmapk' || sub === 'erk' || sub === 'creb' || sub === 'fos' || sub === 'jun' || sub === 'ap1' || sub === 'txnprog' || sub === 'matrixgene' || sub === 'collsyn' || sub === 'fibassemble' || sub === 'crosslink' || sub === 'basesheet' || sub === 'sheetseal' || sub === 'sealclamp' || sub === 'edgeglue' || sub === 'rimweld' || sub === 'seamcure' || sub === 'flexskin' || sub === 'gaspass' || sub === 'o2lane' || sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'tightjunc' || sub === 'pericyte' || sub === 'endothelium')

  useFrame(() => {
    root.current.visible = world.peel > 0.36
    mat.emissiveIntensity = on ? 0.56 + life.breath * 0.1 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root}>
      {([0, 1, 2] as const).map((i) => (
        <mesh
          key={i}
          position={[0.444 + Math.sin(i * 2.4) * 0.006, 1.754 + (i % 2) * 0.006, 0.224 + Math.cos(i * 2) * 0.006]}
          scale={0.0045}
          material={mat}
          onClick={i < 2 ? clTap : tjTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
    </group>
  )
}

function HcDepolVoltageRise() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#fcc419', { emissiveIntensity: 0.54 }), [])
  const depTap = insideTap('ears', 'ears', undefined, 'hcdepol')
  const kTap = insideTap('ears', 'ears', undefined, 'kentry')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'hcdepol' || sub === 'ribbonsyn' || sub === 'glutves' || sub === 'amparec' || sub === 'nmdarec' || sub === 'cacurrent' || sub === 'anspike' || sub === 'cochnuc' || sub === 'bushycell' || sub === 'endbulb' || sub === 'activezone' || sub === 'snare' || sub === 'syt' || sub === 'complexin' || sub === 'munc18' || sub === 'munc13' || sub === 'snap25' || sub === 'vamp' || sub === 'fport' || sub === 'glutout' || sub === 'spill' || sub === 'extrasyn' || sub === 'nmdaextra' || sub === 'caextra' || sub === 'plastictune' || sub === 'gainset' || sub === 'endgain' || sub === 'spikeamp' || sub === 'bushydrive' || sub === 'timingpush' || sub === 'coincidelock' || sub === 'beatsnap' || sub === 'zerolat' || sub === 'phasefit' || sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'kentry' || sub === 'metchannel' || sub === 'tiplinks' || sub === 'innerhc')

  useFrame(() => {
    root.current.visible = world.peel > 0.44
    mat.emissiveIntensity = on ? 0.62 + life.soundRipple * 0.4 : 0.14
    mat.userData.mult = on ? 1 : 0.38
  })

  return (
    <group ref={root} position={[-0.324, 2.843, -0.037]}>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[i * 0.002 - 0.002, 0.014 + i * 0.002, i * 0.0003]}
          scale={0.003}
          material={mat}
          onClick={i < 2 ? depTap : kTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
    </group>
  )
}

function HapCrystalGrit() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('mouth', '#f8f9fa', { emissiveIntensity: 0.46 }), [])
  const hapTap = insideTap('mouth', 'mouth', undefined, 'hapcrystal')
  const minTap = insideTap('mouth', 'mouth', undefined, 'mineralfront')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'hapcrystal' || sub === 'fluorapat' || sub === 'remin' || sub === 'salivamin' || sub === 'enamelpell' || sub === 'plaque' || sub === 'plaqueacid' || sub === 'whitespot' || sub === 'enamelpore' || sub === 'porefluid' || sub === 'caion' || sub === 'phosphate' || sub === 'apatite' || sub === 'lattice' || sub === 'fluseed' || sub === 'caf2' || sub === 'frelease' || sub === 'acidbuf' || sub === 'phguard' || sub === 'reminlock' || sub === 'chalkheal' || sub === 'enamelshine' || sub === 'hardface' || sub === 'acidresist' || sub === 'fluorarmor' || sub === 'plaqueblock' || sub === 'sugarguard' || sub === 'mealguard' || sub === 'biteguard' || sub === 'chewshield' || sub === 'grindpad' || sub === 'forceface' || sub === 'bitebrace' || sub === 'axisring' || sub === 'biteaxis' || sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'mineralfront' || sub === 'predentin' || sub === 'odontoblast' || sub === 'dentin')

  useFrame(() => {
    root.current.visible = world.peel > 0.42
    mat.emissiveIntensity = on ? 0.55 + life.chew * 0.1 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.051, 2.679, 0.428]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 1.8) * 0.006, (i % 2) * 0.004, Math.cos(i * 1.5) * 0.005]}
          scale={0.0035}
          material={mat}
          onClick={i < 2 ? hapTap : minTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <octahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </group>
  )
}

function LlNucleiRelayBeads() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#15aabf', { emissiveIntensity: 0.46 }), [])
  const llTap = insideTap('brain', 'brain', undefined, 'llnuclei')
  const lemTap = insideTap('brain', 'brain', undefined, 'lemniscus')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'llnuclei' || sub === 'ildmap' || sub === 'itdmap' || sub === 'delayline' || sub === 'coincell' || sub === 'mso' || sub === 'lso' || sub === 'soc' || sub === 'trapz' || sub === 'mntb' || sub === 'glycine' || sub === 'glyrec' || sub === 'gephyrin' || sub === 'clion' || sub === 'kcc2' || sub === 'nkcc1' || sub === 'ecl' || sub === 'shunt' || sub === 'ildhush' || sub === 'sidebias' || sub === 'spacecode' || sub === 'wherecue' || sub === 'audspace' || sub === 'locmap' || sub === 'hemifield' || sub === 'laterality' || sub === 'sideselect' || sub === 'wherelock' || sub === 'placelock' || sub === 'mapanchor' || sub === 'gridstake' || sub === 'placepeg' || sub === 'cellfix' || sub === 'cellseal' || sub === 'mapcell' || sub === 'wherecell' || sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'lemniscus' || sub === 'incolliculus' || sub === 'colliculus' || sub === 'pons')

  useFrame(() => {
    root.current.visible = world.peel > 0.46
    mat.emissiveIntensity = on ? 0.56 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.025, 2.908, -0.012]}>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[i * 0.008 - 0.008, -i * 0.004, i * 0.003]}
          scale={0.007}
          material={mat}
          onClick={i < 2 ? llTap : lemTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
    </group>
  )
}

function OccludinSealPartner() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('vessels', '#868e96', { emissiveIntensity: 0.46 }), [])
  const ocTap = insideTap('vessels', 'lungs', undefined, 'occludin')
  const clTap = insideTap('vessels', 'lungs', undefined, 'claudin')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'occludin' || sub === 'zo1' || sub === 'actinlink' || sub === 'vinculin' || sub === 'talin' || sub === 'integrin' || sub === 'collagen' || sub === 'laminin' || sub === 'nidogen' || sub === 'perlecan' || sub === 'heparan' || sub === 'sulfation' || sub === 'fgfbind' || sub === 'fgfr' || sub === 'rasmapk' || sub === 'erk' || sub === 'creb' || sub === 'fos' || sub === 'jun' || sub === 'ap1' || sub === 'txnprog' || sub === 'matrixgene' || sub === 'collsyn' || sub === 'fibassemble' || sub === 'crosslink' || sub === 'basesheet' || sub === 'sheetseal' || sub === 'sealclamp' || sub === 'edgeglue' || sub === 'rimweld' || sub === 'seamcure' || sub === 'flexskin' || sub === 'gaspass' || sub === 'o2lane' || sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'claudin' || sub === 'tightjunc' || sub === 'pericyte')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.54 + life.breath * 0.1 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root}>
      {([0, 1, 2] as const).map((i) => (
        <mesh
          key={i}
          position={[0.446 + Math.sin(i * 2.6) * 0.005, 1.756 + (i % 2) * 0.005, 0.226 + Math.cos(i * 2.2) * 0.005]}
          scale={0.004}
          material={mat}
          onClick={i < 2 ? ocTap : clTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
    </group>
  )
}

function RibbonSynapseDock() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#f783ac', { emissiveIntensity: 0.52 }), [])
  const ribTap = insideTap('ears', 'ears', undefined, 'ribbonsyn')
  const depTap = insideTap('ears', 'ears', undefined, 'hcdepol')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'ribbonsyn' || sub === 'glutves' || sub === 'amparec' || sub === 'nmdarec' || sub === 'cacurrent' || sub === 'anspike' || sub === 'cochnuc' || sub === 'bushycell' || sub === 'endbulb' || sub === 'activezone' || sub === 'snare' || sub === 'syt' || sub === 'complexin' || sub === 'munc18' || sub === 'munc13' || sub === 'snap25' || sub === 'vamp' || sub === 'fport' || sub === 'glutout' || sub === 'spill' || sub === 'extrasyn' || sub === 'nmdaextra' || sub === 'caextra' || sub === 'plastictune' || sub === 'gainset' || sub === 'endgain' || sub === 'spikeamp' || sub === 'bushydrive' || sub === 'timingpush' || sub === 'coincidelock' || sub === 'beatsnap' || sub === 'zerolat' || sub === 'phasefit' || sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'hcdepol' || sub === 'kentry' || sub === 'metchannel' || sub === 'innerhc')

  useFrame(() => {
    root.current.visible = world.peel > 0.46
    mat.emissiveIntensity = on ? 0.6 + life.soundRipple * 0.35 : 0.14
    mat.userData.mult = on ? 1 : 0.38
  })

  return (
    <group ref={root} position={[-0.3235, 2.844, -0.0365]}>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[i * 0.002 - 0.002, 0.008 + i * 0.0015, -0.004]}
          scale={[0.003, 0.006, 0.003]}
          material={mat}
          onClick={i < 2 ? ribTap : depTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
    </group>
  )
}

function FluorapatFCrystal() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('mouth', '#96f2d7', { emissiveIntensity: 0.48 }), [])
  const flTap = insideTap('mouth', 'mouth', undefined, 'fluorapat')
  const hapTap = insideTap('mouth', 'mouth', undefined, 'hapcrystal')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'fluorapat' || sub === 'remin' || sub === 'salivamin' || sub === 'enamelpell' || sub === 'plaque' || sub === 'plaqueacid' || sub === 'whitespot' || sub === 'enamelpore' || sub === 'porefluid' || sub === 'caion' || sub === 'phosphate' || sub === 'apatite' || sub === 'lattice' || sub === 'fluseed' || sub === 'caf2' || sub === 'frelease' || sub === 'acidbuf' || sub === 'phguard' || sub === 'reminlock' || sub === 'chalkheal' || sub === 'enamelshine' || sub === 'hardface' || sub === 'acidresist' || sub === 'fluorarmor' || sub === 'plaqueblock' || sub === 'sugarguard' || sub === 'mealguard' || sub === 'biteguard' || sub === 'chewshield' || sub === 'grindpad' || sub === 'forceface' || sub === 'bitebrace' || sub === 'axisring' || sub === 'biteaxis' || sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'hapcrystal' || sub === 'mineralfront' || sub === 'predentin' || sub === 'dentin')

  useFrame(() => {
    root.current.visible = world.peel > 0.44
    mat.emissiveIntensity = on ? 0.56 + life.chew * 0.1 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.052, 2.68, 0.43]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 2) * 0.005, (i % 2) * 0.003, Math.cos(i * 1.7) * 0.004]}
          scale={0.003}
          material={mat}
          onClick={i < 2 ? flTap : hapTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <octahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </group>
  )
}

function IldMapSideMap() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#ff8787', { emissiveIntensity: 0.46 }), [])
  const ildTap = insideTap('brain', 'brain', undefined, 'ildmap')
  const llTap = insideTap('brain', 'brain', undefined, 'llnuclei')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'ildmap' || sub === 'itdmap' || sub === 'delayline' || sub === 'coincell' || sub === 'mso' || sub === 'lso' || sub === 'soc' || sub === 'trapz' || sub === 'mntb' || sub === 'glycine' || sub === 'glyrec' || sub === 'gephyrin' || sub === 'clion' || sub === 'kcc2' || sub === 'nkcc1' || sub === 'ecl' || sub === 'shunt' || sub === 'ildhush' || sub === 'sidebias' || sub === 'spacecode' || sub === 'wherecue' || sub === 'audspace' || sub === 'locmap' || sub === 'hemifield' || sub === 'laterality' || sub === 'sideselect' || sub === 'wherelock' || sub === 'placelock' || sub === 'mapanchor' || sub === 'gridstake' || sub === 'placepeg' || sub === 'cellfix' || sub === 'cellseal' || sub === 'mapcell' || sub === 'wherecell' || sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'llnuclei' || sub === 'lemniscus' || sub === 'incolliculus' || sub === 'pons')

  useFrame(() => {
    root.current.visible = world.peel > 0.48
    mat.emissiveIntensity = on ? 0.56 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.03, 2.905, -0.014]}>
      <mesh scale={[0.018, 0.008, 0.012]} material={mat} onClick={ildTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 10, 8]} />
      </mesh>
      <mesh position={[-0.012, 0.006, 0.004]} scale={0.006} material={mat} onClick={llTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
      <mesh position={[0.012, 0.006, 0.004]} scale={0.006} material={mat} onClick={ildTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
    </group>
  )
}

function Zo1ScaffoldRing() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('vessels', '#4c6ef5', { emissiveIntensity: 0.48 }), [])
  const zoTap = insideTap('vessels', 'lungs', undefined, 'zo1')
  const actTap = insideTap('vessels', 'lungs', undefined, 'actinlink')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'zo1' || sub === 'actinlink' || sub === 'vinculin' || sub === 'talin' || sub === 'integrin' || sub === 'collagen' || sub === 'laminin' || sub === 'nidogen' || sub === 'perlecan' || sub === 'heparan' || sub === 'sulfation' || sub === 'fgfbind' || sub === 'fgfr' || sub === 'rasmapk' || sub === 'erk' || sub === 'creb' || sub === 'fos' || sub === 'jun' || sub === 'ap1' || sub === 'txnprog' || sub === 'matrixgene' || sub === 'collsyn' || sub === 'fibassemble' || sub === 'crosslink' || sub === 'basesheet' || sub === 'sheetseal' || sub === 'sealclamp' || sub === 'edgeglue' || sub === 'rimweld' || sub === 'seamcure' || sub === 'flexskin' || sub === 'gaspass' || sub === 'o2lane' || sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'occludin' || sub === 'claudin' || sub === 'tightjunc')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.emissiveIntensity = on ? 0.56 + life.breath * 0.1 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.448, 1.758, 0.228]}>
      <mesh scale={[0.01, 0.003, 0.01]} material={mat} onClick={zoTap} onPointerOver={hover} onPointerOut={unhover}>
        <torusGeometry args={[1, 0.35, 8, 16]} />
      </mesh>
      <mesh position={[0, -0.006, 0]} scale={0.004} material={mat} onClick={actTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
    </group>
  )
}

function GlutVesicleCloud() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#da77f2', { emissiveIntensity: 0.5 }), [])
  const gvTap = insideTap('ears', 'ears', undefined, 'glutves')
  const ampaTap = insideTap('ears', 'ears', undefined, 'amparec')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'glutves' || sub === 'amparec' || sub === 'nmdarec' || sub === 'cacurrent' || sub === 'anspike' || sub === 'cochnuc' || sub === 'bushycell' || sub === 'endbulb' || sub === 'activezone' || sub === 'snare' || sub === 'syt' || sub === 'complexin' || sub === 'munc18' || sub === 'munc13' || sub === 'snap25' || sub === 'vamp' || sub === 'fport' || sub === 'glutout' || sub === 'spill' || sub === 'extrasyn' || sub === 'nmdaextra' || sub === 'caextra' || sub === 'plastictune' || sub === 'gainset' || sub === 'endgain' || sub === 'spikeamp' || sub === 'bushydrive' || sub === 'timingpush' || sub === 'coincidelock' || sub === 'beatsnap' || sub === 'zerolat' || sub === 'phasefit' || sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'ribbonsyn' || sub === 'hcdepol' || sub === 'kentry' || sub === 'innerhc')

  useFrame(() => {
    root.current.visible = world.peel > 0.48
    mat.emissiveIntensity = on ? 0.6 + life.soundRipple * 0.35 : 0.14
    mat.userData.mult = on ? 1 : 0.38
  })

  return (
    <group ref={root} position={[-0.323, 2.845, -0.036]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 1.9) * 0.004, 0.006 + (i % 2) * 0.003, -0.006 + Math.cos(i * 1.6) * 0.003]}
          scale={0.0028}
          material={mat}
          onClick={i < 2 ? gvTap : ampaTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
    </group>
  )
}

function ReminRebuildGlaze() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('mouth', '#e3fafc', {
        opacity: 0.42,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.44,
      }),
    [],
  )
  const reTap = insideTap('mouth', 'mouth', undefined, 'remin')
  const salTap = insideTap('mouth', 'mouth', undefined, 'salivamin')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'remin' || sub === 'salivamin' || sub === 'enamelpell' || sub === 'plaque' || sub === 'plaqueacid' || sub === 'whitespot' || sub === 'enamelpore' || sub === 'porefluid' || sub === 'caion' || sub === 'phosphate' || sub === 'apatite' || sub === 'lattice' || sub === 'fluseed' || sub === 'caf2' || sub === 'frelease' || sub === 'acidbuf' || sub === 'phguard' || sub === 'reminlock' || sub === 'chalkheal' || sub === 'enamelshine' || sub === 'hardface' || sub === 'acidresist' || sub === 'fluorarmor' || sub === 'plaqueblock' || sub === 'sugarguard' || sub === 'mealguard' || sub === 'biteguard' || sub === 'chewshield' || sub === 'grindpad' || sub === 'forceface' || sub === 'bitebrace' || sub === 'axisring' || sub === 'biteaxis' || sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'fluorapat' || sub === 'hapcrystal' || sub === 'mineralfront' || sub === 'dentin')

  useFrame(() => {
    root.current.visible = world.peel > 0.46
    mat.opacity = on ? 0.5 : 0.16
    mat.emissiveIntensity = on ? 0.54 + life.chew * 0.1 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.053, 2.681, 0.432]}>
      <mesh scale={[0.011, 0.002, 0.008]} material={mat} onClick={reTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <mesh position={[0, -0.005, 0]} scale={0.004} material={mat} onClick={salTap} onPointerOver={hover} onPointerOut={unhover}>
        <octahedronGeometry args={[1, 0]} />
      </mesh>
    </group>
  )
}

function ItdMapTimingMap() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#74c0fc', { emissiveIntensity: 0.46 }), [])
  const itdTap = insideTap('brain', 'brain', undefined, 'itdmap')
  const delayTap = insideTap('brain', 'brain', undefined, 'delayline')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'itdmap' || sub === 'delayline' || sub === 'coincell' || sub === 'mso' || sub === 'lso' || sub === 'soc' || sub === 'trapz' || sub === 'mntb' || sub === 'glycine' || sub === 'glyrec' || sub === 'gephyrin' || sub === 'clion' || sub === 'kcc2' || sub === 'nkcc1' || sub === 'ecl' || sub === 'shunt' || sub === 'ildhush' || sub === 'sidebias' || sub === 'spacecode' || sub === 'wherecue' || sub === 'audspace' || sub === 'locmap' || sub === 'hemifield' || sub === 'laterality' || sub === 'sideselect' || sub === 'wherelock' || sub === 'placelock' || sub === 'mapanchor' || sub === 'gridstake' || sub === 'placepeg' || sub === 'cellfix' || sub === 'cellseal' || sub === 'mapcell' || sub === 'wherecell' || sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'ildmap' || sub === 'llnuclei' || sub === 'lemniscus' || sub === 'incolliculus')

  useFrame(() => {
    root.current.visible = world.peel > 0.5
    mat.emissiveIntensity = on ? 0.56 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.035, 2.902, -0.016]}>
      <mesh scale={[0.02, 0.005, 0.008]} rotation={[0, 0.3, 0]} material={mat} onClick={itdTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <mesh position={[-0.01, 0.008, 0.004]} scale={0.005} material={mat} onClick={delayTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
      <mesh position={[0.01, 0.008, 0.004]} scale={0.005} material={mat} onClick={itdTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
    </group>
  )
}

function ActinCablesCellRopes() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('vessels', '#e64980', { emissiveIntensity: 0.5 }), [])
  const actTap = insideTap('vessels', 'lungs', undefined, 'actinlink')
  const vinTap = insideTap('vessels', 'lungs', undefined, 'vinculin')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'actinlink' || sub === 'vinculin' || sub === 'talin' || sub === 'integrin' || sub === 'collagen' || sub === 'laminin' || sub === 'nidogen' || sub === 'perlecan' || sub === 'heparan' || sub === 'sulfation' || sub === 'fgfbind' || sub === 'fgfr' || sub === 'rasmapk' || sub === 'erk' || sub === 'creb' || sub === 'fos' || sub === 'jun' || sub === 'ap1' || sub === 'txnprog' || sub === 'matrixgene' || sub === 'collsyn' || sub === 'fibassemble' || sub === 'crosslink' || sub === 'basesheet' || sub === 'sheetseal' || sub === 'sealclamp' || sub === 'edgeglue' || sub === 'rimweld' || sub === 'seamcure' || sub === 'flexskin' || sub === 'gaspass' || sub === 'o2lane' || sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'zo1' || sub === 'occludin' || sub === 'claudin' || sub === 'tightjunc')

  useFrame(() => {
    root.current.visible = world.peel > 0.42
    mat.emissiveIntensity = on ? 0.58 + life.breath * 0.12 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.45, 1.76, 0.23]}>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 2.1) * 0.005, i * 0.003 - 0.003, Math.cos(i * 1.7) * 0.004]}
          scale={[0.002, 0.012, 0.002]}
          rotation={[0.3 + i * 0.2, 0.4, i * 0.5]}
          material={mat}
          onClick={i < 2 ? actTap : vinTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <cylinderGeometry args={[1, 1, 1, 6]} />
        </mesh>
      ))}
    </group>
  )
}

function AmpaCatchPads() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#fcc419', { emissiveIntensity: 0.52 }), [])
  const ampaTap = insideTap('ears', 'ears', undefined, 'amparec')
  const nmdaTap = insideTap('ears', 'ears', undefined, 'nmdarec')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'amparec' || sub === 'nmdarec' || sub === 'cacurrent' || sub === 'anspike' || sub === 'cochnuc' || sub === 'bushycell' || sub === 'endbulb' || sub === 'activezone' || sub === 'snare' || sub === 'syt' || sub === 'complexin' || sub === 'munc18' || sub === 'munc13' || sub === 'snap25' || sub === 'vamp' || sub === 'fport' || sub === 'glutout' || sub === 'spill' || sub === 'extrasyn' || sub === 'nmdaextra' || sub === 'caextra' || sub === 'plastictune' || sub === 'gainset' || sub === 'endgain' || sub === 'spikeamp' || sub === 'bushydrive' || sub === 'timingpush' || sub === 'coincidelock' || sub === 'beatsnap' || sub === 'zerolat' || sub === 'phasefit' || sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'glutves' || sub === 'ribbonsyn' || sub === 'hcdepol' || sub === 'innerhc')

  useFrame(() => {
    root.current.visible = world.peel > 0.5
    mat.emissiveIntensity = on ? 0.62 + life.soundRipple * 0.35 : 0.14
    mat.userData.mult = on ? 1 : 0.38
  })

  return (
    <group ref={root} position={[-0.3225, 2.846, -0.0355]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 1.7) * 0.0035, 0.004 + (i % 2) * 0.002, Math.cos(i * 1.4) * 0.003]}
          scale={0.0026}
          material={mat}
          onClick={i < 2 ? ampaTap : nmdaTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 0.4, 1]} />
        </mesh>
      ))}
    </group>
  )
}

function SalivaMineralMist() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('mouth', '#99e9f2', {
        opacity: 0.4,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.46,
      }),
    [],
  )
  const salTap = insideTap('mouth', 'mouth', undefined, 'salivamin')
  const pellTap = insideTap('mouth', 'mouth', undefined, 'enamelpell')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'salivamin' || sub === 'enamelpell' || sub === 'plaque' || sub === 'plaqueacid' || sub === 'whitespot' || sub === 'enamelpore' || sub === 'porefluid' || sub === 'caion' || sub === 'phosphate' || sub === 'apatite' || sub === 'lattice' || sub === 'fluseed' || sub === 'caf2' || sub === 'frelease' || sub === 'acidbuf' || sub === 'phguard' || sub === 'reminlock' || sub === 'chalkheal' || sub === 'enamelshine' || sub === 'hardface' || sub === 'acidresist' || sub === 'fluorarmor' || sub === 'plaqueblock' || sub === 'sugarguard' || sub === 'mealguard' || sub === 'biteguard' || sub === 'chewshield' || sub === 'grindpad' || sub === 'forceface' || sub === 'bitebrace' || sub === 'axisring' || sub === 'biteaxis' || sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'remin' || sub === 'fluorapat' || sub === 'hapcrystal' || sub === 'mineralfront')

  useFrame(() => {
    root.current.visible = world.peel > 0.48
    mat.opacity = on ? 0.48 : 0.14
    mat.emissiveIntensity = on ? 0.55 + life.chew * 0.1 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.054, 2.682, 0.434]}>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 1.5) * 0.005, 0.003 + (i % 3) * 0.002, Math.cos(i * 1.3) * 0.004]}
          scale={0.0024}
          material={mat}
          onClick={i < 3 ? salTap : pellTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
    </group>
  )
}

function DelayLineLagLadder() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#66d9e8', { emissiveIntensity: 0.48 }), [])
  const delayTap = insideTap('brain', 'brain', undefined, 'delayline')
  const coinTap = insideTap('brain', 'brain', undefined, 'coincell')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'delayline' || sub === 'coincell' || sub === 'mso' || sub === 'lso' || sub === 'soc' || sub === 'trapz' || sub === 'mntb' || sub === 'glycine' || sub === 'glyrec' || sub === 'gephyrin' || sub === 'clion' || sub === 'kcc2' || sub === 'nkcc1' || sub === 'ecl' || sub === 'shunt' || sub === 'ildhush' || sub === 'sidebias' || sub === 'spacecode' || sub === 'wherecue' || sub === 'audspace' || sub === 'locmap' || sub === 'hemifield' || sub === 'laterality' || sub === 'sideselect' || sub === 'wherelock' || sub === 'placelock' || sub === 'mapanchor' || sub === 'gridstake' || sub === 'placepeg' || sub === 'cellfix' || sub === 'cellseal' || sub === 'mapcell' || sub === 'wherecell' || sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'itdmap' || sub === 'ildmap' || sub === 'llnuclei' || sub === 'lemniscus')

  useFrame(() => {
    root.current.visible = world.peel > 0.52
    mat.emissiveIntensity = on ? 0.58 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.04, 2.9, -0.018]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[i * 0.004 - 0.006, i * 0.003, 0]}
          scale={[0.014 - i * 0.001, 0.0025, 0.004]}
          rotation={[0, 0.2, 0]}
          material={mat}
          onClick={i < 2 ? delayTap : coinTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
    </group>
  )
}

function VinculinAnchorPlaques() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('vessels', '#f76707', { emissiveIntensity: 0.5 }), [])
  const vinTap = insideTap('vessels', 'lungs', undefined, 'vinculin')
  const talTap = insideTap('vessels', 'lungs', undefined, 'talin')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'vinculin' || sub === 'talin' || sub === 'integrin' || sub === 'collagen' || sub === 'laminin' || sub === 'nidogen' || sub === 'perlecan' || sub === 'heparan' || sub === 'sulfation' || sub === 'fgfbind' || sub === 'fgfr' || sub === 'rasmapk' || sub === 'erk' || sub === 'creb' || sub === 'fos' || sub === 'jun' || sub === 'ap1' || sub === 'txnprog' || sub === 'matrixgene' || sub === 'collsyn' || sub === 'fibassemble' || sub === 'crosslink' || sub === 'basesheet' || sub === 'sheetseal' || sub === 'sealclamp' || sub === 'edgeglue' || sub === 'rimweld' || sub === 'seamcure' || sub === 'flexskin' || sub === 'gaspass' || sub === 'o2lane' || sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'actinlink' || sub === 'zo1' || sub === 'occludin' || sub === 'claudin')

  useFrame(() => {
    root.current.visible = world.peel > 0.44
    mat.emissiveIntensity = on ? 0.6 + life.breath * 0.1 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.452, 1.762, 0.232]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 1.8) * 0.004, (i % 2) * 0.003, Math.cos(i * 1.5) * 0.003]}
          scale={0.003}
          material={mat}
          onClick={i < 2 ? vinTap : talTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <octahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </group>
  )
}

function NmdaSlowPads() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#ff922b', { emissiveIntensity: 0.52 }), [])
  const nmdaTap = insideTap('ears', 'ears', undefined, 'nmdarec')
  const caTap = insideTap('ears', 'ears', undefined, 'cacurrent')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'nmdarec' || sub === 'cacurrent' || sub === 'anspike' || sub === 'cochnuc' || sub === 'bushycell' || sub === 'endbulb' || sub === 'activezone' || sub === 'snare' || sub === 'syt' || sub === 'complexin' || sub === 'munc18' || sub === 'munc13' || sub === 'snap25' || sub === 'vamp' || sub === 'fport' || sub === 'glutout' || sub === 'spill' || sub === 'extrasyn' || sub === 'nmdaextra' || sub === 'caextra' || sub === 'plastictune' || sub === 'gainset' || sub === 'endgain' || sub === 'spikeamp' || sub === 'bushydrive' || sub === 'timingpush' || sub === 'coincidelock' || sub === 'beatsnap' || sub === 'zerolat' || sub === 'phasefit' || sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'amparec' || sub === 'glutves' || sub === 'ribbonsyn' || sub === 'innerhc')

  useFrame(() => {
    root.current.visible = world.peel > 0.52
    mat.emissiveIntensity = on ? 0.64 + life.soundRipple * 0.3 : 0.14
    mat.userData.mult = on ? 1 : 0.38
  })

  return (
    <group ref={root} position={[-0.322, 2.847, -0.035]}>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 2) * 0.003, 0.005 + i * 0.002, Math.cos(i * 1.6) * 0.0025]}
          scale={0.0028}
          material={mat}
          onClick={i < 2 ? nmdaTap : caTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <cylinderGeometry args={[1, 1, 0.5, 6]} />
        </mesh>
      ))}
    </group>
  )
}

function EnamelPellicleFilm() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('mouth', '#fff3bf', {
        opacity: 0.38,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.44,
      }),
    [],
  )
  const pellTap = insideTap('mouth', 'mouth', undefined, 'enamelpell')
  const plaqueTap = insideTap('mouth', 'mouth', undefined, 'plaque')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'enamelpell' || sub === 'plaque' || sub === 'plaqueacid' || sub === 'whitespot' || sub === 'enamelpore' || sub === 'porefluid' || sub === 'caion' || sub === 'phosphate' || sub === 'apatite' || sub === 'lattice' || sub === 'fluseed' || sub === 'caf2' || sub === 'frelease' || sub === 'acidbuf' || sub === 'phguard' || sub === 'reminlock' || sub === 'chalkheal' || sub === 'enamelshine' || sub === 'hardface' || sub === 'acidresist' || sub === 'fluorarmor' || sub === 'plaqueblock' || sub === 'sugarguard' || sub === 'mealguard' || sub === 'biteguard' || sub === 'chewshield' || sub === 'grindpad' || sub === 'forceface' || sub === 'bitebrace' || sub === 'axisring' || sub === 'biteaxis' || sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'salivamin' || sub === 'remin' || sub === 'fluorapat' || sub === 'hapcrystal')

  useFrame(() => {
    root.current.visible = world.peel > 0.5
    mat.opacity = on ? 0.46 : 0.14
    mat.emissiveIntensity = on ? 0.52 + life.chew * 0.08 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.055, 2.683, 0.436]}>
      <mesh scale={[0.012, 0.0018, 0.009]} material={mat} onClick={pellTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <mesh position={[0, -0.004, 0]} scale={0.0035} material={mat} onClick={plaqueTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
    </group>
  )
}

function CoincidenceDetectorBeads() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#20c997', { emissiveIntensity: 0.5 }), [])
  const coinTap = insideTap('brain', 'brain', undefined, 'coincell')
  const msoTap = insideTap('brain', 'brain', undefined, 'mso')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'coincell' || sub === 'mso' || sub === 'lso' || sub === 'soc' || sub === 'trapz' || sub === 'mntb' || sub === 'glycine' || sub === 'glyrec' || sub === 'gephyrin' || sub === 'clion' || sub === 'kcc2' || sub === 'nkcc1' || sub === 'ecl' || sub === 'shunt' || sub === 'ildhush' || sub === 'sidebias' || sub === 'spacecode' || sub === 'wherecue' || sub === 'audspace' || sub === 'locmap' || sub === 'hemifield' || sub === 'laterality' || sub === 'sideselect' || sub === 'wherelock' || sub === 'placelock' || sub === 'mapanchor' || sub === 'gridstake' || sub === 'placepeg' || sub === 'cellfix' || sub === 'cellseal' || sub === 'mapcell' || sub === 'wherecell' || sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'delayline' || sub === 'itdmap' || sub === 'ildmap' || sub === 'llnuclei')

  useFrame(() => {
    root.current.visible = world.peel > 0.54
    mat.emissiveIntensity = on ? 0.6 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.045, 2.898, -0.02]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[i * 0.0035 - 0.005, 0.004 + (i % 2) * 0.003, 0]}
          scale={0.004}
          material={mat}
          onClick={i < 2 ? coinTap : msoTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
    </group>
  )
}

function TalinIntegrinBridge() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('vessels', '#ff8787', { emissiveIntensity: 0.5 }), [])
  const talTap = insideTap('vessels', 'lungs', undefined, 'talin')
  const intTap = insideTap('vessels', 'lungs', undefined, 'integrin')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'talin' || sub === 'integrin' || sub === 'collagen' || sub === 'laminin' || sub === 'nidogen' || sub === 'perlecan' || sub === 'heparan' || sub === 'sulfation' || sub === 'fgfbind' || sub === 'fgfr' || sub === 'rasmapk' || sub === 'erk' || sub === 'creb' || sub === 'fos' || sub === 'jun' || sub === 'ap1' || sub === 'txnprog' || sub === 'matrixgene' || sub === 'collsyn' || sub === 'fibassemble' || sub === 'crosslink' || sub === 'basesheet' || sub === 'sheetseal' || sub === 'sealclamp' || sub === 'edgeglue' || sub === 'rimweld' || sub === 'seamcure' || sub === 'flexskin' || sub === 'gaspass' || sub === 'o2lane' || sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'vinculin' || sub === 'actinlink' || sub === 'zo1' || sub === 'occludin')

  useFrame(() => {
    root.current.visible = world.peel > 0.46
    mat.emissiveIntensity = on ? 0.58 + life.breath * 0.1 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.454, 1.764, 0.234]}>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 2.2) * 0.004, i * 0.0025 - 0.002, Math.cos(i * 1.9) * 0.003]}
          scale={[0.0018, 0.01, 0.0018]}
          rotation={[0.2 + i * 0.15, 0.5, i * 0.4]}
          material={mat}
          onClick={i < 2 ? talTap : intTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <cylinderGeometry args={[1, 1, 1, 6]} />
        </mesh>
      ))}
    </group>
  )
}

function CaCurrentRushSparks() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#66d9e8', { emissiveIntensity: 0.54 }), [])
  const caTap = insideTap('ears', 'ears', undefined, 'cacurrent')
  const spikeTap = insideTap('ears', 'ears', undefined, 'anspike')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'cacurrent' || sub === 'anspike' || sub === 'cochnuc' || sub === 'bushycell' || sub === 'endbulb' || sub === 'activezone' || sub === 'snare' || sub === 'syt' || sub === 'complexin' || sub === 'munc18' || sub === 'munc13' || sub === 'snap25' || sub === 'vamp' || sub === 'fport' || sub === 'glutout' || sub === 'spill' || sub === 'extrasyn' || sub === 'nmdaextra' || sub === 'caextra' || sub === 'plastictune' || sub === 'gainset' || sub === 'endgain' || sub === 'spikeamp' || sub === 'bushydrive' || sub === 'timingpush' || sub === 'coincidelock' || sub === 'beatsnap' || sub === 'zerolat' || sub === 'phasefit' || sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'nmdarec' || sub === 'amparec' || sub === 'glutves' || sub === 'innerhc')

  useFrame(() => {
    root.current.visible = world.peel > 0.54
    mat.emissiveIntensity = on ? 0.66 + life.soundRipple * 0.35 : 0.14
    mat.userData.mult = on ? 1 : 0.38
  })

  return (
    <group ref={root} position={[-0.3215, 2.848, -0.0345]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 1.6) * 0.003, 0.006 + (i % 2) * 0.002, Math.cos(i * 1.3) * 0.0025]}
          scale={0.0022}
          material={mat}
          onClick={i < 2 ? caTap : spikeTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
    </group>
  )
}

function DentalPlaqueBiofilmMat() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('mouth', '#82c91e', {
        opacity: 0.4,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.42,
      }),
    [],
  )
  const plaqueTap = insideTap('mouth', 'mouth', undefined, 'plaque')
  const acidTap = insideTap('mouth', 'mouth', undefined, 'plaqueacid')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'plaque' || sub === 'plaqueacid' || sub === 'whitespot' || sub === 'enamelpore' || sub === 'porefluid' || sub === 'caion' || sub === 'phosphate' || sub === 'apatite' || sub === 'lattice' || sub === 'fluseed' || sub === 'caf2' || sub === 'frelease' || sub === 'acidbuf' || sub === 'phguard' || sub === 'reminlock' || sub === 'chalkheal' || sub === 'enamelshine' || sub === 'hardface' || sub === 'acidresist' || sub === 'fluorarmor' || sub === 'plaqueblock' || sub === 'sugarguard' || sub === 'mealguard' || sub === 'biteguard' || sub === 'chewshield' || sub === 'grindpad' || sub === 'forceface' || sub === 'bitebrace' || sub === 'axisring' || sub === 'biteaxis' || sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'enamelpell' || sub === 'salivamin' || sub === 'remin' || sub === 'fluorapat')

  useFrame(() => {
    root.current.visible = world.peel > 0.52
    mat.opacity = on ? 0.48 : 0.14
    mat.emissiveIntensity = on ? 0.5 + life.chew * 0.08 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.056, 2.684, 0.438]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 1.4) * 0.005, (i % 2) * 0.002, Math.cos(i * 1.2) * 0.004]}
          scale={[0.005, 0.0015, 0.004]}
          material={mat}
          onClick={i < 2 ? plaqueTap : acidTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
    </group>
  )
}

function MsoPlaceCodePad() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#38d9a9', { emissiveIntensity: 0.5 }), [])
  const msoTap = insideTap('brain', 'brain', undefined, 'mso')
  const lsoTap = insideTap('brain', 'brain', undefined, 'lso')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'mso' || sub === 'lso' || sub === 'soc' || sub === 'trapz' || sub === 'mntb' || sub === 'glycine' || sub === 'glyrec' || sub === 'gephyrin' || sub === 'clion' || sub === 'kcc2' || sub === 'nkcc1' || sub === 'ecl' || sub === 'shunt' || sub === 'ildhush' || sub === 'sidebias' || sub === 'spacecode' || sub === 'wherecue' || sub === 'audspace' || sub === 'locmap' || sub === 'hemifield' || sub === 'laterality' || sub === 'sideselect' || sub === 'wherelock' || sub === 'placelock' || sub === 'mapanchor' || sub === 'gridstake' || sub === 'placepeg' || sub === 'cellfix' || sub === 'cellseal' || sub === 'mapcell' || sub === 'wherecell' || sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'coincell' || sub === 'delayline' || sub === 'itdmap' || sub === 'ildmap')

  useFrame(() => {
    root.current.visible = world.peel > 0.56
    mat.emissiveIntensity = on ? 0.62 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.05, 2.896, -0.022]}>
      <mesh scale={[0.016, 0.004, 0.008]} rotation={[0, 0.25, 0]} material={mat} onClick={msoTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <mesh position={[-0.008, 0.006, 0.003]} scale={0.004} material={mat} onClick={lsoTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
      <mesh position={[0.008, 0.006, 0.003]} scale={0.004} material={mat} onClick={msoTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
    </group>
  )
}

function IntegrinMembraneClasp() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('vessels', '#fab005', { emissiveIntensity: 0.5 }), [])
  const intTap = insideTap('vessels', 'lungs', undefined, 'integrin')
  const colTap = insideTap('vessels', 'lungs', undefined, 'collagen')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'integrin' || sub === 'collagen' || sub === 'laminin' || sub === 'nidogen' || sub === 'perlecan' || sub === 'heparan' || sub === 'sulfation' || sub === 'fgfbind' || sub === 'fgfr' || sub === 'rasmapk' || sub === 'erk' || sub === 'creb' || sub === 'fos' || sub === 'jun' || sub === 'ap1' || sub === 'txnprog' || sub === 'matrixgene' || sub === 'collsyn' || sub === 'fibassemble' || sub === 'crosslink' || sub === 'basesheet' || sub === 'sheetseal' || sub === 'sealclamp' || sub === 'edgeglue' || sub === 'rimweld' || sub === 'seamcure' || sub === 'flexskin' || sub === 'gaspass' || sub === 'o2lane' || sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'talin' || sub === 'vinculin' || sub === 'actinlink' || sub === 'zo1')

  useFrame(() => {
    root.current.visible = world.peel > 0.48
    mat.emissiveIntensity = on ? 0.6 + life.breath * 0.1 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.456, 1.766, 0.236]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 1.7) * 0.0035, (i % 2) * 0.0025, Math.cos(i * 1.4) * 0.003]}
          scale={0.0028}
          material={mat}
          onClick={i < 2 ? intTap : colTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <torusGeometry args={[1, 0.35, 6, 12]} />
        </mesh>
      ))}
    </group>
  )
}

function AuditoryNerveSpikeArc() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#ffd43b', { emissiveIntensity: 0.56 }), [])
  const spikeTap = insideTap('ears', 'ears', undefined, 'anspike')
  const cnTap = insideTap('ears', 'ears', undefined, 'cochnuc')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'anspike' || sub === 'cochnuc' || sub === 'bushycell' || sub === 'endbulb' || sub === 'activezone' || sub === 'snare' || sub === 'syt' || sub === 'complexin' || sub === 'munc18' || sub === 'munc13' || sub === 'snap25' || sub === 'vamp' || sub === 'fport' || sub === 'glutout' || sub === 'spill' || sub === 'extrasyn' || sub === 'nmdaextra' || sub === 'caextra' || sub === 'plastictune' || sub === 'gainset' || sub === 'endgain' || sub === 'spikeamp' || sub === 'bushydrive' || sub === 'timingpush' || sub === 'coincidelock' || sub === 'beatsnap' || sub === 'zerolat' || sub === 'phasefit' || sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'cacurrent' || sub === 'nmdarec' || sub === 'amparec' || sub === 'glutves')

  useFrame(() => {
    root.current.visible = world.peel > 0.56
    mat.emissiveIntensity = on ? 0.68 + life.soundRipple * 0.4 : 0.14
    mat.userData.mult = on ? 1 : 0.38
  })

  return (
    <group ref={root} position={[-0.321, 2.849, -0.034]}>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[i * 0.0025 - 0.0025, 0.008 + i * 0.002, i * 0.0004]}
          scale={[0.0015, 0.008, 0.0015]}
          rotation={[0.4, 0, i * 0.2]}
          material={mat}
          onClick={i < 2 ? spikeTap : cnTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <cylinderGeometry args={[1, 0.4, 1, 6]} />
        </mesh>
      ))}
    </group>
  )
}

function PlaqueAcidEtchMist() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('mouth', '#ff6b6b', {
        opacity: 0.36,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.46,
      }),
    [],
  )
  const acidTap = insideTap('mouth', 'mouth', undefined, 'plaqueacid')
  const spotTap = insideTap('mouth', 'mouth', undefined, 'whitespot')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'plaqueacid' || sub === 'whitespot' || sub === 'enamelpore' || sub === 'porefluid' || sub === 'caion' || sub === 'phosphate' || sub === 'apatite' || sub === 'lattice' || sub === 'fluseed' || sub === 'caf2' || sub === 'frelease' || sub === 'acidbuf' || sub === 'phguard' || sub === 'reminlock' || sub === 'chalkheal' || sub === 'enamelshine' || sub === 'hardface' || sub === 'acidresist' || sub === 'fluorarmor' || sub === 'plaqueblock' || sub === 'sugarguard' || sub === 'mealguard' || sub === 'biteguard' || sub === 'chewshield' || sub === 'grindpad' || sub === 'forceface' || sub === 'bitebrace' || sub === 'axisring' || sub === 'biteaxis' || sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'plaque' || sub === 'enamelpell' || sub === 'salivamin' || sub === 'remin')

  useFrame(() => {
    root.current.visible = world.peel > 0.54
    mat.opacity = on ? 0.44 : 0.12
    mat.emissiveIntensity = on ? 0.55 + life.chew * 0.08 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.057, 2.685, 0.44]}>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 1.5) * 0.004, 0.002 + (i % 3) * 0.002, Math.cos(i * 1.3) * 0.003]}
          scale={0.002}
          material={mat}
          onClick={i < 3 ? acidTap : spotTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
    </group>
  )
}

function LsoLevelMapPad() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#15aabf', { emissiveIntensity: 0.5 }), [])
  const lsoTap = insideTap('brain', 'brain', undefined, 'lso')
  const socTap = insideTap('brain', 'brain', undefined, 'soc')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'lso' || sub === 'soc' || sub === 'trapz' || sub === 'mntb' || sub === 'glycine' || sub === 'glyrec' || sub === 'gephyrin' || sub === 'clion' || sub === 'kcc2' || sub === 'nkcc1' || sub === 'ecl' || sub === 'shunt' || sub === 'ildhush' || sub === 'sidebias' || sub === 'spacecode' || sub === 'wherecue' || sub === 'audspace' || sub === 'locmap' || sub === 'hemifield' || sub === 'laterality' || sub === 'sideselect' || sub === 'wherelock' || sub === 'placelock' || sub === 'mapanchor' || sub === 'gridstake' || sub === 'placepeg' || sub === 'cellfix' || sub === 'cellseal' || sub === 'mapcell' || sub === 'wherecell' || sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'mso' || sub === 'coincell' || sub === 'delayline' || sub === 'ildmap')

  useFrame(() => {
    root.current.visible = world.peel > 0.58
    mat.emissiveIntensity = on ? 0.62 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.055, 2.894, -0.024]}>
      <mesh scale={[0.014, 0.0035, 0.007]} rotation={[0, -0.2, 0]} material={mat} onClick={lsoTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <mesh position={[-0.007, 0.005, 0.002]} scale={0.0035} material={mat} onClick={socTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
      <mesh position={[0.007, 0.005, 0.002]} scale={0.0035} material={mat} onClick={lsoTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
    </group>
  )
}

function CollagenBasementMesh() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('vessels', '#e9ecef', {
        opacity: 0.4,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.42,
      }),
    [],
  )
  const colTap = insideTap('vessels', 'lungs', undefined, 'collagen')
  const lamTap = insideTap('vessels', 'lungs', undefined, 'laminin')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'collagen' || sub === 'laminin' || sub === 'nidogen' || sub === 'perlecan' || sub === 'heparan' || sub === 'sulfation' || sub === 'fgfbind' || sub === 'fgfr' || sub === 'rasmapk' || sub === 'erk' || sub === 'creb' || sub === 'fos' || sub === 'jun' || sub === 'ap1' || sub === 'txnprog' || sub === 'matrixgene' || sub === 'collsyn' || sub === 'fibassemble' || sub === 'crosslink' || sub === 'basesheet' || sub === 'sheetseal' || sub === 'sealclamp' || sub === 'edgeglue' || sub === 'rimweld' || sub === 'seamcure' || sub === 'flexskin' || sub === 'gaspass' || sub === 'o2lane' || sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'integrin' || sub === 'talin' || sub === 'vinculin' || sub === 'actinlink')

  useFrame(() => {
    root.current.visible = world.peel > 0.5
    mat.opacity = on ? 0.48 : 0.14
    mat.emissiveIntensity = on ? 0.52 + life.breath * 0.08 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.458, 1.768, 0.238]}>
      <mesh scale={[0.012, 0.0015, 0.01]} material={mat} onClick={colTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 2) * 0.004, -0.003, Math.cos(i * 1.7) * 0.003]}
          scale={[0.008, 0.001, 0.0015]}
          rotation={[0, i * 0.4, 0]}
          material={mat}
          onClick={i < 2 ? colTap : lamTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
    </group>
  )
}

function CochlearNucleusRelay() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#ae3ec9', { emissiveIntensity: 0.52 }), [])
  const cnTap = insideTap('ears', 'ears', undefined, 'cochnuc')
  const bushTap = insideTap('ears', 'ears', undefined, 'bushycell')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'cochnuc' || sub === 'bushycell' || sub === 'endbulb' || sub === 'activezone' || sub === 'snare' || sub === 'syt' || sub === 'complexin' || sub === 'munc18' || sub === 'munc13' || sub === 'snap25' || sub === 'vamp' || sub === 'fport' || sub === 'glutout' || sub === 'spill' || sub === 'extrasyn' || sub === 'nmdaextra' || sub === 'caextra' || sub === 'plastictune' || sub === 'gainset' || sub === 'endgain' || sub === 'spikeamp' || sub === 'bushydrive' || sub === 'timingpush' || sub === 'coincidelock' || sub === 'beatsnap' || sub === 'zerolat' || sub === 'phasefit' || sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'anspike' || sub === 'cacurrent' || sub === 'nmdarec' || sub === 'amparec')

  useFrame(() => {
    root.current.visible = world.peel > 0.58
    mat.emissiveIntensity = on ? 0.64 + life.soundRipple * 0.3 : 0.14
    mat.userData.mult = on ? 1 : 0.38
  })

  return (
    <group ref={root} position={[-0.3205, 2.85, -0.0335]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 1.8) * 0.003, 0.004 + (i % 2) * 0.002, Math.cos(i * 1.5) * 0.0025]}
          scale={0.0025}
          material={mat}
          onClick={i < 2 ? cnTap : bushTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <octahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </group>
  )
}

function WhiteSpotLesionPatch() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('mouth', '#f8f9fa', {
        opacity: 0.42,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.44,
      }),
    [],
  )
  const spotTap = insideTap('mouth', 'mouth', undefined, 'whitespot')
  const poreTap = insideTap('mouth', 'mouth', undefined, 'enamelpore')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'whitespot' || sub === 'enamelpore' || sub === 'porefluid' || sub === 'caion' || sub === 'phosphate' || sub === 'apatite' || sub === 'lattice' || sub === 'fluseed' || sub === 'caf2' || sub === 'frelease' || sub === 'acidbuf' || sub === 'phguard' || sub === 'reminlock' || sub === 'chalkheal' || sub === 'enamelshine' || sub === 'hardface' || sub === 'acidresist' || sub === 'fluorarmor' || sub === 'plaqueblock' || sub === 'sugarguard' || sub === 'mealguard' || sub === 'biteguard' || sub === 'chewshield' || sub === 'grindpad' || sub === 'forceface' || sub === 'bitebrace' || sub === 'axisring' || sub === 'biteaxis' || sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'plaqueacid' || sub === 'plaque' || sub === 'enamelpell' || sub === 'remin')

  useFrame(() => {
    root.current.visible = world.peel > 0.56
    mat.opacity = on ? 0.5 : 0.14
    mat.emissiveIntensity = on ? 0.52 + life.chew * 0.08 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.058, 2.686, 0.442]}>
      <mesh scale={[0.01, 0.0016, 0.007]} material={mat} onClick={spotTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <mesh position={[0, -0.003, 0]} scale={0.003} material={mat} onClick={poreTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
    </group>
  )
}

function SocOliveComplexHub() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#1098ad', { emissiveIntensity: 0.5 }), [])
  const socTap = insideTap('brain', 'brain', undefined, 'soc')
  const trapTap = insideTap('brain', 'brain', undefined, 'trapz')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'soc' || sub === 'trapz' || sub === 'mntb' || sub === 'glycine' || sub === 'glyrec' || sub === 'gephyrin' || sub === 'clion' || sub === 'kcc2' || sub === 'nkcc1' || sub === 'ecl' || sub === 'shunt' || sub === 'ildhush' || sub === 'sidebias' || sub === 'spacecode' || sub === 'wherecue' || sub === 'audspace' || sub === 'locmap' || sub === 'hemifield' || sub === 'laterality' || sub === 'sideselect' || sub === 'wherelock' || sub === 'placelock' || sub === 'mapanchor' || sub === 'gridstake' || sub === 'placepeg' || sub === 'cellfix' || sub === 'cellseal' || sub === 'mapcell' || sub === 'wherecell' || sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'lso' || sub === 'mso' || sub === 'coincell' || sub === 'ildmap')

  useFrame(() => {
    root.current.visible = world.peel > 0.6
    mat.emissiveIntensity = on ? 0.62 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.06, 2.892, -0.026]}>
      <mesh scale={[0.018, 0.005, 0.01]} rotation={[0.1, 0.15, 0]} material={mat} onClick={socTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <mesh position={[-0.008, 0.006, 0.003]} scale={0.004} material={mat} onClick={trapTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
      <mesh position={[0.008, 0.006, 0.003]} scale={0.004} material={mat} onClick={socTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
    </group>
  )
}

function LamininAdhesiveSheet() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('vessels', '#ffec99', {
        opacity: 0.38,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.44,
      }),
    [],
  )
  const lamTap = insideTap('vessels', 'lungs', undefined, 'laminin')
  const nidTap = insideTap('vessels', 'lungs', undefined, 'nidogen')
  const colTap = insideTap('vessels', 'lungs', undefined, 'collagen')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'laminin' || sub === 'nidogen' || sub === 'perlecan' || sub === 'heparan' || sub === 'sulfation' || sub === 'fgfbind' || sub === 'fgfr' || sub === 'rasmapk' || sub === 'erk' || sub === 'creb' || sub === 'fos' || sub === 'jun' || sub === 'ap1' || sub === 'txnprog' || sub === 'matrixgene' || sub === 'collsyn' || sub === 'fibassemble' || sub === 'crosslink' || sub === 'basesheet' || sub === 'sheetseal' || sub === 'sealclamp' || sub === 'edgeglue' || sub === 'rimweld' || sub === 'seamcure' || sub === 'flexskin' || sub === 'gaspass' || sub === 'o2lane' || sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'collagen' || sub === 'integrin' || sub === 'talin' || sub === 'vinculin')

  useFrame(() => {
    root.current.visible = world.peel > 0.52
    mat.opacity = on ? 0.46 : 0.12
    mat.emissiveIntensity = on ? 0.54 + life.breath * 0.08 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.46, 1.77, 0.24]}>
      <mesh scale={[0.011, 0.0014, 0.009]} material={mat} onClick={nidTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 2.1) * 0.0035, -0.003 + (i % 2) * 0.001, Math.cos(i * 1.8) * 0.003]}
          scale={0.0024}
          material={mat}
          onClick={i === 0 ? nidTap : i === 1 ? lamTap : colTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
    </group>
  )
}

function NidogenCrosslinkPins() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('vessels', '#ffd8a8', {
        opacity: 0.4,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.46,
      }),
    [],
  )
  const nidTap = insideTap('vessels', 'lungs', undefined, 'nidogen')
  const perlTap = insideTap('vessels', 'lungs', undefined, 'perlecan')
  const lamTap = insideTap('vessels', 'lungs', undefined, 'laminin')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'nidogen' || sub === 'perlecan' || sub === 'heparan' || sub === 'sulfation' || sub === 'fgfbind' || sub === 'fgfr' || sub === 'rasmapk' || sub === 'erk' || sub === 'creb' || sub === 'fos' || sub === 'jun' || sub === 'ap1' || sub === 'txnprog' || sub === 'matrixgene' || sub === 'collsyn' || sub === 'fibassemble' || sub === 'crosslink' || sub === 'basesheet' || sub === 'sheetseal' || sub === 'sealclamp' || sub === 'edgeglue' || sub === 'rimweld' || sub === 'seamcure' || sub === 'flexskin' || sub === 'gaspass' || sub === 'o2lane' || sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'laminin' || sub === 'collagen' || sub === 'integrin' || sub === 'talin')

  useFrame(() => {
    root.current.visible = world.peel > 0.54
    mat.opacity = on ? 0.48 : 0.12
    mat.emissiveIntensity = on ? 0.56 + life.breath * 0.08 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.462, 1.772, 0.242]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 1.9) * 0.003, (i % 2) * 0.0015 - 0.001, Math.cos(i * 1.7) * 0.0028]}
          scale={[0.0012, 0.0032, 0.0012]}
          material={mat}
          onClick={i === 0 ? perlTap : i < 3 ? nidTap : lamTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <cylinderGeometry args={[1, 1, 1, 6]} />
        </mesh>
      ))}
    </group>
  )
}

function PerlecanSugarBrush() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('vessels', '#ffe8cc', {
        opacity: 0.38,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.44,
      }),
    [],
  )
  const perlTap = insideTap('vessels', 'lungs', undefined, 'perlecan')
  const hepTap = insideTap('vessels', 'lungs', undefined, 'heparan')
  const nidTap = insideTap('vessels', 'lungs', undefined, 'nidogen')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'perlecan' || sub === 'heparan' || sub === 'sulfation' || sub === 'fgfbind' || sub === 'fgfr' || sub === 'rasmapk' || sub === 'erk' || sub === 'creb' || sub === 'fos' || sub === 'jun' || sub === 'ap1' || sub === 'txnprog' || sub === 'matrixgene' || sub === 'collsyn' || sub === 'fibassemble' || sub === 'crosslink' || sub === 'basesheet' || sub === 'sheetseal' || sub === 'sealclamp' || sub === 'edgeglue' || sub === 'rimweld' || sub === 'seamcure' || sub === 'flexskin' || sub === 'gaspass' || sub === 'o2lane' || sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'nidogen' || sub === 'laminin' || sub === 'collagen' || sub === 'integrin')

  useFrame(() => {
    root.current.visible = world.peel > 0.56
    mat.opacity = on ? 0.46 : 0.1
    mat.emissiveIntensity = on ? 0.54 + life.breath * 0.08 : 0.12
    mat.userData.mult = on ? 1 : 0.32
  })

  return (
    <group ref={root} position={[0.464, 1.774, 0.244]}>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 1.5) * 0.0032, Math.cos(i * 1.3) * 0.0018, Math.cos(i * 1.7) * 0.0026]}
          scale={0.0015}
          material={mat}
          onClick={i === 0 ? hepTap : i < 4 ? perlTap : nidTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <octahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </group>
  )
}

function HeparanSulfateChains() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('vessels', '#fff4e6', {
        opacity: 0.36,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.42,
      }),
    [],
  )
  const hepTap = insideTap('vessels', 'lungs', undefined, 'heparan')
  const sulTap = insideTap('vessels', 'lungs', undefined, 'sulfation')
  const perlTap = insideTap('vessels', 'lungs', undefined, 'perlecan')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'heparan' || sub === 'sulfation' || sub === 'fgfbind' || sub === 'fgfr' || sub === 'rasmapk' || sub === 'erk' || sub === 'creb' || sub === 'fos' || sub === 'jun' || sub === 'ap1' || sub === 'txnprog' || sub === 'matrixgene' || sub === 'collsyn' || sub === 'fibassemble' || sub === 'crosslink' || sub === 'basesheet' || sub === 'sheetseal' || sub === 'sealclamp' || sub === 'edgeglue' || sub === 'rimweld' || sub === 'seamcure' || sub === 'flexskin' || sub === 'gaspass' || sub === 'o2lane' || sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'perlecan' || sub === 'nidogen' || sub === 'laminin' || sub === 'collagen')

  useFrame(() => {
    root.current.visible = world.peel > 0.58
    mat.opacity = on ? 0.44 : 0.1
    mat.emissiveIntensity = on ? 0.52 + life.breath * 0.08 : 0.12
    mat.userData.mult = on ? 1 : 0.3
  })

  return (
    <group ref={root} position={[0.466, 1.776, 0.246]}>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 1.4) * 0.003, i * 0.0008 - 0.0015, Math.cos(i * 1.6) * 0.0024]}
          scale={[0.0008, 0.0035, 0.0008]}
          material={mat}
          onClick={i === 0 ? sulTap : i < 4 ? hepTap : perlTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <cylinderGeometry args={[1, 1, 1, 5]} />
        </mesh>
      ))}
    </group>
  )
}

function SulfationChargeBeads() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('vessels', '#fff9db', {
        opacity: 0.4,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.48,
      }),
    [],
  )
  const sulTap = insideTap('vessels', 'lungs', undefined, 'sulfation')
  const fgfTap = insideTap('vessels', 'lungs', undefined, 'fgfbind')
  const hepTap = insideTap('vessels', 'lungs', undefined, 'heparan')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'sulfation' || sub === 'fgfbind' || sub === 'fgfr' || sub === 'rasmapk' || sub === 'erk' || sub === 'creb' || sub === 'fos' || sub === 'jun' || sub === 'ap1' || sub === 'txnprog' || sub === 'matrixgene' || sub === 'collsyn' || sub === 'fibassemble' || sub === 'crosslink' || sub === 'basesheet' || sub === 'sheetseal' || sub === 'sealclamp' || sub === 'edgeglue' || sub === 'rimweld' || sub === 'seamcure' || sub === 'flexskin' || sub === 'gaspass' || sub === 'o2lane' || sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'heparan' || sub === 'perlecan' || sub === 'nidogen' || sub === 'laminin')

  useFrame(() => {
    root.current.visible = world.peel > 0.6
    mat.opacity = on ? 0.48 : 0.1
    mat.emissiveIntensity = on ? 0.56 + life.breath * 0.08 : 0.12
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[0.468, 1.778, 0.248]}>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 1.6) * 0.0026, Math.cos(i * 1.2) * 0.0014, Math.cos(i * 1.8) * 0.002]}
          scale={0.001}
          material={mat}
          onClick={i === 0 ? fgfTap : i < 4 ? sulTap : hepTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <icosahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </group>
  )
}

function FgfBindDockPods() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('vessels', '#ffe3e3', {
        opacity: 0.4,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.5,
      }),
    [],
  )
  const fgfTap = insideTap('vessels', 'lungs', undefined, 'fgfbind')
  const frTap = insideTap('vessels', 'lungs', undefined, 'fgfr')
  const sulTap = insideTap('vessels', 'lungs', undefined, 'sulfation')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'fgfbind' || sub === 'fgfr' || sub === 'rasmapk' || sub === 'erk' || sub === 'creb' || sub === 'fos' || sub === 'jun' || sub === 'ap1' || sub === 'txnprog' || sub === 'matrixgene' || sub === 'collsyn' || sub === 'fibassemble' || sub === 'crosslink' || sub === 'basesheet' || sub === 'sheetseal' || sub === 'sealclamp' || sub === 'edgeglue' || sub === 'rimweld' || sub === 'seamcure' || sub === 'flexskin' || sub === 'gaspass' || sub === 'o2lane' || sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'sulfation' || sub === 'heparan' || sub === 'perlecan' || sub === 'nidogen')

  useFrame(() => {
    root.current.visible = world.peel > 0.62
    mat.opacity = on ? 0.48 : 0.1
    mat.emissiveIntensity = on ? 0.58 + life.breath * 0.08 : 0.12
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[0.47, 1.78, 0.25]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 1.8) * 0.0024, (i % 2) * 0.0012, Math.cos(i * 1.5) * 0.002]}
          scale={0.0013}
          material={mat}
          onClick={i === 0 ? frTap : i < 3 ? fgfTap : sulTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
    </group>
  )
}

function FgfrAntennaBuds() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('vessels', '#ffc9c9', {
        opacity: 0.42,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.52,
      }),
    [],
  )
  const frTap = insideTap('vessels', 'lungs', undefined, 'fgfr')
  const rasTap = insideTap('vessels', 'lungs', undefined, 'rasmapk')
  const fgfTap = insideTap('vessels', 'lungs', undefined, 'fgfbind')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'fgfr' || sub === 'rasmapk' || sub === 'erk' || sub === 'creb' || sub === 'fos' || sub === 'jun' || sub === 'ap1' || sub === 'txnprog' || sub === 'matrixgene' || sub === 'collsyn' || sub === 'fibassemble' || sub === 'crosslink' || sub === 'basesheet' || sub === 'sheetseal' || sub === 'sealclamp' || sub === 'edgeglue' || sub === 'rimweld' || sub === 'seamcure' || sub === 'flexskin' || sub === 'gaspass' || sub === 'o2lane' || sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'fgfbind' || sub === 'sulfation' || sub === 'heparan' || sub === 'perlecan')

  useFrame(() => {
    root.current.visible = world.peel > 0.64
    mat.opacity = on ? 0.5 : 0.1
    mat.emissiveIntensity = on ? 0.6 + life.breath * 0.08 : 0.12
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[0.472, 1.782, 0.252]}>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 2.1) * 0.0022, 0.001 + i * 0.0008, Math.cos(i * 2.1) * 0.0018]}
          scale={[0.001, 0.0028, 0.001]}
          material={mat}
          onClick={i === 0 ? rasTap : i < 2 ? frTap : fgfTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <cylinderGeometry args={[1, 0.5, 1, 6]} />
        </mesh>
      ))}
    </group>
  )
}

function BushyCellTimingPods() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#be4bdb', { emissiveIntensity: 0.54 }), [])
  const bushTap = insideTap('ears', 'ears', undefined, 'bushycell')
  const endTap = insideTap('ears', 'ears', undefined, 'endbulb')
  const cnTap = insideTap('ears', 'ears', undefined, 'cochnuc')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'bushycell' || sub === 'endbulb' || sub === 'activezone' || sub === 'snare' || sub === 'syt' || sub === 'complexin' || sub === 'munc18' || sub === 'munc13' || sub === 'snap25' || sub === 'vamp' || sub === 'fport' || sub === 'glutout' || sub === 'spill' || sub === 'extrasyn' || sub === 'nmdaextra' || sub === 'caextra' || sub === 'plastictune' || sub === 'gainset' || sub === 'endgain' || sub === 'spikeamp' || sub === 'bushydrive' || sub === 'timingpush' || sub === 'coincidelock' || sub === 'beatsnap' || sub === 'zerolat' || sub === 'phasefit' || sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'cochnuc' || sub === 'anspike' || sub === 'cacurrent' || sub === 'nmdarec')

  useFrame(() => {
    root.current.visible = world.peel > 0.6
    mat.emissiveIntensity = on ? 0.66 + life.soundRipple * 0.3 : 0.14
    mat.userData.mult = on ? 1 : 0.38
  })

  return (
    <group ref={root} position={[-0.32, 2.851, -0.033]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 1.6) * 0.0028, 0.003 + (i % 2) * 0.002, Math.cos(i * 1.4) * 0.002]}
          scale={0.0024}
          material={mat}
          onClick={i === 0 ? endTap : i === 1 ? bushTap : cnTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <icosahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </group>
  )
}

function EndbulbOfHeldCup() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#da77f2', { emissiveIntensity: 0.56 }), [])
  const endTap = insideTap('ears', 'ears', undefined, 'endbulb')
  const zoneTap = insideTap('ears', 'ears', undefined, 'activezone')
  const bushTap = insideTap('ears', 'ears', undefined, 'bushycell')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'endbulb' || sub === 'activezone' || sub === 'snare' || sub === 'syt' || sub === 'complexin' || sub === 'munc18' || sub === 'munc13' || sub === 'snap25' || sub === 'vamp' || sub === 'fport' || sub === 'glutout' || sub === 'spill' || sub === 'extrasyn' || sub === 'nmdaextra' || sub === 'caextra' || sub === 'plastictune' || sub === 'gainset' || sub === 'endgain' || sub === 'spikeamp' || sub === 'bushydrive' || sub === 'timingpush' || sub === 'coincidelock' || sub === 'beatsnap' || sub === 'zerolat' || sub === 'phasefit' || sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'bushycell' || sub === 'cochnuc' || sub === 'anspike' || sub === 'cacurrent')

  useFrame(() => {
    root.current.visible = world.peel > 0.62
    mat.emissiveIntensity = on ? 0.68 + life.soundRipple * 0.28 : 0.14
    mat.userData.mult = on ? 1 : 0.38
  })

  return (
    <group ref={root} position={[-0.3195, 2.852, -0.0325]}>
      <mesh scale={[0.004, 0.0022, 0.004]} material={mat} onClick={zoneTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
      </mesh>
      {[0, 1].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 2.2) * 0.002, -0.0015, Math.cos(i * 2.2) * 0.002]}
          scale={0.0018}
          material={mat}
          onClick={i === 0 ? zoneTap : bushTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 6, 4]} />
        </mesh>
      ))}
    </group>
  )
}

function ActiveZoneReleasePads() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#e599f7', { emissiveIntensity: 0.58 }), [])
  const zoneTap = insideTap('ears', 'ears', undefined, 'activezone')
  const snareTap = insideTap('ears', 'ears', undefined, 'snare')
  const endTap = insideTap('ears', 'ears', undefined, 'endbulb')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'activezone' || sub === 'snare' || sub === 'syt' || sub === 'complexin' || sub === 'munc18' || sub === 'munc13' || sub === 'snap25' || sub === 'vamp' || sub === 'fport' || sub === 'glutout' || sub === 'spill' || sub === 'extrasyn' || sub === 'nmdaextra' || sub === 'caextra' || sub === 'plastictune' || sub === 'gainset' || sub === 'endgain' || sub === 'spikeamp' || sub === 'bushydrive' || sub === 'timingpush' || sub === 'coincidelock' || sub === 'beatsnap' || sub === 'zerolat' || sub === 'phasefit' || sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'endbulb' || sub === 'bushycell' || sub === 'cochnuc' || sub === 'anspike')

  useFrame(() => {
    root.current.visible = world.peel > 0.64
    mat.emissiveIntensity = on ? 0.7 + life.soundRipple * 0.26 : 0.14
    mat.userData.mult = on ? 1 : 0.36
  })

  return (
    <group ref={root} position={[-0.319, 2.853, -0.032]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 1.7) * 0.0022, -0.0008 + (i % 2) * 0.001, Math.cos(i * 1.5) * 0.0018]}
          scale={[0.0016, 0.0007, 0.0016]}
          material={mat}
          onClick={i === 0 ? snareTap : i < 3 ? zoneTap : endTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
    </group>
  )
}

function SnareFusionTwists() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#f3d9fa', { emissiveIntensity: 0.6 }), [])
  const snareTap = insideTap('ears', 'ears', undefined, 'snare')
  const sytTap = insideTap('ears', 'ears', undefined, 'syt')
  const zoneTap = insideTap('ears', 'ears', undefined, 'activezone')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'snare' || sub === 'syt' || sub === 'complexin' || sub === 'munc18' || sub === 'munc13' || sub === 'snap25' || sub === 'vamp' || sub === 'fport' || sub === 'glutout' || sub === 'spill' || sub === 'extrasyn' || sub === 'nmdaextra' || sub === 'caextra' || sub === 'plastictune' || sub === 'gainset' || sub === 'endgain' || sub === 'spikeamp' || sub === 'bushydrive' || sub === 'timingpush' || sub === 'coincidelock' || sub === 'beatsnap' || sub === 'zerolat' || sub === 'phasefit' || sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'activezone' || sub === 'endbulb' || sub === 'bushycell' || sub === 'cochnuc')

  useFrame(() => {
    root.current.visible = world.peel > 0.66
    mat.emissiveIntensity = on ? 0.72 + life.soundRipple * 0.24 : 0.14
    mat.userData.mult = on ? 1 : 0.34
  })

  return (
    <group ref={root} position={[-0.3185, 2.854, -0.0315]}>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 2.1) * 0.0018, i * 0.0009, Math.cos(i * 2.1) * 0.0015]}
          rotation={[0.4, i * 0.8, 0.2]}
          scale={[0.0012, 0.0028, 0.0012]}
          material={mat}
          onClick={i === 0 ? sytTap : i < 2 ? snareTap : zoneTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <torusGeometry args={[1, 0.35, 6, 10]} />
        </mesh>
      ))}
    </group>
  )
}

function SynaptotagminCaSensor() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#fae8ff', { emissiveIntensity: 0.62 }), [])
  const sytTap = insideTap('ears', 'ears', undefined, 'syt')
  const cpxTap = insideTap('ears', 'ears', undefined, 'complexin')
  const snareTap = insideTap('ears', 'ears', undefined, 'snare')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'syt' || sub === 'complexin' || sub === 'munc18' || sub === 'munc13' || sub === 'snap25' || sub === 'vamp' || sub === 'fport' || sub === 'glutout' || sub === 'spill' || sub === 'extrasyn' || sub === 'nmdaextra' || sub === 'caextra' || sub === 'plastictune' || sub === 'gainset' || sub === 'endgain' || sub === 'spikeamp' || sub === 'bushydrive' || sub === 'timingpush' || sub === 'coincidelock' || sub === 'beatsnap' || sub === 'zerolat' || sub === 'phasefit' || sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'snare' || sub === 'activezone' || sub === 'endbulb' || sub === 'bushycell')

  useFrame(() => {
    root.current.visible = world.peel > 0.68
    mat.emissiveIntensity = on ? 0.74 + life.soundRipple * 0.22 : 0.14
    mat.userData.mult = on ? 1 : 0.32
  })

  return (
    <group ref={root} position={[-0.318, 2.855, -0.031]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 1.8) * 0.0016, (i % 2) * 0.001, Math.cos(i * 1.6) * 0.0014]}
          scale={0.0012}
          material={mat}
          onClick={i === 0 ? cpxTap : i < 3 ? sytTap : snareTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <dodecahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </group>
  )
}

function ComplexinClampBand() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#f8f0fc', { emissiveIntensity: 0.58 }), [])
  const cpxTap = insideTap('ears', 'ears', undefined, 'complexin')
  const muncTap = insideTap('ears', 'ears', undefined, 'munc18')
  const sytTap = insideTap('ears', 'ears', undefined, 'syt')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'complexin' || sub === 'munc18' || sub === 'munc13' || sub === 'snap25' || sub === 'vamp' || sub === 'fport' || sub === 'glutout' || sub === 'spill' || sub === 'extrasyn' || sub === 'nmdaextra' || sub === 'caextra' || sub === 'plastictune' || sub === 'gainset' || sub === 'endgain' || sub === 'spikeamp' || sub === 'bushydrive' || sub === 'timingpush' || sub === 'coincidelock' || sub === 'beatsnap' || sub === 'zerolat' || sub === 'phasefit' || sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'syt' || sub === 'snare' || sub === 'activezone' || sub === 'endbulb')

  useFrame(() => {
    root.current.visible = world.peel > 0.7
    mat.emissiveIntensity = on ? 0.7 + life.soundRipple * 0.2 : 0.14
    mat.userData.mult = on ? 1 : 0.3
  })

  return (
    <group ref={root} position={[-0.3175, 2.856, -0.0305]}>
      <mesh scale={[0.0035, 0.0008, 0.002]} rotation={[0.2, 0.5, 0]} material={mat} onClick={muncTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      {[0, 1].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 2.5) * 0.0014, 0.001, Math.cos(i * 2.5) * 0.0012]}
          scale={0.001}
          material={mat}
          onClick={i === 0 ? muncTap : sytTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 6, 4]} />
        </mesh>
      ))}
    </group>
  )
}

function Munc18PrimeChaperone() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#f3f0ff', { emissiveIntensity: 0.56 }), [])
  const muncTap = insideTap('ears', 'ears', undefined, 'munc18')
  const m13Tap = insideTap('ears', 'ears', undefined, 'munc13')
  const cpxTap = insideTap('ears', 'ears', undefined, 'complexin')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'munc18' || sub === 'munc13' || sub === 'snap25' || sub === 'vamp' || sub === 'fport' || sub === 'glutout' || sub === 'spill' || sub === 'extrasyn' || sub === 'nmdaextra' || sub === 'caextra' || sub === 'plastictune' || sub === 'gainset' || sub === 'endgain' || sub === 'spikeamp' || sub === 'bushydrive' || sub === 'timingpush' || sub === 'coincidelock' || sub === 'beatsnap' || sub === 'zerolat' || sub === 'phasefit' || sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'complexin' || sub === 'syt' || sub === 'snare' || sub === 'activezone')

  useFrame(() => {
    root.current.visible = world.peel > 0.72
    mat.emissiveIntensity = on ? 0.68 + life.soundRipple * 0.18 : 0.14
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[-0.317, 2.857, -0.03]}>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 2.0) * 0.0015, i * 0.0008, Math.cos(i * 2.0) * 0.0012]}
          scale={0.0013}
          material={mat}
          onClick={i === 0 ? m13Tap : i < 2 ? muncTap : cpxTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <octahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </group>
  )
}

function EnamelPoreNanogaps() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('mouth', '#dee2e6', {
        opacity: 0.4,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.42,
      }),
    [],
  )
  const poreTap = insideTap('mouth', 'mouth', undefined, 'enamelpore')
  const fluidTap = insideTap('mouth', 'mouth', undefined, 'porefluid')
  const spotTap = insideTap('mouth', 'mouth', undefined, 'whitespot')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'enamelpore' || sub === 'porefluid' || sub === 'caion' || sub === 'phosphate' || sub === 'apatite' || sub === 'lattice' || sub === 'fluseed' || sub === 'caf2' || sub === 'frelease' || sub === 'acidbuf' || sub === 'phguard' || sub === 'reminlock' || sub === 'chalkheal' || sub === 'enamelshine' || sub === 'hardface' || sub === 'acidresist' || sub === 'fluorarmor' || sub === 'plaqueblock' || sub === 'sugarguard' || sub === 'mealguard' || sub === 'biteguard' || sub === 'chewshield' || sub === 'grindpad' || sub === 'forceface' || sub === 'bitebrace' || sub === 'axisring' || sub === 'biteaxis' || sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'whitespot' || sub === 'plaqueacid' || sub === 'plaque' || sub === 'remin')

  useFrame(() => {
    root.current.visible = world.peel > 0.58
    mat.opacity = on ? 0.48 : 0.12
    mat.emissiveIntensity = on ? 0.5 + life.chew * 0.08 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.059, 2.687, 0.444]}>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 1.7) * 0.0035, (i % 3) * 0.0015, Math.cos(i * 1.5) * 0.003]}
          scale={0.0016}
          material={mat}
          onClick={i < 2 ? fluidTap : i < 4 ? poreTap : spotTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 6, 4]} />
        </mesh>
      ))}
    </group>
  )
}

function PoreFluidLeachMist() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('mouth', '#e9ecef', {
        opacity: 0.36,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.4,
      }),
    [],
  )
  const fluidTap = insideTap('mouth', 'mouth', undefined, 'porefluid')
  const caTap = insideTap('mouth', 'mouth', undefined, 'caion')
  const poreTap = insideTap('mouth', 'mouth', undefined, 'enamelpore')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'porefluid' || sub === 'caion' || sub === 'phosphate' || sub === 'apatite' || sub === 'lattice' || sub === 'fluseed' || sub === 'caf2' || sub === 'frelease' || sub === 'acidbuf' || sub === 'phguard' || sub === 'reminlock' || sub === 'chalkheal' || sub === 'enamelshine' || sub === 'hardface' || sub === 'acidresist' || sub === 'fluorarmor' || sub === 'plaqueblock' || sub === 'sugarguard' || sub === 'mealguard' || sub === 'biteguard' || sub === 'chewshield' || sub === 'grindpad' || sub === 'forceface' || sub === 'bitebrace' || sub === 'axisring' || sub === 'biteaxis' || sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'enamelpore' || sub === 'whitespot' || sub === 'plaqueacid' || sub === 'remin')

  useFrame(() => {
    root.current.visible = world.peel > 0.6
    mat.opacity = on ? 0.44 : 0.1
    mat.emissiveIntensity = on ? 0.48 + life.chew * 0.08 : 0.12
    mat.userData.mult = on ? 1 : 0.32
  })

  return (
    <group ref={root} position={[0.06, 2.688, 0.446]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 1.8) * 0.0028, 0.002 + (i % 2) * 0.0012, Math.cos(i * 1.6) * 0.0025]}
          scale={0.0014 + (i % 2) * 0.0004}
          material={mat}
          onClick={i === 0 ? caTap : i < 3 ? fluidTap : poreTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 6, 4]} />
        </mesh>
      ))}
    </group>
  )
}

function CalciumIonSparks() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('mouth', '#fff9db', {
        opacity: 0.42,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.5,
      }),
    [],
  )
  const caTap = insideTap('mouth', 'mouth', undefined, 'caion')
  const phosTap = insideTap('mouth', 'mouth', undefined, 'phosphate')
  const fluidTap = insideTap('mouth', 'mouth', undefined, 'porefluid')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'caion' || sub === 'phosphate' || sub === 'apatite' || sub === 'lattice' || sub === 'fluseed' || sub === 'caf2' || sub === 'frelease' || sub === 'acidbuf' || sub === 'phguard' || sub === 'reminlock' || sub === 'chalkheal' || sub === 'enamelshine' || sub === 'hardface' || sub === 'acidresist' || sub === 'fluorarmor' || sub === 'plaqueblock' || sub === 'sugarguard' || sub === 'mealguard' || sub === 'biteguard' || sub === 'chewshield' || sub === 'grindpad' || sub === 'forceface' || sub === 'bitebrace' || sub === 'axisring' || sub === 'biteaxis' || sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'porefluid' || sub === 'enamelpore' || sub === 'whitespot' || sub === 'remin')

  useFrame(() => {
    root.current.visible = world.peel > 0.62
    mat.opacity = on ? 0.5 : 0.1
    mat.emissiveIntensity = on ? 0.58 + life.chew * 0.1 : 0.12
    mat.userData.mult = on ? 1 : 0.3
  })

  return (
    <group ref={root} position={[0.061, 2.689, 0.448]}>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 1.9) * 0.0024, (i % 3) * 0.001, Math.cos(i * 1.4) * 0.002]}
          scale={0.0011}
          material={mat}
          onClick={i === 0 ? phosTap : i < 4 ? caTap : fluidTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <tetrahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </group>
  )
}

function PhosphateIonPairs() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('mouth', '#e7f5ff', {
        opacity: 0.4,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.48,
      }),
    [],
  )
  const phosTap = insideTap('mouth', 'mouth', undefined, 'phosphate')
  const apaTap = insideTap('mouth', 'mouth', undefined, 'apatite')
  const caTap = insideTap('mouth', 'mouth', undefined, 'caion')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'phosphate' || sub === 'apatite' || sub === 'lattice' || sub === 'fluseed' || sub === 'caf2' || sub === 'frelease' || sub === 'acidbuf' || sub === 'phguard' || sub === 'reminlock' || sub === 'chalkheal' || sub === 'enamelshine' || sub === 'hardface' || sub === 'acidresist' || sub === 'fluorarmor' || sub === 'plaqueblock' || sub === 'sugarguard' || sub === 'mealguard' || sub === 'biteguard' || sub === 'chewshield' || sub === 'grindpad' || sub === 'forceface' || sub === 'bitebrace' || sub === 'axisring' || sub === 'biteaxis' || sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'caion' || sub === 'porefluid' || sub === 'enamelpore' || sub === 'remin')

  useFrame(() => {
    root.current.visible = world.peel > 0.64
    mat.opacity = on ? 0.48 : 0.1
    mat.emissiveIntensity = on ? 0.56 + life.chew * 0.08 : 0.12
    mat.userData.mult = on ? 1 : 0.3
  })

  return (
    <group ref={root} position={[0.062, 2.69, 0.45]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 1.7) * 0.0022, (i % 2) * 0.0012, Math.cos(i * 1.5) * 0.0018]}
          scale={0.001}
          material={mat}
          onClick={i === 0 ? apaTap : i < 3 ? phosTap : caTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <octahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </group>
  )
}

function ApatiteSeedCrystal() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('mouth', '#f8f9fa', {
        opacity: 0.44,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.5,
      }),
    [],
  )
  const apaTap = insideTap('mouth', 'mouth', undefined, 'apatite')
  const latTap = insideTap('mouth', 'mouth', undefined, 'lattice')
  const phosTap = insideTap('mouth', 'mouth', undefined, 'phosphate')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'apatite' || sub === 'lattice' || sub === 'fluseed' || sub === 'caf2' || sub === 'frelease' || sub === 'acidbuf' || sub === 'phguard' || sub === 'reminlock' || sub === 'chalkheal' || sub === 'enamelshine' || sub === 'hardface' || sub === 'acidresist' || sub === 'fluorarmor' || sub === 'plaqueblock' || sub === 'sugarguard' || sub === 'mealguard' || sub === 'biteguard' || sub === 'chewshield' || sub === 'grindpad' || sub === 'forceface' || sub === 'bitebrace' || sub === 'axisring' || sub === 'biteaxis' || sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'phosphate' || sub === 'caion' || sub === 'porefluid' || sub === 'remin')

  useFrame(() => {
    root.current.visible = world.peel > 0.66
    mat.opacity = on ? 0.52 : 0.1
    mat.emissiveIntensity = on ? 0.58 + life.chew * 0.08 : 0.12
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[0.063, 2.691, 0.452]}>
      <mesh scale={[0.0022, 0.0035, 0.0022]} material={mat} onClick={latTap} onPointerOver={hover} onPointerOut={unhover}>
        <cylinderGeometry args={[1, 1, 1, 6]} />
      </mesh>
      {[0, 1].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 3.1) * 0.0018, -0.001, Math.cos(i * 3.1) * 0.0015]}
          scale={0.0009}
          material={mat}
          onClick={i === 0 ? latTap : phosTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <tetrahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </group>
  )
}

function CrystalLatticeStack() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('mouth', '#f1f3f5', {
        opacity: 0.42,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.48,
      }),
    [],
  )
  const latTap = insideTap('mouth', 'mouth', undefined, 'lattice')
  const fluTap = insideTap('mouth', 'mouth', undefined, 'fluseed')
  const apaTap = insideTap('mouth', 'mouth', undefined, 'apatite')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'lattice' || sub === 'fluseed' || sub === 'caf2' || sub === 'frelease' || sub === 'acidbuf' || sub === 'phguard' || sub === 'reminlock' || sub === 'chalkheal' || sub === 'enamelshine' || sub === 'hardface' || sub === 'acidresist' || sub === 'fluorarmor' || sub === 'plaqueblock' || sub === 'sugarguard' || sub === 'mealguard' || sub === 'biteguard' || sub === 'chewshield' || sub === 'grindpad' || sub === 'forceface' || sub === 'bitebrace' || sub === 'axisring' || sub === 'biteaxis' || sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'apatite' || sub === 'phosphate' || sub === 'caion' || sub === 'remin')

  useFrame(() => {
    root.current.visible = world.peel > 0.68
    mat.opacity = on ? 0.5 : 0.1
    mat.emissiveIntensity = on ? 0.56 + life.chew * 0.08 : 0.12
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[0.064, 2.692, 0.454]}>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[0, i * 0.0014 - 0.0014, 0]}
          scale={[0.0024 - i * 0.0002, 0.0007, 0.0024 - i * 0.0002]}
          material={mat}
          onClick={i === 0 ? fluTap : i < 2 ? latTap : apaTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
    </group>
  )
}

function FluorapatiteFinishCap() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('mouth', '#e7f5ff', {
        opacity: 0.44,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.52,
      }),
    [],
  )
  const fluTap = insideTap('mouth', 'mouth', undefined, 'fluseed')
  const cafTap = insideTap('mouth', 'mouth', undefined, 'caf2')
  const latTap = insideTap('mouth', 'mouth', undefined, 'lattice')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'fluseed' || sub === 'caf2' || sub === 'frelease' || sub === 'acidbuf' || sub === 'phguard' || sub === 'reminlock' || sub === 'chalkheal' || sub === 'enamelshine' || sub === 'hardface' || sub === 'acidresist' || sub === 'fluorarmor' || sub === 'plaqueblock' || sub === 'sugarguard' || sub === 'mealguard' || sub === 'biteguard' || sub === 'chewshield' || sub === 'grindpad' || sub === 'forceface' || sub === 'bitebrace' || sub === 'axisring' || sub === 'biteaxis' || sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'lattice' || sub === 'apatite' || sub === 'phosphate' || sub === 'remin')

  useFrame(() => {
    root.current.visible = world.peel > 0.7
    mat.opacity = on ? 0.52 : 0.1
    mat.emissiveIntensity = on ? 0.6 + life.chew * 0.08 : 0.12
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[0.065, 2.693, 0.456]}>
      <mesh scale={[0.0028, 0.0009, 0.0028]} material={mat} onClick={cafTap} onPointerOver={hover} onPointerOut={unhover}>
        <cylinderGeometry args={[1, 1, 1, 8]} />
      </mesh>
      {[0, 1].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 3) * 0.0016, 0.0012, Math.cos(i * 3) * 0.0014]}
          scale={0.0009}
          material={mat}
          onClick={i === 0 ? cafTap : latTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <octahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </group>
  )
}

function TrapezoidBodyCrossPath() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#0c8599', { emissiveIntensity: 0.5 }), [])
  const trapTap = insideTap('brain', 'brain', undefined, 'trapz')
  const mntbTap = insideTap('brain', 'brain', undefined, 'mntb')
  const socTap = insideTap('brain', 'brain', undefined, 'soc')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'trapz' || sub === 'mntb' || sub === 'glycine' || sub === 'glyrec' || sub === 'gephyrin' || sub === 'clion' || sub === 'kcc2' || sub === 'nkcc1' || sub === 'ecl' || sub === 'shunt' || sub === 'ildhush' || sub === 'sidebias' || sub === 'spacecode' || sub === 'wherecue' || sub === 'audspace' || sub === 'locmap' || sub === 'hemifield' || sub === 'laterality' || sub === 'sideselect' || sub === 'wherelock' || sub === 'placelock' || sub === 'mapanchor' || sub === 'gridstake' || sub === 'placepeg' || sub === 'cellfix' || sub === 'cellseal' || sub === 'mapcell' || sub === 'wherecell' || sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'soc' || sub === 'lso' || sub === 'mso' || sub === 'coincell')

  useFrame(() => {
    root.current.visible = world.peel > 0.62
    mat.emissiveIntensity = on ? 0.62 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.065, 2.89, -0.028]}>
      <mesh scale={[0.022, 0.003, 0.006]} rotation={[0, 0.4, 0.05]} material={mat} onClick={mntbTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <mesh position={[-0.01, 0.005, 0.002]} scale={0.0035} material={mat} onClick={socTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
      <mesh position={[0.01, 0.005, 0.002]} scale={0.0035} material={mat} onClick={trapTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
    </group>
  )
}

function MntbCalyxNest() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#15aabf', { emissiveIntensity: 0.52 }), [])
  const mntbTap = insideTap('brain', 'brain', undefined, 'mntb')
  const glyTap = insideTap('brain', 'brain', undefined, 'glycine')
  const trapTap = insideTap('brain', 'brain', undefined, 'trapz')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'mntb' || sub === 'glycine' || sub === 'glyrec' || sub === 'gephyrin' || sub === 'clion' || sub === 'kcc2' || sub === 'nkcc1' || sub === 'ecl' || sub === 'shunt' || sub === 'ildhush' || sub === 'sidebias' || sub === 'spacecode' || sub === 'wherecue' || sub === 'audspace' || sub === 'locmap' || sub === 'hemifield' || sub === 'laterality' || sub === 'sideselect' || sub === 'wherelock' || sub === 'placelock' || sub === 'mapanchor' || sub === 'gridstake' || sub === 'placepeg' || sub === 'cellfix' || sub === 'cellseal' || sub === 'mapcell' || sub === 'wherecell' || sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'trapz' || sub === 'soc' || sub === 'lso' || sub === 'mso')

  useFrame(() => {
    root.current.visible = world.peel > 0.64
    mat.emissiveIntensity = on ? 0.64 : 0.14
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0.07, 2.888, -0.03]}>
      <mesh scale={0.0045} material={mat} onClick={glyTap} onPointerOver={hover} onPointerOut={unhover}>
        <dodecahedronGeometry args={[1, 0]} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 2.1) * 0.004, 0.002, Math.cos(i * 2.1) * 0.003]}
          scale={0.0022}
          material={mat}
          onClick={i === 0 ? glyTap : i === 1 ? mntbTap : trapTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
    </group>
  )
}

function GlycineInhibitSpray() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#66d9e8', { emissiveIntensity: 0.54 }), [])
  const glyTap = insideTap('brain', 'brain', undefined, 'glycine')
  const recTap = insideTap('brain', 'brain', undefined, 'glyrec')
  const mntbTap = insideTap('brain', 'brain', undefined, 'mntb')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'glycine' || sub === 'glyrec' || sub === 'gephyrin' || sub === 'clion' || sub === 'kcc2' || sub === 'nkcc1' || sub === 'ecl' || sub === 'shunt' || sub === 'ildhush' || sub === 'sidebias' || sub === 'spacecode' || sub === 'wherecue' || sub === 'audspace' || sub === 'locmap' || sub === 'hemifield' || sub === 'laterality' || sub === 'sideselect' || sub === 'wherelock' || sub === 'placelock' || sub === 'mapanchor' || sub === 'gridstake' || sub === 'placepeg' || sub === 'cellfix' || sub === 'cellseal' || sub === 'mapcell' || sub === 'wherecell' || sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'mntb' || sub === 'trapz' || sub === 'soc' || sub === 'lso')

  useFrame(() => {
    root.current.visible = world.peel > 0.66
    mat.emissiveIntensity = on ? 0.66 : 0.14
    mat.userData.mult = on ? 1 : 0.34
  })

  return (
    <group ref={root} position={[0.075, 2.886, -0.032]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 1.8) * 0.0035, 0.001 + (i % 2) * 0.0015, Math.cos(i * 1.6) * 0.0028]}
          scale={[0.0014, 0.003, 0.0014]}
          material={mat}
          onClick={i === 0 ? recTap : i < 3 ? glyTap : mntbTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <cylinderGeometry args={[1, 0.6, 1, 6]} />
        </mesh>
      ))}
    </group>
  )
}

function GlycineReceptorGates() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#99e9f2', { emissiveIntensity: 0.56 }), [])
  const recTap = insideTap('brain', 'brain', undefined, 'glyrec')
  const gephTap = insideTap('brain', 'brain', undefined, 'gephyrin')
  const glyTap = insideTap('brain', 'brain', undefined, 'glycine')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'glyrec' || sub === 'gephyrin' || sub === 'clion' || sub === 'kcc2' || sub === 'nkcc1' || sub === 'ecl' || sub === 'shunt' || sub === 'ildhush' || sub === 'sidebias' || sub === 'spacecode' || sub === 'wherecue' || sub === 'audspace' || sub === 'locmap' || sub === 'hemifield' || sub === 'laterality' || sub === 'sideselect' || sub === 'wherelock' || sub === 'placelock' || sub === 'mapanchor' || sub === 'gridstake' || sub === 'placepeg' || sub === 'cellfix' || sub === 'cellseal' || sub === 'mapcell' || sub === 'wherecell' || sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'glycine' || sub === 'mntb' || sub === 'trapz' || sub === 'lso')

  useFrame(() => {
    root.current.visible = world.peel > 0.68
    mat.emissiveIntensity = on ? 0.68 : 0.14
    mat.userData.mult = on ? 1 : 0.32
  })

  return (
    <group ref={root} position={[0.08, 2.884, -0.034]}>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 2.2) * 0.003, 0.0015, Math.cos(i * 2.2) * 0.0025]}
          scale={0.0024}
          material={mat}
          onClick={i === 0 ? gephTap : i < 2 ? recTap : glyTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <torusGeometry args={[1, 0.28, 6, 12]} />
        </mesh>
      ))}
    </group>
  )
}

function GephyrinScaffoldLattice() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#c5f6fa', { emissiveIntensity: 0.54 }), [])
  const gephTap = insideTap('brain', 'brain', undefined, 'gephyrin')
  const clTap = insideTap('brain', 'brain', undefined, 'clion')
  const recTap = insideTap('brain', 'brain', undefined, 'glyrec')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'gephyrin' || sub === 'clion' || sub === 'kcc2' || sub === 'nkcc1' || sub === 'ecl' || sub === 'shunt' || sub === 'ildhush' || sub === 'sidebias' || sub === 'spacecode' || sub === 'wherecue' || sub === 'audspace' || sub === 'locmap' || sub === 'hemifield' || sub === 'laterality' || sub === 'sideselect' || sub === 'wherelock' || sub === 'placelock' || sub === 'mapanchor' || sub === 'gridstake' || sub === 'placepeg' || sub === 'cellfix' || sub === 'cellseal' || sub === 'mapcell' || sub === 'wherecell' || sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'glyrec' || sub === 'glycine' || sub === 'mntb' || sub === 'lso')

  useFrame(() => {
    root.current.visible = world.peel > 0.7
    mat.emissiveIntensity = on ? 0.66 : 0.14
    mat.userData.mult = on ? 1 : 0.3
  })

  return (
    <group ref={root} position={[0.085, 2.882, -0.036]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 1.7) * 0.0028, (i % 2) * 0.0012, Math.cos(i * 1.5) * 0.0022]}
          scale={[0.002, 0.0008, 0.002]}
          material={mat}
          onClick={i === 0 ? clTap : i < 3 ? gephTap : recTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
    </group>
  )
}

function ChlorideInfluxSparks() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#e3fafc', { emissiveIntensity: 0.56 }), [])
  const clTap = insideTap('brain', 'brain', undefined, 'clion')
  const kccTap = insideTap('brain', 'brain', undefined, 'kcc2')
  const gephTap = insideTap('brain', 'brain', undefined, 'gephyrin')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'clion' || sub === 'kcc2' || sub === 'nkcc1' || sub === 'ecl' || sub === 'shunt' || sub === 'ildhush' || sub === 'sidebias' || sub === 'spacecode' || sub === 'wherecue' || sub === 'audspace' || sub === 'locmap' || sub === 'hemifield' || sub === 'laterality' || sub === 'sideselect' || sub === 'wherelock' || sub === 'placelock' || sub === 'mapanchor' || sub === 'gridstake' || sub === 'placepeg' || sub === 'cellfix' || sub === 'cellseal' || sub === 'mapcell' || sub === 'wherecell' || sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'gephyrin' || sub === 'glyrec' || sub === 'glycine' || sub === 'lso')

  useFrame(() => {
    root.current.visible = world.peel > 0.72
    mat.emissiveIntensity = on ? 0.68 : 0.14
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[0.09, 2.88, -0.038]}>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 1.5) * 0.0026, i * 0.0006 - 0.001, Math.cos(i * 1.4) * 0.002]}
          scale={0.0009}
          material={mat}
          onClick={i === 0 ? kccTap : i < 4 ? clTap : gephTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <tetrahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </group>
  )
}

function Kcc2ChloridePump() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#d0ebff', { emissiveIntensity: 0.54 }), [])
  const kccTap = insideTap('brain', 'brain', undefined, 'kcc2')
  const nkccTap = insideTap('brain', 'brain', undefined, 'nkcc1')
  const clTap = insideTap('brain', 'brain', undefined, 'clion')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'kcc2' || sub === 'nkcc1' || sub === 'ecl' || sub === 'shunt' || sub === 'ildhush' || sub === 'sidebias' || sub === 'spacecode' || sub === 'wherecue' || sub === 'audspace' || sub === 'locmap' || sub === 'hemifield' || sub === 'laterality' || sub === 'sideselect' || sub === 'wherelock' || sub === 'placelock' || sub === 'mapanchor' || sub === 'gridstake' || sub === 'placepeg' || sub === 'cellfix' || sub === 'cellseal' || sub === 'mapcell' || sub === 'wherecell' || sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'clion' || sub === 'gephyrin' || sub === 'glyrec' || sub === 'lso')

  useFrame(() => {
    root.current.visible = world.peel > 0.74
    mat.emissiveIntensity = on ? 0.66 : 0.14
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[0.095, 2.878, -0.04]}>
      <mesh scale={[0.003, 0.0014, 0.003]} material={mat} onClick={nkccTap} onPointerOver={hover} onPointerOut={unhover}>
        <torusGeometry args={[1, 0.32, 6, 12]} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 2.1) * 0.0024, 0.001, Math.cos(i * 2.1) * 0.002]}
          scale={0.0009}
          material={mat}
          onClick={i === 0 ? nkccTap : i < 2 ? kccTap : clTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 6, 4]} />
        </mesh>
      ))}
    </group>
  )
}


function RasMapkCascadeSparks() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('vessels', '#ffa8a8', {
        opacity: 0.44,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.54,
      }),
    [],
  )
  const rasTap = insideTap('vessels', 'lungs', undefined, 'rasmapk')
  const erkTap = insideTap('vessels', 'lungs', undefined, 'erk')
  const frTap = insideTap('vessels', 'lungs', undefined, 'fgfr')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'rasmapk' || sub === 'erk' || sub === 'creb' || sub === 'fos' || sub === 'jun' || sub === 'ap1' || sub === 'txnprog' || sub === 'matrixgene' || sub === 'collsyn' || sub === 'fibassemble' || sub === 'crosslink' || sub === 'basesheet' || sub === 'sheetseal' || sub === 'sealclamp' || sub === 'edgeglue' || sub === 'rimweld' || sub === 'seamcure' || sub === 'flexskin' || sub === 'gaspass' || sub === 'o2lane' || sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'fgfr' || sub === 'fgfbind' || sub === 'sulfation' || sub === 'heparan')

  useFrame(() => {
    root.current.visible = world.peel > 0.66
    mat.opacity = on ? 0.52 : 0.1
    mat.emissiveIntensity = on ? 0.62 + life.breath * 0.08 : 0.12
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[0.474, 1.784, 0.254]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 1.7) * 0.002, i * 0.0007, Math.cos(i * 1.7) * 0.0016]}
          scale={0.001}
          material={mat}
          onClick={i === 0 ? erkTap : i < 3 ? rasTap : frTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <tetrahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </group>
  )
}

function Munc13PrimingFinger() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#e5dbff', { emissiveIntensity: 0.58 }), [])
  const m13Tap = insideTap('ears', 'ears', undefined, 'munc13')
  const snapTap = insideTap('ears', 'ears', undefined, 'snap25')
  const muncTap = insideTap('ears', 'ears', undefined, 'munc18')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'munc13' || sub === 'snap25' || sub === 'vamp' || sub === 'fport' || sub === 'glutout' || sub === 'spill' || sub === 'extrasyn' || sub === 'nmdaextra' || sub === 'caextra' || sub === 'plastictune' || sub === 'gainset' || sub === 'endgain' || sub === 'spikeamp' || sub === 'bushydrive' || sub === 'timingpush' || sub === 'coincidelock' || sub === 'beatsnap' || sub === 'zerolat' || sub === 'phasefit' || sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'munc18' || sub === 'complexin' || sub === 'syt' || sub === 'snare')

  useFrame(() => {
    root.current.visible = world.peel > 0.74
    mat.emissiveIntensity = on ? 0.7 + life.soundRipple * 0.18 : 0.14
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[-0.3165, 2.858, -0.0295]}>
      <mesh scale={[0.0012, 0.0032, 0.0012]} rotation={[0.4, 0.2, 0]} material={mat} onClick={snapTap} onPointerOver={hover} onPointerOut={unhover}>
        <cylinderGeometry args={[0.4, 1, 1, 6]} />
      </mesh>
      {[0, 1].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 2.8) * 0.0014, 0.0018, Math.cos(i * 2.8) * 0.0012]}
          scale={0.001}
          material={mat}
          onClick={i === 0 ? snapTap : muncTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 6, 4]} />
        </mesh>
      ))}
    </group>
  )
}

function Caf2FluorideReservoir() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('mouth', '#d0ebff', {
        opacity: 0.46,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.54,
      }),
    [],
  )
  const cafTap = insideTap('mouth', 'mouth', undefined, 'caf2')
  const frTap = insideTap('mouth', 'mouth', undefined, 'frelease')
  const fluTap = insideTap('mouth', 'mouth', undefined, 'fluseed')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'caf2' || sub === 'frelease' || sub === 'acidbuf' || sub === 'phguard' || sub === 'reminlock' || sub === 'chalkheal' || sub === 'enamelshine' || sub === 'hardface' || sub === 'acidresist' || sub === 'fluorarmor' || sub === 'plaqueblock' || sub === 'sugarguard' || sub === 'mealguard' || sub === 'biteguard' || sub === 'chewshield' || sub === 'grindpad' || sub === 'forceface' || sub === 'bitebrace' || sub === 'axisring' || sub === 'biteaxis' || sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'fluseed' || sub === 'lattice' || sub === 'apatite' || sub === 'remin')

  useFrame(() => {
    root.current.visible = world.peel > 0.72
    mat.opacity = on ? 0.54 : 0.1
    mat.emissiveIntensity = on ? 0.62 + life.chew * 0.08 : 0.12
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[0.066, 2.694, 0.458]}>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 2.2) * 0.0018, (i % 2) * 0.001, Math.cos(i * 2.2) * 0.0015]}
          scale={0.0011}
          material={mat}
          onClick={i === 0 ? frTap : i < 2 ? cafTap : fluTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <dodecahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </group>
  )
}

function Nkcc1ChlorideImporter() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#bac8ff', { emissiveIntensity: 0.56 }), [])
  const nkccTap = insideTap('brain', 'brain', undefined, 'nkcc1')
  const eclTap = insideTap('brain', 'brain', undefined, 'ecl')
  const kccTap = insideTap('brain', 'brain', undefined, 'kcc2')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'nkcc1' || sub === 'ecl' || sub === 'shunt' || sub === 'ildhush' || sub === 'sidebias' || sub === 'spacecode' || sub === 'wherecue' || sub === 'audspace' || sub === 'locmap' || sub === 'hemifield' || sub === 'laterality' || sub === 'sideselect' || sub === 'wherelock' || sub === 'placelock' || sub === 'mapanchor' || sub === 'gridstake' || sub === 'placepeg' || sub === 'cellfix' || sub === 'cellseal' || sub === 'mapcell' || sub === 'wherecell' || sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'kcc2' || sub === 'clion' || sub === 'gephyrin' || sub === 'lso')

  useFrame(() => {
    root.current.visible = world.peel > 0.76
    mat.emissiveIntensity = on ? 0.68 : 0.14
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[0.1, 2.876, -0.042]}>
      <mesh scale={[0.0026, 0.0012, 0.0026]} material={mat} onClick={eclTap} onPointerOver={hover} onPointerOut={unhover}>
        <torusGeometry args={[1, 0.28, 6, 10]} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 2.0) * 0.0022, -0.001, Math.cos(i * 2.0) * 0.0018]}
          scale={0.00085}
          material={mat}
          onClick={i === 0 ? eclTap : i < 2 ? nkccTap : kccTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <octahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </group>
  )
}


function ErkNuclearRunBeads() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('vessels', '#ff8787', {
        opacity: 0.46,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.56,
      }),
    [],
  )
  const erkTap = insideTap('vessels', 'lungs', undefined, 'erk')
  const crebTap = insideTap('vessels', 'lungs', undefined, 'creb')
  const rasTap = insideTap('vessels', 'lungs', undefined, 'rasmapk')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'erk' || sub === 'creb' || sub === 'fos' || sub === 'jun' || sub === 'ap1' || sub === 'txnprog' || sub === 'matrixgene' || sub === 'collsyn' || sub === 'fibassemble' || sub === 'crosslink' || sub === 'basesheet' || sub === 'sheetseal' || sub === 'sealclamp' || sub === 'edgeglue' || sub === 'rimweld' || sub === 'seamcure' || sub === 'flexskin' || sub === 'gaspass' || sub === 'o2lane' || sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'rasmapk' || sub === 'fgfr' || sub === 'fgfbind' || sub === 'sulfation')

  useFrame(() => {
    root.current.visible = world.peel > 0.68
    mat.opacity = on ? 0.54 : 0.1
    mat.emissiveIntensity = on ? 0.64 + life.breath * 0.08 : 0.12
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[0.476, 1.786, 0.256]}>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[0, i * 0.0012, Math.sin(i) * 0.001]}
          scale={0.0011}
          material={mat}
          onClick={i === 0 ? crebTap : i < 2 ? erkTap : rasTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <icosahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </group>
  )
}

function Snap25SnareHelix() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#d0bfff', { emissiveIntensity: 0.6 }), [])
  const snapTap = insideTap('ears', 'ears', undefined, 'snap25')
  const vampTap = insideTap('ears', 'ears', undefined, 'vamp')
  const m13Tap = insideTap('ears', 'ears', undefined, 'munc13')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'snap25' || sub === 'vamp' || sub === 'fport' || sub === 'glutout' || sub === 'spill' || sub === 'extrasyn' || sub === 'nmdaextra' || sub === 'caextra' || sub === 'plastictune' || sub === 'gainset' || sub === 'endgain' || sub === 'spikeamp' || sub === 'bushydrive' || sub === 'timingpush' || sub === 'coincidelock' || sub === 'beatsnap' || sub === 'zerolat' || sub === 'phasefit' || sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'munc13' || sub === 'munc18' || sub === 'complexin' || sub === 'snare')

  useFrame(() => {
    root.current.visible = world.peel > 0.76
    mat.emissiveIntensity = on ? 0.72 + life.soundRipple * 0.16 : 0.14
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[-0.316, 2.859, -0.029]}>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 2.1) * 0.0012, i * 0.0009, Math.cos(i * 2.1) * 0.001]}
          scale={[0.0007, 0.0024, 0.0007]}
          rotation={[0.3, i * 0.8, 0]}
          material={mat}
          onClick={i === 0 ? vampTap : i < 2 ? snapTap : m13Tap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <cylinderGeometry args={[1, 1, 1, 6]} />
        </mesh>
      ))}
    </group>
  )
}

function FluorideReleaseMist() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('mouth', '#a5d8ff', {
        opacity: 0.4,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.5,
      }),
    [],
  )
  const frTap = insideTap('mouth', 'mouth', undefined, 'frelease')
  const abTap = insideTap('mouth', 'mouth', undefined, 'acidbuf')
  const cafTap = insideTap('mouth', 'mouth', undefined, 'caf2')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'frelease' || sub === 'acidbuf' || sub === 'phguard' || sub === 'reminlock' || sub === 'chalkheal' || sub === 'enamelshine' || sub === 'hardface' || sub === 'acidresist' || sub === 'fluorarmor' || sub === 'plaqueblock' || sub === 'sugarguard' || sub === 'mealguard' || sub === 'biteguard' || sub === 'chewshield' || sub === 'grindpad' || sub === 'forceface' || sub === 'bitebrace' || sub === 'axisring' || sub === 'biteaxis' || sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'caf2' || sub === 'fluseed' || sub === 'lattice' || sub === 'remin')

  useFrame(() => {
    root.current.visible = world.peel > 0.74
    mat.opacity = on ? 0.5 : 0.1
    mat.emissiveIntensity = on ? 0.58 + life.chew * 0.08 : 0.12
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[0.067, 2.695, 0.46]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 1.6) * 0.002, i * 0.0005, Math.cos(i * 1.6) * 0.0018]}
          scale={0.00085}
          material={mat}
          onClick={i === 0 ? abTap : i < 3 ? frTap : cafTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 6, 4]} />
        </mesh>
      ))}
    </group>
  )
}

function EclEquilibriumGlow() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#91a7ff', { emissiveIntensity: 0.58 }), [])
  const eclTap = insideTap('brain', 'brain', undefined, 'ecl')
  const shuntTap = insideTap('brain', 'brain', undefined, 'shunt')
  const nkccTap = insideTap('brain', 'brain', undefined, 'nkcc1')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'ecl' || sub === 'shunt' || sub === 'ildhush' || sub === 'sidebias' || sub === 'spacecode' || sub === 'wherecue' || sub === 'audspace' || sub === 'locmap' || sub === 'hemifield' || sub === 'laterality' || sub === 'sideselect' || sub === 'wherelock' || sub === 'placelock' || sub === 'mapanchor' || sub === 'gridstake' || sub === 'placepeg' || sub === 'cellfix' || sub === 'cellseal' || sub === 'mapcell' || sub === 'wherecell' || sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'nkcc1' || sub === 'kcc2' || sub === 'clion' || sub === 'lso')

  useFrame(() => {
    root.current.visible = world.peel > 0.78
    mat.emissiveIntensity = on ? 0.7 : 0.14
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[0.105, 2.874, -0.044]}>
      <mesh scale={0.0022} material={mat} onClick={shuntTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 10, 8]} />
      </mesh>
      {[0, 1].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 3.1) * 0.002, 0.0012, Math.cos(i * 3.1) * 0.0018]}
          scale={0.0009}
          material={mat}
          onClick={i === 0 ? shuntTap : nkccTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <tetrahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </group>
  )
}


function CrebGeneSwitchPads() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('vessels', '#fa5252', {
        opacity: 0.48,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.58,
      }),
    [],
  )
  const crebTap = insideTap('vessels', 'lungs', undefined, 'creb')
  const fosTap = insideTap('vessels', 'lungs', undefined, 'fos')
  const erkTap = insideTap('vessels', 'lungs', undefined, 'erk')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'creb' || sub === 'fos' || sub === 'jun' || sub === 'ap1' || sub === 'txnprog' || sub === 'matrixgene' || sub === 'collsyn' || sub === 'fibassemble' || sub === 'crosslink' || sub === 'basesheet' || sub === 'sheetseal' || sub === 'sealclamp' || sub === 'edgeglue' || sub === 'rimweld' || sub === 'seamcure' || sub === 'flexskin' || sub === 'gaspass' || sub === 'o2lane' || sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'erk' || sub === 'rasmapk' || sub === 'fgfr' || sub === 'fgfbind')

  useFrame(() => {
    root.current.visible = world.peel > 0.7
    mat.opacity = on ? 0.56 : 0.1
    mat.emissiveIntensity = on ? 0.66 + life.breath * 0.08 : 0.12
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[0.478, 1.788, 0.258]}>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 2.2) * 0.0016, i * 0.0008, Math.cos(i * 2.2) * 0.0014]}
          scale={[0.0014, 0.0007, 0.0014]}
          material={mat}
          onClick={i === 0 ? fosTap : i < 2 ? crebTap : erkTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
    </group>
  )
}

function VampVesicleHelix() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#b197fc', { emissiveIntensity: 0.62 }), [])
  const vampTap = insideTap('ears', 'ears', undefined, 'vamp')
  const fportTap = insideTap('ears', 'ears', undefined, 'fport')
  const snapTap = insideTap('ears', 'ears', undefined, 'snap25')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'vamp' || sub === 'fport' || sub === 'glutout' || sub === 'spill' || sub === 'extrasyn' || sub === 'nmdaextra' || sub === 'caextra' || sub === 'plastictune' || sub === 'gainset' || sub === 'endgain' || sub === 'spikeamp' || sub === 'bushydrive' || sub === 'timingpush' || sub === 'coincidelock' || sub === 'beatsnap' || sub === 'zerolat' || sub === 'phasefit' || sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'snap25' || sub === 'munc13' || sub === 'munc18' || sub === 'snare')

  useFrame(() => {
    root.current.visible = world.peel > 0.78
    mat.emissiveIntensity = on ? 0.74 + life.soundRipple * 0.16 : 0.14
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[-0.3155, 2.86, -0.0285]}>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 2.4) * 0.0011, i * 0.00085, Math.cos(i * 2.4) * 0.0009]}
          scale={[0.00065, 0.0022, 0.00065]}
          rotation={[0.25, i * 0.9, 0.1]}
          material={mat}
          onClick={i === 0 ? fportTap : i < 2 ? vampTap : snapTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <cylinderGeometry args={[1, 0.7, 1, 6]} />
        </mesh>
      ))}
    </group>
  )
}

function AcidBufferHalo() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('mouth', '#74c0fc', {
        opacity: 0.42,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.52,
      }),
    [],
  )
  const abTap = insideTap('mouth', 'mouth', undefined, 'acidbuf')
  const phTap = insideTap('mouth', 'mouth', undefined, 'phguard')
  const frTap = insideTap('mouth', 'mouth', undefined, 'frelease')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'acidbuf' || sub === 'phguard' || sub === 'reminlock' || sub === 'chalkheal' || sub === 'enamelshine' || sub === 'hardface' || sub === 'acidresist' || sub === 'fluorarmor' || sub === 'plaqueblock' || sub === 'sugarguard' || sub === 'mealguard' || sub === 'biteguard' || sub === 'chewshield' || sub === 'grindpad' || sub === 'forceface' || sub === 'bitebrace' || sub === 'axisring' || sub === 'biteaxis' || sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'frelease' || sub === 'caf2' || sub === 'fluseed' || sub === 'remin')

  useFrame(() => {
    root.current.visible = world.peel > 0.76
    mat.opacity = on ? 0.52 : 0.1
    mat.emissiveIntensity = on ? 0.6 + life.chew * 0.08 : 0.12
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[0.068, 2.696, 0.462]}>
      <mesh scale={[0.0026, 0.0008, 0.0026]} material={mat} onClick={phTap} onPointerOver={hover} onPointerOut={unhover}>
        <torusGeometry args={[1, 0.28, 6, 12]} />
      </mesh>
      {[0, 1].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 2.8) * 0.0016, 0.001, Math.cos(i * 2.8) * 0.0014]}
          scale={0.0009}
          material={mat}
          onClick={i === 0 ? phTap : frTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 6, 4]} />
        </mesh>
      ))}
    </group>
  )
}

function ShuntInhibitionVeil() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('brain', '#748ffc', {
        opacity: 0.38,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.56,
      }),
    [],
  )
  const shuntTap = insideTap('brain', 'brain', undefined, 'shunt')
  const hushTap = insideTap('brain', 'brain', undefined, 'ildhush')
  const eclTap = insideTap('brain', 'brain', undefined, 'ecl')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'shunt' || sub === 'ildhush' || sub === 'sidebias' || sub === 'spacecode' || sub === 'wherecue' || sub === 'audspace' || sub === 'locmap' || sub === 'hemifield' || sub === 'laterality' || sub === 'sideselect' || sub === 'wherelock' || sub === 'placelock' || sub === 'mapanchor' || sub === 'gridstake' || sub === 'placepeg' || sub === 'cellfix' || sub === 'cellseal' || sub === 'mapcell' || sub === 'wherecell' || sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'ecl' || sub === 'nkcc1' || sub === 'kcc2' || sub === 'clion')

  useFrame(() => {
    root.current.visible = world.peel > 0.8
    mat.opacity = on ? 0.48 : 0.1
    mat.emissiveIntensity = on ? 0.68 : 0.14
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[0.11, 2.872, -0.046]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 1.7) * 0.0022, (i % 2) * 0.001, Math.cos(i * 1.7) * 0.0018]}
          scale={[0.0016, 0.0006, 0.0016]}
          material={mat}
          onClick={i === 0 ? hushTap : i < 3 ? shuntTap : eclTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
    </group>
  )
}


function FosImmediateGeneBurst() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('vessels', '#e03131', {
        opacity: 0.5,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.6,
      }),
    [],
  )
  const fosTap = insideTap('vessels', 'lungs', undefined, 'fos')
  const junTap = insideTap('vessels', 'lungs', undefined, 'jun')
  const crebTap = insideTap('vessels', 'lungs', undefined, 'creb')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'fos' || sub === 'jun' || sub === 'ap1' || sub === 'txnprog' || sub === 'matrixgene' || sub === 'collsyn' || sub === 'fibassemble' || sub === 'crosslink' || sub === 'basesheet' || sub === 'sheetseal' || sub === 'sealclamp' || sub === 'edgeglue' || sub === 'rimweld' || sub === 'seamcure' || sub === 'flexskin' || sub === 'gaspass' || sub === 'o2lane' || sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'creb' || sub === 'erk' || sub === 'rasmapk' || sub === 'fgfr')

  useFrame(() => {
    root.current.visible = world.peel > 0.72
    mat.opacity = on ? 0.58 : 0.1
    mat.emissiveIntensity = on ? 0.7 + life.breath * 0.08 : 0.12
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[0.48, 1.79, 0.26]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 1.8) * 0.0018, i * 0.00055, Math.cos(i * 1.8) * 0.0015]}
          scale={0.00095}
          material={mat}
          onClick={i === 0 ? junTap : i < 3 ? fosTap : crebTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <octahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </group>
  )
}

function FusionPoreRing() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#9775fa', { emissiveIntensity: 0.64 }), [])
  const fportTap = insideTap('ears', 'ears', undefined, 'fport')
  const glutTap = insideTap('ears', 'ears', undefined, 'glutout')
  const vampTap = insideTap('ears', 'ears', undefined, 'vamp')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'fport' || sub === 'glutout' || sub === 'spill' || sub === 'extrasyn' || sub === 'nmdaextra' || sub === 'caextra' || sub === 'plastictune' || sub === 'gainset' || sub === 'endgain' || sub === 'spikeamp' || sub === 'bushydrive' || sub === 'timingpush' || sub === 'coincidelock' || sub === 'beatsnap' || sub === 'zerolat' || sub === 'phasefit' || sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'vamp' || sub === 'snap25' || sub === 'munc13' || sub === 'snare')

  useFrame(() => {
    root.current.visible = world.peel > 0.8
    mat.emissiveIntensity = on ? 0.76 + life.soundRipple * 0.14 : 0.14
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[-0.315, 2.861, -0.028]}>
      <mesh scale={[0.0024, 0.001, 0.0024]} material={mat} onClick={glutTap} onPointerOver={hover} onPointerOut={unhover}>
        <torusGeometry args={[1, 0.3, 6, 12]} />
      </mesh>
      {[0, 1].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 3) * 0.0013, 0.0011, Math.cos(i * 3) * 0.0011]}
          scale={0.00085}
          material={mat}
          onClick={i === 0 ? glutTap : vampTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 6, 4]} />
        </mesh>
      ))}
    </group>
  )
}

function PhGuardSurfaceShield() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('mouth', '#4dabf7', {
        opacity: 0.44,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.54,
      }),
    [],
  )
  const phTap = insideTap('mouth', 'mouth', undefined, 'phguard')
  const lockTap = insideTap('mouth', 'mouth', undefined, 'reminlock')
  const abTap = insideTap('mouth', 'mouth', undefined, 'acidbuf')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'phguard' || sub === 'reminlock' || sub === 'chalkheal' || sub === 'enamelshine' || sub === 'hardface' || sub === 'acidresist' || sub === 'fluorarmor' || sub === 'plaqueblock' || sub === 'sugarguard' || sub === 'mealguard' || sub === 'biteguard' || sub === 'chewshield' || sub === 'grindpad' || sub === 'forceface' || sub === 'bitebrace' || sub === 'axisring' || sub === 'biteaxis' || sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'acidbuf' || sub === 'frelease' || sub === 'caf2' || sub === 'remin')

  useFrame(() => {
    root.current.visible = world.peel > 0.78
    mat.opacity = on ? 0.54 : 0.1
    mat.emissiveIntensity = on ? 0.62 + life.chew * 0.08 : 0.12
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[0.069, 2.697, 0.464]}>
      <mesh scale={[0.0028, 0.0007, 0.0028]} material={mat} onClick={lockTap} onPointerOver={hover} onPointerOut={unhover}>
        <cylinderGeometry args={[1, 1, 1, 8]} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 2.1) * 0.0017, 0.0011, Math.cos(i * 2.1) * 0.0015]}
          scale={0.0008}
          material={mat}
          onClick={i === 0 ? lockTap : i < 2 ? phTap : abTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <octahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </group>
  )
}

function IldHushLevelPad() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#5c7cfa', { emissiveIntensity: 0.6 }), [])
  const hushTap = insideTap('brain', 'brain', undefined, 'ildhush')
  const sideTap = insideTap('brain', 'brain', undefined, 'sidebias')
  const shuntTap = insideTap('brain', 'brain', undefined, 'shunt')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'ildhush' || sub === 'sidebias' || sub === 'spacecode' || sub === 'wherecue' || sub === 'audspace' || sub === 'locmap' || sub === 'hemifield' || sub === 'laterality' || sub === 'sideselect' || sub === 'wherelock' || sub === 'placelock' || sub === 'mapanchor' || sub === 'gridstake' || sub === 'placepeg' || sub === 'cellfix' || sub === 'cellseal' || sub === 'mapcell' || sub === 'wherecell' || sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'shunt' || sub === 'ecl' || sub === 'nkcc1' || sub === 'lso')

  useFrame(() => {
    root.current.visible = world.peel > 0.82
    mat.emissiveIntensity = on ? 0.72 : 0.14
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[0.115, 2.87, -0.048]}>
      <mesh scale={[0.0032, 0.0012, 0.0024]} material={mat} onClick={sideTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      {[0, 1].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 2.6) * 0.0018, 0.0014, Math.cos(i * 2.6) * 0.0014]}
          scale={0.0009}
          material={mat}
          onClick={i === 0 ? sideTap : shuntTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <tetrahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </group>
  )
}


function JunPartnerGeneBeads() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('vessels', '#c92a2a', {
        opacity: 0.5,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.6,
      }),
    [],
  )
  const junTap = insideTap('vessels', 'lungs', undefined, 'jun')
  const ap1Tap = insideTap('vessels', 'lungs', undefined, 'ap1')
  const fosTap = insideTap('vessels', 'lungs', undefined, 'fos')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'jun' || sub === 'ap1' || sub === 'txnprog' || sub === 'matrixgene' || sub === 'collsyn' || sub === 'fibassemble' || sub === 'crosslink' || sub === 'basesheet' || sub === 'sheetseal' || sub === 'sealclamp' || sub === 'edgeglue' || sub === 'rimweld' || sub === 'seamcure' || sub === 'flexskin' || sub === 'gaspass' || sub === 'o2lane' || sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'fos' || sub === 'creb' || sub === 'erk' || sub === 'rasmapk')

  useFrame(() => {
    root.current.visible = world.peel > 0.74
    mat.opacity = on ? 0.58 : 0.1
    mat.emissiveIntensity = on ? 0.7 + life.breath * 0.08 : 0.12
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[0.482, 1.792, 0.262]}>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 2.0) * 0.0016, i * 0.0007, Math.cos(i * 2.0) * 0.0013]}
          scale={0.001}
          material={mat}
          onClick={i === 0 ? ap1Tap : i < 2 ? junTap : fosTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <icosahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </group>
  )
}

function GlutamateEffluxSpray() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#845ef7', { emissiveIntensity: 0.66 }), [])
  const glutTap = insideTap('ears', 'ears', undefined, 'glutout')
  const spillTap = insideTap('ears', 'ears', undefined, 'spill')
  const fportTap = insideTap('ears', 'ears', undefined, 'fport')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'glutout' || sub === 'spill' || sub === 'extrasyn' || sub === 'nmdaextra' || sub === 'caextra' || sub === 'plastictune' || sub === 'gainset' || sub === 'endgain' || sub === 'spikeamp' || sub === 'bushydrive' || sub === 'timingpush' || sub === 'coincidelock' || sub === 'beatsnap' || sub === 'zerolat' || sub === 'phasefit' || sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'fport' || sub === 'vamp' || sub === 'snap25' || sub === 'snare')

  useFrame(() => {
    root.current.visible = world.peel > 0.82
    mat.emissiveIntensity = on ? 0.78 + life.soundRipple * 0.12 : 0.14
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[-0.3145, 2.862, -0.0275]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 1.6) * 0.0014, i * 0.0005, Math.cos(i * 1.6) * 0.0012]}
          scale={0.0008}
          material={mat}
          onClick={i === 0 ? spillTap : i < 3 ? glutTap : fportTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <tetrahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </group>
  )
}

function ReminLockCrystalSeal() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('mouth', '#339af0', {
        opacity: 0.46,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.56,
      }),
    [],
  )
  const lockTap = insideTap('mouth', 'mouth', undefined, 'reminlock')
  const healTap = insideTap('mouth', 'mouth', undefined, 'chalkheal')
  const phTap = insideTap('mouth', 'mouth', undefined, 'phguard')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'reminlock' || sub === 'chalkheal' || sub === 'enamelshine' || sub === 'hardface' || sub === 'acidresist' || sub === 'fluorarmor' || sub === 'plaqueblock' || sub === 'sugarguard' || sub === 'mealguard' || sub === 'biteguard' || sub === 'chewshield' || sub === 'grindpad' || sub === 'forceface' || sub === 'bitebrace' || sub === 'axisring' || sub === 'biteaxis' || sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'phguard' || sub === 'acidbuf' || sub === 'frelease' || sub === 'remin')

  useFrame(() => {
    root.current.visible = world.peel > 0.8
    mat.opacity = on ? 0.56 : 0.1
    mat.emissiveIntensity = on ? 0.64 + life.chew * 0.08 : 0.12
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[0.07, 2.698, 0.466]}>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[0, i * 0.0011 - 0.0011, 0]}
          scale={[0.0022 - i * 0.0002, 0.00065, 0.0022 - i * 0.0002]}
          material={mat}
          onClick={i === 0 ? healTap : i < 2 ? lockTap : phTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
    </group>
  )
}

function SideBiasLevelTilt() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#4263eb', { emissiveIntensity: 0.62 }), [])
  const sideTap = insideTap('brain', 'brain', undefined, 'sidebias')
  const spaceTap = insideTap('brain', 'brain', undefined, 'spacecode')
  const hushTap = insideTap('brain', 'brain', undefined, 'ildhush')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'sidebias' || sub === 'spacecode' || sub === 'wherecue' || sub === 'audspace' || sub === 'locmap' || sub === 'hemifield' || sub === 'laterality' || sub === 'sideselect' || sub === 'wherelock' || sub === 'placelock' || sub === 'mapanchor' || sub === 'gridstake' || sub === 'placepeg' || sub === 'cellfix' || sub === 'cellseal' || sub === 'mapcell' || sub === 'wherecell' || sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'ildhush' || sub === 'shunt' || sub === 'ecl' || sub === 'lso')

  useFrame(() => {
    root.current.visible = world.peel > 0.84
    mat.emissiveIntensity = on ? 0.74 : 0.14
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[0.12, 2.868, -0.05]}>
      <mesh scale={[0.0034, 0.001, 0.002]} rotation={[0, 0, 0.25]} material={mat} onClick={spaceTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      {[0, 1].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 2.4) * 0.0016, 0.0012, Math.cos(i * 2.4) * 0.0012]}
          scale={0.00085}
          material={mat}
          onClick={i === 0 ? spaceTap : hushTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 6, 4]} />
        </mesh>
      ))}
    </group>
  )
}


function Ap1TranscriptionDimer() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('vessels', '#a61e4d', {
        opacity: 0.52,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.62,
      }),
    [],
  )
  const ap1Tap = insideTap('vessels', 'lungs', undefined, 'ap1')
  const txnTap = insideTap('vessels', 'lungs', undefined, 'txnprog')
  const junTap = insideTap('vessels', 'lungs', undefined, 'jun')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'ap1' || sub === 'txnprog' || sub === 'matrixgene' || sub === 'collsyn' || sub === 'fibassemble' || sub === 'crosslink' || sub === 'basesheet' || sub === 'sheetseal' || sub === 'sealclamp' || sub === 'edgeglue' || sub === 'rimweld' || sub === 'seamcure' || sub === 'flexskin' || sub === 'gaspass' || sub === 'o2lane' || sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'jun' || sub === 'fos' || sub === 'creb' || sub === 'erk')

  useFrame(() => {
    root.current.visible = world.peel > 0.76
    mat.opacity = on ? 0.6 : 0.1
    mat.emissiveIntensity = on ? 0.72 + life.breath * 0.08 : 0.12
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[0.484, 1.794, 0.264]}>
      {[0, 1].map((i) => (
        <mesh
          key={i}
          position={[i * 0.0016 - 0.0008, 0, 0]}
          scale={0.0012}
          material={mat}
          onClick={i === 0 ? txnTap : junTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <dodecahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </group>
  )
}

function SpilloverCleftMist() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('ears', '#7048e8', {
        opacity: 0.4,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.58,
      }),
    [],
  )
  const spillTap = insideTap('ears', 'ears', undefined, 'spill')
  const extraTap = insideTap('ears', 'ears', undefined, 'extrasyn')
  const glutTap = insideTap('ears', 'ears', undefined, 'glutout')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'spill' || sub === 'extrasyn' || sub === 'nmdaextra' || sub === 'caextra' || sub === 'plastictune' || sub === 'gainset' || sub === 'endgain' || sub === 'spikeamp' || sub === 'bushydrive' || sub === 'timingpush' || sub === 'coincidelock' || sub === 'beatsnap' || sub === 'zerolat' || sub === 'phasefit' || sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'glutout' || sub === 'fport' || sub === 'vamp' || sub === 'snap25')

  useFrame(() => {
    root.current.visible = world.peel > 0.84
    mat.opacity = on ? 0.5 : 0.1
    mat.emissiveIntensity = on ? 0.7 + life.soundRipple * 0.12 : 0.14
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[-0.314, 2.863, -0.027]}>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 1.4) * 0.0016, (i % 3) * 0.0004, Math.cos(i * 1.4) * 0.0013]}
          scale={0.0007}
          material={mat}
          onClick={i === 0 ? extraTap : i < 4 ? spillTap : glutTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 6, 4]} />
        </mesh>
      ))}
    </group>
  )
}

function ChalkHealRebuildGlaze() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('mouth', '#228be6', {
        opacity: 0.48,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.58,
      }),
    [],
  )
  const healTap = insideTap('mouth', 'mouth', undefined, 'chalkheal')
  const shineTap = insideTap('mouth', 'mouth', undefined, 'enamelshine')
  const lockTap = insideTap('mouth', 'mouth', undefined, 'reminlock')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'chalkheal' || sub === 'enamelshine' || sub === 'hardface' || sub === 'acidresist' || sub === 'fluorarmor' || sub === 'plaqueblock' || sub === 'sugarguard' || sub === 'mealguard' || sub === 'biteguard' || sub === 'chewshield' || sub === 'grindpad' || sub === 'forceface' || sub === 'bitebrace' || sub === 'axisring' || sub === 'biteaxis' || sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'reminlock' || sub === 'phguard' || sub === 'acidbuf' || sub === 'remin')

  useFrame(() => {
    root.current.visible = world.peel > 0.82
    mat.opacity = on ? 0.58 : 0.1
    mat.emissiveIntensity = on ? 0.66 + life.chew * 0.08 : 0.12
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[0.071, 2.699, 0.468]}>
      <mesh scale={[0.0026, 0.0008, 0.0026]} material={mat} onClick={shineTap} onPointerOver={hover} onPointerOut={unhover}>
        <cylinderGeometry args={[1, 1, 1, 8]} />
      </mesh>
      {[0, 1].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 2.7) * 0.0015, 0.001, Math.cos(i * 2.7) * 0.0013]}
          scale={0.00085}
          material={mat}
          onClick={i === 0 ? shineTap : lockTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <octahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </group>
  )
}

function SpaceCodePlaceMap() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#364fc7', { emissiveIntensity: 0.64 }), [])
  const spaceTap = insideTap('brain', 'brain', undefined, 'spacecode')
  const whereTap = insideTap('brain', 'brain', undefined, 'wherecue')
  const sideTap = insideTap('brain', 'brain', undefined, 'sidebias')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'spacecode' || sub === 'wherecue' || sub === 'audspace' || sub === 'locmap' || sub === 'hemifield' || sub === 'laterality' || sub === 'sideselect' || sub === 'wherelock' || sub === 'placelock' || sub === 'mapanchor' || sub === 'gridstake' || sub === 'placepeg' || sub === 'cellfix' || sub === 'cellseal' || sub === 'mapcell' || sub === 'wherecell' || sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'sidebias' || sub === 'ildhush' || sub === 'shunt' || sub === 'lso')

  useFrame(() => {
    root.current.visible = world.peel > 0.86
    mat.emissiveIntensity = on ? 0.76 : 0.14
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[0.125, 2.866, -0.052]}>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[i * 0.0014 - 0.0014, 0, Math.sin(i) * 0.0008]}
          scale={[0.0012, 0.0018, 0.0012]}
          material={mat}
          onClick={i === 0 ? whereTap : i < 2 ? spaceTap : sideTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
    </group>
  )
}


function TxnProgramGeneRibbon() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('vessels', '#862e9c', {
        opacity: 0.5,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.6,
      }),
    [],
  )
  const txnTap = insideTap('vessels', 'lungs', undefined, 'txnprog')
  const matTap = insideTap('vessels', 'lungs', undefined, 'matrixgene')
  const ap1Tap = insideTap('vessels', 'lungs', undefined, 'ap1')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'txnprog' || sub === 'matrixgene' || sub === 'collsyn' || sub === 'fibassemble' || sub === 'crosslink' || sub === 'basesheet' || sub === 'sheetseal' || sub === 'sealclamp' || sub === 'edgeglue' || sub === 'rimweld' || sub === 'seamcure' || sub === 'flexskin' || sub === 'gaspass' || sub === 'o2lane' || sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'ap1' || sub === 'jun' || sub === 'fos' || sub === 'creb')

  useFrame(() => {
    root.current.visible = world.peel > 0.78
    mat.opacity = on ? 0.58 : 0.1
    mat.emissiveIntensity = on ? 0.7 + life.breath * 0.08 : 0.12
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[0.486, 1.796, 0.266]}>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[0, i * 0.001 - 0.001, Math.sin(i) * 0.0008]}
          scale={[0.002, 0.0006, 0.0012]}
          material={mat}
          onClick={i === 0 ? matTap : i < 2 ? txnTap : ap1Tap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
    </group>
  )
}

function ExtrasynapticCatchPads() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#5f3dc4', { emissiveIntensity: 0.62 }), [])
  const extraTap = insideTap('ears', 'ears', undefined, 'extrasyn')
  const nmdaTap = insideTap('ears', 'ears', undefined, 'nmdaextra')
  const spillTap = insideTap('ears', 'ears', undefined, 'spill')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'extrasyn' || sub === 'nmdaextra' || sub === 'caextra' || sub === 'plastictune' || sub === 'gainset' || sub === 'endgain' || sub === 'spikeamp' || sub === 'bushydrive' || sub === 'timingpush' || sub === 'coincidelock' || sub === 'beatsnap' || sub === 'zerolat' || sub === 'phasefit' || sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'spill' || sub === 'glutout' || sub === 'fport' || sub === 'vamp')

  useFrame(() => {
    root.current.visible = world.peel > 0.86
    mat.emissiveIntensity = on ? 0.74 + life.soundRipple * 0.1 : 0.14
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[-0.3135, 2.864, -0.0265]}>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 2.2) * 0.0015, 0.0008, Math.cos(i * 2.2) * 0.0012]}
          scale={[0.0012, 0.0005, 0.0012]}
          material={mat}
          onClick={i === 0 ? nmdaTap : i < 2 ? extraTap : spillTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <cylinderGeometry args={[1, 1, 1, 6]} />
        </mesh>
      ))}
    </group>
  )
}

function EnamelShineGlossFilm() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('mouth', '#1c7ed6', {
        opacity: 0.42,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.55,
      }),
    [],
  )
  const shineTap = insideTap('mouth', 'mouth', undefined, 'enamelshine')
  const hardTap = insideTap('mouth', 'mouth', undefined, 'hardface')
  const healTap = insideTap('mouth', 'mouth', undefined, 'chalkheal')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'enamelshine' || sub === 'hardface' || sub === 'acidresist' || sub === 'fluorarmor' || sub === 'plaqueblock' || sub === 'sugarguard' || sub === 'mealguard' || sub === 'biteguard' || sub === 'chewshield' || sub === 'grindpad' || sub === 'forceface' || sub === 'bitebrace' || sub === 'axisring' || sub === 'biteaxis' || sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'chalkheal' || sub === 'reminlock' || sub === 'phguard' || sub === 'remin')

  useFrame(() => {
    root.current.visible = world.peel > 0.84
    mat.opacity = on ? 0.54 : 0.1
    mat.emissiveIntensity = on ? 0.64 + life.chew * 0.08 : 0.12
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[0.072, 2.7, 0.47]}>
      <mesh scale={[0.0028, 0.0005, 0.0028]} material={mat} onClick={hardTap} onPointerOver={hover} onPointerOut={unhover}>
        <cylinderGeometry args={[1, 1, 1, 10]} />
      </mesh>
      {[0, 1].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 3) * 0.0014, 0.0009, Math.cos(i * 3) * 0.0012]}
          scale={0.00075}
          material={mat}
          onClick={i === 0 ? hardTap : healTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 6, 4]} />
        </mesh>
      ))}
    </group>
  )
}

function WhereCueSpaceBeacon() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#3b5bdb', { emissiveIntensity: 0.66 }), [])
  const whereTap = insideTap('brain', 'brain', undefined, 'wherecue')
  const audTap = insideTap('brain', 'brain', undefined, 'audspace')
  const spaceTap = insideTap('brain', 'brain', undefined, 'spacecode')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'wherecue' || sub === 'audspace' || sub === 'locmap' || sub === 'hemifield' || sub === 'laterality' || sub === 'sideselect' || sub === 'wherelock' || sub === 'placelock' || sub === 'mapanchor' || sub === 'gridstake' || sub === 'placepeg' || sub === 'cellfix' || sub === 'cellseal' || sub === 'mapcell' || sub === 'wherecell' || sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'spacecode' || sub === 'sidebias' || sub === 'ildhush' || sub === 'lso')

  useFrame(() => {
    root.current.visible = world.peel > 0.88
    mat.emissiveIntensity = on ? 0.78 : 0.14
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[0.13, 2.864, -0.054]}>
      <mesh scale={0.002} material={mat} onClick={audTap} onPointerOver={hover} onPointerOut={unhover}>
        <octahedronGeometry args={[1, 0]} />
      </mesh>
      {[0, 1].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 2.5) * 0.0016, 0.001, Math.cos(i * 2.5) * 0.0013]}
          scale={0.0008}
          material={mat}
          onClick={i === 0 ? audTap : spaceTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <tetrahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </group>
  )
}


function MatrixGeneCollagenCue() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('vessels', '#9c36b5', {
        opacity: 0.48,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.58,
      }),
    [],
  )
  const matTap = insideTap('vessels', 'lungs', undefined, 'matrixgene')
  const colTap = insideTap('vessels', 'lungs', undefined, 'collsyn')
  const txnTap = insideTap('vessels', 'lungs', undefined, 'txnprog')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'matrixgene' || sub === 'collsyn' || sub === 'fibassemble' || sub === 'crosslink' || sub === 'basesheet' || sub === 'sheetseal' || sub === 'sealclamp' || sub === 'edgeglue' || sub === 'rimweld' || sub === 'seamcure' || sub === 'flexskin' || sub === 'gaspass' || sub === 'o2lane' || sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'txnprog' || sub === 'ap1' || sub === 'jun' || sub === 'fos')

  useFrame(() => {
    root.current.visible = world.peel > 0.8
    mat.opacity = on ? 0.56 : 0.1
    mat.emissiveIntensity = on ? 0.68 + life.breath * 0.08 : 0.12
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[0.488, 1.798, 0.268]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 1.7) * 0.0015, i * 0.00045, Math.cos(i * 1.7) * 0.0012]}
          scale={[0.0015, 0.0005, 0.0006]}
          material={mat}
          onClick={i === 0 ? colTap : i < 3 ? matTap : txnTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
    </group>
  )
}

function NmdaExtraSlowPads() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#4c6ef5', { emissiveIntensity: 0.6 }), [])
  const nmdaTap = insideTap('ears', 'ears', undefined, 'nmdaextra')
  const caTap = insideTap('ears', 'ears', undefined, 'caextra')
  const extraTap = insideTap('ears', 'ears', undefined, 'extrasyn')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'nmdaextra' || sub === 'caextra' || sub === 'plastictune' || sub === 'gainset' || sub === 'endgain' || sub === 'spikeamp' || sub === 'bushydrive' || sub === 'timingpush' || sub === 'coincidelock' || sub === 'beatsnap' || sub === 'zerolat' || sub === 'phasefit' || sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'extrasyn' || sub === 'spill' || sub === 'glutout' || sub === 'fport')

  useFrame(() => {
    root.current.visible = world.peel > 0.88
    mat.emissiveIntensity = on ? 0.72 + life.soundRipple * 0.1 : 0.14
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[-0.313, 2.865, -0.026]}>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 2.0) * 0.0014, 0.0006, Math.cos(i * 2.0) * 0.0011]}
          scale={0.0009}
          material={mat}
          onClick={i === 0 ? caTap : i < 2 ? nmdaTap : extraTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <octahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </group>
  )
}

function HardFaceEnamelCap() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('mouth', '#1864ab', {
        opacity: 0.5,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.58,
      }),
    [],
  )
  const hardTap = insideTap('mouth', 'mouth', undefined, 'hardface')
  const arTap = insideTap('mouth', 'mouth', undefined, 'acidresist')
  const shineTap = insideTap('mouth', 'mouth', undefined, 'enamelshine')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'hardface' || sub === 'acidresist' || sub === 'fluorarmor' || sub === 'plaqueblock' || sub === 'sugarguard' || sub === 'mealguard' || sub === 'biteguard' || sub === 'chewshield' || sub === 'grindpad' || sub === 'forceface' || sub === 'bitebrace' || sub === 'axisring' || sub === 'biteaxis' || sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'enamelshine' || sub === 'chalkheal' || sub === 'reminlock' || sub === 'phguard')

  useFrame(() => {
    root.current.visible = world.peel > 0.86
    mat.opacity = on ? 0.58 : 0.1
    mat.emissiveIntensity = on ? 0.66 + life.chew * 0.08 : 0.12
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[0.073, 2.701, 0.472]}>
      <mesh scale={[0.0024, 0.0009, 0.0024]} material={mat} onClick={arTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      {[0, 1].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 2.9) * 0.0013, 0.001, Math.cos(i * 2.9) * 0.0011]}
          scale={0.0007}
          material={mat}
          onClick={i === 0 ? arTap : shineTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <dodecahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </group>
  )
}

function AuditorySpaceField() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('brain', '#364fc7', {
        opacity: 0.36,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.58,
      }),
    [],
  )
  const audTap = insideTap('brain', 'brain', undefined, 'audspace')
  const locTap = insideTap('brain', 'brain', undefined, 'locmap')
  const whereTap = insideTap('brain', 'brain', undefined, 'wherecue')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'audspace' || sub === 'locmap' || sub === 'hemifield' || sub === 'laterality' || sub === 'sideselect' || sub === 'wherelock' || sub === 'placelock' || sub === 'mapanchor' || sub === 'gridstake' || sub === 'placepeg' || sub === 'cellfix' || sub === 'cellseal' || sub === 'mapcell' || sub === 'wherecell' || sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'wherecue' || sub === 'spacecode' || sub === 'sidebias' || sub === 'ildhush')

  useFrame(() => {
    root.current.visible = world.peel > 0.9
    mat.opacity = on ? 0.46 : 0.1
    mat.emissiveIntensity = on ? 0.7 : 0.14
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[0.135, 2.862, -0.056]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 1.6) * 0.002, (i % 2) * 0.001, Math.cos(i * 1.6) * 0.0016]}
          scale={[0.0014, 0.0005, 0.0014]}
          material={mat}
          onClick={i === 0 ? locTap : i < 3 ? audTap : whereTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
    </group>
  )
}


function CollagenSynthesisLoom() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('vessels', '#ae3ec9', {
        opacity: 0.5,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.6,
      }),
    [],
  )
  const colTap = insideTap('vessels', 'lungs', undefined, 'collsyn')
  const fibTap = insideTap('vessels', 'lungs', undefined, 'fibassemble')
  const matTap = insideTap('vessels', 'lungs', undefined, 'matrixgene')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'collsyn' || sub === 'fibassemble' || sub === 'crosslink' || sub === 'basesheet' || sub === 'sheetseal' || sub === 'sealclamp' || sub === 'edgeglue' || sub === 'rimweld' || sub === 'seamcure' || sub === 'flexskin' || sub === 'gaspass' || sub === 'o2lane' || sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'matrixgene' || sub === 'txnprog' || sub === 'ap1' || sub === 'jun')

  useFrame(() => {
    root.current.visible = world.peel > 0.82
    mat.opacity = on ? 0.58 : 0.1
    mat.emissiveIntensity = on ? 0.7 + life.breath * 0.08 : 0.12
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[0.49, 1.8, 0.27]}>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 2.1) * 0.0014, i * 0.0007, Math.cos(i * 2.1) * 0.0011]}
          scale={[0.0018, 0.00045, 0.00055]}
          material={mat}
          onClick={i === 0 ? fibTap : i < 2 ? colTap : matTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
    </group>
  )
}

function ExtraCaSparkMist() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#748ffc', { emissiveIntensity: 0.64 }), [])
  const caTap = insideTap('ears', 'ears', undefined, 'caextra')
  const plasTap = insideTap('ears', 'ears', undefined, 'plastictune')
  const nmdaTap = insideTap('ears', 'ears', undefined, 'nmdaextra')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'caextra' || sub === 'plastictune' || sub === 'gainset' || sub === 'endgain' || sub === 'spikeamp' || sub === 'bushydrive' || sub === 'timingpush' || sub === 'coincidelock' || sub === 'beatsnap' || sub === 'zerolat' || sub === 'phasefit' || sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'nmdaextra' || sub === 'extrasyn' || sub === 'spill' || sub === 'glutout')

  useFrame(() => {
    root.current.visible = world.peel > 0.9
    mat.emissiveIntensity = on ? 0.76 + life.soundRipple * 0.1 : 0.14
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[-0.3125, 2.866, -0.0255]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 1.5) * 0.0013, i * 0.0004, Math.cos(i * 1.5) * 0.001]}
          scale={0.00075}
          material={mat}
          onClick={i === 0 ? plasTap : i < 3 ? caTap : nmdaTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <tetrahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </group>
  )
}

function AcidResistShell() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('mouth', '#0b7285', {
        opacity: 0.48,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.56,
      }),
    [],
  )
  const arTap = insideTap('mouth', 'mouth', undefined, 'acidresist')
  const faTap = insideTap('mouth', 'mouth', undefined, 'fluorarmor')
  const hardTap = insideTap('mouth', 'mouth', undefined, 'hardface')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'acidresist' || sub === 'fluorarmor' || sub === 'plaqueblock' || sub === 'sugarguard' || sub === 'mealguard' || sub === 'biteguard' || sub === 'chewshield' || sub === 'grindpad' || sub === 'forceface' || sub === 'bitebrace' || sub === 'axisring' || sub === 'biteaxis' || sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'hardface' || sub === 'enamelshine' || sub === 'chalkheal' || sub === 'reminlock')

  useFrame(() => {
    root.current.visible = world.peel > 0.88
    mat.opacity = on ? 0.56 : 0.1
    mat.emissiveIntensity = on ? 0.64 + life.chew * 0.08 : 0.12
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[0.074, 2.702, 0.474]}>
      <mesh scale={[0.0026, 0.0007, 0.0026]} material={mat} onClick={faTap} onPointerOver={hover} onPointerOut={unhover}>
        <cylinderGeometry args={[1, 1, 1, 8]} />
      </mesh>
      {[0, 1].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 2.8) * 0.0012, 0.001, Math.cos(i * 2.8) * 0.001]}
          scale={0.0007}
          material={mat}
          onClick={i === 0 ? faTap : hardTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <octahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </group>
  )
}

function LocationMapGrid() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#2b4acb', { emissiveIntensity: 0.62 }), [])
  const locTap = insideTap('brain', 'brain', undefined, 'locmap')
  const hemiTap = insideTap('brain', 'brain', undefined, 'hemifield')
  const audTap = insideTap('brain', 'brain', undefined, 'audspace')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'locmap' || sub === 'hemifield' || sub === 'laterality' || sub === 'sideselect' || sub === 'wherelock' || sub === 'placelock' || sub === 'mapanchor' || sub === 'gridstake' || sub === 'placepeg' || sub === 'cellfix' || sub === 'cellseal' || sub === 'mapcell' || sub === 'wherecell' || sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'audspace' || sub === 'wherecue' || sub === 'spacecode' || sub === 'sidebias')

  useFrame(() => {
    root.current.visible = world.peel > 0.92
    mat.emissiveIntensity = on ? 0.74 : 0.14
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[0.14, 2.86, -0.058]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[(i % 2) * 0.0016 - 0.0008, (i >> 1) * 0.0014 - 0.0007, 0]}
          scale={[0.0011, 0.0011, 0.0005]}
          material={mat}
          onClick={i === 0 ? hemiTap : i < 3 ? locTap : audTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
    </group>
  )
}


function FiberAssembleLattice() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('vessels', '#be4bdb', {
        opacity: 0.48,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.58,
      }),
    [],
  )
  const fibTap = insideTap('vessels', 'lungs', undefined, 'fibassemble')
  const xlTap = insideTap('vessels', 'lungs', undefined, 'crosslink')
  const colTap = insideTap('vessels', 'lungs', undefined, 'collsyn')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'fibassemble' || sub === 'crosslink' || sub === 'basesheet' || sub === 'sheetseal' || sub === 'sealclamp' || sub === 'edgeglue' || sub === 'rimweld' || sub === 'seamcure' || sub === 'flexskin' || sub === 'gaspass' || sub === 'o2lane' || sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'collsyn' || sub === 'matrixgene' || sub === 'txnprog' || sub === 'ap1')

  useFrame(() => {
    root.current.visible = world.peel > 0.84
    mat.opacity = on ? 0.56 : 0.1
    mat.emissiveIntensity = on ? 0.68 + life.breath * 0.08 : 0.12
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[0.492, 1.802, 0.272]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 1.6) * 0.0016, (i % 2) * 0.0008, Math.cos(i * 1.6) * 0.0012]}
          scale={[0.0016, 0.0004, 0.0005]}
          material={mat}
          onClick={i === 0 ? xlTap : i < 3 ? fibTap : colTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
    </group>
  )
}

function PlasticTuneGainKnob() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#91a7ff', { emissiveIntensity: 0.62 }), [])
  const plasTap = insideTap('ears', 'ears', undefined, 'plastictune')
  const gainTap = insideTap('ears', 'ears', undefined, 'gainset')
  const caTap = insideTap('ears', 'ears', undefined, 'caextra')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'plastictune' || sub === 'gainset' || sub === 'endgain' || sub === 'spikeamp' || sub === 'bushydrive' || sub === 'timingpush' || sub === 'coincidelock' || sub === 'beatsnap' || sub === 'zerolat' || sub === 'phasefit' || sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'caextra' || sub === 'nmdaextra' || sub === 'extrasyn' || sub === 'spill')

  useFrame(() => {
    root.current.visible = world.peel > 0.92
    mat.emissiveIntensity = on ? 0.74 + life.soundRipple * 0.08 : 0.14
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[-0.312, 2.867, -0.025]}>
      <mesh scale={[0.0018, 0.0009, 0.0018]} material={mat} onClick={gainTap} onPointerOver={hover} onPointerOut={unhover}>
        <cylinderGeometry args={[1, 1, 1, 8]} />
      </mesh>
      {[0, 1].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 3) * 0.0011, 0.001, Math.cos(i * 3) * 0.0009]}
          scale={0.0007}
          material={mat}
          onClick={i === 0 ? gainTap : caTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 6, 4]} />
        </mesh>
      ))}
    </group>
  )
}

function FluorArmorCoat() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('mouth', '#099268', {
        opacity: 0.5,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.58,
      }),
    [],
  )
  const faTap = insideTap('mouth', 'mouth', undefined, 'fluorarmor')
  const pbTap = insideTap('mouth', 'mouth', undefined, 'plaqueblock')
  const arTap = insideTap('mouth', 'mouth', undefined, 'acidresist')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'fluorarmor' || sub === 'plaqueblock' || sub === 'sugarguard' || sub === 'mealguard' || sub === 'biteguard' || sub === 'chewshield' || sub === 'grindpad' || sub === 'forceface' || sub === 'bitebrace' || sub === 'axisring' || sub === 'biteaxis' || sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'acidresist' || sub === 'hardface' || sub === 'enamelshine' || sub === 'chalkheal')

  useFrame(() => {
    root.current.visible = world.peel > 0.9
    mat.opacity = on ? 0.58 : 0.1
    mat.emissiveIntensity = on ? 0.66 + life.chew * 0.08 : 0.12
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[0.075, 2.703, 0.476]}>
      <mesh scale={[0.0028, 0.00055, 0.0028]} material={mat} onClick={pbTap} onPointerOver={hover} onPointerOut={unhover}>
        <cylinderGeometry args={[1, 1, 1, 10]} />
      </mesh>
      {[0, 1].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 2.6) * 0.0013, 0.0009, Math.cos(i * 2.6) * 0.0011]}
          scale={0.00065}
          material={mat}
          onClick={i === 0 ? pbTap : arTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <dodecahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </group>
  )
}

function HemifieldSidePanel() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#1c3aa9', { emissiveIntensity: 0.64 }), [])
  const hemiTap = insideTap('brain', 'brain', undefined, 'hemifield')
  const latTap = insideTap('brain', 'brain', undefined, 'laterality')
  const locTap = insideTap('brain', 'brain', undefined, 'locmap')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'hemifield' || sub === 'laterality' || sub === 'sideselect' || sub === 'wherelock' || sub === 'placelock' || sub === 'mapanchor' || sub === 'gridstake' || sub === 'placepeg' || sub === 'cellfix' || sub === 'cellseal' || sub === 'mapcell' || sub === 'wherecell' || sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'locmap' || sub === 'audspace' || sub === 'wherecue' || sub === 'spacecode')

  useFrame(() => {
    root.current.visible = world.peel > 0.94
    mat.emissiveIntensity = on ? 0.76 : 0.14
    mat.userData.mult = on ? 1 : 0.28
  })

  return (
    <group ref={root} position={[0.145, 2.858, -0.06]}>
      {[0, 1].map((i) => (
        <mesh
          key={i}
          position={[i * 0.002 - 0.001, 0, 0]}
          scale={[0.0016, 0.0022, 0.0006]}
          material={mat}
          onClick={i === 0 ? latTap : locTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
    </group>
  )
}


function CrosslinkPinLattice() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('vessels', '#cc5de8', { opacity: 0.5, transparent: true, depthWrite: false, emissiveIntensity: 0.6 }), [])
  const xlTap = insideTap('vessels', 'lungs', undefined, 'crosslink')
  const baseTap = insideTap('vessels', 'lungs', undefined, 'basesheet')
  const fibTap = insideTap('vessels', 'lungs', undefined, 'fibassemble')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'crosslink' || sub === 'basesheet' || sub === 'sheetseal' || sub === 'sealclamp' || sub === 'edgeglue' || sub === 'rimweld' || sub === 'seamcure' || sub === 'flexskin' || sub === 'gaspass' || sub === 'o2lane' || sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'fibassemble' || sub === 'collsyn' || sub === 'matrixgene' || sub === 'txnprog')
  useFrame(() => { root.current.visible = world.peel > 0.86; mat.opacity = on ? 0.58 : 0.1; mat.emissiveIntensity = on ? 0.7 + life.breath * 0.08 : 0.12; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.494, 1.804, 0.274]}>
      {[0,1,2].map((i) => (
        <mesh key={i} position={[Math.sin(i*2)*0.0013, i*0.0006, Math.cos(i*2)*0.001]} scale={0.00085} material={mat} onClick={i===0?baseTap:i<2?xlTap:fibTap} onPointerOver={hover} onPointerOut={unhover}>
          <octahedronGeometry args={[1,0]} />
        </mesh>
      ))}
    </group>
  )
}

function GainSetDialBead() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#bac8ff', { emissiveIntensity: 0.64 }), [])
  const gainTap = insideTap('ears', 'ears', undefined, 'gainset')
  const endTap = insideTap('ears', 'ears', undefined, 'endgain')
  const plasTap = insideTap('ears', 'ears', undefined, 'plastictune')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'gainset' || sub === 'endgain' || sub === 'spikeamp' || sub === 'bushydrive' || sub === 'timingpush' || sub === 'coincidelock' || sub === 'beatsnap' || sub === 'zerolat' || sub === 'phasefit' || sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'plastictune' || sub === 'caextra' || sub === 'nmdaextra' || sub === 'extrasyn')
  useFrame(() => { root.current.visible = world.peel > 0.94; mat.emissiveIntensity = on ? 0.76 + life.soundRipple * 0.08 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[-0.3115, 2.868, -0.0245]}>
      <mesh scale={0.0016} material={mat} onClick={endTap} onPointerOver={hover} onPointerOut={unhover}><torusGeometry args={[1,0.28,6,10]} /></mesh>
      <mesh position={[0.0012,0.001,0]} scale={0.0007} material={mat} onClick={plasTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </group>
  )
}

function PlaqueBlockBarrier() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('mouth', '#087f5b', { opacity: 0.48, transparent: true, depthWrite: false, emissiveIntensity: 0.56 }), [])
  const pbTap = insideTap('mouth', 'mouth', undefined, 'plaqueblock')
  const sgTap = insideTap('mouth', 'mouth', undefined, 'sugarguard')
  const faTap = insideTap('mouth', 'mouth', undefined, 'fluorarmor')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'plaqueblock' || sub === 'sugarguard' || sub === 'mealguard' || sub === 'biteguard' || sub === 'chewshield' || sub === 'grindpad' || sub === 'forceface' || sub === 'bitebrace' || sub === 'axisring' || sub === 'biteaxis' || sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'fluorarmor' || sub === 'acidresist' || sub === 'hardface' || sub === 'enamelshine')
  useFrame(() => { root.current.visible = world.peel > 0.92; mat.opacity = on ? 0.56 : 0.1; mat.emissiveIntensity = on ? 0.64 + life.chew * 0.08 : 0.12; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.076, 2.704, 0.478]}>
      <mesh scale={[0.0026,0.0006,0.0026]} material={mat} onClick={sgTap} onPointerOver={hover} onPointerOut={unhover}><boxGeometry args={[1,1,1]} /></mesh>
      {[0,1].map((i)=>(
        <mesh key={i} position={[Math.sin(i*2.7)*0.0012,0.001,Math.cos(i*2.7)*0.001]} scale={0.00065} material={mat} onClick={i===0?sgTap:faTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
      ))}
    </group>
  )
}

function LateralityChooser() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#132a7a', { emissiveIntensity: 0.66 }), [])
  const latTap = insideTap('brain', 'brain', undefined, 'laterality')
  const sideTap = insideTap('brain', 'brain', undefined, 'sideselect')
  const hemiTap = insideTap('brain', 'brain', undefined, 'hemifield')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'laterality' || sub === 'sideselect' || sub === 'wherelock' || sub === 'placelock' || sub === 'mapanchor' || sub === 'gridstake' || sub === 'placepeg' || sub === 'cellfix' || sub === 'cellseal' || sub === 'mapcell' || sub === 'wherecell' || sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'hemifield' || sub === 'locmap' || sub === 'audspace' || sub === 'wherecue')
  useFrame(() => { root.current.visible = world.peel > 0.96; mat.emissiveIntensity = on ? 0.78 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.15, 2.856, -0.062]}>
      {[0,1].map((i)=>(
        <mesh key={i} position={[i*0.0022-0.0011,0,0]} scale={[0.0014,0.002,0.0007]} material={mat} onClick={i===0?sideTap:hemiTap} onPointerOver={hover} onPointerOut={unhover}><boxGeometry args={[1,1,1]} /></mesh>
      ))}
    </group>
  )
}


function BasementSheetWeave() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('vessels', '#da77f2', { opacity: 0.46, transparent: true, depthWrite: false, emissiveIntensity: 0.58 }), [])
  const baseTap = insideTap('vessels', 'lungs', undefined, 'basesheet')
  const sealTap = insideTap('vessels', 'lungs', undefined, 'sheetseal')
  const xlTap = insideTap('vessels', 'lungs', undefined, 'crosslink')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'basesheet' || sub === 'sheetseal' || sub === 'sealclamp' || sub === 'edgeglue' || sub === 'rimweld' || sub === 'seamcure' || sub === 'flexskin' || sub === 'gaspass' || sub === 'o2lane' || sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'crosslink' || sub === 'fibassemble' || sub === 'collsyn' || sub === 'matrixgene')
  useFrame(() => { root.current.visible = world.peel > 0.88; mat.opacity = on ? 0.54 : 0.1; mat.emissiveIntensity = on ? 0.68 + life.breath * 0.08 : 0.12; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.496, 1.806, 0.276]}>
      {[0,1,2].map((i)=>(
        <mesh key={i} position={[0,i*0.0009-0.0009,0]} scale={[0.0022-i*0.0002,0.00045,0.0018-i*0.00015]} material={mat} onClick={i===0?sealTap:i===1?baseTap:xlTap} onPointerOver={hover} onPointerOut={unhover}><boxGeometry args={[1,1,1]} /></mesh>
      ))}
    </group>
  )
}

function EndbulbGainMeter() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#dbe4ff', { emissiveIntensity: 0.62 }), [])
  const endTap = insideTap('ears', 'ears', undefined, 'endgain')
  const ampTap = insideTap('ears', 'ears', undefined, 'spikeamp')
  const gainTap = insideTap('ears', 'ears', undefined, 'gainset')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'endgain' || sub === 'spikeamp' || sub === 'bushydrive' || sub === 'timingpush' || sub === 'coincidelock' || sub === 'beatsnap' || sub === 'zerolat' || sub === 'phasefit' || sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'gainset' || sub === 'plastictune' || sub === 'caextra' || sub === 'nmdaextra')
  useFrame(() => { root.current.visible = world.peel > 0.96; mat.emissiveIntensity = on ? 0.74 + life.soundRipple * 0.08 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[-0.311, 2.869, -0.024]}>
      {[0,1,2].map((i)=>(
        <mesh key={i} position={[0,i*0.0008,0]} scale={[0.0005,0.0012+i*0.0002,0.0005]} material={mat} onClick={i===0?ampTap:i===1?endTap:gainTap} onPointerOver={hover} onPointerOut={unhover}><boxGeometry args={[1,1,1]} /></mesh>
      ))}
    </group>
  )
}

function SugarGuardFilm() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('mouth', '#0ca678', { opacity: 0.44, transparent: true, depthWrite: false, emissiveIntensity: 0.54 }), [])
  const sgTap = insideTap('mouth', 'mouth', undefined, 'sugarguard')
  const mealTap = insideTap('mouth', 'mouth', undefined, 'mealguard')
  const pbTap = insideTap('mouth', 'mouth', undefined, 'plaqueblock')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'sugarguard' || sub === 'mealguard' || sub === 'biteguard' || sub === 'chewshield' || sub === 'grindpad' || sub === 'forceface' || sub === 'bitebrace' || sub === 'axisring' || sub === 'biteaxis' || sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'plaqueblock' || sub === 'fluorarmor' || sub === 'acidresist' || sub === 'hardface')
  useFrame(() => { root.current.visible = world.peel > 0.94; mat.opacity = on ? 0.54 : 0.1; mat.emissiveIntensity = on ? 0.62 + life.chew * 0.08 : 0.12; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.077, 2.705, 0.48]}>
      <mesh scale={[0.0024,0.0005,0.0024]} material={mat} onClick={mealTap} onPointerOver={hover} onPointerOut={unhover}><cylinderGeometry args={[1,1,1,8]} /></mesh>
      <mesh position={[0.0012,0.001,0]} scale={0.0007} material={mat} onClick={pbTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </group>
  )
}

function SideSelectArrow() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#0b1d5a', { emissiveIntensity: 0.68 }), [])
  const sideTap = insideTap('brain', 'brain', undefined, 'sideselect')
  const lockTap = insideTap('brain', 'brain', undefined, 'wherelock')
  const latTap = insideTap('brain', 'brain', undefined, 'laterality')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'sideselect' || sub === 'wherelock' || sub === 'placelock' || sub === 'mapanchor' || sub === 'gridstake' || sub === 'placepeg' || sub === 'cellfix' || sub === 'cellseal' || sub === 'mapcell' || sub === 'wherecell' || sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'laterality' || sub === 'hemifield' || sub === 'locmap' || sub === 'audspace')
  useFrame(() => { root.current.visible = world.peel > 0.98; mat.emissiveIntensity = on ? 0.8 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.155, 2.854, -0.064]}>
      <mesh scale={[0.0024,0.001,0.0008]} rotation={[0,0,0.4]} material={mat} onClick={lockTap} onPointerOver={hover} onPointerOut={unhover}><boxGeometry args={[1,1,1]} /></mesh>
      <mesh position={[-0.0014,0.001,0]} scale={0.0008} material={mat} onClick={latTap} onPointerOver={hover} onPointerOut={unhover}><tetrahedronGeometry args={[1,0]} /></mesh>
    </group>
  )
}


function SheetSealEpiPads() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('vessels', '#e599f7', { opacity: 0.44, transparent: true, depthWrite: false, emissiveIntensity: 0.56 }), [])
  const sealTap = insideTap('vessels', 'lungs', undefined, 'sheetseal')
  const clampTap = insideTap('vessels', 'lungs', undefined, 'sealclamp')
  const baseTap = insideTap('vessels', 'lungs', undefined, 'basesheet')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'sheetseal' || sub === 'sealclamp' || sub === 'edgeglue' || sub === 'rimweld' || sub === 'seamcure' || sub === 'flexskin' || sub === 'gaspass' || sub === 'o2lane' || sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'basesheet' || sub === 'crosslink' || sub === 'fibassemble' || sub === 'collsyn')
  useFrame(() => { root.current.visible = world.peel > 0.9; mat.opacity = on ? 0.52 : 0.1; mat.emissiveIntensity = on ? 0.66 + life.breath * 0.08 : 0.12; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.498, 1.808, 0.278]}>
      {[0,1,2].map((i)=>(
        <mesh key={i} position={[Math.sin(i*2.1)*0.0012, i*0.0005, Math.cos(i*2.1)*0.001]} scale={0.00075} material={mat} onClick={i===0?clampTap:i===1?sealTap:baseTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
      ))}
    </group>
  )
}

function SpikeAmpBarBeads() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#edf2ff', { emissiveIntensity: 0.6 }), [])
  const ampTap = insideTap('ears', 'ears', undefined, 'spikeamp')
  const driveTap = insideTap('ears', 'ears', undefined, 'bushydrive')
  const endTap = insideTap('ears', 'ears', undefined, 'endgain')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'spikeamp' || sub === 'bushydrive' || sub === 'timingpush' || sub === 'coincidelock' || sub === 'beatsnap' || sub === 'zerolat' || sub === 'phasefit' || sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'endgain' || sub === 'gainset' || sub === 'plastictune' || sub === 'caextra')
  useFrame(() => { root.current.visible = world.peel > 0.98; mat.emissiveIntensity = on ? 0.72 + life.soundRipple * 0.08 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[-0.3105, 2.87, -0.0235]}>
      {[0,1,2].map((i)=>(
        <mesh key={i} position={[i*0.0007-0.0007,0,0]} scale={[0.00045,0.0014+i*0.00015,0.00045]} material={mat} onClick={i===0?driveTap:i===1?ampTap:endTap} onPointerOver={hover} onPointerOut={unhover}><boxGeometry args={[1,1,1]} /></mesh>
      ))}
    </group>
  )
}

function MealGuardCanopy() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('mouth', '#12b886', { opacity: 0.42, transparent: true, depthWrite: false, emissiveIntensity: 0.52 }), [])
  const mealTap = insideTap('mouth', 'mouth', undefined, 'mealguard')
  const biteTap = insideTap('mouth', 'mouth', undefined, 'biteguard')
  const sgTap = insideTap('mouth', 'mouth', undefined, 'sugarguard')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'mealguard' || sub === 'biteguard' || sub === 'chewshield' || sub === 'grindpad' || sub === 'forceface' || sub === 'bitebrace' || sub === 'axisring' || sub === 'biteaxis' || sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'sugarguard' || sub === 'plaqueblock' || sub === 'fluorarmor' || sub === 'acidresist')
  useFrame(() => { root.current.visible = world.peel > 0.96; mat.opacity = on ? 0.52 : 0.1; mat.emissiveIntensity = on ? 0.6 + life.chew * 0.08 : 0.12; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.078, 2.706, 0.482]}>
      <mesh scale={[0.0022,0.00045,0.0022]} material={mat} onClick={biteTap} onPointerOver={hover} onPointerOut={unhover}><cylinderGeometry args={[1,1,1,8]} /></mesh>
      <mesh position={[0.001,0.0009,0]} scale={0.00065} material={mat} onClick={sgTap} onPointerOver={hover} onPointerOut={unhover}><octahedronGeometry args={[1,0]} /></mesh>
    </group>
  )
}

function WhereLockBeacon() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#06143f', { emissiveIntensity: 0.7 }), [])
  const lockTap = insideTap('brain', 'brain', undefined, 'wherelock')
  const placeTap = insideTap('brain', 'brain', undefined, 'placelock')
  const sideTap = insideTap('brain', 'brain', undefined, 'sideselect')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'wherelock' || sub === 'placelock' || sub === 'mapanchor' || sub === 'gridstake' || sub === 'placepeg' || sub === 'cellfix' || sub === 'cellseal' || sub === 'mapcell' || sub === 'wherecell' || sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'sideselect' || sub === 'laterality' || sub === 'hemifield' || sub === 'locmap')
  useFrame(() => { root.current.visible = world.peel > 0.995; mat.emissiveIntensity = on ? 0.82 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.16, 2.852, -0.066]}>
      <mesh scale={0.0014} material={mat} onClick={placeTap} onPointerOver={hover} onPointerOut={unhover}><coneGeometry args={[1,1.6,6]} /></mesh>
      <mesh position={[0,-0.0012,0]} scale={0.0007} material={mat} onClick={sideTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </group>
  )
}


function SealClampEpiRings() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('vessels', '#f3d9fa', { opacity: 0.42, transparent: true, depthWrite: false, emissiveIntensity: 0.54 }), [])
  const clampTap = insideTap('vessels', 'lungs', undefined, 'sealclamp')
  const glueTap = insideTap('vessels', 'lungs', undefined, 'edgeglue')
  const sealTap = insideTap('vessels', 'lungs', undefined, 'sheetseal')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'sealclamp' || sub === 'edgeglue' || sub === 'rimweld' || sub === 'seamcure' || sub === 'flexskin' || sub === 'gaspass' || sub === 'o2lane' || sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'sheetseal' || sub === 'basesheet' || sub === 'crosslink' || sub === 'fibassemble')
  useFrame(() => { root.current.visible = world.peel > 0.92; mat.opacity = on ? 0.5 : 0.1; mat.emissiveIntensity = on ? 0.64 + life.breath * 0.08 : 0.12; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.5, 1.81, 0.28]}>
      {[0,1].map((i)=>(
        <mesh key={i} position={[0,i*0.0008,0]} scale={0.0011-i*0.00015} material={mat} onClick={i===0?glueTap:sealTap} onPointerOver={hover} onPointerOut={unhover}><torusGeometry args={[1,0.22,6,10]} /></mesh>
      ))}
    </group>
  )
}

function BushyDriveSparks() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#f8f9ff', { emissiveIntensity: 0.58 }), [])
  const driveTap = insideTap('ears', 'ears', undefined, 'bushydrive')
  const pushTap = insideTap('ears', 'ears', undefined, 'timingpush')
  const ampTap = insideTap('ears', 'ears', undefined, 'spikeamp')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'bushydrive' || sub === 'timingpush' || sub === 'coincidelock' || sub === 'beatsnap' || sub === 'zerolat' || sub === 'phasefit' || sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'spikeamp' || sub === 'endgain' || sub === 'gainset' || sub === 'plastictune')
  useFrame(() => { root.current.visible = world.peel > 0.99; mat.emissiveIntensity = on ? 0.7 + life.soundRipple * 0.08 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[-0.31, 2.871, -0.023]}>
      {[0,1,2].map((i)=>(
        <mesh key={i} position={[Math.sin(i*2.2)*0.0009, i*0.0004, Math.cos(i*2.2)*0.0007]} scale={0.00055} material={mat} onClick={i===0?pushTap:i===1?driveTap:ampTap} onPointerOver={hover} onPointerOut={unhover}><octahedronGeometry args={[1,0]} /></mesh>
      ))}
    </group>
  )
}

function BiteGuardRim() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('mouth', '#20c997', { opacity: 0.4, transparent: true, depthWrite: false, emissiveIntensity: 0.5 }), [])
  const biteTap = insideTap('mouth', 'mouth', undefined, 'biteguard')
  const chewTap = insideTap('mouth', 'mouth', undefined, 'chewshield')
  const mealTap = insideTap('mouth', 'mouth', undefined, 'mealguard')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'biteguard' || sub === 'chewshield' || sub === 'grindpad' || sub === 'forceface' || sub === 'bitebrace' || sub === 'axisring' || sub === 'biteaxis' || sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'mealguard' || sub === 'sugarguard' || sub === 'plaqueblock' || sub === 'fluorarmor')
  useFrame(() => { root.current.visible = world.peel > 0.97; mat.opacity = on ? 0.5 : 0.1; mat.emissiveIntensity = on ? 0.58 + life.chew * 0.08 : 0.12; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.079, 2.707, 0.484]}>
      <mesh scale={0.0015} material={mat} onClick={chewTap} onPointerOver={hover} onPointerOut={unhover}><torusGeometry args={[1,0.2,6,12]} /></mesh>
      <mesh position={[0.001,0.0008,0]} scale={0.0006} material={mat} onClick={mealTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </group>
  )
}

function PlaceLockPin() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#030b28', { emissiveIntensity: 0.72 }), [])
  const placeTap = insideTap('brain', 'brain', undefined, 'placelock')
  const mapTap = insideTap('brain', 'brain', undefined, 'mapanchor')
  const lockTap = insideTap('brain', 'brain', undefined, 'wherelock')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'placelock' || sub === 'mapanchor' || sub === 'gridstake' || sub === 'placepeg' || sub === 'cellfix' || sub === 'cellseal' || sub === 'mapcell' || sub === 'wherecell' || sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'wherelock' || sub === 'sideselect' || sub === 'laterality' || sub === 'hemifield')
  useFrame(() => { root.current.visible = world.peel > 0.998; mat.emissiveIntensity = on ? 0.84 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.165, 2.85, -0.068]}>
      <mesh scale={[0.0006,0.0018,0.0006]} material={mat} onClick={mapTap} onPointerOver={hover} onPointerOut={unhover}><cylinderGeometry args={[1,1,1,6]} /></mesh>
      <mesh position={[0,0.0012,0]} scale={0.0007} material={mat} onClick={lockTap} onPointerOver={hover} onPointerOut={unhover}><tetrahedronGeometry args={[1,0]} /></mesh>
    </group>
  )
}


function EdgeGlueSealBeads() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('vessels', '#f8f0fc', { opacity: 0.4, transparent: true, depthWrite: false, emissiveIntensity: 0.52 }), [])
  const glueTap = insideTap('vessels', 'lungs', undefined, 'edgeglue')
  const weldTap = insideTap('vessels', 'lungs', undefined, 'rimweld')
  const clampTap = insideTap('vessels', 'lungs', undefined, 'sealclamp')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'edgeglue' || sub === 'rimweld' || sub === 'seamcure' || sub === 'flexskin' || sub === 'gaspass' || sub === 'o2lane' || sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'sealclamp' || sub === 'sheetseal' || sub === 'basesheet' || sub === 'crosslink')
  useFrame(() => { root.current.visible = world.peel > 0.94; mat.opacity = on ? 0.48 : 0.1; mat.emissiveIntensity = on ? 0.62 + life.breath * 0.08 : 0.12; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.502, 1.812, 0.282]}>
      {[0,1,2].map((i)=>(
        <mesh key={i} position={[Math.sin(i*2)*0.001, i*0.00045, Math.cos(i*2)*0.0008]} scale={0.00065} material={mat} onClick={i===0?weldTap:i===1?glueTap:clampTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
      ))}
    </group>
  )
}

function TimingPushPulse() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#ffffff', { emissiveIntensity: 0.56 }), [])
  const pushTap = insideTap('ears', 'ears', undefined, 'timingpush')
  const coinTap = insideTap('ears', 'ears', undefined, 'coincidelock')
  const driveTap = insideTap('ears', 'ears', undefined, 'bushydrive')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'timingpush' || sub === 'coincidelock' || sub === 'beatsnap' || sub === 'zerolat' || sub === 'phasefit' || sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'bushydrive' || sub === 'spikeamp' || sub === 'endgain' || sub === 'gainset')
  useFrame(() => { root.current.visible = world.peel > 0.992; mat.emissiveIntensity = on ? 0.68 + life.soundRipple * 0.1 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[-0.3095, 2.872, -0.0225]}>
      {[0,1].map((i)=>(
        <mesh key={i} position={[i*0.001-0.0005,0,0]} scale={[0.0004,0.0013+i*0.0002,0.0004]} material={mat} onClick={i===0?coinTap:driveTap} onPointerOver={hover} onPointerOut={unhover}><boxGeometry args={[1,1,1]} /></mesh>
      ))}
    </group>
  )
}

function ChewShieldCap() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('mouth', '#38d9a9', { opacity: 0.38, transparent: true, depthWrite: false, emissiveIntensity: 0.48 }), [])
  const chewTap = insideTap('mouth', 'mouth', undefined, 'chewshield')
  const grindTap = insideTap('mouth', 'mouth', undefined, 'grindpad')
  const biteTap = insideTap('mouth', 'mouth', undefined, 'biteguard')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'chewshield' || sub === 'grindpad' || sub === 'forceface' || sub === 'bitebrace' || sub === 'axisring' || sub === 'biteaxis' || sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'biteguard' || sub === 'mealguard' || sub === 'sugarguard' || sub === 'plaqueblock')
  useFrame(() => { root.current.visible = world.peel > 0.98; mat.opacity = on ? 0.48 : 0.1; mat.emissiveIntensity = on ? 0.56 + life.chew * 0.08 : 0.12; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.08, 2.708, 0.486]}>
      <mesh scale={[0.0018,0.0004,0.0018]} material={mat} onClick={grindTap} onPointerOver={hover} onPointerOut={unhover}><cylinderGeometry args={[1,1,1,8]} /></mesh>
      <mesh position={[0.0009,0.0007,0]} scale={0.00055} material={mat} onClick={biteTap} onPointerOver={hover} onPointerOut={unhover}><dodecahedronGeometry args={[1,0]} /></mesh>
    </group>
  )
}

function MapAnchorStub() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#02071a', { emissiveIntensity: 0.74 }), [])
  const mapTap = insideTap('brain', 'brain', undefined, 'mapanchor')
  const stakeTap = insideTap('brain', 'brain', undefined, 'gridstake')
  const placeTap = insideTap('brain', 'brain', undefined, 'placelock')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'mapanchor' || sub === 'gridstake' || sub === 'placepeg' || sub === 'cellfix' || sub === 'cellseal' || sub === 'mapcell' || sub === 'wherecell' || sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'placelock' || sub === 'wherelock' || sub === 'sideselect' || sub === 'laterality')
  useFrame(() => { root.current.visible = world.peel > 0.999; mat.emissiveIntensity = on ? 0.86 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.17, 2.848, -0.07]}>
      <mesh scale={0.0011} material={mat} onClick={stakeTap} onPointerOver={hover} onPointerOut={unhover}><octahedronGeometry args={[1,0]} /></mesh>
      <mesh position={[0,-0.001,0]} scale={[0.0005,0.0012,0.0005]} material={mat} onClick={placeTap} onPointerOver={hover} onPointerOut={unhover}><cylinderGeometry args={[1,1,1,5]} /></mesh>
    </group>
  )
}


function RimWeldBarrierSeam() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('vessels', '#fff9ff', { opacity: 0.38, transparent: true, depthWrite: false, emissiveIntensity: 0.5 }), [])
  const weldTap = insideTap('vessels', 'lungs', undefined, 'rimweld')
  const cureTap = insideTap('vessels', 'lungs', undefined, 'seamcure')
  const glueTap = insideTap('vessels', 'lungs', undefined, 'edgeglue')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'rimweld' || sub === 'seamcure' || sub === 'flexskin' || sub === 'gaspass' || sub === 'o2lane' || sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'edgeglue' || sub === 'sealclamp' || sub === 'sheetseal' || sub === 'basesheet')
  useFrame(() => { root.current.visible = world.peel > 0.95; mat.opacity = on ? 0.46 : 0.1; mat.emissiveIntensity = on ? 0.6 + life.breath * 0.08 : 0.12; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.504, 1.814, 0.284]}>
      {[0,1].map((i)=>(
        <mesh key={i} position={[0,i*0.0007,0]} scale={[0.0018-i*0.0002,0.00035,0.0014-i*0.00015]} material={mat} onClick={i===0?cureTap:glueTap} onPointerOver={hover} onPointerOut={unhover}><boxGeometry args={[1,1,1]} /></mesh>
      ))}
    </group>
  )
}

function CoincideLockGate() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#e7f5ff', { emissiveIntensity: 0.54 }), [])
  const coinTap = insideTap('ears', 'ears', undefined, 'coincidelock')
  const snapTap = insideTap('ears', 'ears', undefined, 'beatsnap')
  const pushTap = insideTap('ears', 'ears', undefined, 'timingpush')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'coincidelock' || sub === 'beatsnap' || sub === 'zerolat' || sub === 'phasefit' || sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'timingpush' || sub === 'bushydrive' || sub === 'spikeamp' || sub === 'endgain')
  useFrame(() => { root.current.visible = world.peel > 0.994; mat.emissiveIntensity = on ? 0.66 + life.soundRipple * 0.1 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[-0.309, 2.873, -0.022]}>
      <mesh scale={0.001} material={mat} onClick={snapTap} onPointerOver={hover} onPointerOut={unhover}><torusGeometry args={[1,0.25,6,10]} /></mesh>
      <mesh position={[0.001,0,0]} scale={0.0005} material={mat} onClick={pushTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </group>
  )
}

function GrindPadWearPlate() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('mouth', '#63e6be', { opacity: 0.36, transparent: true, depthWrite: false, emissiveIntensity: 0.46 }), [])
  const grindTap = insideTap('mouth', 'mouth', undefined, 'grindpad')
  const forceTap = insideTap('mouth', 'mouth', undefined, 'forceface')
  const chewTap = insideTap('mouth', 'mouth', undefined, 'chewshield')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'grindpad' || sub === 'forceface' || sub === 'bitebrace' || sub === 'axisring' || sub === 'biteaxis' || sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'chewshield' || sub === 'biteguard' || sub === 'mealguard' || sub === 'sugarguard')
  useFrame(() => { root.current.visible = world.peel > 0.985; mat.opacity = on ? 0.46 : 0.1; mat.emissiveIntensity = on ? 0.54 + life.chew * 0.08 : 0.12; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.081, 2.709, 0.488]}>
      <mesh scale={[0.0016,0.00035,0.0016]} material={mat} onClick={forceTap} onPointerOver={hover} onPointerOut={unhover}><boxGeometry args={[1,1,1]} /></mesh>
      <mesh position={[0.0008,0.0006,0]} scale={0.0005} material={mat} onClick={chewTap} onPointerOver={hover} onPointerOut={unhover}><octahedronGeometry args={[1,0]} /></mesh>
    </group>
  )
}

function GridStakePeg() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#010412', { emissiveIntensity: 0.76 }), [])
  const stakeTap = insideTap('brain', 'brain', undefined, 'gridstake')
  const pegTap = insideTap('brain', 'brain', undefined, 'placepeg')
  const mapTap = insideTap('brain', 'brain', undefined, 'mapanchor')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'gridstake' || sub === 'placepeg' || sub === 'cellfix' || sub === 'cellseal' || sub === 'mapcell' || sub === 'wherecell' || sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'mapanchor' || sub === 'placelock' || sub === 'wherelock' || sub === 'sideselect')
  useFrame(() => { root.current.visible = world.peel > 0.9995; mat.emissiveIntensity = on ? 0.88 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.175, 2.846, -0.072]}>
      <mesh scale={[0.00045,0.0016,0.00045]} material={mat} onClick={pegTap} onPointerOver={hover} onPointerOut={unhover}><cylinderGeometry args={[1,1,1,5]} /></mesh>
      <mesh position={[0,0.0011,0]} scale={0.0006} material={mat} onClick={mapTap} onPointerOver={hover} onPointerOut={unhover}><coneGeometry args={[1,1.4,5]} /></mesh>
    </group>
  )
}


function SeamCureBarrierFilm() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('vessels', '#fff', { opacity: 0.36, transparent: true, depthWrite: false, emissiveIntensity: 0.48 }), [])
  const cureTap = insideTap('vessels', 'lungs', undefined, 'seamcure')
  const flexTap = insideTap('vessels', 'lungs', undefined, 'flexskin')
  const weldTap = insideTap('vessels', 'lungs', undefined, 'rimweld')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'seamcure' || sub === 'flexskin' || sub === 'gaspass' || sub === 'o2lane' || sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'rimweld' || sub === 'edgeglue' || sub === 'sealclamp' || sub === 'sheetseal')
  useFrame(() => { root.current.visible = world.peel > 0.96; mat.opacity = on ? 0.44 : 0.1; mat.emissiveIntensity = on ? 0.58 + life.breath * 0.08 : 0.12; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.506, 1.816, 0.286]}>
      <mesh scale={[0.0017,0.0003,0.0013]} material={mat} onClick={flexTap} onPointerOver={hover} onPointerOut={unhover}><boxGeometry args={[1,1,1]} /></mesh>
      <mesh position={[0.0009,0.0005,0]} scale={0.00055} material={mat} onClick={weldTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </group>
  )
}

function BeatSnapTimingClick() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#d0ebff', { emissiveIntensity: 0.52 }), [])
  const snapTap = insideTap('ears', 'ears', undefined, 'beatsnap')
  const zeroTap = insideTap('ears', 'ears', undefined, 'zerolat')
  const coinTap = insideTap('ears', 'ears', undefined, 'coincidelock')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'beatsnap' || sub === 'zerolat' || sub === 'phasefit' || sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'coincidelock' || sub === 'timingpush' || sub === 'bushydrive' || sub === 'spikeamp')
  useFrame(() => { root.current.visible = world.peel > 0.996; mat.emissiveIntensity = on ? 0.64 + life.soundRipple * 0.1 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[-0.3085, 2.874, -0.0215]}>
      {[0,1].map((i)=>(
        <mesh key={i} position={[Math.sin(i*3)*0.0007,0,Math.cos(i*3)*0.0006]} scale={0.0005} material={mat} onClick={i===0?zeroTap:coinTap} onPointerOver={hover} onPointerOut={unhover}><tetrahedronGeometry args={[1,0]} /></mesh>
      ))}
    </group>
  )
}

function ForceFaceLoadCap() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('mouth', '#96f2d7', { opacity: 0.34, transparent: true, depthWrite: false, emissiveIntensity: 0.44 }), [])
  const forceTap = insideTap('mouth', 'mouth', undefined, 'forceface')
  const braceTap = insideTap('mouth', 'mouth', undefined, 'bitebrace')
  const grindTap = insideTap('mouth', 'mouth', undefined, 'grindpad')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'forceface' || sub === 'bitebrace' || sub === 'axisring' || sub === 'biteaxis' || sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'grindpad' || sub === 'chewshield' || sub === 'biteguard' || sub === 'mealguard')
  useFrame(() => { root.current.visible = world.peel > 0.99; mat.opacity = on ? 0.44 : 0.1; mat.emissiveIntensity = on ? 0.52 + life.chew * 0.08 : 0.12; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.082, 2.71, 0.49]}>
      <mesh scale={[0.0015,0.0003,0.0015]} material={mat} onClick={braceTap} onPointerOver={hover} onPointerOut={unhover}><cylinderGeometry args={[1,1,1,8]} /></mesh>
      <mesh position={[0.0008,0.00055,0]} scale={0.00045} material={mat} onClick={grindTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </group>
  )
}

function PlacePegGridPin() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#00020c', { emissiveIntensity: 0.78 }), [])
  const pegTap = insideTap('brain', 'brain', undefined, 'placepeg')
  const cellTap = insideTap('brain', 'brain', undefined, 'cellfix')
  const stakeTap = insideTap('brain', 'brain', undefined, 'gridstake')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'placepeg' || sub === 'cellfix' || sub === 'cellseal' || sub === 'mapcell' || sub === 'wherecell' || sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'gridstake' || sub === 'mapanchor' || sub === 'placelock' || sub === 'wherelock')
  useFrame(() => { root.current.visible = world.peel > 0.9997; mat.emissiveIntensity = on ? 0.9 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.18, 2.844, -0.074]}>
      <mesh scale={0.0009} material={mat} onClick={cellTap} onPointerOver={hover} onPointerOut={unhover}><octahedronGeometry args={[1,0]} /></mesh>
      <mesh position={[0,-0.0009,0]} scale={[0.0004,0.0011,0.0004]} material={mat} onClick={stakeTap} onPointerOver={hover} onPointerOut={unhover}><cylinderGeometry args={[1,1,1,5]} /></mesh>
    </group>
  )
}


function FlexSkinBreathFilm() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('vessels', '#f8f0fc', { opacity: 0.34, transparent: true, depthWrite: false, emissiveIntensity: 0.46 }), [])
  const flexTap = insideTap('vessels', 'lungs', undefined, 'flexskin')
  const nestChildTap = insideTap('vessels', 'lungs', undefined, 'gaspass')
  const cureTap = insideTap('vessels', 'lungs', undefined, 'seamcure')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'flexskin' || sub === 'gaspass' || sub === 'o2lane' || sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'seamcure' || sub === 'rimweld' || sub === 'edgeglue' || sub === 'sealclamp')
  useFrame(() => { root.current.visible = world.peel > 0.97; mat.opacity = on ? 0.42 : 0.1; mat.emissiveIntensity = on ? 0.56 + life.breath * 0.1 : 0.12; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.508, 1.818, 0.288]}>
      <mesh scale={[0.0016,0.00028,0.0012]} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><boxGeometry args={[1,1,1]} /></mesh>
      <mesh position={[0.0008,0.00045,0]} scale={0.0005} material={mat} onClick={cureTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </group>
  )
}

function ZeroLatTimingNull() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#a5d8ff', { emissiveIntensity: 0.5 }), [])
  const zeroTap = insideTap('ears', 'ears', undefined, 'zerolat')
  const nestChildTap = insideTap('ears', 'ears', undefined, 'phasefit')
  const snapTap = insideTap('ears', 'ears', undefined, 'beatsnap')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'zerolat' || sub === 'phasefit' || sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'beatsnap' || sub === 'coincidelock' || sub === 'timingpush' || sub === 'bushydrive')
  useFrame(() => { root.current.visible = world.peel > 0.997; mat.emissiveIntensity = on ? 0.62 + life.soundRipple * 0.1 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[-0.308, 2.875, -0.021]}>
      {[0,1].map((i)=>(
        <mesh key={i} position={[i*0.0008-0.0004,0,0]} scale={0.00045} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><octahedronGeometry args={[1,0]} /></mesh>
      ))}
    </group>
  )
}

function BiteBraceLoadRing() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('mouth', '#c3fae8', { opacity: 0.32, transparent: true, depthWrite: false, emissiveIntensity: 0.42 }), [])
  const braceTap = insideTap('mouth', 'mouth', undefined, 'bitebrace')
  const nestChildTap = insideTap('mouth', 'mouth', undefined, 'axisring')
  const forceTap = insideTap('mouth', 'mouth', undefined, 'forceface')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'bitebrace' || sub === 'axisring' || sub === 'biteaxis' || sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'forceface' || sub === 'grindpad' || sub === 'chewshield' || sub === 'biteguard')
  useFrame(() => { root.current.visible = world.peel > 0.992; mat.opacity = on ? 0.42 : 0.1; mat.emissiveIntensity = on ? 0.5 + life.chew * 0.08 : 0.12; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.083, 2.711, 0.492]}>
      <mesh scale={0.0012} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><torusGeometry args={[1,0.18,6,12]} /></mesh>
      <mesh position={[0.0007,0.0005,0]} scale={0.0004} material={mat} onClick={forceTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </group>
  )
}

function CellFixMapBolt() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#000108', { emissiveIntensity: 0.8 }), [])
  const cellTap = insideTap('brain', 'brain', undefined, 'cellfix')
  const nestChildTap = insideTap('brain', 'brain', undefined, 'cellseal')
  const pegTap = insideTap('brain', 'brain', undefined, 'placepeg')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'cellfix' || sub === 'cellseal' || sub === 'mapcell' || sub === 'wherecell' || sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'placepeg' || sub === 'gridstake' || sub === 'mapanchor' || sub === 'placelock')
  useFrame(() => { root.current.visible = world.peel > 0.9998; mat.emissiveIntensity = on ? 0.92 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.185, 2.842, -0.076]}>
      <mesh scale={0.00085} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><dodecahedronGeometry args={[1,0]} /></mesh>
      <mesh position={[0,-0.00085,0]} scale={[0.00035,0.001,0.00035]} material={mat} onClick={pegTap} onPointerOver={hover} onPointerOut={unhover}><cylinderGeometry args={[1,1,1,5]} /></mesh>
    </group>
  )
}


function GasPassBarrierLane() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('vessels', '#efe6f7', { opacity: 0.32, transparent: true, depthWrite: false, emissiveIntensity: 0.44 }), [])
  const childTap = insideTap('vessels', 'lungs', undefined, 'gaspass')
  const nestChildTap = insideTap('vessels', 'lungs', undefined, 'o2lane')
  const parentTap = insideTap('vessels', 'lungs', undefined, 'flexskin')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'gaspass' || sub === 'o2lane' || sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'flexskin' || sub === 'seamcure' || sub === 'rimweld' || sub === 'edgeglue')
  useFrame(() => { root.current.visible = world.peel > 0.975; mat.opacity = on ? 0.40 : 0.1; mat.emissiveIntensity = on ? 0.54 + life.breath * 0.1 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.51, 1.82, 0.29]}>
      <>
      <mesh scale={[0.0015,0.00025,0.0011]} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><boxGeometry args={[1,1,1]} /></mesh>
      <mesh position={[0.0007,0.0004,0]} scale={0.00045} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function PhaseFitAlignBeads() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#74c0fc', { emissiveIntensity: 0.48 }), [])
  const childTap = insideTap('ears', 'ears', undefined, 'phasefit')
  const nestChildTap = insideTap('ears', 'ears', undefined, 'syncpad')
  const parentTap = insideTap('ears', 'ears', undefined, 'zerolat')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'phasefit' || sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'zerolat' || sub === 'beatsnap' || sub === 'coincidelock' || sub === 'timingpush')
  useFrame(() => { root.current.visible = world.peel > 0.998; mat.emissiveIntensity = on ? 0.58 + life.soundRipple * 0.1 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[-0.3075, 2.876, -0.0205]}>
      {[0,1].map((i)=>(
        <mesh key={i} position={[Math.sin(i*2.5)*0.0006, i*0.00035, Math.cos(i*2.5)*0.0005]} scale={0.0004} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
      ))}
    </group>
  )
}


function AxisRingBiteGuide() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('mouth', '#e6fcf5', { opacity: 0.3, transparent: true, depthWrite: false, emissiveIntensity: 0.4 }), [])
  const childTap = insideTap('mouth', 'mouth', undefined, 'axisring')
  const nestChildTap = insideTap('mouth', 'mouth', undefined, 'biteaxis')
  const parentTap = insideTap('mouth', 'mouth', undefined, 'bitebrace')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'axisring' || sub === 'biteaxis' || sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'bitebrace' || sub === 'forceface' || sub === 'grindpad' || sub === 'chewshield')
  useFrame(() => { root.current.visible = world.peel > 0.994; mat.opacity = on ? 0.38 : 0.1; mat.emissiveIntensity = on ? 0.50 + life.chew * 0.08 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.084, 2.712, 0.494]}>
      <>
      <mesh scale={0.0011} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><torusGeometry args={[1,0.16,6,12]} /></mesh>
      <mesh position={[0.0006,0.00045,0]} scale={0.00038} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function CellSealMapCap() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#000004', { emissiveIntensity: 0.82 }), [])
  const childTap = insideTap('brain', 'brain', undefined, 'cellseal')
  const nestChildTap = insideTap('brain', 'brain', undefined, 'mapcell')
  const parentTap = insideTap('brain', 'brain', undefined, 'cellfix')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'cellseal' || sub === 'mapcell' || sub === 'wherecell' || sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'cellfix' || sub === 'placepeg' || sub === 'gridstake' || sub === 'mapanchor')
  useFrame(() => { root.current.visible = world.peel > 0.99985; mat.emissiveIntensity = on ? 0.92 + 0 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.19, 2.84, -0.078]}>
      <>
      <mesh scale={[0.001,0.00035,0.001]} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><cylinderGeometry args={[1,1,1,6]} /></mesh>
      <mesh position={[0,-0.0007,0]} scale={0.0005} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><octahedronGeometry args={[1,0]} /></mesh>
    </>
    </group>
  )
}


function O2LaneExchangePath() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('vessels', '#e9d8f5', { opacity: 0.3, transparent: true, depthWrite: false, emissiveIntensity: 0.42 }), [])
  const childTap = insideTap('vessels', 'lungs', undefined, 'o2lane')
  const nestChildTap = insideTap('vessels', 'lungs', undefined, 'transferok')
  const parentTap = insideTap('vessels', 'lungs', undefined, 'gaspass')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'o2lane' || sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'gaspass' || sub === 'flexskin' || sub === 'seamcure' || sub === 'rimweld')
  useFrame(() => { root.current.visible = world.peel > 0.98; mat.opacity = on ? 0.38 : 0.1; mat.emissiveIntensity = on ? 0.52 + life.breath * 0.1 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.512, 1.822, 0.292]}>
      <>
      <mesh scale={[0.0014,0.00022,0.001]} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><boxGeometry args={[1,1,1]} /></mesh>
      <mesh position={[0.00065,0.00035,0]} scale={0.0004} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function SyncPadBeatPad() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#4dabf7', { emissiveIntensity: 0.46 }), [])
  const childTap = insideTap('ears', 'ears', undefined, 'syncpad')
  const nestChildTap = insideTap('ears', 'ears', undefined, 'latlock')
  const parentTap = insideTap('ears', 'ears', undefined, 'phasefit')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'syncpad' || sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'phasefit' || sub === 'zerolat' || sub === 'beatsnap' || sub === 'coincidelock')
  useFrame(() => { root.current.visible = world.peel > 0.9985; mat.emissiveIntensity = on ? 0.56 + life.soundRipple * 0.1 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[-0.307, 2.877, -0.02]}>
      <>
      <mesh scale={[0.0009,0.0003,0.0009]} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><boxGeometry args={[1,1,1]} /></mesh>
      <mesh position={[0.00055,0.00035,0]} scale={0.00035} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function BiteAxisForceLine() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('mouth', '#f3faf7', { opacity: 0.28, transparent: true, depthWrite: false, emissiveIntensity: 0.38 }), [])
  const childTap = insideTap('mouth', 'mouth', undefined, 'biteaxis')
  const nestChildTap = insideTap('mouth', 'mouth', undefined, 'holdface')
  const parentTap = insideTap('mouth', 'mouth', undefined, 'axisring')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'biteaxis' || sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'axisring' || sub === 'bitebrace' || sub === 'forceface' || sub === 'grindpad')
  useFrame(() => { root.current.visible = world.peel > 0.995; mat.opacity = on ? 0.36 : 0.1; mat.emissiveIntensity = on ? 0.48 + life.chew * 0.08 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.085, 2.713, 0.496]}>
      <>
      <mesh scale={[0.00035,0.0013,0.00035]} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><cylinderGeometry args={[1,1,1,6]} /></mesh>
      <mesh position={[0.0005,0.0004,0]} scale={0.00035} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function MapCellPlaceBox() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#000002', { emissiveIntensity: 0.84 }), [])
  const childTap = insideTap('brain', 'brain', undefined, 'mapcell')
  const nestChildTap = insideTap('brain', 'brain', undefined, 'wherecell')
  const parentTap = insideTap('brain', 'brain', undefined, 'cellseal')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'mapcell' || sub === 'wherecell' || sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'cellseal' || sub === 'cellfix' || sub === 'placepeg' || sub === 'gridstake')
  useFrame(() => { root.current.visible = world.peel > 0.9999; mat.emissiveIntensity = on ? 0.94 + 0 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.195, 2.838, -0.08]}>
      <>
      <mesh scale={[0.0011,0.0011,0.0011]} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><boxGeometry args={[1,1,1]} /></mesh>
      <mesh position={[0,-0.0008,0]} scale={0.00045} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><octahedronGeometry args={[1,0]} /></mesh>
    </>
    </group>
  )
}


function TransferOkBarrierDone() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('vessels', '#e5dbff', { opacity: 0.28, transparent: true, depthWrite: false, emissiveIntensity: 0.4 }), [])
  const childTap = insideTap('vessels', 'lungs', undefined, 'transferok')
  const nestChildTap = insideTap('vessels', 'lungs', undefined, 'crosscheck')
  const parentTap = insideTap('vessels', 'lungs', undefined, 'o2lane')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'transferok' || sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'o2lane' || sub === 'gaspass' || sub === 'flexskin' || sub === 'seamcure')
  useFrame(() => { root.current.visible = world.peel > 0.985; mat.opacity = on ? 0.36 : 0.1; mat.emissiveIntensity = on ? 0.50 + life.breath * 0.1 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.514, 1.824, 0.294]}>
      {[0,1].map((i)=>(
        <mesh key={i} position={[Math.sin(i*2)*0.0007, i*0.00035, Math.cos(i*2)*0.00055]} scale={0.0004} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><octahedronGeometry args={[1,0]} /></mesh>
      ))}
    </group>
  )
}


function LatLockTimingSeal() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#339af0', { emissiveIntensity: 0.44 }), [])
  const childTap = insideTap('ears', 'ears', undefined, 'latlock')
  const nestChildTap = insideTap('ears', 'ears', undefined, 'holdlat')
  const parentTap = insideTap('ears', 'ears', undefined, 'syncpad')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'latlock' || sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'syncpad' || sub === 'phasefit' || sub === 'zerolat' || sub === 'beatsnap')
  useFrame(() => { root.current.visible = world.peel > 0.999; mat.emissiveIntensity = on ? 0.54 + life.soundRipple * 0.1 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[-0.3065, 2.878, -0.0195]}>
      <>
      <mesh scale={0.00085} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><torusGeometry args={[1,0.22,6,10]} /></mesh>
      <mesh position={[0.0005,0,0]} scale={0.00032} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function HoldFaceEnamelGrip() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('mouth', '#ebfbee', { opacity: 0.26, transparent: true, depthWrite: false, emissiveIntensity: 0.36 }), [])
  const childTap = insideTap('mouth', 'mouth', undefined, 'holdface')
  const nestChildTap = insideTap('mouth', 'mouth', undefined, 'gripset')
  const parentTap = insideTap('mouth', 'mouth', undefined, 'biteaxis')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'holdface' || sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'biteaxis' || sub === 'axisring' || sub === 'bitebrace' || sub === 'forceface')
  useFrame(() => { root.current.visible = world.peel > 0.996; mat.opacity = on ? 0.34 : 0.1; mat.emissiveIntensity = on ? 0.46 + life.chew * 0.08 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.086, 2.714, 0.498]}>
      <>
      <mesh scale={[0.0012,0.00028,0.0012]} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><cylinderGeometry args={[1,1,1,8]} /></mesh>
      <mesh position={[0.00055,0.0004,0]} scale={0.00032} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function WhereCellSpaceTag() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#000001', { emissiveIntensity: 0.86 }), [])
  const childTap = insideTap('brain', 'brain', undefined, 'wherecell')
  const nestChildTap = insideTap('brain', 'brain', undefined, 'nametag')
  const parentTap = insideTap('brain', 'brain', undefined, 'mapcell')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'wherecell' || sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'mapcell' || sub === 'cellseal' || sub === 'cellfix' || sub === 'placepeg')
  useFrame(() => { root.current.visible = world.peel > 0.99995; mat.emissiveIntensity = on ? 0.96 + 0 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.2, 2.836, -0.082]}>
      <>
      <mesh scale={[0.0012,0.0005,0.0004]} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><boxGeometry args={[1,1,1]} /></mesh>
      <mesh position={[0,-0.0007,0]} scale={0.0004} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><tetrahedronGeometry args={[1,0]} /></mesh>
    </>
    </group>
  )
}


function CrossCheckGasVerify() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('vessels', '#dbd0f5', { opacity: 0.26, transparent: true, depthWrite: false, emissiveIntensity: 0.38 }), [])
  const childTap = insideTap('vessels', 'lungs', undefined, 'crosscheck')
  const nestChildTap = insideTap('vessels', 'lungs', undefined, 'barrierok')
  const parentTap = insideTap('vessels', 'lungs', undefined, 'transferok')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'crosscheck' || sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'transferok' || sub === 'o2lane' || sub === 'gaspass' || sub === 'flexskin')
  useFrame(() => { root.current.visible = world.peel > 0.988; mat.opacity = on ? 0.34 : 0.1; mat.emissiveIntensity = on ? 0.48 + life.breath * 0.1 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.516, 1.826, 0.296]}>
      {[0,1].map((i)=>(
        <mesh key={i} position={[i*0.0007-0.00035,0,0]} scale={0.00038} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><tetrahedronGeometry args={[1,0]} /></mesh>
      ))}
    </group>
  )
}


function HoldLatLatencyClamp() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#228be6', { emissiveIntensity: 0.42 }), [])
  const childTap = insideTap('ears', 'ears', undefined, 'holdlat')
  const nestChildTap = insideTap('ears', 'ears', undefined, 'beatsafe')
  const parentTap = insideTap('ears', 'ears', undefined, 'latlock')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'holdlat' || sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'latlock' || sub === 'syncpad' || sub === 'phasefit' || sub === 'zerolat')
  useFrame(() => { root.current.visible = world.peel > 0.9992; mat.emissiveIntensity = on ? 0.52 + life.soundRipple * 0.1 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[-0.306, 2.879, -0.019]}>
      <>
      <mesh scale={[0.0007,0.0009,0.0007]} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><boxGeometry args={[1,1,1]} /></mesh>
      <mesh position={[0.00045,0,0]} scale={0.0003} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function GripSetContactLock() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('mouth', '#f4fce3', { opacity: 0.24, transparent: true, depthWrite: false, emissiveIntensity: 0.34 }), [])
  const childTap = insideTap('mouth', 'mouth', undefined, 'gripset')
  const nestChildTap = insideTap('mouth', 'mouth', undefined, 'enamelok')
  const parentTap = insideTap('mouth', 'mouth', undefined, 'holdface')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'gripset' || sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'holdface' || sub === 'biteaxis' || sub === 'axisring' || sub === 'bitebrace')
  useFrame(() => { root.current.visible = world.peel > 0.997; mat.opacity = on ? 0.32 : 0.1; mat.emissiveIntensity = on ? 0.44 + life.chew * 0.08 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.087, 2.715, 0.5]}>
      <>
      <mesh scale={0.0009} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><torusGeometry args={[1,0.18,6,10]} /></mesh>
      <mesh position={[0.0005,0.00035,0]} scale={0.0003} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function NameTagWhereLabel() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#000000', { emissiveIntensity: 0.88 }), [])
  const childTap = insideTap('brain', 'brain', undefined, 'nametag')
  const nestChildTap = insideTap('brain', 'brain', undefined, 'wheretag')
  const parentTap = insideTap('brain', 'brain', undefined, 'wherecell')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'nametag' || sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'wherecell' || sub === 'mapcell' || sub === 'cellseal' || sub === 'cellfix')
  useFrame(() => { root.current.visible = world.peel > 0.99997; mat.emissiveIntensity = on ? 0.98 + 0 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.205, 2.834, -0.084]}>
      <>
      <mesh scale={[0.0013,0.00045,0.00035]} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><boxGeometry args={[1,1,1]} /></mesh>
      <mesh position={[0,-0.00065,0]} scale={0.00035} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><octahedronGeometry args={[1,0]} /></mesh>
    </>
    </group>
  )
}


function BarrierOkSealPass() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('vessels', '#d0bfff', { opacity: 0.24, transparent: true, depthWrite: false, emissiveIntensity: 0.36 }), [])
  const childTap = insideTap('vessels', 'lungs', undefined, 'barrierok')
  const nestChildTap = insideTap('vessels', 'lungs', undefined, 'exchangefix')
  const parentTap = insideTap('vessels', 'lungs', undefined, 'crosscheck')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'barrierok' || sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'crosscheck' || sub === 'transferok' || sub === 'o2lane' || sub === 'gaspass')
  useFrame(() => { root.current.visible = world.peel > 0.99; mat.opacity = on ? 0.32 : 0.1; mat.emissiveIntensity = on ? 0.46 + life.breath * 0.1 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.518, 1.828, 0.298]}>
      <>
      <mesh scale={[0.0012,0.00025,0.0009]} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><boxGeometry args={[1,1,1]} /></mesh>
      <mesh position={[0.00055,0.0003,0]} scale={0.00032} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function BeatSafeTimingGuard() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#1c7ed6', { emissiveIntensity: 0.4 }), [])
  const childTap = insideTap('ears', 'ears', undefined, 'beatsafe')
  const nestChildTap = insideTap('ears', 'ears', undefined, 'timingok')
  const parentTap = insideTap('ears', 'ears', undefined, 'holdlat')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'beatsafe' || sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'holdlat' || sub === 'latlock' || sub === 'syncpad' || sub === 'phasefit')
  useFrame(() => { root.current.visible = world.peel > 0.9994; mat.emissiveIntensity = on ? 0.50 + life.soundRipple * 0.1 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[-0.3055, 2.88, -0.0185]}>
      <>
      <mesh scale={0.00075} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><octahedronGeometry args={[1,0]} /></mesh>
      <mesh position={[0.0004,0,0]} scale={0.00028} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function EnamelOkSurfaceReady() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('mouth', '#fff9db', { opacity: 0.22, transparent: true, depthWrite: false, emissiveIntensity: 0.32 }), [])
  const childTap = insideTap('mouth', 'mouth', undefined, 'enamelok')
  const nestChildTap = insideTap('mouth', 'mouth', undefined, 'biteok')
  const parentTap = insideTap('mouth', 'mouth', undefined, 'gripset')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'enamelok' || sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'gripset' || sub === 'holdface' || sub === 'biteaxis' || sub === 'axisring')
  useFrame(() => { root.current.visible = world.peel > 0.998; mat.opacity = on ? 0.30 : 0.1; mat.emissiveIntensity = on ? 0.42 + life.chew * 0.08 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.088, 2.716, 0.502]}>
      <>
      <mesh scale={[0.0011,0.00025,0.0011]} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><cylinderGeometry args={[1,1,1,8]} /></mesh>
      <mesh position={[0.00045,0.0003,0]} scale={0.00028} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function WhereTagSideMark() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#000000', { emissiveIntensity: 0.9 }), [])
  const childTap = insideTap('brain', 'brain', undefined, 'wheretag')
  const nestChildTap = insideTap('brain', 'brain', undefined, 'sideok')
  const parentTap = insideTap('brain', 'brain', undefined, 'nametag')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'wheretag' || sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'nametag' || sub === 'wherecell' || sub === 'mapcell' || sub === 'cellseal')
  useFrame(() => { root.current.visible = world.peel > 0.99998; mat.emissiveIntensity = on ? 1.00 + 0 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.21, 2.832, -0.086]}>
      <>
      <mesh scale={[0.0012,0.0004,0.0003]} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><boxGeometry args={[1,1,1]} /></mesh>
      <mesh position={[0,-0.0006,0]} scale={0.00032} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><coneGeometry args={[1,1.3,5]} /></mesh>
    </>
    </group>
  )
}


function ExchangeFixGasSteady() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('vessels', '#c0a8f0', { opacity: 0.22, transparent: true, depthWrite: false, emissiveIntensity: 0.34 }), [])
  const childTap = insideTap('vessels', 'lungs', undefined, 'exchangefix')
  const nestChildTap = insideTap('vessels', 'lungs', undefined, 'airbloodfix')
  const parentTap = insideTap('vessels', 'lungs', undefined, 'barrierok')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'exchangefix' || sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'barrierok' || sub === 'crosscheck' || sub === 'transferok' || sub === 'o2lane')
  useFrame(() => { root.current.visible = world.peel > 0.992; mat.opacity = on ? 0.30 : 0.1; mat.emissiveIntensity = on ? 0.44 + life.breath * 0.1 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.52, 1.83, 0.3]}>
      {[0,1].map((i)=>(
        <mesh key={i} position={[Math.sin(i*2.2)*0.00055, i*0.0003, Math.cos(i*2.2)*0.00045]} scale={0.00032} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
      ))}
    </group>
  )
}


function TimingOkBeatClear() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#1864ab', { emissiveIntensity: 0.38 }), [])
  const childTap = insideTap('ears', 'ears', undefined, 'timingok')
  const nestChildTap = insideTap('ears', 'ears', undefined, 'coincok')
  const parentTap = insideTap('ears', 'ears', undefined, 'beatsafe')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'timingok' || sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'beatsafe' || sub === 'holdlat' || sub === 'latlock' || sub === 'syncpad')
  useFrame(() => { root.current.visible = world.peel > 0.9995; mat.emissiveIntensity = on ? 0.48 + life.soundRipple * 0.1 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[-0.305, 2.881, -0.018]}>
      <>
      <mesh scale={[0.00065,0.00065,0.00065]} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><octahedronGeometry args={[1,0]} /></mesh>
      <mesh position={[0.00035,0,0]} scale={0.00025} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function BiteOkChewReady() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('mouth', '#fff3bf', { opacity: 0.2, transparent: true, depthWrite: false, emissiveIntensity: 0.3 }), [])
  const childTap = insideTap('mouth', 'mouth', undefined, 'biteok')
  const nestChildTap = insideTap('mouth', 'mouth', undefined, 'chewok')
  const parentTap = insideTap('mouth', 'mouth', undefined, 'enamelok')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'biteok' || sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'enamelok' || sub === 'gripset' || sub === 'holdface' || sub === 'biteaxis')
  useFrame(() => { root.current.visible = world.peel > 0.9985; mat.opacity = on ? 0.28 : 0.1; mat.emissiveIntensity = on ? 0.40 + life.chew * 0.08 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.089, 2.717, 0.504]}>
      <>
      <mesh scale={0.0008} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><torusGeometry args={[1,0.16,6,10]} /></mesh>
      <mesh position={[0.0004,0.00028,0]} scale={0.00026} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function SideOkLateralityClear() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#000000', { emissiveIntensity: 0.92 }), [])
  const childTap = insideTap('brain', 'brain', undefined, 'sideok')
  const nestChildTap = insideTap('brain', 'brain', undefined, 'whereok')
  const parentTap = insideTap('brain', 'brain', undefined, 'wheretag')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'sideok' || sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'wheretag' || sub === 'nametag' || sub === 'wherecell' || sub === 'mapcell')
  useFrame(() => { root.current.visible = world.peel > 0.99999; mat.emissiveIntensity = on ? 1.02 + 0 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.215, 2.83, -0.088]}>
      <>
      <mesh scale={[0.0011,0.00035,0.00028]} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><boxGeometry args={[1,1,1]} /></mesh>
      <mesh position={[0,-0.00055,0]} scale={0.0003} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><tetrahedronGeometry args={[1,0]} /></mesh>
    </>
    </group>
  )
}


function AirBloodFixBarrierSeal() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('vessels', '#b197fc', { opacity: 0.2, transparent: true, depthWrite: false, emissiveIntensity: 0.32 }), [])
  const childTap = insideTap('vessels', 'lungs', undefined, 'airbloodfix')
  const nestChildTap = insideTap('vessels', 'lungs', undefined, 'planelock')
  const parentTap = insideTap('vessels', 'lungs', undefined, 'exchangefix')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'airbloodfix' || sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'exchangefix' || sub === 'barrierok' || sub === 'crosscheck' || sub === 'transferok')
  useFrame(() => { root.current.visible = world.peel > 0.994; mat.opacity = on ? 0.28 : 0.1; mat.emissiveIntensity = on ? 0.42 + life.breath * 0.1 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.522, 1.832, 0.302]}>
      <>
      <mesh scale={[0.0011,0.00022,0.00085]} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><boxGeometry args={[1,1,1]} /></mesh>
      <mesh position={[0.00045,0.00028,0]} scale={0.00028} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function CoincOkWindowPass() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#104d87', { emissiveIntensity: 0.36 }), [])
  const childTap = insideTap('ears', 'ears', undefined, 'coincok')
  const nestChildTap = insideTap('ears', 'ears', undefined, 'firego')
  const parentTap = insideTap('ears', 'ears', undefined, 'timingok')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'coincok' || sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'timingok' || sub === 'beatsafe' || sub === 'holdlat' || sub === 'latlock')
  useFrame(() => { root.current.visible = world.peel > 0.9996; mat.emissiveIntensity = on ? 0.46 + life.soundRipple * 0.1 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[-0.3045, 2.882, -0.0175]}>
      <>
      <mesh scale={0.0007} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><torusGeometry args={[1,0.2,6,10]} /></mesh>
      <mesh position={[0.00035,0,0]} scale={0.00024} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function ChewOkCycleGo() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('mouth', '#ffe8a1', { opacity: 0.18, transparent: true, depthWrite: false, emissiveIntensity: 0.28 }), [])
  const childTap = insideTap('mouth', 'mouth', undefined, 'chewok')
  const nestChildTap = insideTap('mouth', 'mouth', undefined, 'chewrun')
  const parentTap = insideTap('mouth', 'mouth', undefined, 'biteok')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'chewok' || sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'biteok' || sub === 'enamelok' || sub === 'gripset' || sub === 'holdface')
  useFrame(() => { root.current.visible = world.peel > 0.999; mat.opacity = on ? 0.26 : 0.1; mat.emissiveIntensity = on ? 0.38 + life.chew * 0.08 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.09, 2.718, 0.506]}>
      <>
      <mesh scale={[0.001,0.00022,0.001]} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><cylinderGeometry args={[1,1,1,8]} /></mesh>
      <mesh position={[0.0004,0.00025,0]} scale={0.00024} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function WhereOkSpaceClear() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#000000', { emissiveIntensity: 0.94 }), [])
  const childTap = insideTap('brain', 'brain', undefined, 'whereok')
  const nestChildTap = insideTap('brain', 'brain', undefined, 'mapready')
  const parentTap = insideTap('brain', 'brain', undefined, 'sideok')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'whereok' || sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'sideok' || sub === 'wheretag' || sub === 'nametag' || sub === 'wherecell')
  useFrame(() => { root.current.visible = world.peel > 0.999995; mat.emissiveIntensity = on ? 1.04 + 0 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.22, 2.828, -0.09]}>
      <>
      <mesh scale={[0.001,0.00032,0.00026]} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><boxGeometry args={[1,1,1]} /></mesh>
      <mesh position={[0,-0.0005,0]} scale={0.00028} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><octahedronGeometry args={[1,0]} /></mesh>
    </>
    </group>
  )
}


function PlaneLockBarrierPin() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('vessels', '#9775fa', { opacity: 0.18, transparent: true, depthWrite: false, emissiveIntensity: 0.3 }), [])
  const childTap = insideTap('vessels', 'lungs', undefined, 'planelock')
  const nestChildTap = insideTap('vessels', 'lungs', undefined, 'gasready')
  const parentTap = insideTap('vessels', 'lungs', undefined, 'airbloodfix')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'planelock' || sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'airbloodfix' || sub === 'exchangefix' || sub === 'barrierok' || sub === 'crosscheck')
  useFrame(() => { root.current.visible = world.peel > 0.995; mat.opacity = on ? 0.26 : 0.1; mat.emissiveIntensity = on ? 0.40 + life.breath * 0.1 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.524, 1.834, 0.304]}>
      <>
      <mesh scale={[0.0004,0.0011,0.0004]} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><cylinderGeometry args={[1,1,1,5]} /></mesh>
      <mesh position={[0.0004,0.00025,0]} scale={0.00026} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function FireGoSpikeLaunch() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#0b3d6e', { emissiveIntensity: 0.34 }), [])
  const childTap = insideTap('ears', 'ears', undefined, 'firego')
  const nestChildTap = insideTap('ears', 'ears', undefined, 'burstok')
  const parentTap = insideTap('ears', 'ears', undefined, 'coincok')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'firego' || sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'coincok' || sub === 'timingok' || sub === 'beatsafe' || sub === 'holdlat')
  useFrame(() => { root.current.visible = world.peel > 0.9997; mat.emissiveIntensity = on ? 0.44 + life.soundRipple * 0.1 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[-0.304, 2.883, -0.017]}>
      <>
      <mesh scale={[0.0003,0.0009,0.0003]} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><coneGeometry args={[1,1.5,5]} /></mesh>
      <mesh position={[0.0003,0,0]} scale={0.00022} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function ChewRunCycleSpin() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('mouth', '#ffec99', { opacity: 0.16, transparent: true, depthWrite: false, emissiveIntensity: 0.26 }), [])
  const childTap = insideTap('mouth', 'mouth', undefined, 'chewrun')
  const nestChildTap = insideTap('mouth', 'mouth', undefined, 'loadgo')
  const parentTap = insideTap('mouth', 'mouth', undefined, 'chewok')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'chewrun' || sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'chewok' || sub === 'biteok' || sub === 'enamelok' || sub === 'gripset')
  useFrame(() => { root.current.visible = world.peel > 0.9992; mat.opacity = on ? 0.24 : 0.1; mat.emissiveIntensity = on ? 0.36 + life.chew * 0.08 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.091, 2.719, 0.508]}>
      <>
      <mesh scale={0.0007} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><torusGeometry args={[1,0.15,6,10]} /></mesh>
      <mesh position={[0.00035,0.00022,0]} scale={0.00022} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function MapReadyGridArm() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#000000', { emissiveIntensity: 0.96 }), [])
  const childTap = insideTap('brain', 'brain', undefined, 'mapready')
  const nestChildTap = insideTap('brain', 'brain', undefined, 'spacego')
  const parentTap = insideTap('brain', 'brain', undefined, 'whereok')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'mapready' || sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'whereok' || sub === 'sideok' || sub === 'wheretag' || sub === 'nametag')
  useFrame(() => { root.current.visible = world.peel > 0.999997; mat.emissiveIntensity = on ? 1.06 + 0 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.225, 2.826, -0.092]}>
      <>
      <mesh scale={[0.0009,0.0009,0.0009]} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><octahedronGeometry args={[1,0]} /></mesh>
      <mesh position={[0,-0.00045,0]} scale={0.00026} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function GasReadyFlowArm() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('vessels', '#845ef7', { opacity: 0.16, transparent: true, depthWrite: false, emissiveIntensity: 0.28 }), [])
  const childTap = insideTap('vessels', 'lungs', undefined, 'gasready')
  const nestChildTap = insideTap('vessels', 'lungs', undefined, 'o2ready')
  const parentTap = insideTap('vessels', 'lungs', undefined, 'planelock')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'gasready' || sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'planelock' || sub === 'airbloodfix' || sub === 'exchangefix' || sub === 'barrierok')
  useFrame(() => { root.current.visible = world.peel > 0.996; mat.opacity = on ? 0.24 : 0.1; mat.emissiveIntensity = on ? 0.38 + life.breath * 0.1 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.526, 1.836, 0.306]}>
      <>
      <mesh scale={[0.001,0.0002,0.00075]} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><boxGeometry args={[1,1,1]} /></mesh>
      <mesh position={[0.00035,0.00022,0]} scale={0.00024} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function BurstOkSpikeClear() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#062a4a', { emissiveIntensity: 0.32 }), [])
  const childTap = insideTap('ears', 'ears', undefined, 'burstok')
  const nestChildTap = insideTap('ears', 'ears', undefined, 'spikeok')
  const parentTap = insideTap('ears', 'ears', undefined, 'firego')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'burstok' || sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'firego' || sub === 'coincok' || sub === 'timingok' || sub === 'beatsafe')
  useFrame(() => { root.current.visible = world.peel > 0.99975; mat.emissiveIntensity = on ? 0.42 + life.soundRipple * 0.1 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[-0.3035, 2.884, -0.0165]}>
      {[0,1].map((i)=>(
        <mesh key={i} position={[Math.sin(i*2.4)*0.00045, i*0.00025, Math.cos(i*2.4)*0.00035]} scale={0.00022} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><octahedronGeometry args={[1,0]} /></mesh>
      ))}
    </group>
  )
}


function LoadGoForceCue() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('mouth', '#ffe066', { opacity: 0.14, transparent: true, depthWrite: false, emissiveIntensity: 0.24 }), [])
  const childTap = insideTap('mouth', 'mouth', undefined, 'loadgo')
  const nestChildTap = insideTap('mouth', 'mouth', undefined, 'forceok')
  const parentTap = insideTap('mouth', 'mouth', undefined, 'chewrun')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'loadgo' || sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'chewrun' || sub === 'chewok' || sub === 'biteok' || sub === 'enamelok')
  useFrame(() => { root.current.visible = world.peel > 0.9994; mat.opacity = on ? 0.22 : 0.1; mat.emissiveIntensity = on ? 0.34 + life.chew * 0.08 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.092, 2.72, 0.51]}>
      <>
      <mesh scale={[0.00028,0.0009,0.00028]} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><cylinderGeometry args={[1,1,1,6]} /></mesh>
      <mesh position={[0.00032,0.0002,0]} scale={0.0002} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function SpaceGoMapCue() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#000000', { emissiveIntensity: 0.98 }), [])
  const childTap = insideTap('brain', 'brain', undefined, 'spacego')
  const nestChildTap = insideTap('brain', 'brain', undefined, 'placego')
  const parentTap = insideTap('brain', 'brain', undefined, 'mapready')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'spacego' || sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'mapready' || sub === 'whereok' || sub === 'sideok' || sub === 'wheretag')
  useFrame(() => { root.current.visible = world.peel > 0.999998; mat.emissiveIntensity = on ? 1.08 + 0 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.23, 2.824, -0.094]}>
      <>
      <mesh scale={[0.00085,0.0003,0.00085]} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><boxGeometry args={[1,1,1]} /></mesh>
      <mesh position={[0,-0.0004,0]} scale={0.00024} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function O2ReadyOxygenArm() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('vessels', '#7950f2', { opacity: 0.14, transparent: true, depthWrite: false, emissiveIntensity: 0.26 }), [])
  const childTap = insideTap('vessels', 'lungs', undefined, 'o2ready')
  const nestChildTap = insideTap('vessels', 'lungs', undefined, 'breathok')
  const parentTap = insideTap('vessels', 'lungs', undefined, 'gasready')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'o2ready' || sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'gasready' || sub === 'planelock' || sub === 'airbloodfix' || sub === 'exchangefix')
  useFrame(() => { root.current.visible = world.peel > 0.997; mat.opacity = on ? 0.22 : 0.1; mat.emissiveIntensity = on ? 0.36 + life.breath * 0.1 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.528, 1.838, 0.308]}>
      <>
      <mesh scale={[0.0009,0.00018,0.0007]} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><boxGeometry args={[1,1,1]} /></mesh>
      <mesh position={[0.00032,0.0002,0]} scale={0.00022} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function SpikeOkNerveReady() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#041e36', { emissiveIntensity: 0.3 }), [])
  const childTap = insideTap('ears', 'ears', undefined, 'spikeok')
  const nestChildTap = insideTap('ears', 'ears', undefined, 'nerveok')
  const parentTap = insideTap('ears', 'ears', undefined, 'burstok')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'spikeok' || sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'burstok' || sub === 'firego' || sub === 'coincok' || sub === 'timingok')
  useFrame(() => { root.current.visible = world.peel > 0.9998; mat.emissiveIntensity = on ? 0.40 + life.soundRipple * 0.1 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[-0.303, 2.885, -0.016]}>
      <>
      <mesh scale={[0.00025,0.0008,0.00025]} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><cylinderGeometry args={[1,1,1,5]} /></mesh>
      <mesh position={[0.00028,0,0]} scale={0.0002} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function ForceOkLoadClear() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('mouth', '#ffd43b', { opacity: 0.12, transparent: true, depthWrite: false, emissiveIntensity: 0.22 }), [])
  const childTap = insideTap('mouth', 'mouth', undefined, 'forceok')
  const nestChildTap = insideTap('mouth', 'mouth', undefined, 'enamelgo')
  const parentTap = insideTap('mouth', 'mouth', undefined, 'loadgo')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'forceok' || sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'loadgo' || sub === 'chewrun' || sub === 'chewok' || sub === 'biteok')
  useFrame(() => { root.current.visible = world.peel > 0.9995; mat.opacity = on ? 0.20 : 0.1; mat.emissiveIntensity = on ? 0.32 + life.chew * 0.08 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.093, 2.721, 0.512]}>
      <>
      <mesh scale={0.0006} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><torusGeometry args={[1,0.14,6,10]} /></mesh>
      <mesh position={[0.00028,0.00018,0]} scale={0.00018} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function PlaceGoWhereCue() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#000000', { emissiveIntensity: 1.0 }), [])
  const childTap = insideTap('brain', 'brain', undefined, 'placego')
  const nestChildTap = insideTap('brain', 'brain', undefined, 'audok')
  const parentTap = insideTap('brain', 'brain', undefined, 'spacego')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'placego' || sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'spacego' || sub === 'mapready' || sub === 'whereok' || sub === 'sideok')
  useFrame(() => { root.current.visible = world.peel > 0.9999985; mat.emissiveIntensity = on ? 1.10 + 0 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.235, 2.822, -0.096]}>
      <>
      <mesh scale={0.00075} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><coneGeometry args={[1,1.4,5]} /></mesh>
      <mesh position={[0,-0.00038,0]} scale={0.00022} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function BreathOkCycleClear() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('vessels', '#7048e8', { opacity: 0.12, transparent: true, depthWrite: false, emissiveIntensity: 0.24 }), [])
  const childTap = insideTap('vessels', 'lungs', undefined, 'breathok')
  const nestChildTap = insideTap('vessels', 'lungs', undefined, 'inhalego')
  const parentTap = insideTap('vessels', 'lungs', undefined, 'o2ready')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'breathok' || sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'o2ready' || sub === 'gasready' || sub === 'planelock' || sub === 'airbloodfix')
  useFrame(() => { root.current.visible = world.peel > 0.998; mat.opacity = on ? 0.20 : 0.1; mat.emissiveIntensity = on ? 0.34 + life.breath * 0.1 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.53, 1.84, 0.31]}>
      {[0,1].map((i)=>(
        <mesh key={i} position={[i*0.0005-0.00025,0,0]} scale={0.00028} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
      ))}
    </group>
  )
}


function NerveOkAxonClear() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#021526', { emissiveIntensity: 0.28 }), [])
  const childTap = insideTap('ears', 'ears', undefined, 'nerveok')
  const nestChildTap = insideTap('ears', 'ears', undefined, 'traingo')
  const parentTap = insideTap('ears', 'ears', undefined, 'spikeok')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'nerveok' || sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'spikeok' || sub === 'burstok' || sub === 'firego' || sub === 'coincok')
  useFrame(() => { root.current.visible = world.peel > 0.99985; mat.emissiveIntensity = on ? 0.38 + life.soundRipple * 0.1 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[-0.3025, 2.886, -0.0155]}>
      <>
      <mesh scale={[0.0009,0.00018,0.00018]} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><boxGeometry args={[1,1,1]} /></mesh>
      <mesh position={[0.0004,0,0]} scale={0.00018} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function EnamelGoSurfaceGo() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('mouth', '#fcc419', { opacity: 0.1, transparent: true, depthWrite: false, emissiveIntensity: 0.2 }), [])
  const childTap = insideTap('mouth', 'mouth', undefined, 'enamelgo')
  const nestChildTap = insideTap('mouth', 'mouth', undefined, 'surfaceok')
  const parentTap = insideTap('mouth', 'mouth', undefined, 'forceok')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'enamelgo' || sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'forceok' || sub === 'loadgo' || sub === 'chewrun' || sub === 'chewok')
  useFrame(() => { root.current.visible = world.peel > 0.9996; mat.opacity = on ? 0.18 : 0.1; mat.emissiveIntensity = on ? 0.30 + life.chew * 0.08 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.094, 2.722, 0.514]}>
      <>
      <mesh scale={[0.0009,0.00018,0.0009]} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><cylinderGeometry args={[1,1,1,8]} /></mesh>
      <mesh position={[0.00026,0.00016,0]} scale={0.00016} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function AudOkSpaceDone() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#000000', { emissiveIntensity: 1.02 }), [])
  const childTap = insideTap('brain', 'brain', undefined, 'audok')
  const nestChildTap = insideTap('brain', 'brain', undefined, 'locgo')
  const parentTap = insideTap('brain', 'brain', undefined, 'placego')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'audok' || sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'placego' || sub === 'spacego' || sub === 'mapready' || sub === 'whereok')
  useFrame(() => { root.current.visible = world.peel > 0.999999; mat.emissiveIntensity = on ? 1.12 + 0 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.24, 2.82, -0.098]}>
      <>
      <mesh scale={[0.0008,0.00028,0.0008]} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><boxGeometry args={[1,1,1]} /></mesh>
      <mesh position={[0,-0.00035,0]} scale={0.0002} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><octahedronGeometry args={[1,0]} /></mesh>
    </>
    </group>
  )
}


function InhaleGoInhaleCue() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('vessels', '#5f3dc4', { opacity: 0.11, transparent: true, depthWrite: false, emissiveIntensity: 0.22 }), [])
  const childTap = insideTap('vessels', 'lungs', undefined, 'inhalego')
  const nestChildTap = insideTap('vessels', 'lungs', undefined, 'fillready')
  const parentTap = insideTap('vessels', 'lungs', undefined, 'breathok')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'inhalego' || sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'breathok' || sub === 'o2ready' || sub === 'gasready' || sub === 'planelock')
  useFrame(() => { root.current.visible = world.peel > 0.9985; mat.opacity = on ? 0.19 : 0.1; mat.emissiveIntensity = on ? 0.32 + life.breath * 0.1 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.532, 1.842, 0.312]}>
      <>
      <mesh scale={[0.0007,0.00022,0.0007]} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><coneGeometry args={[1,1.2,5]} /></mesh>
      <mesh position={[0.0003,0.00018,0]} scale={0.00018} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function TrainGoSpikeTrain() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#01101c', { emissiveIntensity: 0.26 }), [])
  const childTap = insideTap('ears', 'ears', undefined, 'traingo')
  const nestChildTap = insideTap('ears', 'ears', undefined, 'axonrun')
  const parentTap = insideTap('ears', 'ears', undefined, 'nerveok')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'traingo' || sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'nerveok' || sub === 'spikeok' || sub === 'burstok' || sub === 'firego')
  useFrame(() => { root.current.visible = world.peel > 0.99988; mat.emissiveIntensity = on ? 0.36 + life.soundRipple * 0.1 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[-0.302, 2.887, -0.015]}>
      <>
      <mesh scale={[0.0002,0.00085,0.0002]} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><cylinderGeometry args={[1,1,1,5]} /></mesh>
      <mesh position={[0.00035,0,0]} scale={0.00016} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function SurfaceOkSurfaceClear() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('mouth', '#fab005', { opacity: 0.09, transparent: true, depthWrite: false, emissiveIntensity: 0.18 }), [])
  const childTap = insideTap('mouth', 'mouth', undefined, 'surfaceok')
  const nestChildTap = insideTap('mouth', 'mouth', undefined, 'bitenext')
  const parentTap = insideTap('mouth', 'mouth', undefined, 'enamelgo')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'surfaceok' || sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'enamelgo' || sub === 'forceok' || sub === 'loadgo' || sub === 'chewrun')
  useFrame(() => { root.current.visible = world.peel > 0.99965; mat.opacity = on ? 0.17 : 0.1; mat.emissiveIntensity = on ? 0.28 + life.chew * 0.08 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.095, 2.723, 0.516]}>
      <>
      <mesh scale={0.00055} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><torusGeometry args={[1,0.12,6,10]} /></mesh>
      <mesh position={[0.00024,0.00014,0]} scale={0.00015} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function LocGoLocationCue() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#000000', { emissiveIntensity: 1.04 }), [])
  const childTap = insideTap('brain', 'brain', undefined, 'locgo')
  const nestChildTap = insideTap('brain', 'brain', undefined, 'mapdone')
  const parentTap = insideTap('brain', 'brain', undefined, 'audok')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'locgo' || sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'audok' || sub === 'placego' || sub === 'spacego' || sub === 'mapready')
  useFrame(() => { root.current.visible = world.peel > 0.9999992; mat.emissiveIntensity = on ? 1.14 + 0 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.245, 2.818, -0.1]}>
      <>
      <mesh scale={0.0007} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><octahedronGeometry args={[1,0]} /></mesh>
      <mesh position={[0,-0.00032,0]} scale={0.00018} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function FillReadyFillArm() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('vessels', '#5a32b8', { opacity: 0.1, transparent: true, depthWrite: false, emissiveIntensity: 0.2 }), [])
  const childTap = insideTap('vessels', 'lungs', undefined, 'fillready')
  const nestChildTap = insideTap('vessels', 'lungs', undefined, 'airin')
  const parentTap = insideTap('vessels', 'lungs', undefined, 'inhalego')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'fillready' || sub === 'airin' || sub === 'cyclearm' || sub === 'inhalego' || sub === 'breathok' || sub === 'o2ready' || sub === 'gasready')
  useFrame(() => { root.current.visible = world.peel > 0.9988; mat.opacity = on ? 0.18 : 0.1; mat.emissiveIntensity = on ? 0.30 + life.breath * 0.1 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.534, 1.844, 0.314]}>
      <>
      <mesh scale={[0.00085,0.00016,0.00065]} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><boxGeometry args={[1,1,1]} /></mesh>
      <mesh position={[0.00028,0.00016,0]} scale={0.00016} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function AxonRunTrainRun() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#010c16', { emissiveIntensity: 0.24 }), [])
  const childTap = insideTap('ears', 'ears', undefined, 'axonrun')
  const nestChildTap = insideTap('ears', 'ears', undefined, 'hearready')
  const parentTap = insideTap('ears', 'ears', undefined, 'traingo')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'axonrun' || sub === 'hearready' || sub === 'hearok' || sub === 'traingo' || sub === 'nerveok' || sub === 'spikeok' || sub === 'burstok')
  useFrame(() => { root.current.visible = world.peel > 0.9999; mat.emissiveIntensity = on ? 0.34 + life.soundRipple * 0.1 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[-0.3015, 2.888, -0.0145]}>
      <>
      <mesh scale={[0.00085,0.00016,0.00016]} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><boxGeometry args={[1,1,1]} /></mesh>
      <mesh position={[0.00032,0,0]} scale={0.00015} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function BiteNextBiteCue() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('mouth', '#f59f00', { opacity: 0.08, transparent: true, depthWrite: false, emissiveIntensity: 0.16 }), [])
  const childTap = insideTap('mouth', 'mouth', undefined, 'bitenext')
  const nestChildTap = insideTap('mouth', 'mouth', undefined, 'chewnext')
  const parentTap = insideTap('mouth', 'mouth', undefined, 'surfaceok')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'bitenext' || sub === 'chewnext' || sub === 'mouthok' || sub === 'surfaceok' || sub === 'enamelgo' || sub === 'forceok' || sub === 'loadgo')
  useFrame(() => { root.current.visible = world.peel > 0.9997; mat.opacity = on ? 0.16 : 0.1; mat.emissiveIntensity = on ? 0.26 + life.chew * 0.08 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.096, 2.724, 0.518]}>
      <>
      <mesh scale={[0.0008,0.00016,0.0008]} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><cylinderGeometry args={[1,1,1,8]} /></mesh>
      <mesh position={[0.00022,0.00012,0]} scale={0.00014} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function MapDoneMapFinish() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#000000', { emissiveIntensity: 1.06 }), [])
  const childTap = insideTap('brain', 'brain', undefined, 'mapdone')
  const nestChildTap = insideTap('brain', 'brain', undefined, 'wheredone')
  const parentTap = insideTap('brain', 'brain', undefined, 'locgo')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'mapdone' || sub === 'wheredone' || sub === 'locok' || sub === 'locgo' || sub === 'audok' || sub === 'placego' || sub === 'spacego')
  useFrame(() => { root.current.visible = world.peel > 0.9999994; mat.emissiveIntensity = on ? 1.16 + 0 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.25, 2.816, -0.102]}>
      <>
      <mesh scale={[0.00075,0.00024,0.00075]} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><boxGeometry args={[1,1,1]} /></mesh>
      <mesh position={[0,-0.0003,0]} scale={0.00016} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><octahedronGeometry args={[1,0]} /></mesh>
    </>
    </group>
  )
}


function AirInAirInflow() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('vessels', '#5521ad', { opacity: 0.09, transparent: true, depthWrite: false, emissiveIntensity: 0.18 }), [])
  const childTap = insideTap('vessels', 'lungs', undefined, 'airin')
  const nestChildTap = insideTap('vessels', 'lungs', undefined, 'cyclearm')
  const parentTap = insideTap('vessels', 'lungs', undefined, 'fillready')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'airin' || sub === 'cyclearm' || sub === 'fillready' || sub === 'inhalego' || sub === 'breathok' || sub === 'o2ready')
  useFrame(() => { root.current.visible = world.peel > 0.999; mat.opacity = on ? 0.17 : 0.1; mat.emissiveIntensity = on ? 0.28 + life.breath * 0.1 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.536, 1.846, 0.316]}>
      {[0,1].map((i)=>(
        <mesh key={i} position={[i*0.00045-0.00022,0,0]} scale={0.00024} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
      ))}
    </group>
  )
}


function HearReadyHearArm() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#00080f', { emissiveIntensity: 0.22 }), [])
  const childTap = insideTap('ears', 'ears', undefined, 'hearready')
  const nestChildTap = insideTap('ears', 'ears', undefined, 'hearok')
  const parentTap = insideTap('ears', 'ears', undefined, 'axonrun')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'hearready' || sub === 'hearok' || sub === 'axonrun' || sub === 'traingo' || sub === 'nerveok' || sub === 'spikeok')
  useFrame(() => { root.current.visible = world.peel > 0.99992; mat.emissiveIntensity = on ? 0.32 + life.soundRipple * 0.1 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[-0.301, 2.889, -0.014]}>
      <>
      <mesh scale={[0.00018,0.00075,0.00018]} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><cylinderGeometry args={[1,1,1,5]} /></mesh>
      <mesh position={[0.0003,0,0]} scale={0.00014} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function ChewNextChewCue() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('mouth', '#e67700', { opacity: 0.08, transparent: true, depthWrite: false, emissiveIntensity: 0.14 }), [])
  const childTap = insideTap('mouth', 'mouth', undefined, 'chewnext')
  const nestChildTap = insideTap('mouth', 'mouth', undefined, 'mouthok')
  const parentTap = insideTap('mouth', 'mouth', undefined, 'bitenext')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'chewnext' || sub === 'mouthok' || sub === 'bitenext' || sub === 'surfaceok' || sub === 'enamelgo' || sub === 'forceok')
  useFrame(() => { root.current.visible = world.peel > 0.99975; mat.opacity = on ? 0.16 : 0.1; mat.emissiveIntensity = on ? 0.24 + life.chew * 0.08 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.097, 2.725, 0.52]}>
      <>
      <mesh scale={0.0005} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><torusGeometry args={[1,0.11,6,10]} /></mesh>
      <mesh position={[0.0002,0.00012,0]} scale={0.00013} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function WhereDoneWhereFinish() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#000000', { emissiveIntensity: 1.08 }), [])
  const childTap = insideTap('brain', 'brain', undefined, 'wheredone')
  const nestChildTap = insideTap('brain', 'brain', undefined, 'locok')
  const parentTap = insideTap('brain', 'brain', undefined, 'mapdone')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'wheredone' || sub === 'locok' || sub === 'mapdone' || sub === 'locgo' || sub === 'audok' || sub === 'placego')
  useFrame(() => { root.current.visible = world.peel > 0.9999996; mat.emissiveIntensity = on ? 1.18 + 0 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.255, 2.814, -0.104]}>
      <>
      <mesh scale={0.00065} material={mat} onClick={nestChildTap} onPointerOver={hover} onPointerOut={unhover}><coneGeometry args={[1,1.3,5]} /></mesh>
      <mesh position={[0,-0.00028,0]} scale={0.00015} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function CycleArmCycleArm() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('vessels', '#4c1d95', { opacity: 0.08, transparent: true, depthWrite: false, emissiveIntensity: 0.16 }), [])
  const childTap = insideTap('vessels', 'lungs', undefined, 'cyclearm')
  const parentTap = insideTap('vessels', 'lungs', undefined, 'airin')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'cyclearm' || sub === 'airin' || sub === 'fillready' || sub === 'inhalego' || sub === 'breathok')
  useFrame(() => { root.current.visible = world.peel > 0.9992; mat.opacity = on ? 0.16 : 0.1; mat.emissiveIntensity = on ? 0.26 + life.breath * 0.1 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.538, 1.848, 0.318]}>
      <>
      <mesh scale={[0.00075,0.00014,0.00055]} material={mat} onClick={childTap} onPointerOver={hover} onPointerOut={unhover}><boxGeometry args={[1,1,1]} /></mesh>
      <mesh position={[0.00026,0.00014,0]} scale={0.00014} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function HearOkHearClear() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#00050a', { emissiveIntensity: 0.2 }), [])
  const childTap = insideTap('ears', 'ears', undefined, 'hearok')
  const parentTap = insideTap('ears', 'ears', undefined, 'hearready')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'hearok' || sub === 'hearready' || sub === 'axonrun' || sub === 'traingo' || sub === 'nerveok')
  useFrame(() => { root.current.visible = world.peel > 0.99994; mat.emissiveIntensity = on ? 0.30 + life.soundRipple * 0.1 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[-0.3005, 2.89, -0.0135]}>
      <>
      <mesh scale={[0.0008,0.00014,0.00014]} material={mat} onClick={childTap} onPointerOver={hover} onPointerOut={unhover}><boxGeometry args={[1,1,1]} /></mesh>
      <mesh position={[0.00028,0,0]} scale={0.00013} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function MouthOkMouthClear() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('mouth', '#d9480f', { opacity: 0.07, transparent: true, depthWrite: false, emissiveIntensity: 0.12 }), [])
  const childTap = insideTap('mouth', 'mouth', undefined, 'mouthok')
  const parentTap = insideTap('mouth', 'mouth', undefined, 'chewnext')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'mouth' && (sub === 'mouthok' || sub === 'chewnext' || sub === 'bitenext' || sub === 'surfaceok' || sub === 'enamelgo')
  useFrame(() => { root.current.visible = world.peel > 0.9998; mat.opacity = on ? 0.15 : 0.1; mat.emissiveIntensity = on ? 0.22 + life.chew * 0.08 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.098, 2.726, 0.522]}>
      <>
      <mesh scale={[0.0007,0.00014,0.0007]} material={mat} onClick={childTap} onPointerOver={hover} onPointerOut={unhover}><cylinderGeometry args={[1,1,1,8]} /></mesh>
      <mesh position={[0.00018,0.0001,0]} scale={0.00012} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}


function LocOkLocClear() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('brain', '#000000', { emissiveIntensity: 1.1 }), [])
  const childTap = insideTap('brain', 'brain', undefined, 'locok')
  const parentTap = insideTap('brain', 'brain', undefined, 'wheredone')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'locok' || sub === 'wheredone' || sub === 'mapdone' || sub === 'locgo' || sub === 'audok')
  useFrame(() => { root.current.visible = world.peel > 0.9999998; mat.emissiveIntensity = on ? 1.20 + 0 : 0.14; mat.userData.mult = on ? 1 : 0.28 })
  return (
    <group ref={root} position={[0.26, 2.812, -0.106]}>
      <>
      <mesh scale={0.0006} material={mat} onClick={childTap} onPointerOver={hover} onPointerOut={unhover}><octahedronGeometry args={[1,0]} /></mesh>
      <mesh position={[0,-0.00026,0]} scale={0.00014} material={mat} onClick={parentTap} onPointerOver={hover} onPointerOut={unhover}><sphereGeometry args={[1,6,4]} /></mesh>
    </>
    </group>
  )
}

function CsfVentricularFloatBeads() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(
    () =>
      sysMat('brain', '#a5d8ff', {
        opacity: 0.35,
        transparent: true,
        depthWrite: false,
        emissiveIntensity: 0.38,
      }),
    [],
  )
  const csfTap = insideTap('brain', 'brain', undefined, 'csf')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'brain' && (sub === 'csf' || sub === 'fourthventricle' || sub === 'cisternamagna' || sub === 'magendie' || sub === 'aqueduct' || sub === 'meninges' || sub === 'brainstem')

  useFrame(() => {
    root.current.visible = world.peel > 0.42
    mat.opacity = on ? 0.42 : 0.18
    mat.emissiveIntensity = on ? 0.48 : 0.14
    mat.userData.mult = on ? 1 : 0.38
  })

  return (
    <group ref={root}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 1.4) * 0.02, 2.93 - i * 0.012, 0.03 - i * 0.008]}
          scale={0.01 - i * 0.001}
          material={mat}
          onClick={csfTap}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
      <CsfStemFloatLink />
    </group>
  )
}

export function HeadDepth() {
  return (
    <group>
      <HeadPortals />
      <NoseOlfactory />
      <NaresNostrilPair />
      <CribriformScentSieve />
      <EthmoidHoneycombNest />
      <FrontalSinusBrowVault />
      <MaxillarySinusCheekVault />
      <SphenoidSinusSkullCave />
      <SellaTurcicaSaddlePit />
      <NasalSeptumPlate />
      <VomerSeptumKeelPlate />
      <NasalTurbinateScrolls />
      <SinusPockets />
      <UvulaBellMesh />
      <AdenoidNasalGuardNest />
      <MiddleEarBones />
      <TympanicCavityAirBox />
      <MalleusHammerBead />
      <IncusAnvilLinkBead />
      <StapesStirrupTap />
      <RoundWindowVentMembrane />
      <OvalWindowStapesTap />
      <StapediusSnapClamp />
      <TensorTympaniDrumTug />
      <MastoidHoneycombBumps />
      <ChordaTympaniTasteString />
      <CochleaSpiralNest />
      <CochlearHairCellComb />
      <OrganOfCortiPianoStrip />
      <StriaVascularisIonRail />
      <EndolymphSpiralBath />
      <PerilymphBonyBath />
      <CochleaAudioZapLink />
      <EarCanalTubes />
      <PinnaAuricleCurlNest />
      <TragusFlapHinge />
      <TympanicMembraneShimmer />
      <CerumenWaxGuardBeads />
      <FaceTouchSpots />
      <EnamelTonsilNest />
      <LacrimalGlandNest />
      <NasolacrimalDuctSip />
      <TearBeads />
      <EpiglottisFlapNest />
      <VestibuleOtolithNest />
      <OtolithCrystalGritNest />
      <SemicircularCanalLoopArcs />
      <AmpullaCanalSwellBulb />
      <CupulaCanalFlagTuft />
      <UtricleTiltPouch />
      <SacculeLiftPouch />
      <SalivaryGlandBeads />
      <ParotidCheekSquirtNest />
      <SubmandibularJawDripNest />
      <SublingualFloorBeadNest />
      <ScleraWhiteRing />
      <CiliaryAqueousCrown />
      <AqueousChamberDrip />
      <SchlemmDrainRing />
      <LimbusCorneaRimSeam />
      <ZonuleLensSuspenderWeb />
      <ConjunctivaClearVeilSheath />
      <CaruncleInnerTearBead />
      <OpticDiscBlindSpotHub />
      <IrisRingDonut />
      <VitreousGelGlobe />
      <ChoroidVeinCoatLayer />
      <MaculaRetinaDisc />
      <RpePigmentShieldLayer />
      <FoveaRetinaPin />
      <CerebellumHeadPortalMesh />
      <BuccinatorCheekBand />
      <TemporalisTempleFan />
      <MasseterBiteBlock />
      <ScmNeckCordMesh />
      <ZygomaticCheekBridgeNest />
      <TastePalateSwallowNest />
      <OculomotorOrbitRingHub />
      <TrochlearTiltZipHub />
      <AbducensSideSteerZip />
      <FacialSmileArcHub />
      <ThalamusSwitchboardHub />
      <CarotidNeckTubes />
      <CircleWillisBrainRing />
      <JugularNeckTubes />
      <LarynxVoiceRingNest />
      <VocalFoldsFoldHum />
      <EustachianVentTubes />
      <MeibomianLashBeads />
      <HypoglossalTongueRootHub />
      <JawHingeNest />
      <TmjHingeSlipDisc />
      <HyoidUNeckFloat />
      <TrigeminalForkHub />
      <CranialStemHub />
      <VagusWanderCordHub />
      <GlossopharyngealThroatForkHub />
      <AccessoryShrugZipHub />
      <BrainstemTrunkHub />
      <PonsBridgePad />
      <MedullaBreathKnob />
      <CorpusCallosumBridgeBand />
      <OlfactoryTractHighway />
      <OlfactoryBulbSparkNest />
      <ForamenMagnumNeckDoor />
      <HypothalamusThermoKnob />
      <PinealNightBead />
      <DuraMaterToughWrap />
      <ArachnoidWebVeil />
      <PiaMaterClingFilm />
      <MeningesBrainWrapShell />
      <CsfVentricularFloatBeads />
      <CerebralAqueductMidPipe />
      <FourthVentricleHindBath />
      <DentinIvoryCore />
      <PulpNerveGlow />
      <CementumRootCoat />
      <TectorialMembraneGelRoof />
      <BronchiolesTwigBreeze />
      <AlveolarDuctFan />
      <SurfactantSoapFilm />
      <Type1GasWallSheets />
      <BloodAirThinCross />
      <EndotheliumVesselSkin />
      <BasementGlueSheet />
      <PericyteCapWrap />
      <TightJuncSealBeads />
      <ClaudinZipperProtein />
      <OccludinSealPartner />
      <Zo1ScaffoldRing />
      <ActinCablesCellRopes />
      <VinculinAnchorPlaques />
      <TalinIntegrinBridge />
      <IntegrinMembraneClasp />
      <CollagenBasementMesh />
      <LamininAdhesiveSheet />
      <NidogenCrosslinkPins />
      <PerlecanSugarBrush />
      <HeparanSulfateChains />
      <SulfationChargeBeads />
      <FgfBindDockPods />
      <FgfrAntennaBuds />
      <RasMapkCascadeSparks />
      <ErkNuclearRunBeads />
      <CrebGeneSwitchPads />
      <FosImmediateGeneBurst />
      <JunPartnerGeneBeads />
      <Ap1TranscriptionDimer />
      <TxnProgramGeneRibbon />
      <MatrixGeneCollagenCue />
      <CollagenSynthesisLoom />
      <FiberAssembleLattice />
      <CrosslinkPinLattice />
      <BasementSheetWeave />
      <SheetSealEpiPads />
      <SealClampEpiRings />
      <EdgeGlueSealBeads />
      <RimWeldBarrierSeam />
      <SeamCureBarrierFilm />
      <FlexSkinBreathFilm />
      <GasPassBarrierLane />
      <O2LaneExchangePath />
      <TransferOkBarrierDone />
      <CrossCheckGasVerify />
      <BarrierOkSealPass />
      <ExchangeFixGasSteady />
      <AirBloodFixBarrierSeal />
      <PlaneLockBarrierPin />
      <GasReadyFlowArm />
      <O2ReadyOxygenArm />
      <BreathOkCycleClear />
      <InhaleGoInhaleCue />
      <FillReadyFillArm />
      <AirInAirInflow />
      <CycleArmCycleArm />
      <MacrophageDustEaters />
      <Type2SoapMakers />
      <LamellarSoapVaults />
      <CristaAmpullarisCrest />
      <BasilarWaveFloor />
      <HelicotremaTipVent />
      <ScalaMediaDuctRibbon />
      <ReissnerRoofSkin />
      <SpiralGanglionNerveHub />
      <ModiolusBonyCore />
      <InnerHairSignalRow />
      <OuterHairAmpRow />
      <StereociliaTipHairs />
      <TipLinksZipper />
      <MetChannelGatePore />
      <KEntryIonRush />
      <HcDepolVoltageRise />
      <RibbonSynapseDock />
      <GlutVesicleCloud />
      <AmpaCatchPads />
      <NmdaSlowPads />
      <CaCurrentRushSparks />
      <AuditoryNerveSpikeArc />
      <CochlearNucleusRelay />
      <BushyCellTimingPods />
      <EndbulbOfHeldCup />
      <ActiveZoneReleasePads />
      <SnareFusionTwists />
      <SynaptotagminCaSensor />
      <ComplexinClampBand />
      <Munc18PrimeChaperone />
      <Munc13PrimingFinger />
      <Snap25SnareHelix />
      <VampVesicleHelix />
      <FusionPoreRing />
      <GlutamateEffluxSpray />
      <SpilloverCleftMist />
      <ExtrasynapticCatchPads />
      <NmdaExtraSlowPads />
      <ExtraCaSparkMist />
      <PlasticTuneGainKnob />
      <GainSetDialBead />
      <EndbulbGainMeter />
      <SpikeAmpBarBeads />
      <BushyDriveSparks />
      <TimingPushPulse />
      <CoincideLockGate />
      <BeatSnapTimingClick />
      <ZeroLatTimingNull />
      <PhaseFitAlignBeads />
      <SyncPadBeatPad />
      <LatLockTimingSeal />
      <HoldLatLatencyClamp />
      <BeatSafeTimingGuard />
      <TimingOkBeatClear />
      <CoincOkWindowPass />
      <FireGoSpikeLaunch />
      <BurstOkSpikeClear />
      <SpikeOkNerveReady />
      <NerveOkAxonClear />
      <TrainGoSpikeTrain />
      <AxonRunTrainRun />
      <HearReadyHearArm />
      <HearOkHearClear />
      <PeriodontalRootHammock />
      <ChoroidPlexusFountain />
      <LensCapsuleClearBag />
      <FalxCerebriMidSail />
      <TentoriumShelfTent />
      <SagittalSinusMidVein />
      <ArachnoidGranDrainBuds />
      <MidbrainTopStem />
      <ColliculusGazeHill />
      <InColliculusSoundHill />
      <LemniscusSoundHighway />
      <LlNucleiRelayBeads />
      <IldMapSideMap />
      <ItdMapTimingMap />
      <DelayLineLagLadder />
      <CoincidenceDetectorBeads />
      <MsoPlaceCodePad />
      <LsoLevelMapPad />
      <SocOliveComplexHub />
      <TrapezoidBodyCrossPath />
      <MntbCalyxNest />
      <GlycineInhibitSpray />
      <GlycineReceptorGates />
      <GephyrinScaffoldLattice />
      <ChlorideInfluxSparks />
      <Kcc2ChloridePump />
      <Nkcc1ChlorideImporter />
      <EclEquilibriumGlow />
      <ShuntInhibitionVeil />
      <IldHushLevelPad />
      <SideBiasLevelTilt />
      <SpaceCodePlaceMap />
      <WhereCueSpaceBeacon />
      <AuditorySpaceField />
      <LocationMapGrid />
      <HemifieldSidePanel />
      <LateralityChooser />
      <SideSelectArrow />
      <WhereLockBeacon />
      <PlaceLockPin />
      <MapAnchorStub />
      <GridStakePeg />
      <PlacePegGridPin />
      <CellFixMapBolt />
      <CellSealMapCap />
      <MapCellPlaceBox />
      <WhereCellSpaceTag />
      <NameTagWhereLabel />
      <WhereTagSideMark />
      <SideOkLateralityClear />
      <WhereOkSpaceClear />
      <MapReadyGridArm />
      <SpaceGoMapCue />
      <PlaceGoWhereCue />
      <AudOkSpaceDone />
      <LocGoLocationCue />
      <MapDoneMapFinish />
      <WhereDoneWhereFinish />
      <LocOkLocClear />
      <NigraDopamineBand />
      <RedNucleusCrawlHub />
      <MagendieMidExit />
      <LuschkaSideExit />
      <CisternaMagnaHindPool />
      <DentinalTubePaths />
      <OdontoblastDentinMakers />
      <PredentinSoftFront />
      <MineralFrontHardBand />
      <HapCrystalGrit />
      <FluorapatFCrystal />
      <ReminRebuildGlaze />
      <SalivaMineralMist />
      <EnamelPellicleFilm />
      <DentalPlaqueBiofilmMat />
      <PlaqueAcidEtchMist />
      <WhiteSpotLesionPatch />
      <EnamelPoreNanogaps />
      <PoreFluidLeachMist />
      <CalciumIonSparks />
      <PhosphateIonPairs />
      <ApatiteSeedCrystal />
      <CrystalLatticeStack />
      <FluorapatiteFinishCap />
      <Caf2FluorideReservoir />
      <FluorideReleaseMist />
      <AcidBufferHalo />
      <PhGuardSurfaceShield />
      <ReminLockCrystalSeal />
      <ChalkHealRebuildGlaze />
      <EnamelShineGlossFilm />
      <HardFaceEnamelCap />
      <AcidResistShell />
      <FluorArmorCoat />
      <PlaqueBlockBarrier />
      <SugarGuardFilm />
      <MealGuardCanopy />
      <BiteGuardRim />
      <ChewShieldCap />
      <GrindPadWearPlate />
      <ForceFaceLoadCap />
      <BiteBraceLoadRing />
      <AxisRingBiteGuide />
      <BiteAxisForceLine />
      <HoldFaceEnamelGrip />
      <GripSetContactLock />
      <EnamelOkSurfaceReady />
      <BiteOkChewReady />
      <ChewOkCycleGo />
      <ChewRunCycleSpin />
      <LoadGoForceCue />
      <ForceOkLoadClear />
      <EnamelGoSurfaceGo />
      <SurfaceOkSurfaceClear />
      <BiteNextBiteCue />
      <ChewNextChewCue />
      <MouthOkMouthClear />
      <OpticNerveCablePair />
      <OpticChiasmHub />
    </group>
  )
}