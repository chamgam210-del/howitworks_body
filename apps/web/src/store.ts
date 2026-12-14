import { create } from 'zustand'

export type Part = 'body' | 'arm' | 'eye' | 'heart' | 'lungs' | 'brain' | 'tummy'

interface State {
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

export const useStore = create<State>((set, get) => ({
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
  focusPart: (part, side) => set(part === 'body' ? { part, sub: null, side: side ?? get().side } : { part, sub: null, side: side ?? get().side, inside: true, peelTarget: 1 }),
  setSub: (sub) => set({ sub }),
  back: () => {
    const { part, sub } = get()
    if (sub) set({ sub: null })
    else if (part !== 'body') set({ part: 'body' })
  },
  toggleInside: () => set((s) => ({ inside: s.peelTarget < 0.5, peelTarget: s.peelTarget < 0.5 ? 1 : 0 })),
  toggleExcite: () => set((s) => ({ excite: !s.excite })),
  setReading: (reading) => set({ reading }),
}))
;(window as any).__store = useStore
