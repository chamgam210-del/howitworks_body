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
      pupil: '⚫ Flashlight mirrors **Cornea** — same white streaks through the clear dome.',
      lens: '🔍 **Cornea** sends steady arcs through the lens — Flashlight still sharpens rays.',
      nephron: '🔬 Nephrons are tiny filter coils — peek inside kidneys to see the glomerulus glow.',
      hemispheres: '🌓 Pink and blue halves are our cartoon split — real brains are diverse; watch them glow when this chip is open.',
      cerebellum: '🎳 Purple ear-loop preview — open Ears → Semicircular canals in sync.',
      retina: '🎞️ Steady gold highway to Brain → Memory — Jump! still speeds sight zips.',
      melanin: '☀️ Golden vitamin arc to Hormones → Thyroid — steady without Jump!.',
    }
    const byPart: Record<string, Record<string, string>> = {
      tummy: {
        gut: '🌀 Green peristalsis chains from Mouth → Chew/Teeth — orange bolus into the coil.',
        stomach: '🍊 Bolus mixer + yellow **Bile** duct preview from gall sac.',
        bile: '💛 Yellow meets gold enzymes on Tummy → Pancreas duodenum duct.',
        pancreas: '🍬 Bile & gallbladder yellow drips link into enzyme duct — fat + chemistry.',
        liver: '🫀 Bile factory — open Bile to see yellow drips from the gallbladder.',
      },
      brain: {
        balance: '⚖️ Canal wobble + **Cerebellum** chip — purple bridge from Ears → Semicircular canals.',
        memory: '🧠 Steady optic arc from Eye → Retina — Bones → Skull wraps same spark.',
        cerebellum: '🎳 Ear canal sway in sync — open Ears → Semicircular canals.',
        hemispheres: '🌓 Pink/blue split — Bones → Skull helmet pulses link inward.',
        zaps: '⚡ Yellow arcs in the skull sync with Nerves → Action potentials down the cord.',
      },
      hormones: {
        pituitary: '🎛️ ADH to kidneys + slow sky-blue growth zips to Bones → Joints.',
        messengers: '💌 Tummy → Pancreas steady insulin pulses — Jump! still speeds fleet.',
        adrenal: '🔥 Jump! — cyan airway streaks widen bronchi; Lungs → Airways preview.',
        stress: '🔥 HUD climb + Heart → Pacemaker SA gold doubles on same Jump!.',
        thyroid: '🦋 Iodine from Teeth + golden sun arc from Skin → Melanin.',
      },
      nerves: {
        myelin: '🧈 White rings — Bones → Spine vertebrae glow shares yellow zips.',
        spinal: '🪜 Cord inside vertebrae — Bones → Spine steady preview.',
        reflex: '🦵 Arm nerves flash faster on Jump! — open Arm → Nerves or Muscles on the limb.',
        signals: '⚡ Gold SA sparkles preview on Heart → Pacemaker — steady without Jump!.',
      },
      arm: {
        bones: '🦴 Elbow hinge glows gold — skeletal muscle lights up, same as Muscles → Skeletal.',
        nerves: '⚡ Jump! — faster nerve zips + same reflex arc as Nerves → Reflex.',
        muscles: '💪 Flex or Jump! — biceps bunch and gold motes streak toward Brain → Memory.',
        blood: '🔴 Jump! — red surge links Blood → Arteries into this limb.',
      },
      heart: {
        pacemaker: '💛 SA gold — Nerves → Action potentials previews same path steady.',
        atria: '🫁 Pink return bridge speeds on **inhale** — Blood → Lung loop pairs.',
        valves: '🚪 Lub-dub — cream pulses reach Ears → Eardrum with Sounds **off**.',
        vessels: '🔴 Aortic pulses link Blood → Arteries — same red highway leaving the heart.',
        circulation: '🔁 Blue lung loop + Lungs → Alveoli gas rings glow steady — no Jump! needed.',
        ventricles: '💪 Ventricle walls = cardiac muscle — pink bridge syncs with Muscles → Cardiac.',
      },
      blood: {
        lymph: '💧 Steady patrol arc — Platelets chip lights same green node highway.',
        capillaries: '🕸️ Jump! — green waste zips race mesh → Kidneys → Nephron.',
        arteries: '🔴 Red pulses bridge Heart → Vessels — Jump! syncs Arm → Blood supply too.',
        platelets: '🩹 Steady green patrol to skin nodes — Jump! still runs germ chase.',
        cells: '💌 Gold hormones in plasma — Jump! with Bones → Marrow races red cell birth.',
        veins: '⬅️ Blue reclaim pulses from Kidneys → ADH & water — steady without Jump!.',
        pulmonary: '🫁 Return motes timed to inhale — Heart → Atria tops up with breath.',
      },
      ears: {
        drum: '🥁 Wiggles with Heart → Valves — cream pulses work with Sounds **off**.',
        cochlea: '🐚 Hearing stem + purple bridge to Ears → Semicircular canals.',
        balance: '⚖️ Canal sway + yellow↔purple cochlea link — same inner ear bundle.',
        brain: '🧠 Nerve VIII — open Cochlea for spiral glow + dual yellow pulses.',
      },
      lungs: {
        airways: '🌬️ Cyan sternum breeze from Bones → Rib cage expand on breath.',
        sacs: '🫧 Capillary rings sync Heart → Two loops pulmonary cells — Jump! races gas motes.',
        diaphragm: '⬇️ Pink belly+dome pulses lock to breath — Muscles → Smooth syncs without Jump!.',
      },
      kidneys: {
        adh: '🏜️ Blue reclaim motes into Blood → Veins return loop — water budget cartoon.',
        nephron: '🔬 Jump! — bright green capillary↔glomerulus waste zips.',
        filter: '🔬 Jump! with Blood → Capillaries — green waste zips + open Nephron coil.',
        bladder: '🎈 Swell animation + pink drain link — open Urethra for the exit tube.',
        out: '🚽 Drain pulses — balloon on Bladder chip stays bright in sync.',
      },
      muscles: {
        smooth: '🌊 Belly band ripples with Lungs → Diaphragm on every inhale — Jump! optional.',
        cardiac: '❤️ Same tissue as Heart → Ventricles — watch pink pulses bridge when either chip is open.',
        skeletal: '🦴 Lever tissue — open Arm → Bones and bend to see biceps/triceps glow with the hinge.',
      },
      mouth: {
        chew: '🍊 Orange bolus chains into green peristalsis on Tummy → Intestines.',
        teeth: '🦷 Enamel glow + pink iodine trail — Hormones → Thyroid butterfly lights.',
        saliva: '💧 Cyan trail eases stomach acid — open Tummy → Stomach.',
      },
      bones: {
        skull: '💀 Gold memory spark through bone — open Brain → Memory or Two halves.',
        joints: '🫧 Sky-blue growth pulses from Hormones → Pituitary — cartilage cartoon.',
        marrow: '🩸 Red Jump! rush + steady amber trail to Blood → Platelets.',
        spine: '🪜 Yellow zips inside stack — Nerves → Spinal cord preview.',
        ribs: '🫁 Cyan airway pulses up sternum — pair Lungs → Airways bronchi.',
        legs: '🦵 Knee sway — Jump! pumps Blood → Veins blue return highway.',
      },
      skin: {
        defense: '🛡️ Steady green arc from Blood → Lymph or Platelets — Jump! optional chase.',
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
