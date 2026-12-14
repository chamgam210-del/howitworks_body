import { create } from 'zustand'
import { PARTS } from './data'
import { world } from './materials'

export type Part = 'body' | 'arm' | 'eye' | 'ears' | 'mouth' | 'skin' | 'heart' | 'blood' | 'lungs' | 'brain' | 'nerves' | 'hormones' | 'muscles' | 'tummy' | 'bones' | 'kidneys'

export const TOUR: Part[] = ['heart', 'blood', 'lungs', 'brain', 'nerves', 'eye', 'ears', 'mouth', 'arm', 'muscles', 'bones', 'tummy', 'kidneys', 'hormones', 'skin']

interface State {
  welcome: boolean
  startPlay: () => void
  handoff: string | null
  peeked: boolean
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
  handoff: null,
  peeked: false,
  visited: [],
  ending: false,
  setEnding: (ending) => set({ ending }),
  rest: () => { world.peel = 0; set({ ending: false, excite: false, part: 'body', sub: null, inside: false, peelTarget: 0, handoff: null }) },
  nextPart: () => {
    const { visited, part } = get()
    if (part === 'heart' && !visited.includes('lungs')) return 'lungs'
    if (part === 'lungs' && !visited.includes('heart')) return 'heart'
    const todo = TOUR.filter((p) => p !== part && !visited.includes(p))
    if (!todo.length) return null
    const i = TOUR.indexOf(part)
    return todo.find((p) => TOUR.indexOf(p) > i) ?? todo[0]
  },
  part: 'body',
  sub: null,
  inside: false,
  peelTarget: 0,
  setPeel: (v) => {
    const peeked = get().peeked || v > 0.45
    const handoff = !get().peeked && v > 0.45 ? 'Nice! Tap a glowing dot on my body.' : get().handoff
    set({ peelTarget: v, inside: v > 0.5, peeked, handoff })
  },
  side: 1,
  excite: false,
  flash: false,
  sound: false,
  toggleSound: () =>
    set((s) => {
      const sound = !s.sound
      const handoff = sound
        ? '🔔 Lub-dub on Heart → Valves; eardrums on Ears → Eardrum; yellow cochlea stem to brain when Sounds is on.'
        : s.handoff
      return { sound, handoff }
    }),
  toggleFlash: () => set((s) => ({ flash: !s.flash })),
  reading: false,
  focusPart: (part, side) => {
    const { visited, ending } = get()
    if (part === 'body') {
      const done = visited.length >= 3 && !(window as any).__endingShown
      if (done) (window as any).__endingShown = true
      const next = get().nextPart()
      const handoff =
        done || ending
          ? null
          : next && visited.length > 0
            ? `Back on the outside — try ${next} next, or tap Next inside a part!`
            : null
      set({ part, sub: null, side: side ?? get().side, ending: done ? true : ending, handoff })
    } else {
      const first = !visited.includes(part)
      const tourIdx = TOUR.indexOf(part)
      const handoff = first
        ? `${tourIdx === 0 ? 'Great start — ' : 'Nice! '}Let's explore your ${part === 'eye' ? 'eyes' : part === 'ears' ? 'ears' : part}! ${PARTS[part].emoji}`
        : null
      set({
        part,
        sub: null,
        side: side ?? get().side,
        inside: true,
        peelTarget: 1,
        visited: visited.includes(part) ? visited : [...visited, part],
        handoff,
        peeked: true,
      })
    }
  },
  setSub: (sub) => {
    const common: Record<string, string> = {
      cornea: '💎 **Flashlight** — white glare zips dome → pupil while iris pins down.',
      pupil: '⚫ Stress Jump! dilates — HUD puff **dilate · sprint** with Hormones → Adrenal.',
      lens: '🔍 **Cornea** sends steady arcs through the lens — Flashlight still sharpens rays.',
      nephron: '🔬 Nephrons are tiny filter coils — peek inside kidneys to see the glomerulus glow.',
      hemispheres: '🌓 Pink and blue halves are our cartoon split — real brains are diverse; watch them glow when this chip is open.',
      cerebellum: '🎳 Purple ear-loop preview — open Ears → Semicircular canals in sync.',
      retina: '🎞️ Optic gold forks Brain → Two halves — Memory lobe steady arc too.',
      melanin: '☀️ Golden vitamin arc to Hormones → Thyroid — steady without Jump!.',
    }
    const byPart: Record<string, Record<string, string>> = {
      tummy: {
        gut: '🌀 Green squeeze meets Blood → Veins blue return — Tummy coil peristalsis highway.',
        stomach: '🍊 Bolus mixer + yellow **Bile** duct preview from gall sac.',
        bile: '💛 Yellow meets gold enzymes on Tummy → Pancreas duodenum duct.',
        pancreas: '🍬 Bile & gallbladder yellow drips link into enzyme duct — fat + chemistry.',
        liver: '🫀 Bile factory — open Bile to see yellow drips from the gallbladder.',
      },
      brain: {
        balance: '⚖️ Canal wobble + **Cerebellum** chip — purple bridge from Ears → Semicircular canals.',
        memory: '🧠 Gold sight arc splits Brain → Two halves pink/blue — Eye → Retina steady.',
        cerebellum: '🎳 Purple reflex arc toward Nerves → Reflex — canal wobble from Ears → Semicircular canals.',
        hemispheres: '🌓 Yellow stem from Ears → Cochlea forks pink/blue — Retina arc too.',
        zaps: '⚡ Matched spark trains on Brain → Two halves — Nerves → Action potentials stem too.',
      },
      hormones: {
        pituitary: '🎛️ ADH to kidneys + slow sky-blue growth zips to Bones → Joints.',
        messengers: '💌 Tummy → Pancreas steady insulin pulses — Jump! still speeds fleet.',
        adrenal: '🔥 Jump! — cyan airway streaks widen bronchi; Lungs → Airways preview.',
        stress: '🔥 HUD climb — Muscles → Cardiac surges red with ventricle Jump!.',
        thyroid: '🦋 Metabolic HUD tint — Heart → Two loops + Blood → Cells factory rhythm.',
      },
      nerves: {
        myelin: '🧈 White rings — Bones → Spine vertebrae glow shares yellow zips.',
        spinal: '🪜 Reflex arc shares canal — Bones → Spine vertebrae glow.',
        reflex: '🦵 Gold arc up canal — Brain → Cerebellum coaches the shortcut loop.',
        signals: '⚡ Brain → Neurons adds stem zips down the cord — Heart → Pacemaker too.',
      },
      arm: {
        bones: '🦴 Elbow hinge glows gold — skeletal muscle lights up, same as Muscles → Skeletal.',
        nerves: '⚡ Jump! — faster nerve zips + same reflex arc as Nerves → Reflex.',
        muscles: '💪 Jump! — brighter gold arc to Brain → Memory in one practice beat.',
        blood: '🔴 Jump! — red surge links Blood → Arteries into this limb.',
      },
      heart: {
        pacemaker: '💛 Gold zips reach Ventricles — Ears → Eardrum wiggles same beat, Sounds off.',
        ventricles: '💪 Pacemaker spark lands on walls; Blood → Arteries surges each squeeze.',
        atria: '🫁 Dual arcs: blue toward lungs + pink return on inhale with Lung loop.',
        valves: '🚪 Dub flaps bridge Heart → Two loops blue pulmonary leg on inhale.',
        vessels: '🔴 Aortic pulses link Blood → Arteries — same red highway leaving the heart.',
        circulation: '🔁 Two-loop HUD + thyroid metabolic tint — ribs widen air path.',
      },
      blood: {
        lymph: '💧 Green drain highway — Kidneys → Filtration glomerulus filter preview.',
        capillaries: '🕸️ Jump! — green waste zips race mesh → Kidneys → Nephron.',
        arteries: '🔴 Aortic root syncs Heart → Ventricles — Jump! squeezes harder.',
        platelets: '🩹 Amber femur trail from Bones → Marrow — docks Filtration knob.',
        cells: '💌 HUD puff **marrow factory** — Jump! **factory surge** with Marrow chip.',
        veins: '⬅️ Blue reclaim meets Kidneys → Nephron / Filtration capillary mesh.',
        pulmonary: '🫁 Pink return + HUD **two loops** puff with Heart → Two loops.',
      },
      ears: {
        drum: '🥁 SA gold traces lub-dub — Heart → Pacemaker or Valves, Sounds off.',
        cochlea: '🐚 Yellow stem splits Brain → Two halves — Sounds on speeds pink/blue.',
        balance: '⚖️ Canal sway + yellow↔purple cochlea link — same inner ear bundle.',
        brain: '🧠 Nerve VIII — open Cochlea for spiral glow + dual yellow pulses.',
      },
      lungs: {
        airways: '🌬️ Cyan bronchi link Heart → Two loops / Blood → Lung loop on breath.',
        sacs: '🫧 Steady O₂ wall motes + Blood → Lung loop ring — Jump! races both.',
        diaphragm: '⬇️ Pink belly+dome pulses lock to breath — Muscles → Smooth syncs without Jump!.',
      },
      kidneys: {
        adh: '🏜️ HUD **conserve** / **hold** + heart ring — Bladder % dims while reclaiming.',
        nephron: '🔬 Blue tubule reclaim + heart HUD ring — pair Kidneys → ADH & water.',
        filter: '🔬 Blood → Platelets amber docks glomerulus — then open Nephron coil.',
        bladder: '🎈 HUD puff **% full** — ADH & water tells you **hold** when swollen.',
        out: '🚽 HUD **drain · %** puff while ureter pulses — Bladder balloon falls.',
      },
      muscles: {
        smooth: '🌊 Belly band ripples with Lungs → Diaphragm on every inhale — Jump! optional.',
        cardiac: '❤️ Hormones → Stress Jump! — red surge matches ventricle squeeze.',
        skeletal: '🦴 Lever tissue — open Arm → Bones and bend to see biceps/triceps glow with the hinge.',
      },
      mouth: {
        chew: '🍊 Orange bolus chains into green peristalsis on Tummy → Intestines.',
        teeth: '🦷 Enamel glow + pink iodine trail — Hormones → Thyroid butterfly lights.',
        saliva: '💧 HUD **dry · conserve** pairs Kidneys → ADH & water reclaim.',
      },
      bones: {
        skull: '💀 Helmet zaps mirror Brain → Neurons stem through the bone shell.',
        joints: '🫧 Sky-blue growth pulses from Hormones → Pituitary — cartilage cartoon.',
        marrow: '🩸 HUD **marrow factory** — Blood → Platelets amber highway out.',
        spine: '🪜 Yellow zips inside stack — Nerves → Spinal cord preview.',
        ribs: '🫁 Sternum arc meets Heart → Two loops pulmonary tint on breath.',
        legs: '🦵 Knee sway — Jump! pumps Blood → Veins blue return highway.',
      },
      skin: {
        defense: '🛡️ Steady green arc from Blood → Lymph or Platelets — Jump! optional chase.',
        sweat: '💦 HUD puff **budget** or **cool** on Jump! — other side Kidneys → ADH.',
        touch: '✋ Dermis hotspots — white streak toward Nerves → Myelin on the cord.',
      },
    }
    set((s) => {
      const tip = sub && (byPart[s.part]?.[sub] ?? common[sub])
      return { sub, handoff: tip ?? s.handoff }
    })
  },
  back: () => {
    const { part, sub } = get()
    if (sub) set({ sub: null })
    else if (part !== 'body') get().focusPart('body')
  },
  toggleInside: () =>
    set((s) => {
      const open = s.peelTarget < 0.5
      return {
        inside: open,
        peelTarget: open ? 1 : 0,
        peeked: s.peeked || open,
        handoff: !s.peeked && open ? 'Nice! Tap a glowing dot on my body.' : s.handoff,
      }
    }),
  toggleExcite: () => set((s) => ({ excite: !s.excite })),
  setReading: (reading) => set({ reading }),
}))
;(window as any).__store = useStore
