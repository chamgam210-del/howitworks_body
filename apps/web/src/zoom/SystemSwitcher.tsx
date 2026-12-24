import { Icon } from '../ui/Icon'
import { useZoom, type Stage } from './zoomStore'

const systems = [
  ['insideBody', 'inside', 'Organs'],
  ['skeleton', 'skeleton', 'Skeleton'],
  ['circulation', 'circulation', 'Blood flow'],
  ['muscular', 'arm', 'Muscles'],
  ['nervous', 'brain', 'Nerves'],
] as const
type BodyMap = typeof systems[number][0]
export const isMap = (s: Stage): s is BodyMap => systems.some(([id]) => id === s)

export function SystemSwitcher({ stage }: { stage: BodyMap }) {
  const guiding = useZoom(s => !!s.tour)
  const open = useZoom(s => s.open)
  if (guiding) return null
  return <div className="body-maps" role="group" aria-label="Body systems">
    {systems.map(([id,icon,label]) =>
      <button key={id} aria-pressed={stage === id} onClick={() => {
        if (id !== stage) open(id === 'insideBody' ? [id] : ['insideBody',id])
      }}>
        <Icon name={icon} size={22}/>{label}
      </button>
    )}
  </div>
}
