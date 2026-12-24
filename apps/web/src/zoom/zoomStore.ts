import clues from './clues.json'
import { create } from 'zustand'
import { useStore, type FeedFood, type Part } from '../store'
import { breathSound, lubDub, playExample } from '../audio'
import { pauseSpeaking, stopSpeaking, useVoice } from '../narration'
import { pathTo, STAGES, TOURS, type TourId, type Stage } from './explorer'

export { STAGES, type Stage } from './explorer'

type Tour = { id: TourId; index: number; paused: boolean; origin: Stage[] }

export type MapRound = { system: keyof typeof clues; index: number; attempts: number; solved: boolean }

interface ZoomState {
  round: MapRound | null
  find: (system: keyof typeof clues, index?: number) => void
  hint: () => void
  finish: () => void
  path: Stage[]
  painted: boolean
  tour: Tour | null
  food: FeedFood
  open: (path: Stage[]) => void
  into: (s: Stage) => void
  back: () => void
  jump: (depth: number) => void
  startTour: (id: TourId, food?: FeedFood) => void
  stepTour: (delta: number) => void
  pauseTour: (paused: boolean) => void
  stopTour: () => void
  // Tapping an experiment replays the local animation without leaving the layer.
  action: number
  tryIt: () => void
}

function markVisited(stage: Stage) {
  const p = STAGES[stage].part
  const st = useStore.getState()
  if (!st.visited.includes(p)) useStore.setState({ visited: [...st.visited, p] })
}

export const useZoom = create<ZoomState>((set, get) => {
  const show = (path: Stage[], tour: Tour | null = null) => {
    stopSpeaking()
    document.body.style.cursor = ''
    delete document.body.dataset.pointing
    if (path.length) markVisited(path[path.length - 1])
    set({ path, tour, round: null, action: 0, painted: get().path.length > 0 && get().painted })
  }
  const showStep = (tour: Tour) => show(pathTo(TOURS[tour.id].steps[tour.index]), tour)
  return {
    round: null,
    find(system, index=0) {
      if (get().path.at(-1) !== system || get().tour || !clues[system][index]) return
      set({round: {system,index,attempts:0,solved:false}})
    },
    hint() {
      const round=get().round
      if (round && !round.solved) set({round:{...round,attempts:round.attempts+1}})
    },
    finish: () => set({round:null}),
    path: [],
    painted: false,
    tour: null,
    food: 'apple',
    action: 0,
    tryIt: () => {
      const { tour, path, action } = get()
      const stage = path.at(-1)
      if (!stage || tour?.paused || (tour && stage !== 'hand')) return
      set({ action: action + 1 })
      if (useVoice.getState().muted) return
      if (stage === 'heart') lubDub()
      if (stage === 'ear' || stage === 'eardrum' || stage === 'canal' || stage === 'ossicles') playExample('bell')
      if (stage === 'cochlea') playExample(action % 2 === 0 ? 'high' : 'low')
      if (['lungs', 'ribs', 'breathe', 'airway', 'diaphragm', 'airSacs'].includes(stage)) breathSound(action % 2 === 0)
    },
    open: path => show(path),
    into: s => {
      const round=get().round
      if (round) {
        if (round.solved) return
        const correct = clues[round.system][round.index].target === s
        if (correct) set({round:{...round,solved:true}})
        else get().hint()
        return
      }
      if (get().path.at(-1) !== s) show([...get().path, s])
    },
    back: () => get().round ? get().finish() : show(get().path.slice(0, -1)),
    jump: depth => show(get().path.slice(0, depth)),
    startTour: (id, food = get().food) => {
      const origin = get().tour?.origin ?? get().path
      set({ food })
      showStep({ id, index: 0, paused: false, origin })
    },
    stepTour: delta => {
      const tour = get().tour
      if (!tour) return
      const index = tour.index + delta
      if (index < 0) return
      if (index >= TOURS[tour.id].steps.length) return get().stopTour()
      showStep({ ...tour, index, paused: false })
    },
    pauseTour: paused => {
      const tour = get().tour
      if (!tour) return
      pauseSpeaking(paused)
      set({ tour: { ...tour, paused } })
    },
    stopTour: () => {
      const tour = get().tour
      if (tour) show(tour.origin)
    },
  }
})

if (import.meta.env.DEV) (window as any).__zoom = useZoom

export function zoomPathFor(part: Part): Stage[] | null {
  switch (part) {
    case 'heart':
    case 'lungs':
      return ['chest']
    case 'brain':
    case 'eye':
    case 'ears':
    case 'mouth':
      return ['head']
    case 'tummy':
    case 'arm':
      return [part]
    default:
      return null
  }
}

export function openZoomFor(part: Part): boolean {
  const path = zoomPathFor(part)
  if (!path) return false
  useZoom.getState().open(path)
  return true
}
