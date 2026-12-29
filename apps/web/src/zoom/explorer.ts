import lines from './lines.json'
import type { Part } from '../store'
import type { IconName } from '../ui/Icon'

export type Stage = Exclude<keyof typeof lines, 'hello'>
export type StageInfo = {
  title: string
  crumb: string
  part: Part
  parent?: Stage
  tour: TourId
  prompt: string
}

export const TOURS = {
  head: { title: 'Meet my senses', icon: 'head', steps: ['head', 'eye', 'ear', 'nose', 'mouth', 'brain'] },
  feed: { title: 'Feed Milo', icon: 'feed', steps: ['mouth', 'chew', 'teeth', 'tongue', 'spit', 'swallow', 'tummy', 'pipe', 'stomach', 'gut', 'colon', 'poop'] },
  pull: { title: 'How muscles pull', icon: 'arm', steps: ['muscular', 'armNerve', 'fibers', 'pair', 'core', 'thigh'] },
  message: { title: 'From touch to movement', icon: 'brain', steps: ['nervous', 'touch', 'neuron', 'synapse', 'relay', 'hand'] },
  circulate: { title: 'Blood on the move', icon: 'circulation', steps: ['circulation', 'heart', 'lungs', 'artery', 'bodyCaps', 'vein'] },
  bonesTour: { title: 'Meet your skeleton', icon: 'skeleton', steps: ['skeleton', 'skull', 'back', 'ribs', 'pelvis', 'thigh', 'knee'] },
  water: { title: 'The pee trail', icon: 'water', steps: ['water', 'kidneys', 'ureters', 'bladder'] },
  breathe: { title: 'Take a breath', icon: 'chest', steps: ['chest', 'breathe', 'ribs', 'diaphragm', 'lungs', 'airway', 'airSacs', 'capillary'] },
  heart: { title: 'Follow a heartbeat', icon: 'heart', steps: ['heart', 'rightAtrium', 'rightVentricle', 'lungs', 'leftAtrium', 'leftVentricle'] },
  see: { title: 'Follow the light', icon: 'blink', steps: ['eye', 'sight', 'cornea', 'iris', 'lens', 'retina', 'optic'] },
  hear: { title: 'Follow a sound', icon: 'sound', steps: ['ear', 'canal', 'eardrum', 'ossicles', 'cochlea', 'hairCells', 'nerve', 'soundBrain'] },
  smell: { title: 'Sniff it out', icon: 'nose', steps: ['nose', 'sniff', 'holes', 'passage', 'smell', 'scent'] },
  bloodTour: { title: 'Ride in my blood', icon: 'blood', steps: ['marrow', 'bloodstream', 'plasma', 'redCell', 'whiteCell', 'platelet'] },
  skinTour: { title: 'Skin and hair', icon: 'skin', steps: ['skin', 'barrier', 'hair', 'goosebumps', 'sweat', 'fat', 'touch', 'nail'] },
  hands: { title: 'High five!', icon: 'grip', steps: ['hand', 'finger', 'thumb', 'touch'] },
  signals: { title: 'Brain messages', icon: 'brain', steps: ['brain', 'cerebrum', 'neuron', 'spine', 'balance'] },
  digestion: { title: 'Food helpers', icon: 'tummy', steps: ['liver', 'gallbladder', 'bile', 'pancreas', 'gut', 'villi'] },
  stride: { title: 'Take a step', icon: 'legs', steps: ['knee', 'kneecap', 'foot', 'ankle', 'heel', 'arch', 'toes'] },
  move: { title: 'Bend and jump', icon: 'jump', steps: ['arm', 'armNerve', 'muscle', 'bone', 'armBlood', 'legs', 'knee', 'foot'] },
} as const satisfies Record<string, { title: string; icon: IconName; steps: readonly Stage[] }>
export type TourId = keyof typeof TOURS

function layer(part: Part, tour: TourId, parent?: Stage) {
  return (title: string, crumb: string, prompt: string): StageInfo => ({ part, tour, parent, title, crumb, prompt })
}
const eye = layer('eye', 'see', 'sight')
const nose = layer('lungs', 'smell', 'sniff')
const mouth = layer('mouth', 'feed', 'chew')
const ear = layer('ears', 'hear', 'ear')
const chest = layer('lungs', 'breathe', 'breathe')
const heart = layer('heart', 'heart', 'heart')
const gut = layer('tummy', 'feed', 'tummy')
const arm = layer('arm', 'move', 'arm')
const leg = layer('bones', 'move', 'legs')

export const STAGES: Record<Stage, StageInfo> = {
  water: layer('kidneys', 'water', 'tummy')('The pee trail', 'Pee trail', 'Tap a part to follow the drops.'),
  kidneys: layer('kidneys', 'water', 'water')('Kidneys', 'Kidneys', 'Watch blood flow in and out.'),
  ureters: layer('kidneys', 'water', 'water')('Ureters', 'Ureters', 'Follow the yellow drops.'),
  bladder: layer('kidneys', 'water', 'water')('Bladder', 'Bladder', 'Try filling and emptying the bladder.'),
  neck: layer('bones', 'signals')('Your neck', 'Neck', 'Watch the bones move as you nod.'),
  back: layer('bones', 'bonesTour')('Your backbone', 'Backbone', 'Pick a bone, a disc or the spinal cord.'),
  vertebra: layer('bones', 'bonesTour', 'back')('One bone in your back', 'Vertebra', 'Stack the bones. Where does the cord go?'),
  disc: layer('bones', 'bonesTour', 'back')('A springy cushion', 'Disc', 'Press the bones together. Watch the middle.'),
  shoulder: layer('arm', 'move')('Shoulder joint', 'Shoulder', 'Watch the ball turn in its socket.'),
  calf: layer('bones', 'stride')('Calf muscles', 'Calf', 'Watch the tendon pull your heel up.'),
  thigh: layer('bones', 'stride')('Thigh muscle', 'Thigh', 'Watch the front muscle straighten your leg.'),
  eyebrow: layer('eye', 'see', 'head')('Eyebrows', 'Eyebrows', 'Lift your eyebrows with Milo.'),
  muscular: layer('muscles', 'pull', 'insideBody')('Your muscles', 'Muscles', 'Tap my upper arm to see two muscles take turns.'),
  pair: layer('muscles', 'pull', 'muscular')('An elbow team', 'Elbow team', 'Try bending and straightening my arm.'),
  fibers: layer('muscles', 'pull', 'muscular')('Muscle fibers', 'Fibers', 'Tighten the bundle. What changes?'),
  core: layer('muscles', 'pull', 'muscular')('Belly muscles', 'Belly', 'Can you make the gap smaller?'),
  nervous: layer('nerves', 'message', 'insideBody')('Your nervous system', 'Nerves', 'Tap a hand to try the round trip.'),
  relay: layer('nerves', 'message', 'nervous')('There and back', 'Signals', 'Tap Send to follow one touch.'),
  synapse: layer('nerves', 'message', 'nervous')('A tiny crossing', 'Synapse', 'Send a signal. Watch the dots cross the gap.'),
  skeleton: layer('bones', 'bonesTour', 'insideBody')('Your skeleton', 'Skeleton', 'Tap a bone. Can you find a joint that bends?'),
  skull: layer('bones', 'bonesTour', 'skeleton')('Your skull', 'Skull', 'Open your mouth with me. Find the moving bone.'),
  pelvis: layer('bones', 'bonesTour', 'skeleton')('Your pelvis', 'Pelvis', 'Watch the ball turn inside the hip socket.'),
  circulation: layer('blood', 'circulate', 'insideBody')('Blood flow', 'Blood flow', 'Trace the arrows from your heart and back.'),
  artery: layer('blood', 'circulate', 'circulation')('An artery', 'Artery', 'Watch the walls stretch with each pulse.'),
  bodyCaps: layer('blood', 'circulate', 'circulation')('Tiny capillaries', 'Capillaries', 'Follow the yellow oxygen down to the muscle.'),
  vein: layer('blood', 'circulate', 'circulation')('A leg vein', 'Vein', 'Watch the two flaps open and close.'),
  insideBody: layer('body', 'breathe')('Inside Milo', 'Inside', 'Tap an organ to see what it does.'),
  head: layer('brain', 'head')('Milo’s head', 'Head', 'Tap my face or a label.'),
  brain: layer('brain', 'signals', 'head')('Your brain', 'Brain', 'Pick a part to follow its signals.'),
  cerebrum: layer('brain', 'signals', 'brain')('Cerebrum', 'Cerebrum', 'Tap a fold to find a nerve cell.'),
  balance: layer('brain', 'signals', 'brain')('Cerebellum', 'Cerebellum', 'Watch the board wobble and recover.'),
  spine: layer('nerves', 'signals', 'brain')('Spinal cord', 'Spinal cord', 'Track the signals out to my nerves.'),
  neuron: layer('nerves', 'signals', 'cerebrum')('Nerve cell', 'Nerve cell', 'Can you send a spark?'),
  eye: layer('eye', 'see', 'head')('Your eyes', 'Eyes', 'Tap an eye to look inside.'),
  sight: layer('eye', 'see', 'eye')('How we see', 'Inside', 'Tap a part along the light beam.'),
  cornea: eye('The cornea', 'Cornea', 'Where does the light turn?'),
  iris: eye('Iris and pupil', 'Iris', 'What happens in dim light?'),
  lens: eye('The lens', 'Lens', 'Follow the light.'),
  retina: eye('The retina', 'Retina', 'Where does the light land?'),
  optic: eye('The optic nerve', 'Optic nerve', 'Follow the signal to the brain.'),
  nose: layer('lungs', 'smell', 'head')('Your nose', 'Nose', 'Tap my nose to peek inside.'),
  sniff: layer('lungs', 'smell', 'nose')('How we smell', 'Inside', 'Tap a part along the way.'),
  holes: nose('Nostrils', 'Nostrils', 'Follow the air in.'),
  passage: nose('Nasal passage', 'Passage', 'Watch the air travel.'),
  smell: nose('Smell patch', 'Smell patch', 'Spot the tiny smell sensors.'),
  scent: nose('Smell nerves', 'Nerves', 'Follow the signal to the brain.'),
  mouth: layer('mouth', 'feed', 'head')('Your mouth', 'Mouth', 'Tap my smile to peek inside.'),
  chew: layer('mouth', 'feed', 'mouth')('Time to chew', 'Inside', 'Tap the teeth or tongue.'),
  teeth: mouth('Teeth', 'Teeth', 'Watch the bite get smaller.'),
  tongue: mouth('Tongue', 'Tongue', 'Where does the bite go?'),
  spit: mouth('Saliva', 'Saliva', 'Spot the droplets.'),
  swallow: mouth('Swallowing', 'Swallow', 'Watch the bite slide down.'),
  ear: layer('ears', 'hear', 'head')('How we hear', 'Ear', 'Ring the bell and follow each step.'),
  canal: ear('The ear canal', 'Canal', 'Follow the blue waves to the eardrum.'),
  eardrum: ear('The eardrum', 'Eardrum', 'Look at the center of the pink sheet.'),
  ossicles: ear('Three tiny bones', 'Bones', 'Follow the bones to the oval window.'),
  cochlea: ear('The cochlea', 'Cochlea', 'Try a high note, then a low one. Watch the yellow ring move.'),
  hairCells: ear('Hair cells', 'Hair cells', 'Watch the bristles bend as the cells rise.'),
  nerve: ear('Hearing nerve', 'Nerve', 'Follow the flashes to the brain.'),
  soundBrain: ear('What did you hear?', 'Hearing', 'Try a mystery sound.'),
  chest: layer('lungs', 'breathe')('Your chest', 'Chest', 'Tap my chest to look inside, or pick a label.'),
  breathe: layer('lungs', 'breathe', 'chest')('How we breathe', 'Inside', 'Pick a part to zoom in.'),
  ribs: chest('Ribs', 'Ribs', 'Breathe in with me.'),
  lungs: chest('Lungs', 'Lungs', 'Tap a lung to see the tiny air sacs.'),
  diaphragm: chest('Diaphragm', 'Diaphragm', 'Watch the dome flatten as air goes in.'),
  airway: layer('lungs', 'breathe', 'lungs')('Windpipe', 'Windpipe', 'Follow the two branches.'),
  airSacs: layer('lungs', 'breathe', 'lungs')('Air sacs', 'Air sacs', 'Tap the blood vessel below.'),
  capillary: layer('blood', 'breathe', 'airSacs')('Capillary', 'Capillary', 'The red cells brighten as they pick up oxygen.'),
  heart: layer('heart', 'heart', 'breathe')('Your heart', 'Heart', 'Tap one of the four rooms.'),
  rightAtrium: heart('Right atrium', 'Right atrium', 'Watch the upper chamber fill.'),
  rightVentricle: heart('Right ventricle', 'Right ventricle', 'Follow the path to the lungs.'),
  leftAtrium: heart('Left atrium', 'Left atrium', 'Spot the oxygen coming in.'),
  leftVentricle: heart('Left ventricle', 'Left ventricle', 'Watch the big squeeze.'),
  tummy: layer('tummy', 'feed')('Your tummy', 'Tummy', 'Tap a stop on the food trail.'),
  pipe: gut('Food pipe', 'Food pipe', 'Watch each squeeze push the bite.'),
  stomach: gut('Stomach', 'Stomach', 'Watch the food churn.'),
  liver: layer('tummy', 'digestion', 'tummy')('Liver', 'Liver', 'The gallbladder stores bile. Follow it down the bile duct to the small intestine.'),
  gallbladder: layer('tummy', 'digestion', 'liver')('Gallbladder', 'Gallbladder', 'Follow the green drops.'),
  bile: layer('tummy', 'digestion', 'gallbladder')('How bile helps', 'Bile', 'Green bile helps split the yellow fat.'),
  pancreas: layer('tummy', 'digestion', 'gut')('Pancreas', 'Pancreas', 'Follow the juice to the intestine.'),
  villi: layer('tummy', 'digestion', 'gut')('Tiny villi', 'Villi', 'Watch the gold dots enter the red tubes.'),
  gut: gut('Small intestine', 'Small intestine', 'Where do the golden specks go?'),
  colon: gut('Large intestine', 'Large intestine', 'Follow the water drops.'),
  poop: gut('Time to poop', 'Poop', 'Watch the last stop.'),
  arm: layer('arm', 'move')('Your arm', 'Arm', 'Pick a piece of my arm.'),
  bloodstream: layer('blood', 'bloodTour', 'armBlood')('Inside my blood', 'Bloodstream', 'Tap a cell or the golden liquid.'),
  redCell: layer('blood', 'bloodTour', 'bloodstream')('Red blood cells', 'Red cell', 'Follow the blue oxygen dots.'),
  whiteCell: layer('blood', 'bloodTour', 'bloodstream')('White blood cells', 'White cell', 'Spot the green germ.'),
  platelet: layer('blood', 'bloodTour', 'bloodstream')('Platelets', 'Platelet', 'Watch the gap close.'),
  plasma: layer('blood', 'bloodTour', 'bloodstream')('Plasma', 'Plasma', 'Slow the flow to spot tiny platelets.'),
  marrow: layer('blood', 'bloodTour', 'bone')('Bone marrow', 'Marrow', 'Find a new white cell.'),
  skin: layer('skin', 'skinTour', 'insideBody')('Your skin', 'Skin', 'Tap a hair or a layer of skin.'),
  barrier: layer('skin', 'skinTour', 'skin')('Outer skin', 'Outer skin', 'Watch the cells move up.'),
  hair: layer('skin', 'skinTour', 'skin')('A hair root', 'Hair', 'See where the hair grows.'),
  sweat: layer('skin', 'skinTour', 'skin')('Sweat gland', 'Sweat', 'Follow a drop to the surface.'),
  goosebumps: layer('skin', 'skinTour', 'skin')('Goosebumps', 'Goosebumps', 'Make the hair stand up.'),
  fat: layer('skin', 'skinTour', 'skin')('A soft cushion', 'Fat', 'Try a gentle squeeze.'),
  nail: layer('skin', 'skinTour', 'hand')('Your fingernail', 'Nail', 'Watch the nail grow from its base.'),
  hand: layer('arm', 'hands', 'arm')('Your hand', 'Hand', 'Tap a finger, thumb or palm.'),
  finger: layer('arm', 'hands', 'hand')('Finger joints', 'Fingers', 'Try bending the three bones.'),
  thumb: layer('arm', 'hands', 'hand')('Your thumb', 'Thumb', 'Try a pinch with me.'),
  touch: layer('skin', 'hands', 'hand')('Feeling touch', 'Touch', 'Press the ball to send a signal.'),
  muscle: arm('Muscle', 'Muscle', 'Watch it bunch up.'),
  bone: arm('Elbow joint', 'Elbow', 'Watch the bones bend at the joint.'),
  armBlood: arm('Blood vessels', 'Blood', 'Follow the red blood cells.'),
  armNerve: arm('Arm nerve', 'Nerve', 'Watch the message travel.'),
  legs: layer('bones', 'move')('Legs and feet', 'Legs', 'Tap a knee or a foot.'),
  knee: leg('Knee', 'Knee', 'Bend your knee with mine.'),
  foot: layer('bones', 'stride', 'legs')('Foot', 'Foot', 'Tap the heel, arch, ankle or toes.'),
  kneecap: layer('bones', 'stride', 'knee')('Kneecap', 'Kneecap', 'Follow the orange bone.'),
  heel: layer('bones', 'stride', 'foot')('Heel pad', 'Heel', 'Land on the soft pink pad.'),
  arch: layer('bones', 'stride', 'foot')('Foot arch', 'Arch', 'Watch the curved bridge lower.'),
  toes: layer('bones', 'stride', 'foot')('Five toes', 'Toes', 'Can you wiggle yours too?'),
  ankle: layer('bones', 'stride', 'foot')('Ankle joint', 'Ankle', 'Point your toes with me.'),
}

export function pathTo(s: Stage): Stage[] {
  const parent = STAGES[s].parent
  return parent ? [...pathTo(parent), s] : [s]
}

export { lines }
