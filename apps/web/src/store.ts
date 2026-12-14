import { create } from 'zustand'
import { world } from './materials'

export type Part = 'body' | 'arm' | 'eye' | 'heart' | 'lungs' | 'brain' | 'tummy'

export const TOUR: Part[] = ['heart', 'lungs', 'brain', 'eye', 'arm', 'tummy']

interface State {
  welcome: boolean
  startPlay: () => void
  visited: Part[]
  ending: boolean
  setEnding: (e: boolean) => void
  rest: () => void
  nextPart: () => Part | null
  part: Part
  sub: string | null
  inside: boolean
  peelTarget: number
  setPeel: (v: number) => void
  side: 1 | -1
  excite: boolean
  flash: boolean
  sound: boolean
  toggleSound: () => void
  toggleFlash: () => void
  reading: boolean
  focusPart: (p: Part, side?: 1 | -1) => void
  setSub: (s: string | null) => void
  back: () => void
  toggleInside: () => void
  toggleExcite: () => void
  setReading: (r: boolean) => void
}

const skipWelcome = navigator.webdriver && !location.search.includes('welcome=1')

export const useStore = create<State>((set, get) => ({
  welcome: !skipWelcome,
  startPlay: () => set({ welcome: false }),
  visited: [],
  ending: false,
  setEnding: (ending) => set({ ending }),
  rest: () => { world.peel = 0; set({ ending: false, excite: false, part: 'body', sub: null, inside: false, peelTarget: 0 }) },
  nextPart: () => {
    const { visited, part } = get()
    const todo = TOUR.filter((p) => p !== part && !visited.includes(p))
    if (!todo.length) return null
    const i = TOUR.indexOf(part)
    return todo.find((p) => TOUR.indexOf(p) > i) ?? todo[0]
  },
  part: 'body',
  sub: null,
  inside: false,
  peelTarget: 0,
  setPeel: (v) => set({ peelTarget: v, inside: v > 0.5 }),
  side: 1,
  excite: false,
  flash: false,
  sound: false,
  toggleSound: () => set((s) => ({ sound: !s.sound })),
  toggleFlash: () => set((s) => ({ flash: !s.flash })),
  reading: false,
  focusPart: (part, side) => {
    const { visited, ending } = get()
    if (part === 'body') {
      const done = visited.length >= 3 && !(window as any).__endingShown
      if (done) (window as any).__endingShown = true
      set({ part, sub: null, side: side ?? get().side, ending: done ? true : ending })
    } else {
      set({ part, sub: null, side: side ?? get().side, inside: true, peelTarget: 1, visited: visited.includes(part) ? visited : [...visited, part] })
    }
  },
  setSub: (sub) => set({ sub }),
  back: () => {
    const { part, sub } = get()
    if (sub) set({ sub: null })
    else if (part !== 'body') get().focusPart('body')
  },
  toggleInside: () => set((s) => ({ inside: s.peelTarget < 0.5, peelTarget: s.peelTarget < 0.5 ? 1 : 0 })),
  toggleExcite: () => set((s) => ({ excite: !s.excite })),
  setReading: (reading) => set({ reading }),
}))
;(window as any).__store = useStore
