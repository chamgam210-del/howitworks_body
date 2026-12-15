import { create } from 'zustand'
import { useStore, type Part } from '../store'

export type Stage =
  | 'chest'
  | 'heart'
  | 'head'
  | 'eye'
  | 'ear'
  | 'canal'
  | 'eardrum'
  | 'ossicles'
  | 'cochlea'
  | 'nerve'
  | 'tummy'
  | 'arm'

export interface StageInfo {
  title: string
  crumb: string
  emoji: string
  fact: string
  prompt: string
  part: Part
  next?: { stage: Stage; label: string }
}

export const STAGES: Record<Stage, StageInfo> = {
  chest: {
    title: 'Chest cutaway',
    crumb: 'Chest',
    emoji: '🫁',
    fact: 'Your ribs make a bony cage that keeps your lungs and heart safe.',
    prompt: 'Tap the heart to see inside!',
    part: 'heart',
    next: { stage: 'heart', label: 'Explore the heart' },
  },
  heart: {
    title: 'Inside the heart',
    crumb: 'Heart',
    emoji: '❤️',
    fact: 'Four rooms and four little doors (valves). Blue blood goes to the lungs, red blood goes to your body.',
    prompt: 'Watch the arrows follow the blood.',
    part: 'heart',
  },
  head: {
    title: "Milo's head",
    crumb: 'Head',
    emoji: '🧒',
    fact: 'This is the same boy. His hair, face, and ears stay his — a little window shows the bright inside.',
    prompt: 'Tap ear, eyes, nose, or mouth.',
    part: 'brain',
  },
  eye: {
    title: 'Inside the eye',
    crumb: 'Eye',
    emoji: '👁️',
    fact: 'Light goes through the cornea and lens, then lands on the retina at the back.',
    prompt: 'Pull it apart to see each piece!',
    part: 'eye',
  },
  ear: {
    title: 'How hearing works',
    crumb: 'Ear',
    emoji: '👂',
    fact: 'Your ear hears, and it helps you balance. A ripple comes in, wobbles the eardrum, and the hammer, anvil, and stirrup pass that wobble on. The snail turns it into a signal your brain can use.',
    prompt: 'Watch the ripple. Then tap a part.',
    part: 'ears',
  },
  canal: {
    title: 'Ear canal',
    crumb: 'Canal',
    emoji: '👂',
    fact: 'This little tunnel carries the ripple of sound all the way to the eardrum.',
    prompt: 'Watch the ripple slide through.',
    part: 'ears',
  },
  eardrum: {
    title: 'Eardrum',
    crumb: 'Eardrum',
    emoji: '🥁',
    fact: 'Sound hits this thin skin and it wobbles. On the inside, the hammer starts to move with it.',
    prompt: 'Watch the skin wobble.',
    part: 'ears',
  },
  ossicles: {
    title: 'Three tiny bones',
    crumb: 'Three bones',
    emoji: '🦴',
    fact: 'The hammer, the anvil, and the stirrup are the tiniest bones you have. They rock together and pass the wobble along.',
    prompt: 'Watch them rock.',
    part: 'ears',
  },
  cochlea: {
    title: 'Cochlea',
    crumb: 'Cochlea',
    emoji: '🐌',
    fact: 'Inside this snail, the wobble becomes a wave. Tiny hairs feel the wave and turn it into a signal.',
    prompt: 'Watch the ripple curl through.',
    part: 'ears',
  },
  nerve: {
    title: 'Hearing nerve',
    crumb: 'Hearing nerve',
    emoji: '⚡',
    fact: 'The hearing nerve carries the signal to your brain. Your brain says, hey, I hear that!',
    prompt: 'Watch the signal zip along.',
    part: 'ears',
  },
  tummy: {
    title: 'Tummy cutaway',
    crumb: 'Tummy',
    emoji: '🍎',
    fact: 'Food goes down to your stomach, then winds through long, squishy intestines.',
    prompt: 'Follow the food dots!',
    part: 'tummy',
  },
  arm: {
    title: 'Arm cutaway',
    crumb: 'Arm',
    emoji: '💪',
    fact: 'Muscles pull on bones to move your arm. Blood vessels bring them energy.',
    prompt: 'Watch the biceps squeeze!',
    part: 'arm',
  },
}

interface ZoomState {
  path: Stage[]
  exploded: boolean
  open: (path: Stage[]) => void
  into: (s: Stage) => void
  back: () => void
  jump: (depth: number) => void
  toggleExploded: () => void
}

function markVisited(stage: Stage) {
  const p = STAGES[stage].part
  useStore.setState((s) => (s.visited.includes(p) ? {} : { visited: [...s.visited, p] }))
}

export const useZoom = create<ZoomState>((set, get) => ({
  path: [],
  exploded: false,
  open: (path) => {
    path.forEach(markVisited)
    set({ path, exploded: false })
  },
  into: (s) => {
    markVisited(s)
    set({ path: [...get().path, s], exploded: false })
  },
  back: () => set({ path: get().path.slice(0, -1), exploded: false }),
  jump: (depth) => set({ path: get().path.slice(0, depth), exploded: false }),
  toggleExploded: () => set({ exploded: !get().exploded }),
}))

if (import.meta.env.DEV) (window as any).__zoom = useZoom

/** Where a body tap on a part lands in the cutaway explorer (null = legacy focus view). */
export function zoomPathFor(part: Part): Stage[] | null {
  switch (part) {
    case 'heart':
      return ['chest', 'heart']
    case 'lungs':
      return ['chest']
    case 'brain':
      return ['head']
    case 'eye':
    case 'ears':
      return ['head']
    case 'tummy':
      return ['tummy']
    case 'arm':
      return ['arm']
    default:
      return null
  }
}

const BUILT = new Set<Stage>([
  'chest', 'heart', 'head', 'eye', 'ear', 'canal', 'eardrum', 'ossicles', 'cochlea', 'nerve', 'tummy', 'arm',
])
export const isBuilt = (s: Stage) => BUILT.has(s)

/** Longest leading run of stages that actually have a model. */
export function builtPrefix(path: Stage[]): Stage[] {
  const out: Stage[] = []
  for (const s of path) {
    if (!BUILT.has(s)) break
    out.push(s)
  }
  return out
}

/**
 * Parts that belong in the cutaway explorer.
 * A tap on these never falls through to the legacy pin flood, even if a
 * deeper stage is not built yet (we open the built prefix, or swallow the tap).
 */
const NO_LEGACY = new Set<Part>(['brain', 'ears', 'tummy', 'eye', 'heart', 'lungs', 'arm'])

export function openZoomFor(part: Part): boolean {
  const path = zoomPathFor(part)
  if (!path) return false
  const prefix = builtPrefix(path)
  if (prefix.length) {
    useZoom.getState().open(prefix)
    return true
  }
  return NO_LEGACY.has(part)
}
