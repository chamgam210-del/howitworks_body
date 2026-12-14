import type { Part } from './store'
import type { Sys } from './materials'

export interface SubInfo { id: string; title: string; emoji: string; text: string; hl?: Sys[] }
export interface PartInfo {
  id: Part
  title: string
  emoji: string
  text: string
  subs: SubInfo[]
  color: string
}

export const PARTS: Record<Part, PartInfo> = {
  body: {
    id: 'body',
    title: 'My Amazing Body',
    emoji: '🧒',
    color: '#ff8a5c',
    text: 'Your body is working right now! Tap the glowing dots, or press Look Inside to see what is going on under your skin.',
    subs: [],
  },
  heart: {
    id: 'heart',
    title: 'Heart',
    emoji: '❤️',
    color: '#ff4d6d',
    text: 'Your heart is a super strong muscle pump. It squeezes lub-dub, lub-dub to push blood all around your body. It never takes a day off!',
    subs: [
      { id: 'atria', title: 'Top rooms', emoji: '⬆️', text: 'The two top rooms, called atria, are like waiting rooms. Blood comes in and gets a gentle squeeze down into the big rooms below.', hl: ['heart'] },
      { id: 'ventricles', title: 'Big pumps', emoji: '💪', text: 'The two bottom rooms, called ventricles, are the big pumps. The right one sends blue blood to the lungs. The left one is the strongest and sends red blood to your whole body!', hl: ['heart'] },
      { id: 'vessels', title: 'Pipes', emoji: '🩸', text: 'Blue blood is tired and needs air. It visits the lungs to pick up fresh oxygen and turns bright red. Then it zooms around your body and comes back blue again.', hl: ['trunk', 'vessels'] },
      { id: 'valves', title: 'Valves', emoji: '🚪', text: 'Tiny doors inside the heart snap shut so blood only goes one way. Lub is the big doors closing. Dub is the smaller ones — try Jump! to hear them rush!', hl: ['heart'] },
    ],
  },
  lungs: {
    id: 'lungs',
    title: 'Lungs',
    emoji: '🫁',
    color: '#ff9ab8',
    text: 'When you breathe in, your lungs fill with air like two soft balloons. When you breathe out, the air goes back out. You breathe about 20,000 times a day!',
    subs: [
      { id: 'airways', title: 'Windpipe', emoji: '🌬️', text: 'Air slides down your windpipe, then splits into two branches, one for each lung. Watch the air bubbles go in when you breathe in and out when you breathe out.', hl: ['air'] },
      { id: 'sacs', title: 'Air sacs', emoji: '🎈', text: 'At the end of every branch are tiny balloons called air sacs. Fresh oxygen jumps from the air into your blood here, and your blood drops off stale air to breathe out.', hl: ['lungs'] },
      { id: 'diaphragm', title: 'Belly muscle', emoji: '⬇️', text: 'A big flat muscle under your lungs pulls down when you breathe in. That makes space so your lungs can open wide like balloons!', hl: ['ribs', 'lungs', 'muscles'] },
    ],
  },
  eye: {
    id: 'eye',
    title: 'Eyes',
    emoji: '👁️',
    color: '#4dabf7',
    text: 'Eyes catch light! Light zooms in through the dark middle, then a clear lens bends it so it lands in a tiny picture at the back. Your brain turns it into what you see.',
    subs: [
      { id: 'pupil', title: 'Pupil & iris', emoji: '⚫', text: 'The coloured ring is your iris. The black hole in the middle is the pupil. In bright light the pupil gets small. In the dark it gets big to let more light in. Try the flashlight!', hl: ['eyeIn', 'eyeOut'] },
      { id: 'lens', title: 'Lens', emoji: '🔍', text: 'The lens is clear and squishy. It bends light rays so they all meet at one tiny spot at the back of your eye.', hl: ['eyeIn', 'eyeOut'] },
      { id: 'retina', title: 'Retina', emoji: '🎞️', text: 'The retina is a screen at the back of your eye. It sees the picture upside down and sends it along the optic nerve to your brain, which flips it right way up!', hl: ['eyeIn', 'nerves'] },
    ],
  },
  ears: {
    id: 'ears',
    title: 'Ears',
    emoji: '👂',
    color: '#ffc9de',
    text: 'Ears catch sounds and help you balance! Sound makes your eardrum wiggle. Deep inside, tiny loops feel when you spin or tip.',
    subs: [
      { id: 'outer', title: 'Outer ear', emoji: '👂', text: 'The floppy part on the side funnels sounds into a tube. Cup your hand behind your ear — hear how it gets louder!', hl: ['ears'] },
      { id: 'drum', title: 'Eardrum', emoji: '🥁', text: 'At the end of the tube is a thin skin drum. When sound hits it, the drum shakes — faster for high notes, slower for deep booms.', hl: ['ears'] },
      { id: 'balance', title: 'Balance loops', emoji: '🌀', text: 'Three tiny loops of fluid deep inside swish when you move your head. Your brain reads the swish so you know which way is up!', hl: ['ears', 'brain'] },
      { id: 'brain', title: 'To the brain', emoji: '🧠', text: 'A special nerve carries both sound and balance messages to your brain. That is how you hear music and land a jump!', hl: ['nerves', 'brain', 'ears'] },
    ],
  },
  mouth: {
    id: 'mouth',
    title: 'Mouth',
    emoji: '👄',
    color: '#ff8fab',
    text: 'Your mouth starts digestion! Teeth crunch food, your tongue tastes and squishes, and spit makes it slippery so you can swallow safely.',
    subs: [
      { id: 'teeth', title: 'Teeth', emoji: '🦷', text: 'Hard white teeth break food into smaller bits. Molars in the back are super strong crunchers — brush them every day!', hl: ['mouth'] },
      { id: 'tongue', title: 'Tongue', emoji: '👅', text: 'Your tongue is a strong muscle. It tastes sweet, sour, salty, and bitter, and pushes food to the back when you swallow.', hl: ['mouth'] },
      { id: 'chew', title: 'Chewing', emoji: '😋', text: 'Your jaw lifts and drops like a hinge. Watch the teeth meet, then open — chewing mixes food with spit to start the tummy trip!', hl: ['mouth', 'gut'] },
    ],
  },
  arm: {
    id: 'arm',
    title: 'Arm',
    emoji: '💪',
    color: '#ffa94d',
    text: 'Your arm is a team! Bones hold it up, muscles pull it, blood feeds it and nerves tell it what to do. Watch the muscle bunch up when the arm bends!',
    subs: [
      { id: 'bones', title: 'Bones', emoji: '🦴', text: 'Bones are strong and light. Your upper arm has one long bone. Your forearm has two, so you can twist your hand. Your hand has lots of little bones!', hl: ['limbBones'] },
      { id: 'muscles', title: 'Muscles', emoji: '💪', text: 'Muscles can only pull, never push! The biceps on the front squeezes short to bend your elbow. The triceps at the back pulls to straighten it again.', hl: ['muscles'] },
      { id: 'blood', title: 'Blood', emoji: '🩸', text: 'Red blood carries oxygen down your arm to feed the muscles. Blue blood carries tired blood back up to the heart.', hl: ['vessels'] },
      { id: 'nerves', title: 'Nerves', emoji: '⚡', text: 'Nerves are your body wires. Yellow zaps race from your brain to your muscles to say "Move!" and bring back feelings like soft, hot, or ouch.', hl: ['nerves'] },
    ],
  },
  brain: {
    id: 'brain',
    title: 'Brain',
    emoji: '🧠',
    color: '#b197fc',
    text: 'Your brain is the boss. It thinks, remembers, dreams and sends zappy messages down nerves to every part of you, all day and all night.',
    subs: [
      { id: 'zaps', title: 'Zaps', emoji: '⚡', text: 'Messages zip along nerves super fast, faster than a race car. When you see a ball, a zap runs from your eyes to your brain, then another one tells your arm to catch it!', hl: ['brain', 'nerves'] },
      { id: 'memory', title: 'Memories', emoji: '📝', text: 'One part of your brain saves things you learned — your friend\'s name, your favourite song, how to tie shoes. Little sparkles light up when you remember!', hl: ['brain'] },
      { id: 'balance', title: 'Balance', emoji: '🤸', text: 'Deep inside, your brain helps you stand, spin, and not tip over. When you jump, it feels where you are and tells your muscles to catch you.', hl: ['brain', 'spine', 'nerves'] },
    ],
  },
  tummy: {
    id: 'tummy',
    title: 'Tummy',
    emoji: '🍎',
    color: '#ffc43d',
    text: 'Food goes on a long trip! Your tummy squishes it into mush, then your long winding gut soaks up the good stuff to give you energy.',
    subs: [
      { id: 'stomach', title: 'Stomach', emoji: '🥣', text: 'Your stomach is a stretchy bag that squishes and mixes food with tummy juice until it is runny mush. Hear it gurgle!', hl: ['gut'] },
      { id: 'gut', title: 'Squeezy gut', emoji: '🌀', text: 'The gut is a long, bendy tube. It squeezes in waves, called peristalsis, that push food along, like squeezing toothpaste. Watch the wave ripple along!', hl: ['gut'] },
      { id: 'liver', title: 'Liver helper', emoji: '🟤', text: 'Your liver is a big sponge above your stomach. It cleans your blood and stores energy from food, like a pantry for your body!', hl: ['gut'] },
    ],
  },
  bones: {
    id: 'bones',
    title: 'Bones',
    emoji: '🦴',
    color: '#f8f0c8',
    text: 'Bones are your body\'s frame — strong, light, and bendy at the joints. They protect squishy parts like your brain and heart. Tap to see skull, spine, ribs, and legs!',
    subs: [
      { id: 'skull', title: 'Skull', emoji: '💀', text: 'Your skull is a helmet made of bone. It wraps around your brain to keep it safe if you bump your head. Always wear a helmet on bikes!', hl: ['skull'] },
      { id: 'spine', title: 'Spine', emoji: '🪜', text: 'Your spine is a stack of bony rings with a squishy cushion between each one. It holds you upright and lets you bend and twist.', hl: ['spine'] },
      { id: 'ribs', title: 'Rib cage', emoji: '🛡️', text: 'Curved ribs make a basket around your heart and lungs. When you breathe in, the basket gets a little bigger — watch it expand!', hl: ['ribs'] },
      { id: 'legs', title: 'Leg bones', emoji: '🦵', text: 'Thigh bone, shin bones, and foot bones carry your whole weight. Joints at knees and ankles let your legs swing when you walk and run!', hl: ['limbBones'] },
    ],
  },
  kidneys: {
    id: 'kidneys',
    title: 'Kidneys',
    emoji: '💧',
    color: '#b197fc',
    text: 'Kidneys are bean-shaped cleaners in your back. They filter your blood all day, take out extra water and waste, and send it to your bladder as pee!',
    subs: [
      { id: 'filter', title: 'Filter', emoji: '✨', text: 'Blood swishes through kidneys like through a tiny strainer. Good stuff goes back in. Waste turns into drops that trickle down tubes — watch the sparkles!', hl: ['kidneys', 'vessels'] },
      { id: 'bladder', title: 'Bladder', emoji: '🎈', text: 'The bladder is a stretchy bag that fills slowly like a water balloon. When it is full, nerves tell your brain it is time to visit the toilet!', hl: ['kidneys'] },
      { id: 'out', title: 'Out it goes', emoji: '🚽', text: 'A tube carries pee out of your body. That is normal and healthy — it means your kidneys did their job cleaning your blood!', hl: ['kidneys'] },
    ],
  },
}

export type Vis = Partial<Record<Sys, number>>

const base: Record<Sys, number> = {
  skin: 0.055, skull: 0.22, trunk: 1, spine: 1, ribs: 0.55, limbBones: 1, muscles: 0.85, vessels: 1,
  nerves: 0.9, heart: 1, lungs: 0.9, brain: 1, gut: 1, kidneys: 0.75, ears: 0.55, mouth: 0.45,
  eyeIn: 0.35, eyeOut: 0.3, air: 0.8,
}

export function visFor(part: Part, sub: string | null): Record<Sys, number> {
  const v = { ...base }
  const set = (o: Vis) => Object.assign(v, o)
  if (part === 'heart') set({ eyeIn: 0.02, eyeOut: 0.15, trunk: 0.95, ribs: 0.06, lungs: 0.05, spine: 0.08, limbBones: 0.06, muscles: 0.04, nerves: 0.04, brain: 0.05, gut: 0.05, skull: 0.03, air: 0.05, skin: 0.03 })
  if (part === 'lungs') set({ eyeIn: 0.04, eyeOut: 0.25, trunk: 0.25, ribs: 0.25, heart: 0.45, spine: 0.15, limbBones: 0.1, muscles: 0.08, nerves: 0.08, brain: 0.1, gut: 0.12, skull: 0.05, vessels: 0.25, lungs: 0.85, air: 1, skin: 0.05 })
  if (part === 'eye') set({ eyeIn: 1, trunk: 0.05, eyeOut: 1, ribs: 0.05, heart: 0.1, lungs: 0.05, spine: 0.15, limbBones: 0.05, muscles: 0.05, vessels: 0.05, nerves: 0.7, gut: 0.05, skull: 0.0, brain: 0.22, ears: 0.08, mouth: 0.06, air: 0.05, skin: 0.05 })
  if (part === 'ears') set({ eyeIn: 0.08, eyeOut: 0.35, trunk: 0.06, ribs: 0.06, heart: 0.08, lungs: 0.06, limbBones: 0.06, muscles: 0.05, vessels: 0.08, gut: 0.05, skull: 0.08, kidneys: 0.04, mouth: 0.05, air: 0.04, skin: 0.05, ears: 1, brain: 0.45, nerves: 0.85 })
  if (part === 'mouth') set({ eyeIn: 0.1, eyeOut: 0.4, trunk: 0.08, ribs: 0.08, heart: 0.1, lungs: 0.08, limbBones: 0.08, muscles: 0.06, vessels: 0.1, brain: 0.15, skull: 0.05, kidneys: 0.04, ears: 0.1, air: 0.04, skin: 0.06, mouth: 1, gut: 0.35 })
  if (part === 'arm') set({ eyeIn: 0.04, eyeOut: 0.25, trunk: 0.05, ribs: 0.1, heart: 0.1, lungs: 0.08, spine: 0.15, brain: 0.12, gut: 0.05, skull: 0.05, air: 0.05, skin: 0.04 })
  if (part === 'brain') set({ eyeIn: 0.04, eyeOut: 0.25, trunk: 0.15, ribs: 0.12, heart: 0.12, lungs: 0.1, limbBones: 0.12, muscles: 0.1, vessels: 0.15, gut: 0.05, skull: 0.12, air: 0.05, spine: 0.5, skin: 0.05 })
  if (part === 'tummy') set({ eyeIn: 0.04, eyeOut: 0.25, trunk: 0.08, ribs: 0.2, heart: 0.2, lungs: 0.2, limbBones: 0.15, muscles: 0.1, vessels: 0.15, nerves: 0.1, brain: 0.1, skull: 0.05, air: 0.05, spine: 0.3, gut: 1, kidneys: 0.35, skin: 0.05 })
  if (part === 'bones') set({ eyeIn: 0.03, eyeOut: 0.2, trunk: 0.12, heart: 0.08, lungs: 0.08, brain: 0.1, gut: 0.06, vessels: 0.12, nerves: 0.15, muscles: 0.2, kidneys: 0.05, air: 0.04, skin: 0.04, skull: 1, spine: 1, ribs: 1, limbBones: 1 })
  if (part === 'kidneys') set({ eyeIn: 0.04, eyeOut: 0.22, trunk: 0.1, ribs: 0.15, heart: 0.18, lungs: 0.15, limbBones: 0.12, muscles: 0.08, brain: 0.08, gut: 0.25, skull: 0.06, spine: 0.35, air: 0.04, skin: 0.04, kidneys: 1, vessels: 0.55 })
  if (sub) {
    const hl = PARTS[part].subs.find((s) => s.id === sub)?.hl
    if (hl) {
      const dim: Vis = {}
      for (const k of Object.keys(v) as Sys[]) if (k !== 'skin') dim[k] = Math.min(v[k], 0.12)
      set(dim)
      for (const k of hl) v[k] = 1
    }
  }
  return v
}

export interface FocusCfg {
  target: [number, number, number]
  dist: number
  dir: [number, number, number]
  cutOff: number
  cut?: [number, number, number]
}

export function focusFor(part: Part, side: 1 | -1): FocusCfg {
  switch (part) {
    case 'heart': return { target: [0.1, 1.98, 0.1], dist: 1.5, dir: [0.1, 0.08, 1], cutOff: 0 }
    case 'lungs': return { target: [0, 1.98, 0.05], dist: 2.2, dir: [0, 0.1, 1], cutOff: 0 }
    case 'eye': return { target: [0.16, 2.83, 0.4], dist: 0.8, dir: [0.4, 0.08, 0.92], cutOff: 0, cut: [0.17, 2.83, 0.37] }
    case 'ears': return { target: [0, 2.86, 0.05], dist: 1.05, dir: [0.5, 0.1, 0.85], cutOff: 0, cut: [0, 2.84, 0.08] }
    case 'mouth': return { target: [0, 2.72, 0.38], dist: 0.72, dir: [0.2, 0.05, 0.98], cutOff: 0, cut: [0, 2.7, 0.4] }
    case 'brain': return { target: [0, 2.9, 0], dist: 1.9, dir: [0.7, 0.15, 0.7], cutOff: 0 }
    case 'tummy': return { target: [0, 1.55, 0.05], dist: 1.7, dir: [0, 0.1, 1], cutOff: 0 }
    case 'arm': return { target: [side * 0.7, 1.58, 0.05], dist: 2.0, dir: [side * 0.88, 0.08, 0.47], cutOff: 0 }
    case 'bones': return { target: [0, 1.85, 0], dist: 2.4, dir: [0.15, 0.1, 1], cutOff: 0 }
    case 'kidneys': return { target: [0, 1.45, -0.05], dist: 1.85, dir: [0, 0.12, 0.98], cutOff: 0 }
    default: return { target: [0, 1.65, 0], dist: 6.0, dir: [0.12, 0.08, 1], cutOff: 0 }
  }
}
