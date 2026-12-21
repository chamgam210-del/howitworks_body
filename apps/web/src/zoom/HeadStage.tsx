import { life } from '../life'
import { Pin } from './kit'
import { Milo } from '../scene/Milo'
import { HEAD_Y, type Feature } from './LivingFace'
import type { Stage } from './zoomStore'

export function HeadStage({ onPart }: { onPart: (s: Stage) => void }) {
  const pick = (s: Feature | null) => {
    if (s) onPart(s)
    else life.reactAt = life.t
  }
  return (
    <group position={[0, -HEAD_Y - 0.016, 0]}>
      <Milo onFace={pick}>
        <Pin at={[-0.18, 0.013, 0.233]} label="Eyes" side="left" tone="orange" railY={0.38} onTap={() => pick('eye')} />
        <Pin at={[0.345, -0.038, 0.032]} label="Ear" side="right" tone="orange" railY={0.51} onTap={() => pick('ear')} />
        <Pin at={[-0.038, -0.085, 0.302]} label="Nose" side="left" tone="teal" railY={0.53} onTap={() => pick('nose')} />
        <Pin at={[-0.077, -0.165, 0.245]} label="Mouth" side="left" tone="teal" railY={0.68} onTap={() => pick('mouth')} />
        <Pin at={[0.228, 0.238, 0.16]} label="Brain" side="right" tone="teal" railY={0.22} onTap={() => pick('brain')} />
      </Milo>
    </group>
  )
}

const inside = {
  eye: { next: 'sight', piece: 'iris', label: 'Iris', at: [-0.139, -0.018, 0.292] },
  mouth: { next: 'chew', piece: 'teeth', label: 'Teeth', at: [-0.05, -0.16, 0.254] },
  nose: { next: 'sniff', piece: 'holes', label: 'Nostrils', at: [-0.032, -0.092, 0.315] },
} as const

export function FaceDetail({ part, onPart }: { part: keyof typeof inside; onPart: (s: Stage) => void }) {
  const { next, piece, label, at } = inside[part]
  return (
    <group position={[0, -HEAD_Y - 0.016, 0]}>
      <Milo onTap={() => onPart(next)}>
        <Pin at={[...at]} label={label} side="left" tone="teal" railY={0.39} onTap={() => onPart(piece)} />
        <Pin at={[part === 'eye' ? 0.16 : at[0] + 0.069, at[1] - 0.034, at[2]]} label="Look inside" side="right" tone="orange" railY={0.64} onTap={() => onPart(next)} />
      </Milo>
    </group>
  )
}
