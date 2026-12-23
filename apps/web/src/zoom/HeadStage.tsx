import { SnackIntro } from './Food'
import { life } from '../life'
import { Pin } from './kit'
import { Milo } from '../scene/Milo'
import { HEAD_Y, noseTip, nostril, type Feature } from './LivingFace'
import { useZoom, type Stage } from './zoomStore'

export function HeadStage({ onPart }: { onPart: (s: Stage) => void }) {
  const pick = (s: Feature | null) => {
    if (s) onPart(s)
    else life.reactAt = life.t
  }
  return (
    <group position={[0, -HEAD_Y - 0.016, 0]}>
      <Milo onFace={pick}>
        <Pin at={[-0.14, 0.164, 0.245]} label="Hair" side="left" railY={0.12} onTap={() => pick('hair')} />
        <Pin at={[-0.18, 0.013, 0.233]} label="Eyes" side="left" tone="orange" railY={0.38} onTap={() => pick('eye')} />
        <Pin at={[0.345, -0.038, 0.032]} label="Ear" side="right" tone="orange" railY={0.51} onTap={() => pick('ear')} />
        <Pin at={noseTip} label="Nose" side="left" tone="teal" railY={0.53} onTap={() => pick('nose')} />
        <Pin at={[-0.077, -0.165, 0.245]} label="Mouth" side="left" tone="teal" railY={0.68} onTap={() => pick('mouth')} />
        <Pin at={[0.228, 0.238, 0.16]} label="Brain" side="right" tone="teal" railY={0.22} onTap={() => pick('brain')} />
      </Milo>
    </group>
  )
}

const inside = { eye: 'sight', mouth: 'chew', nose: 'sniff' } as const

export function FaceDetail({ part, onPart }: { part: keyof typeof inside | 'eyebrow'; onPart: (s: Stage) => void }) {
  const feeding = useZoom(s => part === 'mouth' && s.tour?.id === 'feed')
  if (feeding) return <>
    <group position={[0, -HEAD_Y - 0.016, 0]}>
      <Milo onFace={() => { life.reactAt = life.t }}/>
    </group>
    <SnackIntro/>
  </>
  const pick = (feature: Feature | null) => {
    if (!feature) {
      life.reactAt = life.t
      return
    }
    if (feature === part) {
      if (part === 'eyebrow') return useZoom.getState().tryIt()
      return onPart(inside[part])
    }
    const { path, open } = useZoom.getState()
    open([...path.slice(0, -1), feature])
  }
  return (
    <group position={[0, -HEAD_Y - 0.016, 0]}>
      <Milo onFace={pick} teeth={part === 'mouth' ? () => onPart('teeth') : undefined} iris={part === 'eye' ? () => onPart('iris') : undefined}>
        <Pin at={[0.155, 0.156, 0.267]} label="Hair" side="right" railY={0.12} onTap={() => pick('hair')} />
        {part !== 'eye' && <Pin at={[-0.153, -0.019, 0.26]} label="Eyes" side="left" railY={0.38} onTap={() => pick('eye')} />}
        <Pin at={[0.327, -0.046, 0.039]} label="Ear" side="right" railY={part === 'eye' ? 0.6 : 0.34} onTap={() => pick('ear')} />
        {part === 'nose' ? <>
          <Pin at={nostril} label="Nostrils" side="left" railY={0.6} onTap={() => onPart('holes')} />
          <Pin at={noseTip} label="Look inside" side="right" tone="orange" railY={0.52} onTap={() => onPart('sniff')} />
        </> : <Pin at={noseTip} label="Nose" side="left" tone="orange" railY={0.61} onTap={() => pick('nose')} />}
        {part === 'mouth' ? <>
          <Pin at={[0.048, -0.173, 0.251]} label="Look inside" side="right" tone="orange" railY={0.75} onTap={() => onPart('chew')} />
        </> : <Pin at={[0.05, -0.168, 0.254]} label="Mouth" side="right" tone="red" railY={0.81} onTap={() => pick('mouth')} />}
      </Milo>
    </group>
  )
}
