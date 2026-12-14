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
      cornea: '💎 Cornea glows here — try **Pupil & iris** + Flashlight to see the pupil pin down.',
      pupil: '⚫ Flashlight shrinks the pupil — Jump! on Hormones → Stress dilates both eyes.',
      lens: '🔍 Press **Flashlight** — lens flattens while yellow rays brighten (accommodation).',
      nephron: '🔬 Nephrons are tiny filter coils — peek inside kidneys to see the glomerulus glow.',
      hemispheres: '🌓 Pink and blue halves are our cartoon split — real brains are diverse; watch them glow when this chip is open.',
      cerebellum: '🎳 Purple ear-loop preview — open Ears → Semicircular canals in sync.',
      retina: '🎞️ Optic nerve zips to Brain → Memory — Jump! races visual learning.',
      melanin: '☀️ Melanin granules pulse when this chip is open — they soak UV like tiny sun shields.',
    }
    const byPart: Record<string, Record<string, string>> = {
      tummy: {
        gut: '🌀 Peristalsis wave is strongest here — preview on Stomach too.',
        stomach: '🍊 Bolus + pale blue saliva motes from Mouth → Saliva.',
        pancreas: '🍬 Steady gold bridge to Hormones → Chemical signals — Jump! sugar rush optional.',
        liver: '🫀 Bile factory — open Bile to see yellow drips from the gallbladder.',
        bile: '🟡 Yellow bile from Liver — storage squirt on this chip.',
      },
      brain: {
        balance: '⚖️ Canal wobble + **Cerebellum** chip — purple bridge from Ears → Semicircular canals.',
        memory: '🧠 Gold spark + Eye → Retina optic zips when either chip is open.',
        cerebellum: '🎳 Ear canal sway in sync — open Ears → Semicircular canals.',
        hemispheres: '🌓 Pink/blue split — Bones → Skull helmet pulses link inward.',
        zaps: '⚡ Yellow arcs in the skull sync with Nerves → Action potentials down the cord.',
      },
      hormones: {
        pituitary: '🎛️ Blue ADH loop to Kidneys → ADH & water — steady zips without Jump!.',
        messengers: '💌 Tummy → Pancreas steady insulin pulses — Jump! still speeds fleet.',
        adrenal: '🔥 Jump! — purple blood motes plus purple→yellow arc up the cord (Nerves → Action potentials).',
        stress: '🔥 Jump! — HUD beats+breaths climb; pink heart/lung motes even on Heart/Lungs tours.',
        thyroid: '🦋 Iodine from food — faint pink trail from Mouth → Teeth lights the gland.',
      },
      nerves: {
        myelin: '🧈 White rings on the cord — Skin → Touch lights dermis spots + sensory zips.',
        reflex: '🦵 Arm nerves flash faster on Jump! — open Arm → Nerves or Muscles on the limb.',
        signals: '⚡ Spinal highway zips match Brain → Neurons and Heart → Pacemaker sparks.',
      },
      arm: {
        bones: '🦴 Elbow hinge glows gold — skeletal muscle lights up, same as Muscles → Skeletal.',
        nerves: '⚡ Jump! — faster nerve zips + same reflex arc as Nerves → Reflex.',
        muscles: '💪 Flex or Jump! — biceps bunch and gold motes streak toward Brain → Memory.',
        blood: '🔴 Jump! — red surge links Blood → Arteries into this limb.',
      },
      heart: {
        pacemaker: '💛 SA node gold sparks match Nerves → Action potentials — Jump! speeds the flash.',
        valves: '🚪 Lub-dub — cream pulses reach Ears → Eardrum with Sounds **off**.',
        vessels: '🔴 Aortic pulses link Blood → Arteries — same red highway leaving the heart.',
        circulation: '🔁 Blue lung loop + Lungs → Alveoli gas rings glow steady — no Jump! needed.',
        ventricles: '💪 Ventricle walls = cardiac muscle — pink bridge syncs with Muscles → Cardiac.',
        atria: '🫁 Upper chambers fill before each beat — pink motes link Blood → Lung loop return.',
      },
      blood: {
        lymph: '💧 Green highway toward Skin → Immune patrol nodes — steady preview.',
        capillaries: '🕸️ Steady pink link to Kidneys → Nephron / Filtration glomerulus.',
        arteries: '🔴 Red pulses bridge Heart → Vessels — Jump! syncs Arm → Blood supply too.',
        platelets: '🩹 Jump! germ chase — syncs Skin → Immune patrol + amber platelet motes.',
        cells: '💌 Gold hormones in plasma — Jump! with Bones → Marrow races red cell birth.',
        veins: '⬅️ Blue return — Bones → Legs knee pump + Jump! surges leg muscle bands.',
        pulmonary: '🫁 Gas swap links Lungs → Alveoli — Jump! races cyan/amber motes on both chips.',
      },
      ears: {
        drum: '🥁 Wiggles with Heart → Valves — cream pulses work with Sounds **off**.',
        cochlea: '🐚 Yellow stem to brain — steady without Sounds; Brain → Memory previews too.',
        balance: '⚖️ Purple bridge to Brain → Balance or **Cerebellum** — canal loops sway steady.',
        brain: '🧠 Nerve VIII — open Cochlea for spiral glow + dual yellow pulses.',
      },
      lungs: {
        airways: '🌬️ Bronchi fork + faint trail from Mouth → Chew at the throat.',
        sacs: '🫧 Capillary rings sync Heart → Two loops pulmonary cells — Jump! races gas motes.',
        diaphragm: '⬇️ Cream pulses link Bones → Rib cage — Jump! boosts inhale with smooth belly.',
      },
      kidneys: {
        adh: '🏜️ Pituitary fires ADH — open Hormones → Pituitary for mission control zips.',
        filter: '🔬 Glomerulus taps capillaries — faint mesh preview on Blood → Capillaries.',
        nephron: '🔬 Glomerulus knob — Blood → Capillaries mesh preview (steady, no Jump!).',
        filter: '🔬 Same mesh bridge — open Nephron for the purple coil close-up.',
        bladder: '🎈 Swell animation + pink drain link — open Urethra for the exit tube.',
        out: '🚽 Drain pulses — balloon on Bladder chip stays bright in sync.',
      },
      muscles: {
        smooth: '🌊 Belly band + Lungs → Diaphragm — Jump! boosts the pink pulse link.',
        cardiac: '❤️ Same tissue as Heart → Ventricles — watch pink pulses bridge when either chip is open.',
        skeletal: '🦴 Lever tissue — open Arm → Bones and bend to see biceps/triceps glow with the hinge.',
      },
      mouth: {
        chew: '🍊 Bolus down + cyan airway preview — open Lungs → Airways for the full breeze.',
        teeth: '🦷 Enamel + iodine trail preview — open Hormones → Thyroid for the butterfly gland.',
        saliva: '💧 Cyan trail eases stomach acid — open Tummy → Stomach.',
      },
      bones: {
        skull: '💀 Cartoon X-ray — Brain → Two halves tints inside the helmet.',
        joints: '🫧 Teal beads = synovial fluid at hips, shoulders, and knees — compare the Arm elbow hinge too.',
        marrow: '🩸 Jump! races newborn cells — pairs Blood → Cells & plasma (no lungs chip).',
        ribs: '🫁 Rib cage lifts on inhale — cream link to Lungs → Diaphragm.',
        legs: '🦵 Knee sway — Jump! pumps Blood → Veins blue return highway.',
      },
      skin: {
        defense: '🛡️ Blood → Lymph green highway to nodes — Jump! syncs platelet chase.',
        sweat: '💦 Jump! heats beads — ADH reclaim on Kidneys slows the drip.',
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
