import { create } from 'zustand'
import { useStore, type Part } from '../store'

export type Stage = 'chest' | 'heart' | 'head' | 'eye' | 'ear' | 'tummy' | 'arm'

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
    title: 'Head cutaway',
    crumb: 'Head',
    emoji: '🧠',
    fact: 'Your brain is the boss. Nerves carry messages from your eyes and ears to it.',
    prompt: 'Tap the eye or the ear to zoom in!',
    part: 'brain',
    next: { stage: 'eye', label: 'Explore the eye' },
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
    title: 'Inside the ear',
    crumb: 'Ear',
    emoji: '👂',
    fact: 'Sound wiggles your eardrum, three tiny bones pass it on, and the snail-shaped cochlea turns it into nerve messages.',
    prompt: 'Watch the sound waves travel in.',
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
      return ['head', 'eye']
    case 'ears':
      return ['head', 'ear']
    case 'tummy':
      return ['tummy']
    case 'arm':
      return ['arm']
    default:
      return null
  }
}

const BUILT = new Set<Stage>(['chest', 'heart', 'head', 'eye', 'ear', 'tummy', 'arm'])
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
