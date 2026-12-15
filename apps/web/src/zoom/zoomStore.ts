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
    fact: 'Sound slips into the ear canal, wiggles the eardrum, and three tiny bones pass the wiggle to a snail-shaped cochlea. The cochlea turns it into a message the hearing nerve carries to the brain.',
    prompt: 'Watch the sound travel in, then tap a part.',
    part: 'ears',
  },
  canal: {
    title: 'Ear canal',
    crumb: 'Canal',
    emoji: '👂',
    fact: 'The canal is a short tunnel. It guides sound from the outside air to the eardrum.',
    prompt: 'Watch the sound dots slide in.',
    part: 'ears',
  },
  eardrum: {
    title: 'Eardrum',
    crumb: 'Eardrum',
    emoji: '🥁',
    fact: 'The eardrum is a thin skin stretched tight. When sound hits it, it wobbles like a tiny drum.',
    prompt: 'Watch it wobble.',
    part: 'ears',
  },
  ossicles: {
    title: 'Three tiny bones',
    crumb: 'Three bones',
    emoji: '🦴',
    fact: 'These three bones — hammer, anvil, and stirrup — pass the wobble from the eardrum to the inner ear.',
    prompt: 'Watch them rock together.',
    part: 'ears',
  },
  cochlea: {
    title: 'Cochlea',
    crumb: 'Cochlea',
    emoji: '🐌',
    fact: 'The cochlea is a snail of liquid. The wobble becomes a wave, and tiny hairs inside turn that wave into a nerve signal.',
    prompt: 'Watch the wave curl through the snail.',
    part: 'ears',
  },
  nerve: {
    title: 'Hearing nerve',
    crumb: 'Hearing nerve',
    emoji: '⚡',
    fact: 'The hearing nerve carries the sound message from the cochlea up to the brain, and that is how you hear.',
    prompt: 'Watch the message zip along.',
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
