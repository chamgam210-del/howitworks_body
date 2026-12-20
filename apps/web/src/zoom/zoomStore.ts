import { create } from 'zustand'
import { useStore, type Part } from '../store'

export type Stage =
  | 'chest'
  | 'breathe'
  | 'ribs'
  | 'lungs'
  | 'heart'
  | 'head'
  | 'eye'
  | 'sight'
  | 'cornea'
  | 'iris'
  | 'lens'
  | 'retina'
  | 'optic'
  | 'nose'
  | 'sniff'
  | 'holes'
  | 'passage'
  | 'smell'
  | 'scent'
  | 'mouth'
  | 'chew'
  | 'teeth'
  | 'tongue'
  | 'spit'
  | 'swallow'
  | 'ear'
  | 'canal'
  | 'eardrum'
  | 'ossicles'
  | 'cochlea'
  | 'nerve'
  | 'tummy'
  | 'arm'
  | 'legs'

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
    title: 'Your chest',
    crumb: 'Chest',
    emoji: '🫁',
    fact: 'Your chest is in charge of breathing and of your heartbeat. It starts when you breathe in. The ribs lift. The lungs fill with air. The heart pumps the blood around.',
    prompt: 'Tap the heart, or look inside.',
    part: 'heart',
  },
  breathe: {
    title: 'How breathing and the heartbeat work',
    crumb: 'Inside',
    emoji: '🫁',
    fact: 'It starts when you breathe in. The ribs lift. The lungs fill with air. The heart pumps the blood around.',
    prompt: 'Watch the air. Then tap a part.',
    part: 'lungs',
  },
  ribs: {
    title: 'The ribs',
    crumb: 'The ribs',
    emoji: '🫁',
    fact: 'The ribs lift when you breathe in, and they come back down when you breathe out.',
    prompt: 'Watch the ribs around the lungs.',
    part: 'lungs',
  },
  lungs: {
    title: 'The lungs',
    crumb: 'The lungs',
    emoji: '🫁',
    fact: 'The lungs fill with air, then they let it out.',
    prompt: 'Watch the lungs fill.',
    part: 'lungs',
  },
  heart: {
    title: 'The heart',
    crumb: 'Heart',
    emoji: '❤️',
    fact: 'The heart pumps the blood. Blue blood goes to the lungs. Red blood goes out to your body.',
    prompt: 'Watch the blood move through the rooms.',
    part: 'heart',
  },
  head: {
    title: "Milo's head",
    crumb: 'Head',
    emoji: '🧒',
    fact: 'This is the same boy. His hair, eyes, nose, mouth, and ears stay his. A little window shows the bright brain inside.',
    prompt: 'Watch him blink. Tap ear, eyes, nose, or mouth.',
    part: 'brain',
  },
  eye: {
    title: 'Your eye',
    crumb: 'Eye',
    emoji: '👁️',
    fact: 'Your eyes are in charge of seeing. It starts when light comes in. The clear window lets the light through. The color makes the hole bigger or smaller. The lens aims the light. The back of the eye turns it into a signal. The nerve carries the signal to the brain.',
    prompt: 'Tap the color, or look inside.',
    part: 'eye',
  },
  sight: {
    title: 'How seeing works',
    crumb: 'Inside',
    emoji: '👁️',
    fact: 'It starts when light comes in. The clear window lets the light through. The color makes the hole bigger or smaller. The lens aims the light. The back of the eye turns it into a signal. The nerve carries the signal to the brain.',
    prompt: 'Watch the light. Then tap a part.',
    part: 'eye',
  },
  cornea: {
    title: 'Clear window',
    crumb: 'Clear window',
    emoji: '👁️',
    fact: 'It starts when light comes in. This clear window lets the light through.',
    prompt: 'Watch the light come in.',
    part: 'eye',
  },
  iris: {
    title: 'The color',
    crumb: 'The color',
    emoji: '👁️',
    fact: 'The color makes the hole bigger or smaller.',
    prompt: 'Watch the hole change.',
    part: 'eye',
  },
  lens: {
    title: 'Lens',
    crumb: 'Lens',
    emoji: '👁️',
    fact: 'The lens aims the light at the back of the eye.',
    prompt: 'Watch the light go through.',
    part: 'eye',
  },
  retina: {
    title: 'The back of the eye',
    crumb: 'The back',
    emoji: '👁️',
    fact: 'The back of the eye turns the light into a signal.',
    prompt: 'Watch the light land.',
    part: 'eye',
  },
  optic: {
    title: 'Seeing nerve',
    crumb: 'Seeing nerve',
    emoji: '⚡',
    fact: 'The nerve carries the signal to the brain.',
    prompt: 'Watch the zap go to the brain.',
    part: 'eye',
  },
  nose: {
    title: 'Your nose',
    crumb: 'Nose',
    emoji: '👃',
    fact: 'Your nose is in charge of smelling and of breathing. It starts when air comes in. The two holes let the air in. The passage warms it. The smell patch turns it into a signal. The nerve carries the signal to the brain.',
    prompt: 'Tap the holes, or look inside.',
    part: 'lungs',
  },
  sniff: {
    title: 'How smelling works',
    crumb: 'Inside',
    emoji: '👃',
    fact: 'It starts when air comes in. The two holes let the air in. The passage warms it. The smell patch turns it into a signal. The nerve carries the signal to the brain.',
    prompt: 'Watch the air. Then tap a part.',
    part: 'lungs',
  },
  holes: {
    title: 'The holes',
    crumb: 'The holes',
    emoji: '👃',
    fact: 'It starts when air comes in. The two holes let the air in.',
    prompt: 'Watch the air come in.',
    part: 'lungs',
  },
  passage: {
    title: 'The passage',
    crumb: 'The passage',
    emoji: '👃',
    fact: 'The passage warms the air on the way in.',
    prompt: 'Watch the air go through.',
    part: 'lungs',
  },
  smell: {
    title: 'Smell patch',
    crumb: 'Smell patch',
    emoji: '👃',
    fact: 'The smell patch turns the air into a signal.',
    prompt: 'Watch the air reach the patch.',
    part: 'lungs',
  },
  scent: {
    title: 'Smell nerve',
    crumb: 'Smell nerve',
    emoji: '⚡',
    fact: 'The nerve carries the signal to the brain.',
    prompt: 'Watch the zap go to the brain.',
    part: 'lungs',
  },
  mouth: {
    title: 'Your mouth',
    crumb: 'Mouth',
    emoji: '👄',
    fact: 'Your mouth is in charge of tasting and of chewing. It starts when food comes in. The teeth chew it. The tongue tastes it and moves it. Spit makes it soft. Then you swallow, and it goes down.',
    prompt: 'Tap the teeth, or look inside.',
    part: 'mouth',
  },
  chew: {
    title: 'How tasting and chewing work',
    crumb: 'Inside',
    emoji: '👄',
    fact: 'It starts when food comes in. The teeth chew it. The tongue tastes it and moves it. Spit makes it soft. Then you swallow, and it goes down.',
    prompt: 'Watch the bite. Then tap a part.',
    part: 'mouth',
  },
  teeth: {
    title: 'The teeth',
    crumb: 'The teeth',
    emoji: '👄',
    fact: 'It starts when food comes in. The teeth chew it up.',
    prompt: 'Watch the teeth chew.',
    part: 'mouth',
  },
  tongue: {
    title: 'The tongue',
    crumb: 'The tongue',
    emoji: '👄',
    fact: 'The tongue tastes the food and moves it around.',
    prompt: 'Watch the tongue move the bite.',
    part: 'mouth',
  },
  spit: {
    title: 'Spit',
    crumb: 'Spit',
    emoji: '👄',
    fact: 'Spit makes the food soft so you can swallow.',
    prompt: 'Watch the spit on the tongue.',
    part: 'mouth',
  },
  swallow: {
    title: 'Swallow',
    crumb: 'Swallow',
    emoji: '👄',
    fact: 'You swallow, and the food goes down.',
    prompt: 'Watch the bite go down.',
    part: 'mouth',
  },
  ear: {
    title: 'How hearing works',
    crumb: 'Ear',
    emoji: '👂',
    fact: 'Your ear is in charge of hearing and of balance. It starts when sound comes in. The eardrum wobbles. The hammer, anvil, and stirrup pass that wobble on. The snail turns it into a signal. The nerve carries the signal to the brain.',
    prompt: 'Watch the sound wave. Then tap a part.',
    part: 'ears',
  },
  canal: {
    title: 'Ear canal',
    crumb: 'Canal',
    emoji: '👂',
    fact: 'It starts when sound comes in. This tunnel carries the sound wave to the eardrum.',
    prompt: 'Watch the sound wave come in.',
    part: 'ears',
  },
  eardrum: {
    title: 'Eardrum',
    crumb: 'Eardrum',
    emoji: '🥁',
    fact: 'The eardrum wobbles when the sound wave hits it.',
    prompt: 'Watch it wobble.',
    part: 'ears',
  },
  ossicles: {
    title: 'Three tiny bones',
    crumb: 'Three bones',
    emoji: '🦴',
    fact: 'The hammer, the anvil, and the stirrup pass that wobble on.',
    prompt: 'Watch them pass the wobble on.',
    part: 'ears',
  },
  cochlea: {
    title: 'Cochlea',
    crumb: 'Cochlea',
    emoji: '🐌',
    fact: 'The snail turns the wobble into a signal.',
    prompt: 'Watch the snail make a signal.',
    part: 'ears',
  },
  nerve: {
    title: 'Hearing nerve',
    crumb: 'Hearing nerve',
    emoji: '⚡',
    fact: 'The nerve carries the signal to the brain.',
    prompt: 'Watch the zap go to the brain.',
    part: 'ears',
  },
  tummy: {
    title: 'Tummy cutaway',
    crumb: 'Tummy',
    emoji: '🍎',
    fact: 'Food slides down the food pipe into your stomach. Then it winds through long, squishy intestines.',
    prompt: 'Watch the food go through!',
    part: 'tummy',
  },
  arm: {
    title: 'Arm cutaway',
    crumb: 'Arm',
    emoji: '💪',
    fact: 'Your muscle squeezes and pulls the bone, so your arm can bend. Blood brings the muscle energy, and a nerve tells it when to squeeze.',
    prompt: 'Watch the muscle squeeze!',
    part: 'arm',
  },
  legs: {
    title: 'Your legs and feet',
    crumb: 'Legs',
    emoji: '🦵',
    fact: 'Your legs hold you up and help you walk, run, and jump. Your feet keep you steady on the ground.',
    prompt: 'Tap a leg or a foot.',
    part: 'bones',
  },
}

interface ZoomState {
  path: Stage[]
  exploded: boolean
  /** The zoom canvas has drawn its first frame; until then the body stays on screen underneath. */
  painted: boolean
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
  painted: false,
  open: (path) => {
    path.forEach(markVisited)
    set({ path, exploded: false, ...(get().path.length ? {} : { painted: false }) })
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
      return ['chest']
    case 'lungs':
      return ['chest']
    case 'brain':
      return ['head']
    case 'eye':
      return ['head', 'eye']
    case 'ears':
      return ['head', 'ear']
    case 'mouth':
      return ['head', 'mouth']
    case 'tummy':
      return ['tummy']
    case 'arm':
      return ['arm']
    default:
      return null
  }
}

const BUILT = new Set<Stage>([
  'chest', 'breathe', 'ribs', 'lungs', 'heart', 'head', 'eye', 'sight', 'cornea', 'iris', 'lens', 'retina', 'optic', 'nose', 'sniff', 'holes', 'passage', 'smell', 'scent', 'mouth', 'chew', 'teeth', 'tongue', 'spit', 'swallow', 'ear', 'canal', 'eardrum', 'ossicles', 'cochlea', 'nerve',   'tummy', 'arm', 'legs',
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
const NO_LEGACY = new Set<Part>(['brain', 'ears', 'tummy', 'eye', 'heart', 'lungs', 'arm', 'mouth'])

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
