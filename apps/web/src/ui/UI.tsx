import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import * as THREE from 'three'
import { pinReg } from '../pins'
import { openZoomFor, useZoom } from '../zoom/zoomStore'
import { useStore, TOUR, FEED_FOODS, type Part, type FeedFood } from '../store'
import { PARTS, ARM_ZOOM_LADDER, HEAD_SUB_LADDER, armNextSub, headNextSub, layerVisibleSubs, layerNextSub, layerBrief, zoomLadderFor } from '../data'

const ARM_RUNG_META: Record<(typeof ARM_ZOOM_LADDER)[number], string> = {
  muscles: '💪',
  blood: '🩸',
  nerves: '⚡',
}

const PAIRED_TOURS: { label: string; part: Part; sub: string; handoff: string; armSide?: 1 | -1 }[] = [
  { label: '🕸️ Capillaries + Lymph', part: 'blood', sub: 'capillaries', handoff: '💧 Pair with Lymph next — leak then drain-back.' },
  { label: '🍬 Insulin bridge', part: 'tummy', sub: 'pancreas', handoff: '🍬 Steady gold pulses — Hormones → Chemical signals (no Jump! needed).' },
  { label: '🦵 Reflex on Arm', part: 'arm', sub: 'nerves', handoff: '🦵 Press Jump! — same reflex arc as Nerves → Reflex.', armSide: 1 },
  { label: '💧 Water budget', part: 'kidneys', sub: 'adh', handoff: '💧 HUD puff conserve — flip Skin → Sweat for budget/cool.' },
  { label: '🔁 Two loops + sacs', part: 'heart', sub: 'circulation', handoff: '🔁 Pulmonary cells + Lungs → Alveoli rings glow together.' },
  { label: '🥣 Stomach + bile duct', part: 'tummy', sub: 'stomach', handoff: '💛 Yellow gall drips preview — open Bile chip for full squirt.' },
  { label: '❤️ Cardiac sync', part: 'heart', sub: 'ventricles', handoff: '💪 Pink bridge = same wall as Muscles → Cardiac.' },
  { label: '💪 Motor practice', part: 'arm', sub: 'muscles', handoff: '✨ Bend or Jump! — sparkle trail to Brain → Memory.', armSide: 1 },
  { label: '🦴 Lever demo', part: 'muscles', sub: 'skeletal', handoff: '🦴 Open Arm → Bones on the outside arm — flex the hinge.', armSide: 1 },
  { label: '🫁 Inhale + atria', part: 'heart', sub: 'atria', handoff: '🫁 Pink bridge speeds on breath in — pair Blood → Lung loop.' },
  { label: '⚡ Neurons + stem', part: 'brain', sub: 'zaps', handoff: '⚡ Down/up stem highway with Nerves → Action potentials.' },
  { label: '🩸 Filter + mesh', part: 'kidneys', sub: 'filter', handoff: '🕸️ Glomerulus bridge — open Blood → Capillaries for the mesh.' },
  { label: '💛 SA node + cord', part: 'heart', sub: 'pacemaker', handoff: '💛 Gold highway syncs with Nerves → Action potentials.' },
  { label: '🍊 Chew → gut wave', part: 'mouth', sub: 'chew', handoff: '🌀 Orange bolus chains into green peristalsis on Intestines.' },
  { label: '🫧 Alveoli O₂ ring', part: 'lungs', sub: 'sacs', handoff: '🫧 Steady O₂ on sac wall — Blood → Lung loop matches.' },
  { label: '🔔 Lub-dub feel', part: 'heart', sub: 'valves', handoff: '🔔 Eardrums wiggle too — open Ears → Eardrum.' },
  { label: '🛡️ Immune patrol', part: 'skin', sub: 'defense', handoff: '🩹 Pair Blood → Platelets — Jump! on either chip.' },
  { label: '⬇️ Breathe out', part: 'lungs', sub: 'diaphragm', handoff: '⬇️ Jump! syncs dome + Muscles → Smooth belly band.' },
  { label: '🫁 Ribs + dome', part: 'bones', sub: 'ribs', handoff: '🫁 Cream pulses — open Lungs → Diaphragm.' },
  { label: '🔴 Ventricle squeeze', part: 'blood', sub: 'arteries', handoff: '🔴 Pink root syncs Heart → Ventricles pump.' },
  { label: '🟡 Bile path', part: 'tummy', sub: 'bile', handoff: '🟡 Yellow trail from Tummy → Liver factory.' },
  { label: '🔴 Arm artery Jump', part: 'arm', sub: 'blood', handoff: '🔴 Jump! — same red as Blood → Arteries.', armSide: 1 },
  { label: '⚖️ Balance team', part: 'brain', sub: 'balance', handoff: '⚖️ Purple link to Ears → Semicircular canals.' },
  { label: '💧 Saliva trail', part: 'mouth', sub: 'saliva', handoff: '💧 Cyan motes ease Tummy → Stomach acid.' },
  { label: '⬅️ Leg vein pump', part: 'blood', sub: 'veins', handoff: '⬅️ Jump! with Bones → Legs — blue surge up the leg.' },
  { label: '💌 Plasma fleet', part: 'hormones', sub: 'messengers', handoff: '💌 Jump! — gold motes match Blood → Cells & plasma.' },
  { label: '🌬️ Chew breeze', part: 'mouth', sub: 'chew', handoff: '🌬️ Cyan airway trail — pair Lungs → Airways.' },
  { label: '✋ Touch highway', part: 'skin', sub: 'touch', handoff: '✋ Sensory zips link Nerves → Myelin rings.' },
  { label: '🎈 Bladder plumbing', part: 'kidneys', sub: 'bladder', handoff: '🎈 Pink drain syncs Kidneys → Urethra.' },
  { label: '🔍 Lens + flash', part: 'eye', sub: 'lens', handoff: '🔦 Flashlight flattens lens — watch yellow rays.' },
  { label: '🎞️ Sight → memory', part: 'eye', sub: 'retina', handoff: '🎞️ Steady gold optic highway — Jump! optional binge.' },
  { label: '🌀 Canals + cerebellum', part: 'ears', sub: 'balance', handoff: '🎳 Purple bridge to Brain → Cerebellum coach.' },
  { label: '💧 Lymph highway', part: 'blood', sub: 'lymph', handoff: '💧 Green motes toward Skin → Immune patrol.' },
  { label: '❤️🫁 Pulse vs breath', part: 'heart', sub: 'ventricles', handoff: '❤️ Try Lungs tour next — Jump! both for sprint sync.' },
  { label: '🐚 Cochlea + canals', part: 'ears', sub: 'cochlea', handoff: '🐚 Yellow hearing stem + purple balance bridge in one ear.' },
  { label: '🎛️ Pituitary duo', part: 'hormones', sub: 'pituitary', handoff: '🎛️ ADH loop + sky-blue growth pulses to Bones → Joints.' },
  { label: '🩸 Marrow Jump', part: 'bones', sub: 'marrow', handoff: '🩸 Jump! — red cells race into Blood → Cells.' },
  { label: '🏃 Stress sprint HUD', part: 'hormones', sub: 'stress', handoff: '🏃 Jump! — beats/min + breaths/min climb together.' },
  { label: '🕸️ Cap Jump nephron', part: 'blood', sub: 'capillaries', handoff: '🕸️ Jump! — green waste zips to Kidneys → Nephron.' },
  { label: '💀 Skull + memory', part: 'bones', sub: 'skull', handoff: '💀 Gold cortex spark inside the helmet bone.' },
  { label: '🔔 Valve↔drum mute', part: 'heart', sub: 'valves', handoff: '🔔 Cream lub-dub pulses — Sounds optional.' },
  { label: '🔥 Adrenal bronchi', part: 'hormones', sub: 'adrenal', handoff: '🔥 Jump! — cyan airway streak widens bronchi.' },
  { label: '🫧 Joints + squeeze', part: 'bones', sub: 'joints', handoff: '🫧 Teal link to Muscles → Smooth belly band.' },
  { label: '🪜 Spine highway', part: 'bones', sub: 'spine', handoff: '🪜 Steady zips to Nerves → Spinal cord.' },
  { label: '💛 SA stress Jump', part: 'heart', sub: 'pacemaker', handoff: '💛 Stress Jump! doubles gold SA tempo.' },
  { label: '💥 Signals + SA', part: 'nerves', sub: 'signals', handoff: '💛 Gold SA preview — open Heart → Pacemaker to compare.' },
  { label: '🦷 Iodine teeth', part: 'mouth', sub: 'teeth', handoff: '🦷 Pink trail feeds Hormones → Thyroid — enamel glows.' },
  { label: '🩹 Marrow platelets', part: 'blood', sub: 'platelets', handoff: '🩹 Steady amber trail from Bones → Marrow femur.' },
  { label: '💎 Cornea + lens', part: 'eye', sub: 'cornea', handoff: '💎 Yellow refraction bridge — open Lens next.' },
  { label: '🛡️ Patrol lymph', part: 'blood', sub: 'platelets', handoff: '🛡️ Steady green arc to Skin → Immune — no Jump!.' },
  { label: '🛡️ Ribs + bronchi', part: 'bones', sub: 'ribs', handoff: '🌬️ Cyan sternum pulses — Lungs → Airways.' },
  { label: '💛 Bile + enzymes', part: 'tummy', sub: 'bile', handoff: '💛 Duct duo with Tummy → Pancreas gold pulses.' },
  { label: '☀️ Sun + thyroid', part: 'skin', sub: 'melanin', handoff: '☀️ Golden vitamin arc to Hormones → Thyroid.' },
  { label: '🔦 Flash glare path', part: 'eye', sub: 'pupil', handoff: '🔦 White zips cornea→pupil — try Cornea chip too.' },
  { label: '💧 Veins + ADH', part: 'blood', sub: 'veins', handoff: '💧 Blue reclaim from Kidneys → ADH & water.' },
  { label: '⬇️ Breath belly sync', part: 'lungs', sub: 'diaphragm', handoff: '⬇️ Pink pulses sync Muscles → Smooth on inhale.' },
  { label: '💪 Motor memory Jump', part: 'arm', sub: 'muscles', handoff: '✨ Jump! — gold arc to Brain → Memory brightens.', armSide: 1 },
  { label: '⚡ SA → ventricles', part: 'heart', sub: 'pacemaker', handoff: '💛 Gold reaches Ventricles — lub-dub without Sounds.' },
  { label: '❤️ Cardiac artery Jump', part: 'muscles', sub: 'cardiac', handoff: '🔴 Jump! — red surge syncs Blood → Arteries.' },
  { label: '🔬 Nephron reclaim HUD', part: 'kidneys', sub: 'nephron', handoff: '💧 Blue tubule + heart HUD ring — ADH chip too.' },
  { label: '🦵 Reflex spinal arc', part: 'nerves', sub: 'reflex', handoff: '🦵 Canal highway — Nerves → Spinal cord preview.' },
  { label: '🚪 Valves dub + SA', part: 'heart', sub: 'valves', handoff: '🚪 Gold dub hits flaps — Pacemaker chip shares timing.' },
  { label: '💧 Vein nephron loop', part: 'blood', sub: 'veins', handoff: '💧 Blue reclaim zips toward Kidneys → Nephron tubule.' },
  { label: '🔥 Stress cardiac Jump', part: 'hormones', sub: 'stress', handoff: '🔥 Jump! — Muscles → Cardiac red surge with HUD climb.' },
  { label: '🔁 Two-loop HUD', part: 'heart', sub: 'circulation', handoff: '🔁 HUD puff **two loops** — lung icon tints with breath.' },
  { label: '🎳 Cerebellum reflex', part: 'brain', sub: 'cerebellum', handoff: '🎳 Purple coach arc — Nerves → Reflex shortcut preview.' },
  { label: '🥁 Drum pacemaker', part: 'ears', sub: 'drum', handoff: '🥁 SA gold lands on drum — Heart → Pacemaker without Sounds.' },
  { label: '🩹 Platelet filter', part: 'blood', sub: 'platelets', handoff: '🩹 Amber docks Kidneys → Filtration glomerulus knob.' },
  { label: '🌬️ Airways loops', part: 'lungs', sub: 'airways', handoff: '🌬️ Cyan bronchi bridge Heart → Two loops on inhale.' },
  { label: '🌓 Hemisphere zaps', part: 'brain', sub: 'hemispheres', handoff: '🌓 Pink/blue halves mirror Brain → Neurons spark trains.' },
  { label: '🫧 Bladder ADH HUD', part: 'kidneys', sub: 'bladder', handoff: '🫧 HUD **% full** — ADH puff reads **hold** when swollen.' },
  { label: '🩸 Marrow platelets', part: 'bones', sub: 'marrow', handoff: '🩸 Amber trail to Blood → Platelets — HUD marrow factory.' },
  { label: '💚 Lymph filter', part: 'blood', sub: 'lymph', handoff: '💚 Green highway to Kidneys → Filtration glomerulus.' },
  { label: '🚪 Valves two loops', part: 'heart', sub: 'valves', handoff: '🚪 Flaps sync Heart → Two loops pulmonary leg.' },
  { label: '🧠 Memory hemispheres', part: 'brain', sub: 'memory', handoff: '🧠 Gold arc forks Brain → Two halves — Eye → Retina too.' },
  { label: '👁 Pupil stress HUD', part: 'eye', sub: 'pupil', handoff: '👁 Puff **dilate · sprint** with Hormones → Stress Jump!.' },
  { label: '🎞️ Retina hemispheres', part: 'eye', sub: 'retina', handoff: '🎞️ Optic gold splits pink/blue on Brain → Two halves.' },
  { label: '🔥 Adrenal pupil', part: 'hormones', sub: 'adrenal', handoff: '🔥 Jump! dilates Eye → Pupil — HUD sprint puff.' },
  { label: '🫁 Ribs circulation', part: 'bones', sub: 'ribs', handoff: '🫁 Chest arc brightens Heart → Two loops on inhale.' },
  { label: '🏭 Marrow factory HUD', part: 'blood', sub: 'cells', handoff: '🏭 Puff **marrow factory** — Jump! **factory surge**.' },
  { label: '🚽 Urethra drain', part: 'kidneys', sub: 'out', handoff: '🚽 Puff **drain · %** while balloon empties.' },
  { label: '🐚 Cochlea hemispheres', part: 'ears', sub: 'cochlea', handoff: '🐚 Yellow stem forks Brain → Two halves pink/blue.' },
  { label: '🦋 Thyroid metabolic', part: 'hormones', sub: 'thyroid', handoff: '🦋 Metabolic HUD on heart/lung icons — Two loops chip.' },
  { label: '💀 Skull zaps', part: 'bones', sub: 'skull', handoff: '💀 Helmet mirrors Brain → Neurons stem zaps.' },
  { label: '🌀 Gut veins', part: 'tummy', sub: 'gut', handoff: '🌀 Green squeeze zips toward Blood → Veins return.' },
  { label: '💧 Saliva ADH', part: 'mouth', sub: 'saliva', handoff: '💧 Puff **dry · conserve** — Kidneys → ADH reclaims water.' },
  { label: '🎛️ Pituitary calm', part: 'hormones', sub: 'pituitary', handoff: '🌿 HUD **calm · feedback** — pair Stress without Jump!.' },
  { label: '🦷 Enamel platelets', part: 'mouth', sub: 'teeth', handoff: '🦷 Amber guards Blood → Platelets at gums.' },
  { label: '📡 Messengers thyroid', part: 'hormones', sub: 'messengers', handoff: '📡 HUD **broadcast** + Thyroid **throttle**.' },
  { label: '🔦 Flash retina memory', part: 'eye', sub: 'cornea', handoff: '🔦 White zips meet Brain → Memory steady arc.' },
  { label: '🛡️ Cage broadcast HUD', part: 'bones', sub: 'ribs', handoff: '🛡️ Puff **rib breath** — Lungs → Diaphragm lift.' },
  { label: '🫁 Atria airways', part: 'heart', sub: 'atria', handoff: '🫁 **air meets heart** — Lungs → Airways inhale.' },
  { label: '🕸️ Capillary smooth', part: 'blood', sub: 'capillaries', handoff: '🕸️ **mesh delivery** — Muscles → Smooth belly.' },
  { label: '👁 Reflex pupil', part: 'nerves', sub: 'reflex', handoff: '👁 **blink arc** — Eye → Pupil shortcut.' },
  { label: '💧 Lymph saliva', part: 'blood', sub: 'lymph', handoff: '💧 **tonsil patrol** — Mouth → Saliva dry pair.' },
  { label: '🎹 Cochlea sound map', part: 'ears', sub: 'cochlea', handoff: '🎹 Turn Sounds on — HUD **live map**.' },
  { label: '💎 Cornea fovea focus', part: 'eye', sub: 'cornea', handoff: '💎 **bend light** — Lens **focus fovea**.' },
  { label: '🛡️ Patrol node loop', part: 'blood', sub: 'platelets', handoff: '🛡️ **steady patrol** — Lymph + Immune without Jump!.' },
  { label: '🛡️ Cage breeze ribs', part: 'bones', sub: 'ribs', handoff: '🛡️ **cage breeze** on Airways inhale.' },
  { label: '🍋 Bile enzyme team', part: 'tummy', sub: 'bile', handoff: '🍋 **emulsify team** ↔ Pancreas **enzyme meet**.' },
  { label: '☀️ Vitamin thyroid', part: 'skin', sub: 'melanin', handoff: '☀️ **vitamin trail** to Hormones → Thyroid.' },
  { label: '🔄 Gut cap waste', part: 'tummy', sub: 'gut', handoff: '🔄 **waste return** into capillary mesh.' },
  { label: '🤸 Canal coach', part: 'ears', sub: 'balance', handoff: '🤸 **spin coach** Jump! to Brain → Cerebellum.' },
  { label: '🕸️ Artery mesh leg', part: 'blood', sub: 'arteries', handoff: '🕸️ HUD **mesh leg** into Capillaries.' },
  { label: '🌊 Post-meal wave', part: 'muscles', sub: 'smooth', handoff: '🌊 Pancreas insulin **post-meal wave**.' },
  { label: '↩️ Retina cornea ray', part: 'eye', sub: 'retina', handoff: '↩️ Gold ray traces back to Cornea — Lens path too.' },
  { label: '💦 Urethra sweat budget', part: 'kidneys', sub: 'out', handoff: '💦 **water budget** pairs Skin → Sweat vs ADH.' },
  { label: '🍽️ Vein post-meal', part: 'blood', sub: 'veins', handoff: '🍽️ HUD **post-meal return** — Tummy → Intestines orange tail.' },
  { label: '💓 Filter pressure', part: 'kidneys', sub: 'filter', handoff: '💓 **sprint pressure** on Jump! — red zips from Arteries.' },
  { label: '🌀 Spin weave ear', part: 'ears', sub: 'balance', handoff: '🌀 Jump! **spin weave** — Cochlea yellow stem joins canals.' },
  { label: '🌡️ Touch thermal', part: 'skin', sub: 'touch', handoff: '🌡️ **thermal zip** — Sweat **heat flush** on Jump!.' },
  { label: '🔔 Ear recall', part: 'brain', sub: 'memory', handoff: '🔔 Sounds on — **L/R recall** with Cochlea stem.' },
  { label: '🔁 Sprint loops', part: 'muscles', sub: 'cardiac', handoff: '🔁 Jump! **sprint loops** — Heart + Lung loop tint.' },
  { label: '💨 Inhale surge', part: 'heart', sub: 'ventricles', handoff: '💨 **lung surge** / **inhale surge** with Lung loop.' },
  { label: '🔵 Stomach return', part: 'tummy', sub: 'stomach', handoff: '🔵 **slow return** zips to Blood → Veins.' },
  { label: '🛡️ Tonsil gate', part: 'mouth', sub: 'chew', handoff: '🛡️ **tonsil gate** — Blood → Lymph green loop.' },
  { label: '🥁 Lub dub drum', part: 'ears', sub: 'drum', handoff: '🥁 HUD **lub · dub** — Pacemaker gold without Sounds.' },
  { label: '🏜️ ADH dry touch', part: 'kidneys', sub: 'adh', handoff: '🏜️ **dry skin zip** pairs Skin → Touch conserve.' },
  { label: '💧 Fill wave atria', part: 'heart', sub: 'atria', handoff: '💧 HUD **fill wave** pours into Ventricles chip.' },
  { label: '💧 Wet gate chew', part: 'mouth', sub: 'chew', handoff: '💧 **wet gate** — Saliva chip + tonsil loop.' },
  { label: '💛 SA vent squeeze', part: 'nerves', sub: 'signals', handoff: '💛 Gold signals land on Heart → Ventricles.' },
  { label: '🕸️ Stomach mesh', part: 'blood', sub: 'capillaries', handoff: '🕸️ HUD **stomach mesh** — Tummy → Stomach orange soak.' },
  { label: '💨 Stress vent surge', part: 'hormones', sub: 'stress', handoff: '💨 Jump! **vent surge** — Ventricles + Lung loop.' },
  { label: '🏃 Motor zap recall', part: 'brain', sub: 'zaps', handoff: '🏃 Jump! **motor recall** — Arm → Muscles practice arc.' },
  { label: '🚪 Valve back-pressure', part: 'heart', sub: 'valves', handoff: '🚪 HUD **back-pressure** — Atria **fill wave** on dub.' },
  { label: '🫁 Dome inhale fill', part: 'lungs', sub: 'diaphragm', handoff: '🫁 **inhale fill** — Heart → Atria pink return.' },
  { label: '🏭 Marrow factory mesh', part: 'blood', sub: 'cells', handoff: '🏭 Jump! **factory mesh** — Bones → Marrow spawns.' },
  { label: '🛡️ Chew shield patrol', part: 'mouth', sub: 'chew', handoff: '🛡️ Jump! **chew shield** — Platelets + Lymph.' },
  { label: '🦋 Thyroid squeeze', part: 'hormones', sub: 'thyroid', handoff: '🦋 **metabolic squeeze** on Heart → Ventricles.' },
  { label: '⚡ Fast reflex arc', part: 'nerves', sub: 'reflex', handoff: '⚡ Jump! **fast arc** — Brain → Zaps stem too.' },
  { label: '🥁 Dub phase SA', part: 'heart', sub: 'pacemaker', handoff: '🥁 HUD **dub phase** — Valves flap timing.' },
  { label: '🛡️ Rib cage fill', part: 'bones', sub: 'ribs', handoff: '🛡️ **cage fill** on inhale — Heart → Atria.' },
  { label: '🫁 Dome sync loop', part: 'blood', sub: 'pulmonary', handoff: '🫁 **dome sync** — Lungs → Diaphragm breath.' },
  { label: '🛡️ Enamel mouth gate', part: 'mouth', sub: 'enamel', handoff: '🛡️ **mouth gate** — Platelets + Immune patrol.' },
  { label: '🦋 Throttle meet', part: 'tummy', sub: 'pancreas', handoff: '🦋 **throttle meet** — Hormones → Thyroid.' },
  { label: '👁 Blink coach', part: 'nerves', sub: 'spinal', handoff: '👁 **blink coach** — Nerves → Reflex shortcut.' },
  { label: '🫀 Sternum pump', part: 'heart', sub: 'circulation', handoff: '🫀 HUD **sternum pump** — Bones → Rib cage lift.' },
  { label: '💧 Return wave', part: 'heart', sub: 'vessels', handoff: '💧 **return wave** into Heart → Atria on inhale.' },
  { label: '🥁 Dub wiggle', part: 'ears', sub: 'drum', handoff: '🥁 **dub wiggle** — Heart → Valves same phase.' },
  { label: '🛡️ Tonsil gate enamel', part: 'mouth', sub: 'enamel', handoff: '🛡️ **tonsil gate** — Blood → Lymph loop.' },
  { label: '🔥 Sprint lub', part: 'hormones', sub: 'stress', handoff: '🔥 Jump! **sprint lub** — Heart → Pacemaker doubles.' },
  { label: '🧠 Recall coach', part: 'brain', sub: 'memory', handoff: '🧠 **recall coach** — Nerves → Spinal + Sounds.' },
  { label: '🛡️ Cage pump vent', part: 'heart', sub: 'ventricles', handoff: '🛡️ HUD **cage pump** — Bones → Rib cage squeeze.' },
  { label: '🫀 Aortic root', part: 'blood', sub: 'arteries', handoff: '🫀 **aortic root** — Heart → Two loops red leg.' },
  { label: '🥁 Ripple lub ear', part: 'ears', sub: 'cochlea', handoff: '🥁 **ripple lub** — Eardrum wiggle with Valves.' },
  { label: '💧 Wet shield duo', part: 'mouth', sub: 'saliva', handoff: '💧 **wet shield** — Enamel chip guards too.' },
  { label: '💧 Reclaim coach', part: 'kidneys', sub: 'adh', handoff: '💧 **reclaim coach** — Nephron tubule ring.' },
  { label: '↔️ L/R highway', part: 'brain', sub: 'hemispheres', handoff: '↔️ Pink/blue split — Nerves → Spinal canal.' },
  { label: '🥁 Ripple phase SA', part: 'heart', sub: 'pacemaker', handoff: '🥁 **ripple phase** — Cochlea spiral + drum.' },
  { label: '🫀 Return root veins', part: 'blood', sub: 'veins', handoff: '🫀 **return root** — Heart → Two loops blue leg.' },
  { label: '💧 Coach ring filter', part: 'kidneys', sub: 'filter', handoff: '💧 **coach ring** — ADH heart HUD blue ring.' },
  { label: '👅 Taste wet tongue', part: 'mouth', sub: 'tongue', handoff: '👅 **taste wet** — Saliva shiny drops.' },
  { label: '⛑️ Helmet split skull', part: 'bones', sub: 'skull', handoff: '⛑️ **helmet split** — Brain → Two halves.' },
  { label: '⚡ Stem split signals', part: 'nerves', sub: 'signals', handoff: '⚡ **stem split** — Nerves → Spinal fork.' },
  { label: '💓 Pressure coil', part: 'kidneys', sub: 'nephron', handoff: '💓 **pressure coil** — Filter glomerulus mesh.' },
  { label: '💧 Return echo', part: 'blood', sub: 'veins', handoff: '💧 **return echo** — Heart → Atria wave.' },
  { label: '🥁 Ripple dub drum', part: 'ears', sub: 'drum', handoff: '🥁 **ripple dub** — Pacemaker SA phase.' },
  { label: '👅 Taste gate chew', part: 'mouth', sub: 'chew', handoff: '👅 **taste gate** — Tongue + Saliva wet.' },
  { label: '💀 Helmet recall', part: 'bones', sub: 'skull', handoff: '💀 **helmet recall** — Brain → Memory arc.' },
  { label: '⚡ Stem arc reflex', part: 'nerves', sub: 'reflex', handoff: '⚡ **stem arc** — Signals + blink coach.' },
  { label: '🫀 Wave echo vessels', part: 'heart', sub: 'vessels', handoff: '🫀 **wave echo** — Blood → Veins blue leg.' },
  { label: '🌀 Ripple spin ear', part: 'ears', sub: 'balance', handoff: '🌀 **ripple spin** — Cochlea weave on Jump!.' },
  { label: '💧 Coil ring ADH', part: 'kidneys', sub: 'adh', handoff: '💧 **coil ring** — Filter + heart HUD.' },
  { label: '🦷 Grind gate teeth', part: 'mouth', sub: 'teeth', handoff: '🦷 **grind gate** — Tongue taste while chew.' },
  { label: '🪜 Canal recall spine', part: 'bones', sub: 'spine', handoff: '🪜 **canal recall** — Brain → Memory.' },
  { label: '👁 Stem blink pupil', part: 'eye', sub: 'pupil', handoff: '👁 **stem blink** — Nerves → Reflex arc.' },
  { label: '🫀 Root echo loops', part: 'heart', sub: 'circulation', handoff: '🫀 **root echo** — Blood → Veins atria inlet.' },
  { label: '🥁 Spin lub cochlea', part: 'ears', sub: 'cochlea', handoff: '🥁 **spin lub** — Eardrum cyan weave on beat.' },
  { label: '💧 Tubule ring ADH', part: 'kidneys', sub: 'nephron', handoff: '💧 **tubule ring** — ADH reclaim when bladder full.' },
  { label: '🛡️ Shield grind enamel', part: 'mouth', sub: 'enamel', handoff: '🛡️ **shield grind** — Teeth icy shield while chewing.' },
  { label: '🪜 Stack recall ribs', part: 'bones', sub: 'ribs', handoff: '🪜 **stack recall** — Spine sternum→vertebrae zips.' },
  { label: '👁 Sprint blink stress', part: 'hormones', sub: 'stress', handoff: '👁 **sprint blink** — Pupil lid snap on Jump!.' },
  { label: '💧 Fill echo atria', part: 'heart', sub: 'atria', handoff: '💧 **fill echo** — Two loops pink inlet on inhale.' },
  { label: '🥁 Dub spin valves', part: 'heart', sub: 'valves', handoff: '🥁 **dub spin** — Cochlea spiral on dub beat.' },
  { label: '🎈 Hold ring bladder', part: 'kidneys', sub: 'bladder', handoff: '🎈 **hold ring** — ADH reclaim when swollen.' },
  { label: '💧 Rinse gate saliva', part: 'mouth', sub: 'saliva', handoff: '💧 **rinse gate** — Teeth shield while chewing.' },
  { label: '⛑️ Crest stack skull', part: 'bones', sub: 'skull', handoff: '⛑️ **crest stack** — Spine sternum→helmet zip.' },
  { label: '👁 Lub blink pacemaker', part: 'heart', sub: 'pacemaker', handoff: '👁 **lub blink** — Pupil lid on SA lub.' },
  { label: '💨 Surge echo ventricles', part: 'heart', sub: 'ventricles', handoff: '💨 **surge echo** — Two loops on vent squeeze.' },
  { label: '🥁 Dub spin drum', part: 'ears', sub: 'drum', handoff: '🥁 **dub spin** — Balance semicircular weave.' },
  { label: '💧 Drain ring filter', part: 'kidneys', sub: 'filter', handoff: '💧 **drain ring** — Bladder ureter motes.' },
  { label: '🫧 Bubble gate chew', part: 'mouth', sub: 'chew', handoff: '🫧 **bubble gate** — Saliva shiny foam.' },
  { label: '🪖 Crest recall memory', part: 'brain', sub: 'memory', handoff: '🪖 **crest recall** — Skull helmet arc.' },
  { label: '👁 Blink lub reflex', part: 'nerves', sub: 'reflex', handoff: '👁 **blink lub** — Pacemaker SA + lid snap.' },
  { label: '💧 Fill surge atria', part: 'heart', sub: 'atria', handoff: '💧 **fill surge** — Ventricles pour on squeeze.' },
  { label: '🥁 Lub spin balance', part: 'ears', sub: 'balance', handoff: '🥁 **lub spin** — Cochlea + canal weave.' },
  { label: '💧 Tubule drain nephron', part: 'kidneys', sub: 'nephron', handoff: '💧 **tubule drain** — Bladder ureter reclaim.' },
  { label: '🫧 Foam gate tongue', part: 'mouth', sub: 'tongue', handoff: '🫧 **foam gate** — Saliva shiny bubbles.' },
  { label: '🪜 Canal crest spine', part: 'bones', sub: 'spine', handoff: '🪜 **canal crest** — Memory gold through canal.' },
  { label: '🔥 Sprint lub reflex', part: 'hormones', sub: 'stress', handoff: '🔥 **sprint lub** — Reflex arc on Jump!.' },
  { label: '🫀 Wave surge vessels', part: 'heart', sub: 'vessels', handoff: '🫀 **wave surge** — Ventricles fill+squeeze echo.' },
  { label: '🥁 Dub lub drum', part: 'ears', sub: 'drum', handoff: '🥁 **dub lub** — Cochlea spiral on mid-vent dub.' },
  { label: '💦 Cool drain urethra', part: 'kidneys', sub: 'out', handoff: '💦 **cool drain** — ADH reclaim while emptying.' },
  { label: '💧 Rinse foam enamel', part: 'mouth', sub: 'enamel', handoff: '💧 **rinse foam** — Saliva shields between chews.' },
  { label: '⛑️ Helmet crest skull', part: 'bones', sub: 'skull', handoff: '⛑️ **helmet crest** — Memory gold mid-breath.' },
  { label: '🥁 Sprint dub pacemaker', part: 'heart', sub: 'pacemaker', handoff: '🥁 **sprint dub** — Stress Jump! doubles SA dub.' },
  { label: '🫀 Echo surge atria', part: 'heart', sub: 'atria', handoff: '🫀 **echo surge** — Blood → Veins return on inhale.' },
  { label: '💜 Purple drain filter', part: 'kidneys', sub: 'filter', handoff: '💜 **purple drain** — Urethra exit while emptying.' },
  { label: '🛡️ Grind foam teeth', part: 'mouth', sub: 'teeth', handoff: '🛡️ **grind foam** — Enamel + Saliva while chewing.' },
  { label: '↔️ Split crest skull', part: 'bones', sub: 'skull', handoff: '↔️ **split crest** — Two halves pink/blue sutures.' },
  { label: '👁 Blink dub reflex', part: 'nerves', sub: 'reflex', handoff: '👁 **blink dub** — Stress Jump! lid meets dub beat.' },
  { label: '🫀 Return surge atria', part: 'heart', sub: 'atria', handoff: '🫀 **return surge** — Two loops systemic leg on inhale.' },
  { label: '🥁 Lub dub pacemaker', part: 'heart', sub: 'pacemaker', handoff: '🥁 **lub dub** — Ears → Eardrum mid-beat.' },
  { label: '💧 Tubule drain urethra', part: 'kidneys', sub: 'out', handoff: '💧 **tubule drain** — Nephron path while full.' },
  { label: '🫧 Bubble foam chew', part: 'mouth', sub: 'chew', handoff: '🫧 **bubble foam** — Teeth + Saliva while chewing.' },
  { label: '↔️ Recall split memory', part: 'brain', sub: 'memory', handoff: '↔️ **recall split** — Two halves on Jump!.' },
  { label: '👁 Stem dub pupil', part: 'eye', sub: 'pupil', handoff: '👁 **stem dub** — Reflex lid on dub beat.' },
  { label: '💨 Vent return ventricles', part: 'heart', sub: 'ventricles', handoff: '💨 **vent return** — Two loops refill on relax.' },
  { label: '🥁 Dub phase valves', part: 'heart', sub: 'valves', handoff: '🥁 **dub phase** — Pacemaker SA outlet timing.' },
  { label: '💧 Hold drain bladder', part: 'kidneys', sub: 'bladder', handoff: '💧 **hold drain** — Urethra when very full.' },
  { label: '💧 Wet foam saliva', part: 'mouth', sub: 'saliva', handoff: '💧 **wet foam** — Chew chip while jaws work.' },
  { label: '⛑️ Helmet split halves', part: 'bones', sub: 'skull', handoff: '⛑️ **helmet split** — Two halves pink/blue.' },
  { label: '⚡ Sprint dub signals', part: 'nerves', sub: 'signals', handoff: '⚡ **sprint dub** — Pupil Jump! cranial path.' },
  { label: '💧 Fill wave ventricles', part: 'heart', sub: 'ventricles', handoff: '💧 **fill wave** — Atria tops up diastole.' },
  { label: '🥁 Dub wiggle cochlea', part: 'ears', sub: 'cochlea', handoff: '🥁 **dub wiggle** — Heart → Valves outlet snap.' },
  { label: '💧 Coil drain bladder', part: 'kidneys', sub: 'bladder', handoff: '💧 **coil drain** — Filtration ureter coil.' },
  { label: '👅 Taste foam tongue', part: 'mouth', sub: 'tongue', handoff: '👅 **taste foam** — Teeth crowns while chewing.' },
  { label: '🪖 Crest recall skull', part: 'bones', sub: 'skull', handoff: '🪖 **crest recall** — Memory gold mid-breath.' },
  { label: '⚡ Stem sprint reflex', part: 'nerves', sub: 'reflex', handoff: '⚡ **stem sprint** — Action potentials on Jump!.' },
  { label: '💨 Surge return ventricles', part: 'heart', sub: 'ventricles', handoff: '💨 **surge return** — Two loops systemic leg.' },
  { label: '💨 Surge return loops', part: 'heart', sub: 'circulation', handoff: '💨 **surge return** — Ventricles after squeeze.' },
  { label: '🥁 Ripple lub drum', part: 'ears', sub: 'drum', handoff: '🥁 **ripple lub** — Cochlea spiral early lub.' },
  { label: '💜 Pressure coil filter', part: 'kidneys', sub: 'filter', handoff: '💜 **pressure coil** — Nephron tubule coil.' },
  { label: '🫀 Echo return atria', part: 'heart', sub: 'atria', handoff: '🫀 **echo return** — Two loops mid-breath refill.' },
  { label: '🫀 Echo return loops', part: 'heart', sub: 'circulation', handoff: '🫀 **echo return** — Atria venous ripple.' },
  { label: '🥁 Phase lub pacemaker', part: 'heart', sub: 'pacemaker', handoff: '🥁 **phase lub** — Cochlea spiral early systole.' },
  { label: '🥁 Phase lub cochlea', part: 'ears', sub: 'cochlea', handoff: '🥁 **phase lub** — Pacemaker SA into spiral.' },
  { label: '💜 Reclaim coil filter', part: 'kidneys', sub: 'filter', handoff: '💜 **reclaim coil** — ADH tightens recovery.' },
  { label: '💜 Reclaim coil ADH', part: 'kidneys', sub: 'adh', handoff: '💜 **reclaim coil** — Filtration glomerulus.' },
  { label: '💧 Wave return atria', part: 'heart', sub: 'atria', handoff: '💧 **wave return** — Vessels pour in on inhale.' },
  { label: '💧 Wave return vessels', part: 'heart', sub: 'vessels', handoff: '💧 **wave return** — Atria while ventricles relax.' },
  { label: '🥁 Spin lub drum', part: 'ears', sub: 'drum', handoff: '🥁 **spin lub** — Pacemaker SA to membrane.' },
  { label: '🥁 Spin lub pacemaker', part: 'heart', sub: 'pacemaker', handoff: '🥁 **spin lub** — Eardrum hearing arc.' },
  { label: '💧 Tubule reclaim nephron', part: 'kidneys', sub: 'nephron', handoff: '💧 **tubule reclaim** — ADH when water scarce.' },
  { label: '💧 Tubule reclaim ADH', part: 'kidneys', sub: 'adh', handoff: '💧 **tubule reclaim** — Nephron purple coil.' },
  { label: '🫀 Root surge veins', part: 'blood', sub: 'veins', handoff: '🫀 **root surge** — Two loops return leg peak.' },
  { label: '🫀 Root surge loops', part: 'heart', sub: 'circulation', handoff: '🫀 **root surge** — Blood → Veins inhale.' },
  { label: '🥁 Dub weave drum', part: 'ears', sub: 'drum', handoff: '🥁 **dub weave** — Balance mid-beat weave.' },
  { label: '🥁 Dub weave balance', part: 'ears', sub: 'balance', handoff: '🥁 **dub weave** — Eardrum membrane.' },
  { label: '💧 Hold reclaim bladder', part: 'kidneys', sub: 'bladder', handoff: '💧 **hold reclaim** — ADH mid-fill conserve.' },
  { label: '💧 Hold reclaim ADH', part: 'kidneys', sub: 'adh', handoff: '💧 **hold reclaim** — Bladder storage.' },
  { label: '💓 Aortic surge ventricles', part: 'heart', sub: 'ventricles', handoff: '💓 **aortic surge** — Blood → Arteries root.' },
  { label: '💓 Aortic surge arteries', part: 'blood', sub: 'arteries', handoff: '💓 **aortic surge** — Ventricles outlet squeeze.' },
  { label: '🥁 Lub sprint pacemaker', part: 'heart', sub: 'pacemaker', handoff: '🥁 **lub sprint** — Reflex arc on Jump!.' },
  { label: '🥁 Lub sprint reflex', part: 'nerves', sub: 'reflex', handoff: '🥁 **lub sprint** — Pacemaker beat meets shortcut.' },
]
import { unlockAudio, stampChime } from '../audio'
import { canSpeak, speak, speakSampleFor, stopSpeaking, getVoice, setVoice, listVoices, preloadNarration, type VoiceId } from '../narration'
import { highlight } from '../materials'

type TourCard = {
  id: string
  emoji: string
  name: string
  ready: boolean
  onPlay?: () => void
}

const TOUR_STAMP: Record<string, string> = {
  feed: '🍎',
  sip: '🥤',
  jump: '🏃',
  rest: '😴',
  compare: '⚖️',
  spark: '❤️',
  breathe: '🫁',
  smell: '👃',
  hear: '👂',
  light: '🔦',
  tickle: '🤭',
  hot: '🔥',
  cold: '❄️',
  booboo: '🩹',
}

function ToursHub({ open, onClose, onFeedPick }: { open: boolean; onClose: () => void; onFeedPick: () => void }) {
  const sparkReady = useStore((s) => s.sparkReady)
  const tourHistory = useStore((s) => s.tourHistory)
  if (!open) return null
  const cards: TourCard[] = [
    { id: 'fullday', emoji: '🌅', name: 'Full day', ready: true, onPlay: () => useStore.getState().startFullDayTour() },
    { id: 'feed', emoji: '🍎', name: 'Feed', ready: true, onPlay: onFeedPick },
    { id: 'sip', emoji: '🥤', name: 'Sip', ready: true, onPlay: () => useStore.getState().startSipTour() },
    { id: 'jump', emoji: '🏃', name: 'Jump', ready: true, onPlay: () => useStore.getState().startJumpTour() },
    { id: 'rest', emoji: '😴', name: 'Rest', ready: true, onPlay: () => useStore.getState().startRestTour() },
    {
      id: 'compare',
      emoji: '⚖️',
      name: 'Compare',
      ready: true,
      onPlay: () => useStore.getState().startCompareTour(),
    },
    {
      id: 'spark',
      emoji: '❤️↔🫁',
      name: 'Pulse↔Breath',
      ready: sparkReady,
      onPlay: () => useStore.getState().startHeartLungSpark(),
    },
    { id: 'breathe', emoji: '🫁', name: 'Breathe', ready: true, onPlay: () => useStore.getState().startBreatheTour() },
    { id: 'smell', emoji: '👃', name: 'Smell', ready: true, onPlay: () => useStore.getState().startSmellTour() },
    { id: 'hear', emoji: '👂', name: 'Hear', ready: true, onPlay: () => useStore.getState().startHearTour() },
    { id: 'light', emoji: '🔦', name: 'Light', ready: true, onPlay: () => useStore.getState().startLightTour() },
    { id: 'tickle', emoji: '🤭', name: 'Tickle', ready: true, onPlay: () => useStore.getState().startTickleTour() },
    { id: 'hot', emoji: '🔥', name: 'Hot', ready: true, onPlay: () => useStore.getState().startHotTour() },
    { id: 'cold', emoji: '❄️', name: 'Cold', ready: true, onPlay: () => useStore.getState().startColdTour() },
    { id: 'booboo', emoji: '🩹', name: 'Booboo', ready: true, onPlay: () => useStore.getState().startBoobooTour() },
  ]
  return (
    <div className="sheet-backdrop" role="presentation" onClick={onClose}>
      <div className="sheet tours-sheet" role="dialog" aria-label="How it works" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <h3>🎮 How it works</h3>
          <button type="button" className="btn round" onClick={onClose} aria-label="Close stories">✕</button>
        </div>
        <p className="sheet-sub">Pick a trip — Full day plays Feed then Sip.</p>
        <div className="tour-history" aria-label="Recent stories">
          <span className="tour-history-label">Recent</span>
          {tourHistory.length === 0 ? (
            <span className="tour-history-empty">Play a story to see it here</span>
          ) : (
            tourHistory.map((kind) => (
              <button
                key={kind}
                type="button"
                className="tour-history-stamp"
                title={`Replay ${kind}`}
                aria-label={`Replay ${kind}`}
                onClick={() => {
                  useStore.getState().replayTourKind(kind)
                  onClose()
                }}
              >
                {TOUR_STAMP[kind] ?? '🔁'}
              </button>
            ))
          )}
        </div>
        <div className="tour-grid">
          {cards.map((c) => (
            <button
              key={c.id}
              type="button"
              className={'tour-card' + (c.ready ? '' : ' soon')}
              disabled={!c.ready}
              onClick={() => {
                if (!c.ready || !c.onPlay) return
                c.onPlay()
                onClose()
              }}
            >
              <span className="tour-emoji">{c.emoji}</span>
              <b>{c.name}</b>
              {!c.ready ? <small>soon</small> : <small>play</small>}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function FeedFoodPicker({ open, onClose }: { open: boolean; onClose: () => void }) {
  const tummyFull = useStore((s) => s.tummyFull)
  if (!open) return null
  const foods = Object.entries(FEED_FOODS) as [FeedFood, (typeof FEED_FOODS)[FeedFood]][]
  return (
    <div className="sheet-backdrop" role="presentation" onClick={onClose}>
      <div className="sheet feed-sheet" role="dialog" aria-label="Pick a food" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <h3>🍎 Feed</h3>
          <button type="button" className="btn round" onClick={onClose} aria-label="Close food picker">✕</button>
        </div>
        <p className="sheet-sub">
          {tummyFull ? 'Tummy feels full — cozy pause. Sip is still OK!' : 'Different foods, same tummy trip.'}
        </p>
        <div className="food-grid">
          {foods.map(([id, f]) => (
            <button
              key={id}
              type="button"
              className={'tour-card food-card' + (tummyFull ? ' soon' : '')}
              disabled={tummyFull}
              onClick={() => {
                useStore.getState().startFeed(id)
                onClose()
              }}
            >
              <span className="tour-emoji">{f.emoji}</span>
              <b>{f.name}</b>
              <small>{tummyFull ? 'full' : f.burp ? 'slow · burp' : id === 'milk' ? 'fast' : 'classic'}</small>
            </button>
          ))}
        </div>
        {tummyFull ? (
          <button
            type="button"
            className="btn big"
            style={{ width: '100%', marginTop: 12 }}
            onClick={() => {
              useStore.getState().startSipTour()
              onClose()
            }}
          >
            🥤 <b>Sip instead</b>
          </button>
        ) : null}
      </div>
    </div>
  )
}

/** Nested zoom trail — tap a segment to zoom out one layer. Hidden on whole-body overview. */
function DepthCrumbs({ part, sub }: { part: Part; sub: string | null }) {
  if (part === 'body') return null
  const st = useStore.getState
  const info = PARTS[part]
  const ladder = zoomLadderFor(part)
  type Seg = { key: string; label: string; on?: boolean; go: () => void; ellipsis?: boolean }
  const segs: Seg[] = [
    { key: 'body', label: '🧒 Body', go: () => st().focusPart('body') },
    {
      key: part,
      label: `${info.emoji} ${info.title === 'Lungs' && ladder?.includes('smell') ? 'Head' : info.title}`,
      on: !sub,
      go: () => st().setSub(null),
    },
  ]
  if (sub) {
    const i = ladder ? ladder.indexOf(sub) : -1
    const pathIds = i >= 0 ? ladder!.slice(0, i + 1) : [sub]
    // Keep trail short: first + last two when deep.
    const showIds: (string | null)[] =
      pathIds.length <= 3 ? pathIds : [pathIds[0]!, null, ...pathIds.slice(-2)]
    for (const id of showIds) {
      if (id === null) {
        segs.push({ key: '…', label: '…', ellipsis: true, go: () => {} })
        continue
      }
      const s = info.subs.find((x) => x.id === id)
      const short =
        id === 'smell' || id === 'nares'
          ? id === 'smell'
            ? 'Nose'
            : 'Nares'
          : id === 'turbinates'
            ? 'Turbinate'
            : (s?.title ?? id)
      segs.push({
        key: id,
        label: `${s?.emoji ?? '•'} ${short}`,
        on: id === sub,
        go: () => st().setSub(id),
      })
    }
  }
  return (
    <div className="crumbs depth-crumbs" aria-label="Zoom path">
      {segs.map((seg, idx) => (
        <span key={seg.key + idx} className="crumb-wrap">
          {idx > 0 ? <span className="crumb-sep" aria-hidden>›</span> : null}
          {seg.ellipsis ? (
            <span className="crumb ellipsis" aria-hidden>…</span>
          ) : (
            <button
              type="button"
              className={'crumb' + (seg.on ? ' on' : '')}
              onClick={seg.go}
              aria-current={seg.on ? 'location' : undefined}
            >
              {seg.label}
            </button>
          )}
        </span>
      ))}
    </div>
  )
}

/** R18 parent prompt pack v2 — mapped to shipped tours. */
const PARENT_TIPS_V2: { tour: string; emoji: string; tip: string; play: () => void }[] = [
  { tour: 'Feed', emoji: '🍎', tip: 'Feed Milo, then press Jump! — food trip + heart race.', play: () => useStore.getState().startFeed() },
  { tour: 'Jump', emoji: '🏃', tip: 'Run Jump! together — watch heart and lungs speed up.', play: () => useStore.getState().startJumpTour() },
  { tour: 'Rest', emoji: '😴', tip: 'After Jump, play Rest — feel the calm vs the race.', play: () => useStore.getState().startRestTour() },
  { tour: 'Tickle', emoji: '🤭', tip: 'Tickle, then flip L/R arm — same zap, other side.', play: () => useStore.getState().startTickleTour() },
  { tour: 'Smell', emoji: '👃', tip: 'Smell tour, then peel Nose layers — sniff → memory.', play: () => useStore.getState().startSmellTour() },
  { tour: 'Sip', emoji: '🥤', tip: 'Sip a drink tour, then peel Kidneys for the filter.', play: () => useStore.getState().startSipTour() },
  { tour: 'Booboo', emoji: '🩹', tip: 'Booboo tour, then open Skin → Defense for the patrol.', play: () => useStore.getState().startBoobooTour() },
  { tour: 'Light', emoji: '🔦', tip: 'Light tour with Flashlight on — cornea → retina.', play: () => useStore.getState().startLightTour() },
]

function ParentTipsDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null
  return (
    <div className="sheet-backdrop" role="presentation" onClick={onClose}>
      <div className="sheet parent-tips-sheet" role="dialog" aria-label="Try with a grown-up" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <h3>🧑‍🧒 Try with a grown-up</h3>
          <button type="button" className="btn round" onClick={onClose} aria-label="Close tips">✕</button>
        </div>
        <p className="sheet-sub">8 short prompts — tap Play to start that tour together.</p>
        <ul className="parent-tip-list parent-tip-list-v2">
          {PARENT_TIPS_V2.map((row) => (
            <li key={row.tour}>
              <span className="parent-tip-text">
                <b>{row.emoji} {row.tour}</b> — {row.tip}
              </span>
              <button
                type="button"
                className="btn parent-tip-play"
                onClick={() => {
                  row.play()
                  onClose()
                }}
              >
                Play
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className="btn big" onClick={onClose}>
          Got it
        </button>
      </div>
    </div>
  )
}

function ArmSideFlip({ show }: { show: boolean }) {
  const side = useStore((s) => s.side)
  if (!show) return null
  return (
    <div className="arm-side-flip" onClick={(e) => e.stopPropagation()}>
      <span className="arm-side-label">Arm</span>
      <button
        type="button"
        className={'arm-side-btn' + (side === -1 ? ' on' : '')}
        aria-pressed={side === -1}
        onClick={() => useStore.setState({ side: -1 })}
      >
        L
      </button>
      <button
        type="button"
        className={'arm-side-btn' + (side === 1 ? ' on' : '')}
        aria-pressed={side === 1}
        onClick={() => useStore.setState({ side: 1 })}
      >
        R
      </button>
    </div>
  )
}

function OptionsDrawer({ open, onClose, onParentTips }: { open: boolean; onClose: () => void; onParentTips: () => void }) {
  const sound = useStore((s) => s.sound)
  const showLabels = useStore((s) => s.showLabels)
  const reducedMotion = useStore((s) => s.reducedMotion)
  const deepCopy = useStore((s) => s.deepCopy)
  const sillyGuts = useStore((s) => s.sillyGuts)
  const celebrate = useStore((s) => s.celebrate)
  const visited = useStore((s) => s.visited)
  const st = useStore.getState
  if (!open) return null
  return (
    <div className="sheet-backdrop" role="presentation" onClick={onClose}>
      <div className="sheet options-sheet" role="dialog" aria-label="Options" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <h3>⚙️ Options</h3>
          <button type="button" className="btn round" onClick={onClose} aria-label="Close options">✕</button>
        </div>
        <div className="opt-list">
          <button type="button" className={'opt-row' + (deepCopy ? ' on' : '')} onClick={() => st().toggleDeepCopy()}>
            <span>{deepCopy ? '📚' : '🧒'}</span> <b>Copy</b> <em>{deepCopy ? 'Deeper' : 'Kid'}</em>
          </button>
          <button type="button" className={'opt-row' + (sillyGuts ? ' on' : '')} onClick={() => st().toggleSillyGuts()}>
            <span>💨</span> <b>Silly guts</b> <em>{sillyGuts ? 'on' : 'off'}</em>
          </button>
          <button type="button" className={'opt-row' + (celebrate ? ' on' : '')} onClick={() => st().toggleCelebrate()}>
            <span>✨</span> <b>Celebrate</b> <em>{celebrate ? 'on' : 'off'}</em>
          </button>
          <button type="button" className={'opt-row' + (showLabels ? ' on' : '')} onClick={() => st().toggleLabels()}>
            <span>🏷️</span> <b>Labels</b> <em>{showLabels ? 'on' : 'off'}</em>
          </button>
          <button
            type="button"
            className={'opt-row' + (sound ? ' on' : ' mute-master')}
            onClick={() => {
              st().toggleSound()
              unlockAudio()
            }}
            aria-pressed={!sound}
            aria-label={sound ? 'Sounds on' : 'Sounds off — master mute'}
          >
            <span aria-hidden>{sound ? '🔔' : '🔕'}</span>{' '}
            <b>{sound ? 'Sounds' : 'Sounds off'}</b> <em>{sound ? 'on' : 'mute'}</em>
          </button>
          <button type="button" className={'opt-row' + (reducedMotion ? ' on' : '')} onClick={() => st().toggleReducedMotion()}>
            <span>🐢</span> <b>Short trails</b> <em>{reducedMotion ? 'on' : 'off'}</em>
          </button>
          <button
            type="button"
            className="opt-row"
            onClick={() => {
              onClose()
              onParentTips()
            }}
          >
            <span>❓</span> <b>Grown-up tips</b> <em>play prompts</em>
          </button>
          <button
            type="button"
            className="opt-row"
            onClick={() => {
              onClose()
              // Voice picker opened by parent via callback — use custom event.
              window.dispatchEvent(new CustomEvent('milo-open-voice'))
            }}
          >
            <span>🎙️</span> <b>Narration</b> <em>voice</em>
          </button>
        </div>
        <p className="sheet-sub discovery-count" aria-live="polite">
          ✦ {visited.length} / {TOUR.length} parts explored
        </p>
      </div>
    </div>
  )
}

function BodyPartExplorer({
  visited,
  next,
  chestCoach,
  onPick,
}: {
  visited: Part[]
  next: Part | null
  chestCoach: boolean
  onPick: (p: Part) => void
}) {
  const unvisited = TOUR.filter((p) => !visited.includes(p))
  const tryList = useMemo(() => {
    if (chestCoach) {
      return (['heart', 'lungs'] as Part[]).filter((p) => !visited.includes(p))
    }
    const out: Part[] = []
    if (next && !out.includes(next)) out.push(next)
    for (const p of unvisited) {
      if (out.length >= 3) break
      if (!out.includes(p)) out.push(p)
    }
    return out
  }, [next, unvisited, chestCoach])
  return (
    <div className="part-explorer">
      <p className="overlay-sub try-next-label">Try next</p>
      <div className="chips try-next">
        {tryList.map((p) => (
          <button key={p} type="button" className={'chip' + (p === next ? ' on' : '')} onClick={() => onPick(p)}>
            {PARTS[p].emoji} {PARTS[p].title}
          </button>
        ))}
      </div>
      <details className="paired-lessons">
        <summary>Paired stories</summary>
        <div className="chips paired">
          {PAIRED_TOURS.map((pair) => (
            <button
              key={pair.label}
              type="button"
              className="chip"
              onClick={() => {
                if (pair.armSide) useStore.getState().focusPart('arm', pair.armSide)
                else onPick(pair.part)
                useStore.getState().setSub(pair.sub)
                useStore.setState({ inside: true, peelTarget: 1, peeked: true, handoff: pair.handoff })
              }}
            >
              {pair.label}
            </button>
          ))}
        </div>
      </details>
      <details className="all-parts">
        <summary>All body parts ({TOUR.length})</summary>
        <div className="chips picker">
          {TOUR.map((p) => (
            <button key={p} type="button" className={'chip' + (visited.includes(p) ? ' done' : '')} onClick={() => onPick(p)}>
              {PARTS[p].emoji} {PARTS[p].title}{visited.includes(p) ? ' ✓' : ''}
            </button>
          ))}
        </div>
      </details>
    </div>
  )
}

interface PinDef { id: string; emoji: string; label: string; pos: [number, number, number]; inOnly?: boolean; onTap: () => void }

const HEAD_PIN_IDS = new Set(['eye', 'ears', 'nose', 'mouth'])
const HEAD_COACH_PULSE = ['eye', 'ears', 'nose', 'mouth'] as const
const CHEST_PIN_IDS = new Set(['heart', 'lungs'])
const CHEST_COACH_PULSE = ['heart', 'lungs'] as const
/** Body overview: emoji-only pins + shallow inOnly gate (ideation R3 / vision). */
const DEEP_PEEL_BODY = 0.7

const PIN_TO_PART: Record<string, Part> = {
  eye: 'eye',
  ears: 'ears',
  mouth: 'mouth',
  nose: 'lungs',
  heart: 'heart',
  lungs: 'lungs',
  arm: 'arm',
  muscles: 'muscles',
  bones: 'bones',
  tummy: 'tummy',
  kidneys: 'kidneys',
  brain: 'brain',
  nerves: 'nerves',
  blood: 'blood',
  hormones: 'hormones',
  skin: 'skin',
}

function PinLayer() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const inside = useStore((s) => s.inside)
  const visited = useStore((s) => s.visited)
  const peeked = useStore((s) => s.peeked)
  const peelTarget = useStore((s) => s.peelTarget)
  const headCoach = useStore((s) => s.headCoach)
  const chestCoach = useStore((s) => s.chestCoach)
  const showLabels = useStore((s) => s.showLabels)
  const favoritePart = useStore((s) => s.favoritePart)
  const side = useStore((s) => s.side)
  const deepPeelUnlock = peelTarget >= DEEP_PEEL_BODY
  const unlockInsidePins = deepPeelUnlock
  const focused = part !== 'body'
  // Body pins stay icon-only unless Labels is on (avoids deep-peel text soup).
  const iconOnlyOutside = part === 'body' && !showLabels
  const shallowBodyInside = part === 'body' && inside && peelTarget < DEEP_PEEL_BODY
  const SHALLOW_BODY_PINS = new Set(['arm', 'heart', 'eye', 'ears', 'nose', 'mouth'])
  const shallowPinOk = (id: string) => SHALLOW_BODY_PINS.has(id) || (chestCoach && id === 'lungs')
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.innerWidth <= 640)
  const [labelFlash, setLabelFlash] = useState<string | null>(null)
  const [coachPulse, setCoachPulse] = useState<string | null>(null)
  const pressTimer = useRef<number | null>(null)
  const longPressed = useRef(false)
  useEffect(() => {
    const on = () => setNarrow(window.innerWidth <= 640)
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])

  useEffect(() => {
    if (!headCoach || part !== 'body') return
    let i = 0
    setCoachPulse(HEAD_COACH_PULSE[0])
    const tick = window.setInterval(() => {
      i += 1
      if (i >= HEAD_COACH_PULSE.length) {
        window.clearInterval(tick)
        setCoachPulse(null)
        return
      }
      setCoachPulse(HEAD_COACH_PULSE[i])
    }, 420)
    return () => window.clearInterval(tick)
  }, [headCoach, part])

  const [chestPulse, setChestPulse] = useState<string | null>(null)
  useEffect(() => {
    if (!chestCoach || part !== 'body') return
    let i = 0
    setChestPulse(CHEST_COACH_PULSE[0])
    const tick = window.setInterval(() => {
      i += 1
      if (i >= CHEST_COACH_PULSE.length) {
        window.clearInterval(tick)
        setChestPulse(null)
        return
      }
      setChestPulse(CHEST_COACH_PULSE[i])
    }, 480)
    return () => window.clearInterval(tick)
  }, [chestCoach, part])

  const pins: PinDef[] = useMemo(() => {
    const st = useStore.getState
    const go = (p: Part, s?: 1 | -1) => () => {
      if (s) useStore.setState({ side: s })
      if (openZoomFor(p)) return
      st().focusPart(p, s)
      useStore.setState({ inside: true })
    }
    if (part === 'body') {
      return [
        { id: 'arm', emoji: '💪', label: 'Arm', pos: [0.42, 1.28, 0.12], onTap: go('arm', 1) },
        { id: 'muscles', emoji: '🏋️', label: 'Muscles', pos: [-0.45, 1.72, 0.32], inOnly: true, onTap: go('muscles') },
        { id: 'eye', emoji: '👁️', label: 'Eyes', pos: [0.34, 2.22, 0.14], onTap: () => useZoom.getState().open(['head', 'eye']) },
        { id: 'ears', emoji: '👂', label: 'Ears', pos: [-0.16, 2.45, 0.16], onTap: () => useZoom.getState().open(['head', 'ear']) },
        { id: 'nose', emoji: '👃', label: 'Nose', pos: [-0.12, 2.18, 0.28], onTap: () => useZoom.getState().open(['head', 'nose']) },
        { id: 'mouth', emoji: '👄', label: 'Mouth', pos: [0.16, 1.97, 0.26], onTap: () => useZoom.getState().open(['head', 'mouth']) },
        { id: 'heart', emoji: '❤️', label: 'Heart', pos: [0.02, 1.62, 0.22], onTap: go('heart') },
        { id: 'blood', emoji: '🩸', label: 'Blood', pos: [0.35, 2.15, 0.35], inOnly: true, onTap: go('blood') },
        { id: 'nerves', emoji: '⚡', label: 'Nerves', pos: [-0.2, 2.35, 0.15], inOnly: true, onTap: go('nerves') },
        { id: 'lungs', emoji: '🫁', label: 'Lungs', pos: [-0.5, 2.0, 0.3], inOnly: true, onTap: go('lungs') },
        { id: 'brain', emoji: '🧠', label: 'Brain', pos: [-0.55, 3.15, 0.0], inOnly: true, onTap: go('brain') },
        { id: 'tummy', emoji: '🍎', label: 'Tummy', pos: [0.45, 1.55, 0.35], inOnly: true, onTap: go('tummy') },
        { id: 'bones', emoji: '🦴', label: 'Bones', pos: [0.0, 1.05, 0.25], inOnly: true, onTap: go('bones') },
        { id: 'kidneys', emoji: '💧', label: 'Kidneys', pos: [-0.35, 1.48, -0.15], inOnly: true, onTap: go('kidneys') },
        { id: 'skin', emoji: '🧴', label: 'Skin', pos: [0.55, 1.85, 0.38], inOnly: true, onTap: go('skin') },
        { id: 'hormones', emoji: '🧪', label: 'Hormones', pos: [0.0, 2.45, 0.25], inOnly: true, onTap: go('hormones') },
      ]
    }
    const subPos: Record<string, [number, number, number]> = {
      atria: [-0.05, 2.22, 0.35], ventricles: [0.35, 1.78, 0.35], 'heart:vessels': [-0.35, 2.35, 0.15], valves: [0.15, 1.95, 0.45], circulation: [-0.2, 2.1, 0.2],
      pacemaker: [0.06, 2.24, 0.36],
      smell: [0, 2.74, 0.4], nares: [0, 2.74, 0.42], sinuses: [0.06, 2.8, 0.32], ethmoid: [0.04, 2.77, 0.26], frontal: [0.06, 2.85, 0.24], maxillary: [0.1, 2.76, 0.3], sphenoid: [0.02, 2.82, 0.16], vomer: [0, 2.72, 0.3], turbinates: [0.04, 2.75, 0.34], septum: [0, 2.73, 0.33], cribriform: [0.02, 2.79, 0.2], larynx: [0, 2.54, 0.3], vocalfolds: [0, 2.545, 0.285], airways: [0, 2.35, 0.2], sacs: [0.45, 1.75, 0.2], diaphragm: [0.05, 1.72, 0.35],
      sensory: [0.08, 3.02, 0.12],
      pupil: [0.19, 2.85, 0.5], iris: [0.16, 2.85, 0.39], vitreous: [0.13, 2.84, 0.34], choroid: [0.15, 2.84, 0.32], schlemm: [0.17, 2.848, 0.4], cornea: [0.21, 2.88, 0.54], conjunctiva: [0.18, 2.855, 0.44], limbus: [0.17, 2.842, 0.41], sclera: [0.14, 2.84, 0.4], lens: [0.35, 2.7, 0.4], zonules: [0.13, 2.848, 0.38], ciliary: [0.11, 2.855, 0.36], aqueous: [0.12, 2.852, 0.37], retina: [0.17, 2.97, 0.3], rpe: [0.15, 2.845, 0.33], macula: [0.14, 2.85, 0.35], fovea: [0.14, 2.85, 0.36], opticdisc: [0.12, 2.86, 0.28], opticnerve: [0.1, 2.85, 0.26], chiasm: [0, 2.9, 0.14], tears: [0.1, 2.85, 0.38], caruncle: [0.08, 2.848, 0.38], lacrimal: [0.16, 2.87, 0.36], nasolacrimal: [0.08, 2.845, 0.35], meibomian: [0.11, 2.845, 0.4],
      outer: [-0.48, 2.82, 0.12], pinna: [0.4, 2.8, 0.02], tragus: [0.39, 2.805, 0.04], drum: [-0.38, 2.8, 0.02], tympanic: [-0.38, 2.8, -0.02], tympaniccavity: [-0.36, 2.81, -0.01], ossicles: [-0.36, 2.81, -0.02], malleus: [-0.37, 2.805, -0.025], incus: [-0.35, 2.812, -0.038], stapes: [-0.332, 2.824, -0.048], stapedius: [-0.35, 2.81, -0.03], tensortympani: [-0.36, 2.8, 0.0], ovalwindow: [-0.33, 2.83, -0.04], roundwindow: [-0.34, 2.82, -0.05], mastoid: [-0.42, 2.78, -0.08], cochlea: [-0.32, 2.84, -0.04], haircells: [-0.328, 2.838, -0.042], innerhc: [-0.327, 2.837, -0.041], outerhc: [-0.325, 2.838, -0.04], stereocilia: [-0.326, 2.839, -0.039], organofcorti: [-0.326, 2.836, -0.041], spiralganglion: [-0.322, 2.836, -0.045], modiolus: [-0.32, 2.834, -0.048], tectorial: [-0.326, 2.838, -0.04], stria: [-0.325, 2.832, -0.04], endolymph: [-0.33, 2.84, -0.045], perilymph: [-0.335, 2.835, -0.05], vestibule: [-0.3, 2.87, -0.06], utricle: [-0.3, 2.87, -0.06], saccule: [-0.29, 2.865, -0.055], otoliths: [-0.295, 2.875, -0.065], canalloops: [-0.27, 2.89, -0.07], cupula: [-0.265, 2.892, -0.072], ampulla: [-0.262, 2.888, -0.068], earsBalance: [-0.28, 2.88, -0.06], earsBrain: [0.05, 2.98, -0.05], bronchioles: [0.12, 2.05, 0.18], alveolarduct: [0.28, 1.88, 0.2], type1: [0.43, 1.74, 0.21], bloodair: [0.435, 1.745, 0.215], macrophage: [0.44, 1.73, 0.23], surfactant: [0.42, 1.72, 0.22], type2: [0.4, 1.7, 0.24], lamellar: [0.395, 1.695, 0.25], lenscapsule: [0.14, 2.845, 0.36], scalamedia: [-0.329, 2.835, -0.043], reissner: [-0.328, 2.837, -0.042], basilar: [-0.327, 2.834, -0.042], helicotrema: [-0.318, 2.842, -0.038], crista: [-0.263, 2.89, -0.07],
      glands: [-0.4, 2.74, 0.2], parotid: [-0.44, 2.76, 0.14], submandibular: [0.08, 2.6, 0.34], sublingual: [0.02, 2.63, 0.42],
      teeth: [0.05, 2.7, 0.48], enamel: [0.06, 2.72, 0.52], gingiva: [0.06, 2.68, 0.46], dentin: [0.05, 2.678, 0.425], denttubules: [0.052, 2.677, 0.428], tongue: [0.02, 2.65, 0.46], taste: [0.04, 2.64, 0.44], palate: [0, 2.7, 0.36], swallow: [0.02, 2.58, 0.36], epiglottis: [0, 2.59, 0.33], uvula: [0, 2.63, 0.37],
      chew: [0.08, 2.66, 0.42], saliva: [0.12, 2.64, 0.44], buccinator: [0.18, 2.72, 0.36], masseter: [0.22, 2.7, 0.34], temporalis: [0.2, 2.86, 0.18], chorda: [-0.34, 2.805, -0.01], scm: [0.1, 2.57, 0.2], tonsils: [0, 2.62, 0.38], adenoids: [0, 2.68, 0.32], pulp: [0.05, 2.675, 0.42], odontoblast: [0.048, 2.676, 0.422], periodontal: [0.055, 2.67, 0.45], cementum: [0.05, 2.665, 0.44],
      endothelium: [0.438, 1.748, 0.218], pericyte: [0.44, 1.75, 0.22], tightjunc: [0.442, 1.752, 0.222],
      basement: [0.436, 1.746, 0.216], tiplinks: [-0.3255, 2.84, -0.0385], metchannel: [-0.325, 2.841, -0.038], kentry: [-0.3245, 2.842, -0.0375],
      predentin: [0.049, 2.677, 0.424], mineralfront: [0.05, 2.678, 0.426],
      claudin: [0.444, 1.754, 0.224], occludin: [0.446, 1.756, 0.226], hcdepol: [-0.324, 2.843, -0.037], ribbonsyn: [-0.3235, 2.844, -0.0365],
      hapcrystal: [0.051, 2.679, 0.428], fluorapat: [0.052, 2.68, 0.43],
      zo1: [0.448, 1.758, 0.228], actinlink: [0.45, 1.76, 0.23], glutves: [-0.323, 2.845, -0.036], amparec: [-0.3225, 2.846, -0.0355], remin: [0.053, 2.681, 0.432], salivamin: [0.054, 2.682, 0.434],
      vinculin: [0.452, 1.762, 0.232], nmdarec: [-0.322, 2.847, -0.035], enamelpell: [0.055, 2.683, 0.436],
      talin: [0.454, 1.764, 0.234], integrin: [0.456, 1.766, 0.236], collagen: [0.458, 1.768, 0.238], laminin: [0.46, 1.77, 0.24], cacurrent: [-0.3215, 2.848, -0.0345], anspike: [-0.321, 2.849, -0.034], cochnuc: [-0.3205, 2.85, -0.0335], bushycell: [-0.32, 2.851, -0.033], plaque: [0.056, 2.684, 0.438], plaqueacid: [0.057, 2.685, 0.44], whitespot: [0.058, 2.686, 0.442], enamelpore: [0.059, 2.687, 0.444], nidogen: [0.462, 1.772, 0.242], endbulb: [-0.3195, 2.852, -0.0325], porefluid: [0.06, 2.688, 0.446], perlecan: [0.464, 1.774, 0.244], activezone: [-0.319, 2.853, -0.032], caion: [0.061, 2.689, 0.448], heparan: [0.466, 1.776, 0.246], snare: [-0.3185, 2.854, -0.0315], phosphate: [0.062, 2.69, 0.45], sulfation: [0.468, 1.778, 0.248], syt: [-0.318, 2.855, -0.031], apatite: [0.063, 2.691, 0.452], fgfbind: [0.47, 1.78, 0.25], complexin: [-0.3175, 2.856, -0.0305], lattice: [0.064, 2.692, 0.454], fgfr: [0.472, 1.782, 0.252], munc18: [-0.317, 2.857, -0.03], fluseed: [0.065, 2.693, 0.456], rasmapk: [0.474, 1.784, 0.254], munc13: [-0.3165, 2.858, -0.0295], caf2: [0.066, 2.694, 0.458], erk: [0.476, 1.786, 0.256], snap25: [-0.316, 2.859, -0.029], frelease: [0.067, 2.695, 0.46], creb: [0.478, 1.788, 0.258], fos: [0.48, 1.79, 0.26], vamp: [-0.3155, 2.86, -0.0285], fport: [-0.315, 2.861, -0.028], acidbuf: [0.068, 2.696, 0.462], phguard: [0.069, 2.697, 0.464], jun: [0.482, 1.792, 0.262], ap1: [0.484, 1.794, 0.264], glutout: [-0.3145, 2.862, -0.0275], spill: [-0.314, 2.863, -0.027], reminlock: [0.07, 2.698, 0.466], chalkheal: [0.071, 2.699, 0.468], txnprog: [0.486, 1.796, 0.266], matrixgene: [0.488, 1.798, 0.268], extrasyn: [-0.3135, 2.864, -0.0265], nmdaextra: [-0.313, 2.865, -0.026], enamelshine: [0.072, 2.7, 0.47], hardface: [0.073, 2.701, 0.472], collsyn: [0.49, 1.8, 0.27], fibassemble: [0.492, 1.802, 0.272], caextra: [-0.3125, 2.866, -0.0255], plastictune: [-0.312, 2.867, -0.025], acidresist: [0.074, 2.702, 0.474], fluorarmor: [0.075, 2.703, 0.476], crosslink: [0.494, 1.804, 0.274], basesheet: [0.496, 1.806, 0.276], gainset: [-0.3115, 2.868, -0.0245], endgain: [-0.311, 2.869, -0.024], plaqueblock: [0.076, 2.704, 0.478], sugarguard: [0.077, 2.705, 0.48], sheetseal: [0.498, 1.808, 0.278], spikeamp: [-0.3105, 2.87, -0.0235], mealguard: [0.078, 2.706, 0.482], sealclamp: [0.5, 1.81, 0.28], bushydrive: [-0.31, 2.871, -0.023], biteguard: [0.079, 2.707, 0.484], edgeglue: [0.502, 1.812, 0.282], timingpush: [-0.3095, 2.872, -0.0225], chewshield: [0.08, 2.708, 0.486], rimweld: [0.504, 1.814, 0.284], coincidelock: [-0.309, 2.873, -0.022], grindpad: [0.081, 2.709, 0.488], seamcure: [0.506, 1.816, 0.286], beatsnap: [-0.3085, 2.874, -0.0215], forceface: [0.082, 2.71, 0.49], flexskin: [0.508, 1.818, 0.288], zerolat: [-0.308, 2.875, -0.021], bitebrace: [0.083, 2.711, 0.492], gaspass: [0.51, 1.82, 0.29], phasefit: [-0.3075, 2.876, -0.0205], axisring: [0.084, 2.712, 0.494], o2lane: [0.512, 1.822, 0.292], syncpad: [-0.307, 2.877, -0.02], biteaxis: [0.085, 2.713, 0.496], transferok: [0.514, 1.824, 0.294], latlock: [-0.3065, 2.878, -0.0195], holdface: [0.086, 2.714, 0.498], crosscheck: [0.516, 1.826, 0.296], holdlat: [-0.306, 2.879, -0.019], gripset: [0.087, 2.715, 0.5], barrierok: [0.518, 1.828, 0.298], beatsafe: [-0.3055, 2.88, -0.0185], enamelok: [0.088, 2.716, 0.502], exchangefix: [0.52, 1.83, 0.3], timingok: [-0.305, 2.881, -0.018], biteok: [0.089, 2.717, 0.504], airbloodfix: [0.522, 1.832, 0.302], coincok: [-0.3045, 2.882, -0.0175], chewok: [0.09, 2.718, 0.506], planelock: [0.524, 1.834, 0.304], firego: [-0.304, 2.883, -0.017], chewrun: [0.091, 2.719, 0.508], gasready: [0.526, 1.836, 0.306], burstok: [-0.3035, 2.884, -0.0165], loadgo: [0.092, 2.72, 0.51], o2ready: [0.528, 1.838, 0.308], spikeok: [-0.303, 2.885, -0.016], forceok: [0.093, 2.721, 0.512], breathok: [0.53, 1.84, 0.31], nerveok: [-0.3025, 2.886, -0.0155], enamelgo: [0.094, 2.722, 0.514], inhalego: [0.532, 1.842, 0.312], traingo: [-0.302, 2.887, -0.015], surfaceok: [0.095, 2.723, 0.516], fillready: [0.534, 1.844, 0.314], axonrun: [-0.3015, 2.888, -0.0145], bitenext: [0.096, 2.724, 0.518], airin: [0.536, 1.846, 0.316], hearready: [-0.301, 2.889, -0.014], chewnext: [0.097, 2.725, 0.52], cyclearm: [0.538, 1.848, 0.318], hearok: [-0.3005, 2.89, -0.0135], mouthok: [0.098, 2.726, 0.522],
      layers: [0.12, 1.82, 0.42], sweat: [0.42, 1.72, 0.4], melanin: [0.02, 1.95, 0.38], touch: [0.28, 1.78, 0.36], face: [0.2, 2.8, 0.36], defense: [-0.18, 1.88, 0.32],
      canal: [-0.4, 2.81, 0.0], cerumen: [-0.39, 2.802, 0.01], eustachian: [-0.3, 2.76, 0.1],
      arteries: [0.2, 2.05, 0.35], veins: [-0.25, 2.2, 0.25], pulmonary: [-0.15, 1.95, 0.3], cells: [0.05, 1.9, 0.4], platelets: [0.12, 1.96, 0.38], capillaries: [0.42, 1.82, 0.32], lymph: [0.32, 1.92, 0.3],
      spinal: [0, 2.25, -0.02], myelin: [0.04, 2.12, -0.1], signals: [0.15, 2.95, 0.05], reflex: [0.55, 1.7, 0.25],
      skeletal: [0.35, 1.85, 0.35], cardiac: [0.15, 1.98, 0.28], smooth: [0, 1.58, 0.32], fiber: [0.2, 1.75, 0.38],
      bones: [side * 0.95, 2.05, 0.1], armMuscles: [side * 0.95, 1.85, 0.1], armBlood: [side * 0.95, 1.65, 0.1], armNerves: [side * 0.95, 1.45, 0.1],
      zaps: [0.3, 3.1, 0.2], memory: [-0.25, 3.05, 0.15], balance: [0.15, 2.88, -0.2], brainBalance: [0.15, 2.88, -0.2],
      hemispheres: [-0.08, 3.04, 0.22], cerebellum: [0.06, 2.72, -0.18],
      stomach: [0.38, 1.78, 0.3], gut: [-0.38, 1.45, 0.3], liver: [0.05, 1.72, 0.25], bile: [-0.18, 1.68, 0.14], pancreas: [-0.1, 1.62, 0.22],
      skull: [0.05, 3.05, 0.15], sella: [0.03, 2.9, 0.1], foramen: [0, 2.87, -0.07], zygomatic: [0.22, 2.8, 0.14], jaw: [0, 2.66, 0.4], tmj: [0.08, 2.66, 0.36], hyoid: [0, 2.56, 0.28], spine: [0, 2.2, -0.05], ribs: [-0.42, 2.05, 0.25], legs: [0.28, 0.65, 0.15], marrow: [0.22, 0.95, 0.2],
      trigeminal: [0.1, 2.9, 0.1], oculomotor: [0.14, 2.86, 0.3], abducens: [0.14, 2.86, 0.32], facial: [0.1, 2.86, 0.26],
      thalamus: [0.04, 2.91, 0.08], carotid: [0.12, 2.56, 0.22], jugular: [-0.1, 2.54, 0.2],
      hypoglossal: [0.04, 2.64, 0.4], vagus: [0.06, 2.9, 0.04], glossopharyngeal: [0.08, 2.83, 0.14],
      meninges: [0, 2.95, 0.04], dura: [0, 2.945, 0.05], falx: [0, 2.96, 0.02], tentorium: [0, 2.93, -0.06], sagittalsinus: [0, 3.0, 0.0], arachnoidgran: [0, 3.01, 0.01], arachnoid: [0, 2.938, 0.045], pia: [0, 2.932, 0.04], choroidplexus: [0.02, 2.925, 0.035], csf: [0, 2.93, 0.03], aqueduct: [0, 2.915, 0.0], fourthventricle: [0, 2.9, -0.04], magendie: [0, 2.888, -0.05], luschka: [0.025, 2.895, -0.045], cisternamagna: [0, 2.875, -0.06], hypothalamus: [0.03, 2.89, 0.05], pineal: [0, 2.92, -0.02], brainstem: [0, 2.91, -0.02], midbrain: [0, 2.92, -0.01], colliculus: [0, 2.925, -0.005], incolliculus: [0, 2.918, -0.008], lemniscus: [0.02, 2.912, -0.01], llnuclei: [0.025, 2.908, -0.012], ildmap: [0.03, 2.905, -0.014], itdmap: [0.035, 2.902, -0.016], delayline: [0.04, 2.9, -0.018], coincell: [0.045, 2.898, -0.02], mso: [0.05, 2.896, -0.022], lso: [0.055, 2.894, -0.024], soc: [0.06, 2.892, -0.026], trapz: [0.065, 2.89, -0.028], mntb: [0.07, 2.888, -0.03], glycine: [0.075, 2.886, -0.032], glyrec: [0.08, 2.884, -0.034], gephyrin: [0.085, 2.882, -0.036], clion: [0.09, 2.88, -0.038], kcc2: [0.095, 2.878, -0.04], nkcc1: [0.1, 2.876, -0.042], ecl: [0.105, 2.874, -0.044], shunt: [0.11, 2.872, -0.046], ildhush: [0.115, 2.87, -0.048], sidebias: [0.12, 2.868, -0.05], spacecode: [0.125, 2.866, -0.052], wherecue: [0.13, 2.864, -0.054], audspace: [0.135, 2.862, -0.056], locmap: [0.14, 2.86, -0.058], hemifield: [0.145, 2.858, -0.06], laterality: [0.15, 2.856, -0.062], sideselect: [0.155, 2.854, -0.064], wherelock: [0.16, 2.852, -0.066], placelock: [0.165, 2.85, -0.068], mapanchor: [0.17, 2.848, -0.07], gridstake: [0.175, 2.846, -0.072], placepeg: [0.18, 2.844, -0.074], cellfix: [0.185, 2.842, -0.076], cellseal: [0.19, 2.84, -0.078], mapcell: [0.195, 2.838, -0.08], wherecell: [0.2, 2.836, -0.082], nametag: [0.205, 2.834, -0.084], wheretag: [0.21, 2.832, -0.086], sideok: [0.215, 2.83, -0.088], whereok: [0.22, 2.828, -0.09], mapready: [0.225, 2.826, -0.092], spacego: [0.23, 2.824, -0.094], placego: [0.235, 2.822, -0.096], audok: [0.24, 2.82, -0.098], locgo: [0.245, 2.818, -0.1], mapdone: [0.25, 2.816, -0.102], wheredone: [0.255, 2.814, -0.104], locok: [0.26, 2.812, -0.106], nigra: [0.015, 2.918, -0.015], rednucleus: [-0.012, 2.916, -0.012], pons: [0, 2.905, -0.02], medulla: [0, 2.895, -0.03],
      willis: [0.06, 2.86, 0.08],
      accessory: [0.05, 2.88, -0.02], trochlear: [0.13, 2.87, 0.28],
      corpus: [0.02, 2.96, 0.05], olfactorytract: [0.06, 2.94, 0.12], olfactorybulb: [0.04, 2.93, 0.14],
      pituitary: [0.05, 2.92, 0.15], thyroid: [0, 2.52, 0.3], adrenal: [-0.2, 1.55, 0.1], messengers: [0.15, 2.0, 0.35], stress: [0.2, 1.9, 0.3],
      nephron: [-0.24, 1.56, -0.08], filter: [-0.28, 1.55, -0.05], adh: [-0.2, 1.5, -0.12], bladder: [0.02, 1.22, 0.2], out: [0.05, 1.08, 0.22],
      joints: [0.2, 0.68, 0.14],
    }
    const extra: PinDef[] =
      part === 'arm' && st().sub === 'muscles'
        ? [
            {
              id: 'biceps', emoji: '💪', label: 'Biceps', pos: [side * 0.8, 1.98, 0.3],
              onTap: () => {
                highlight.clear()
                highlight.add('muscles')
                useStore.getState().pingArmFlex('biceps')
              },
            },
            {
              id: 'triceps', emoji: '🔶', label: 'Triceps', pos: [side * 0.8, 1.72, -0.3],
              onTap: () => {
                highlight.clear()
                highlight.add('muscles')
                useStore.getState().pingArmFlex('triceps')
              },
            },
          ]
        : []
    const subKey = (id: string) => {
      if (part === 'heart' && id === 'vessels') return 'heart:vessels'
      if (part === 'ears' && id === 'balance') return 'earsBalance'
      if (part === 'ears' && id === 'brain') return 'earsBrain'
      if (part === 'brain' && id === 'balance') return 'brainBalance'
      if (part === 'arm' && id === 'blood') return 'armBlood'
      if (part === 'arm' && id === 'nerves') return 'armNerves'
      if (part === 'arm' && id === 'muscles') return 'armMuscles'
      return id
    }
    let subs = PARTS[part].subs.filter((s) => !(extra.length && s.id === 'muscles'))
    if (part === 'bones' && sub === 'joints' && narrow) subs = subs.filter((s) => s.id === 'joints' || s.id === 'legs')
    return [...extra, ...subs.map((s) => ({
      id: s.id, emoji: s.emoji, label: s.title,
      pos: subPos[subKey(s.id)] ?? [0, 2, 0.3],
      onTap: () => st().setSub(s.id === st().sub ? null : s.id),
    }))]
  }, [part, side, sub, inside, unlockInsidePins, narrow])

  useEffect(() => () => pinReg.clear(), [])
  return (
    <div className="pins">
      {pins.map((p) => {
        if (shallowBodyInside && !shallowPinOk(p.id)) return null
        if (p.inOnly && (!inside || !unlockInsidePins)) return null
        return (
          <button
            key={part + p.id}
            ref={(el) => {
              if (el) pinReg.set(part + p.id, { el, pos: new THREE.Vector3(...p.pos) })
              else pinReg.delete(part + p.id)
            }}
            className={
              'pin' +
              (sub === p.id ? ' active' : '') +
              (iconOnlyOutside ? ' pin-icon-only' : '') +
              (part === 'body' && PIN_TO_PART[p.id] && visited.includes(PIN_TO_PART[p.id]) ? ' pin-stamped' : '') +
              (part === 'body' && PIN_TO_PART[p.id] && favoritePart === PIN_TO_PART[p.id] ? ' pin-fav' : '') +
              (headCoach && part === 'body' && !HEAD_PIN_IDS.has(p.id) ? ' pin-dim' : '') +
              (chestCoach && part === 'body' && !CHEST_PIN_IDS.has(p.id) && !HEAD_PIN_IDS.has(p.id) ? ' pin-dim' : '') +
              (coachPulse === p.id || chestPulse === p.id ? ' pin-coach-step' : '') +
              (labelFlash === p.id ? ' pin-label-flash' : '') +
              (narrow && focused && (p.id === 'lymph' || p.id === 'joints' || p.id === 'defense' || p.id === 'adrenal' || p.id === 'stress' || p.id === 'adh' || p.id === 'valves' || p.id === 'circulation' || p.id === 'drum') ? ' pin-mob-label' : '')
            }
            onClick={() => {
              if (longPressed.current) {
                longPressed.current = false
                return
              }
              if (iconOnlyOutside) {
                setLabelFlash(p.id)
                window.setTimeout(() => setLabelFlash((cur) => (cur === p.id ? null : cur)), 900)
              }
              p.onTap()
            }}
            onPointerDown={() => {
              if (part !== 'body') return
              const mapped = PIN_TO_PART[p.id]
              if (!mapped) return
              longPressed.current = false
              if (pressTimer.current) window.clearTimeout(pressTimer.current)
              pressTimer.current = window.setTimeout(() => {
                longPressed.current = true
                const st = useStore.getState()
                // R15: stamped / toured part → replay last tour that touched it; else favorite.
                if (st.lastTourByPart[mapped] || st.visited.includes(mapped)) {
                  if (!st.replayTourForPart(mapped)) st.toggleFavoritePart(mapped)
                } else {
                  st.toggleFavoritePart(mapped)
                }
                setLabelFlash(p.id)
              }, 520)
            }}
            onPointerUp={() => {
              if (pressTimer.current) {
                window.clearTimeout(pressTimer.current)
                pressTimer.current = null
              }
            }}
            onPointerCancel={() => {
              if (pressTimer.current) {
                window.clearTimeout(pressTimer.current)
                pressTimer.current = null
              }
            }}
            onPointerEnter={() => {
              if (iconOnlyOutside && typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches) {
                setLabelFlash(p.id)
              }
            }}
            onPointerLeave={() => {
              if (pressTimer.current) {
                window.clearTimeout(pressTimer.current)
                pressTimer.current = null
              }
              if (iconOnlyOutside && typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches) {
                setLabelFlash((cur) => (cur === p.id ? null : cur))
              }
            }}
            aria-label={p.label}
          >
            <span>{p.emoji}</span>
            <em>{p.label}</em>
            {part === 'body' && PIN_TO_PART[p.id] && visited.includes(PIN_TO_PART[p.id]) ? (
              <i className="pin-stamp" aria-hidden>✓</i>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}

function VoicePicker({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [voices, setVoices] = useState<{ id: VoiceId; label: string }[]>([])
  const [pick, setPick] = useState<VoiceId>(() => getVoice())
  useEffect(() => {
    if (open) void listVoices().then(setVoices)
  }, [open])
  if (!open) return null
  return (
    <div className="overlay voice-overlay" role="dialog" aria-label="Pick Milo's voice">
      <div className="overlay-card voice-card">
        <div className="big-emoji">🎙️</div>
        <h1>Pick Milo&apos;s voice</h1>
        <p className="overlay-sub">Pre-recorded cartoon voices — not your device&apos;s robot reader.</p>
        <div className="voice-list">
          {voices.map((v) => (
            <div key={v.id} className={'voice-row' + (pick === v.id ? ' on' : '')}>
              <button type="button" className="chip voice-chip" onClick={() => setPick(v.id)}>
                {v.id === 'kokoro' ? '🌟' : '🧡'} {v.label}
              </button>
              <button type="button" className="btn voice-preview" onClick={() => void speakSampleFor(v.id)} aria-label={`Hear sample for ${v.label}`}>
                ▶ Hear
              </button>
            </div>
          ))}
        </div>
        <div className="row">
          <button className="btn big go" onClick={() => { setVoice(pick); onClose() }}>✓ <b>Use this voice</b></button>
          <button className="btn big" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  )
}

function Welcome({ onVoice }: { onVoice: () => void }) {
  const start = useStore((s) => s.startPlay)
  return (
    <div className="overlay welcome">
      <div className="overlay-card">
        <div className="big-emoji">👋🧒</div>
        <h1>Hi, I'm Milo!</h1>
        <p>My body is busy right now. Can you see my tummy going up and down? That is me breathing!</p>
        <ol className="onboard-steps">
          <li><span>1</span> Tap a face icon 👁️ 👂 👃 👄</li>
          <li><span>2</span> Zoom deeper with chips inside each part</li>
          <li><span>3</span> Try <b>Jump!</b> 🏃</li>
          <li><span>4</span> Slide toward 🔍 anytime to peel more skin</li>
        </ol>
        <button className="btn big soft-end" type="button" onClick={onVoice}>🎙️ <b>Pick Milo&apos;s voice</b></button>
        <button className="btn big go" onClick={() => { start(); unlockAudio(); preloadNarration() }}>
          🚀 <b>Let's explore!</b>
        </button>
      </div>
    </div>
  )
}

function HandoffBanner({ text }: { text: string }) {
  return <div className="handoff" role="status">{richHint(text)}</div>
}

/** R20 soft: optional ask-grown-up spark (dismiss forever). */
function AskGrownUpBanner() {
  const ask = useStore((s) => s.askGrownUp)
  if (!ask) return null
  return (
    <div className="ask-grownup" role="status">
      <span>🧑‍🧒 {ask}</span>
      <button type="button" className="ask-grownup-dismiss" onClick={() => useStore.getState().dismissAskGrownUp()} aria-label="Dismiss forever">
        Got it
      </button>
    </div>
  )
}

function richHint(text: string): ReactNode {
  const out: ReactNode[] = []
  const re = /\*\*([^*]+)\*\*/g
  let last = 0
  let m: RegExpExecArray | null
  let k = 0
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) out.push(text.slice(last, m.index))
    out.push(<strong key={k++}>{m[1]}</strong>)
    last = m.index + m[0].length
  }
  if (last < text.length) out.push(text.slice(last))
  return out.length ? out : text
}

function openTourPart(p: Part) {
  if (openZoomFor(p)) return
  const st = useStore.getState()
  st.focusPart(p)
  useStore.setState({
    inside: true,
    peelTarget: 1,
    peeked: true,
    handoff: `${PARTS[p].emoji} Jumped to **${PARTS[p].title}** — tap a chip or glowing dot!`,
  })
}

function TourProgress() {
  const visited = useStore((s) => s.visited)
  const part = useStore((s) => s.part)
  const welcome = useStore((s) => s.welcome)
  const sparkReady = useStore((s) => s.sparkReady)
  const sparkTrail = useStore((s) => s.sparkTrail)
  if (welcome) return null
  const hint = visited.length === 0
  return (
    <div
      className={
        'tour-progress' +
        (hint ? ' tour-progress-hint' : '') +
        (sparkReady ? ' tour-progress-spark' : '') +
        (sparkTrail > 0 ? ' tour-progress-spark-on' : '')
      }
      aria-label={`Explored ${visited.length} of ${TOUR.length} parts`}
    >
      {TOUR.map((p) => (
        <button
          key={p}
          type="button"
          className={
            'dot' +
            (visited.includes(p) ? ' done' : '') +
            (part === p ? ' here' : '') +
            ((p === 'heart' || p === 'lungs') && sparkReady ? ' spark-pair' : '')
          }
          title={`Open ${PARTS[p].title}`}
          aria-label={`Open ${PARTS[p].title}`}
          onClick={() => openTourPart(p)}
        >
          {PARTS[p].emoji}
        </button>
      ))}
      {sparkReady ? (
        <button
          type="button"
          className={'dot spark-beat' + (sparkTrail > 0 ? ' on' : '')}
          title="Pulse ↔ Breath"
          aria-label="Play pulse and breath link"
          onClick={() => useStore.getState().startHeartLungSpark()}
        >
          ↔
        </button>
      ) : null}
    </div>
  )
}

/** One primary related-system hop (R17) — layered-zoom safe. */
const CONNECTED_TO: Partial<Record<Part, Partial<Record<string, { part: Part; sub: string; emoji: string; label: string }>>>> = {
  tummy: {
    stomach: { part: 'tummy', sub: 'bile', emoji: '💛', label: 'Bile' },
    bile: { part: 'tummy', sub: 'liver', emoji: '🫀', label: 'Liver' },
    liver: { part: 'tummy', sub: 'bile', emoji: '💛', label: 'Bile' },
    gut: { part: 'blood', sub: 'capillaries', emoji: '🩸', label: 'Blood' },
    pancreas: { part: 'hormones', sub: 'messengers', emoji: '🧪', label: 'Hormones' },
  },
  ears: {
    cochlea: { part: 'brain', sub: 'zaps', emoji: '🧠', label: 'Brain' },
    balance: { part: 'brain', sub: 'cerebellum', emoji: '🧠', label: 'Cerebellum' },
    drum: { part: 'brain', sub: 'sensory', emoji: '🧠', label: 'Brain' },
    haircells: { part: 'brain', sub: 'zaps', emoji: '🧠', label: 'Brain' },
  },
  eye: {
    retina: { part: 'brain', sub: 'memory', emoji: '🧠', label: 'Memory' },
    opticnerve: { part: 'brain', sub: 'memory', emoji: '🧠', label: 'Memory' },
  },
  heart: {
    circulation: { part: 'lungs', sub: 'sacs', emoji: '🫁', label: 'Lungs' },
    ventricles: { part: 'lungs', sub: 'airways', emoji: '🫁', label: 'Breath' },
    atria: { part: 'lungs', sub: 'diaphragm', emoji: '🫁', label: 'Diaphragm' },
    pulmonary: { part: 'lungs', sub: 'sacs', emoji: '🫁', label: 'Sacs' },
  },
  lungs: {
    sacs: { part: 'heart', sub: 'circulation', emoji: '❤️', label: 'Heart' },
    airways: { part: 'heart', sub: 'ventricles', emoji: '❤️', label: 'Heart' },
    diaphragm: { part: 'heart', sub: 'atria', emoji: '❤️', label: 'Atria' },
  },
  kidneys: {
    filter: { part: 'blood', sub: 'capillaries', emoji: '🩸', label: 'Capillaries' },
    nephron: { part: 'blood', sub: 'capillaries', emoji: '🩸', label: 'Blood' },
  },
  blood: {
    pulmonary: { part: 'lungs', sub: 'sacs', emoji: '🫁', label: 'Lungs' },
    arteries: { part: 'heart', sub: 'ventricles', emoji: '❤️', label: 'Heart' },
  },
  nerves: {
    signals: { part: 'brain', sub: 'zaps', emoji: '🧠', label: 'Brain' },
    reflex: { part: 'muscles', sub: 'skeletal', emoji: '💪', label: 'Muscles' },
  },
  bones: {
    ribs: { part: 'lungs', sub: 'diaphragm', emoji: '🫁', label: 'Diaphragm' },
    marrow: { part: 'blood', sub: 'cells', emoji: '🩸', label: 'Blood' },
  },
  mouth: {
    chew: { part: 'tummy', sub: 'stomach', emoji: '🍎', label: 'Stomach' },
    swallow: { part: 'tummy', sub: 'stomach', emoji: '🍎', label: 'Stomach' },
  },
  skin: {
    defense: { part: 'blood', sub: 'platelets', emoji: '🩹', label: 'Platelets' },
  },
}

function ConnectedChip({ part, sub }: { part: Part; sub: string | null }) {
  if (!sub) return null
  const link = CONNECTED_TO[part]?.[sub]
  if (!link) return null
  return (
    <button
      type="button"
      className="chip connected-chip"
      onClick={(e) => {
        e.stopPropagation()
        const st = useStore.getState()
        st.focusPart(link.part)
        st.setSub(link.sub)
        useStore.setState({
          inside: true,
          handoff: `${link.emoji} Connected to **${link.label}**`,
        })
      }}
    >
      {link.emoji} Connected to {link.label}
    </button>
  )
}

function BodyGhostLandmark({ deep }: { deep: boolean }) {
  if (!deep) return null
  return (
    <button
      type="button"
      className="body-ghost"
      onClick={() => {
        useStore.getState().focusPart('body')
        useStore.setState({ inside: false, peelTarget: 0, handoff: '🧒 Whole body — zoom back anytime.' })
      }}
      aria-label="Back to whole body"
      title="Whole body landmark"
    >
      <span className="body-ghost-sil" aria-hidden />
      <b>Home</b>
    </button>
  )
}

function Ending() {
  const visited = useStore((s) => s.visited)
  const st = useStore.getState()
  const left = TOUR.filter((p) => !visited.includes(p))
  return (
    <div className="overlay">
      <div className="overlay-card">
        <div className="big-emoji">{'⭐'.repeat(Math.min(3, Math.max(1, Math.ceil(visited.length / 2))))}</div>
        <h1>{visited.length >= TOUR.length ? 'You saw everything!' : 'Nice job exploring!'}</h1>
        <p>
          {visited.length >= TOUR.length
            ? `You peeked at all ${TOUR.length} body parts. Milo is proud of you!`
            : `You looked at ${visited.length} special ${visited.length === 1 ? 'place' : 'places'}.${left.length ? ' Want one more before you go?' : ''}`}
        </p>
        {left.length > 0 && <p className="overlay-sub">Still to try:</p>}
        <div className="picker">
          {left.map((p) => (
            <button key={p} className="chip" onClick={() => { st.setEnding(false); st.focusPart(p) }}>
              {PARTS[p].emoji} {PARTS[p].title}
            </button>
          ))}
        </div>
        <div className="row">
          <button className="btn big" onClick={() => st.setEnding(false)}>🔍 <b>Keep playing</b></button>
          <button className="btn big go" onClick={() => st.rest()}>😴 <b>All done for now</b></button>
        </div>
      </div>
    </div>
  )
}

function SubCrossLinks({ part, sub }: { part: Part; sub: string | null }) {
  if (!sub) return null
  const st = useStore.getState
  const links: { key: string; label: string; onClick: () => void }[] = []
  if (part === 'bones' && sub === 'ribs') {
    links.push(
      {
        key: 'ribs-airways',
        label: '↗ Bronchi breeze: Lungs → Airways',
        onClick: () => {
          st().focusPart('lungs')
          st().setSub('airways')
          useStore.setState({ handoff: '🌬️ Cyan motes climb sternum toward trachea.' })
        },
      },
      {
        key: 'ribs-diaph',
        label: '↗ Lift team: Lungs → Diaphragm',
        onClick: () => {
          st().focusPart('lungs')
          st().setSub('diaphragm')
        },
      },
      {
        key: 'ribs-circ',
        label: '↗ Pump tint: Heart → Two loops',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('circulation')
          useStore.setState({ handoff: '🫁 Rib expand meets pulmonary loop HUD tint.' })
        },
      },
      {
        key: 'cage-fill-atria',
        label: '↗ Cage fill: Heart → Atria',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('atria')
          useStore.setState({ handoff: '🛡️ **cage fill** on inhale — sternum lift + pink return.' })
        },
      },
      {
        key: 'stack-recall-spine',
        label: '↗ Stack recall: Bones → Spine',
        onClick: () => {
          st().focusPart('bones')
          st().setSub('spine')
          useStore.setState({ handoff: '🪜 Cream **stack recall** sternum→vertebrae.' })
        },
      },
    )
  }
  if (part === 'lungs' && sub === 'diaphragm') {
    links.push(
      {
        key: 'ribs-cage',
        label: '↗ Rib basket: Bones → Rib cage',
        onClick: () => {
          st().focusPart('bones')
          st().setSub('ribs')
        },
      },
      {
        key: 'smooth',
        label: '↗ Belly sync: Muscles → Smooth',
        onClick: () => {
          st().focusPart('muscles')
          st().setSub('smooth')
          useStore.setState({ handoff: '⬇️ Pink belly pulses lock to inhale — Jump! optional.' })
        },
      },
      {
        key: 'diaphragm-jump',
        label: '↗ Press Jump! — sync belly + dome',
        onClick: () =>
          useStore.setState({
            excite: true,
            handoff: '⬇️ Pink pulses race between diaphragm and smooth belly band.',
          }),
      },
      {
        key: 'atria-inhale-fill',
        label: '↗ Inhale fill: Heart → Atria',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('atria')
          useStore.setState({ handoff: '🫁 Dome breeze + **inhale fill** on pink return.' })
        },
      },
    )
  }
  if (part === 'muscles' && sub === 'smooth') {
    links.push(
      {
        key: 'diaphragm',
        label: '↗ Pairs with Lungs → Diaphragm',
        onClick: () => {
          st().focusPart('lungs')
          st().setSub('diaphragm')
        },
      },
      {
        key: 'smooth-jump',
        label: '↗ Press Jump! — sync with dome',
        onClick: () =>
          useStore.setState({
            excite: true,
            handoff: '🌊 Belly squeeze links to the breathing dome — try Lungs → Diaphragm.',
          }),
      },
    )
  }
  if (part === 'mouth' && (sub === 'chew' || sub === 'teeth')) {
    links.push({
      key: 'stomach',
      label: '↗ Follow bolus to Tummy → Stomach',
      onClick: () => {
        st().focusPart('tummy')
        st().setSub('stomach')
      },
    })
  }
  if (part === 'bones' && sub === 'joints') {
    links.push(
      {
        key: 'pituitary-growth',
        label: '↗ Growth signal: Hormones → Pituitary',
        onClick: () => {
          st().focusPart('hormones')
          st().setSub('pituitary')
        },
      },
      {
        key: 'smooth-squeeze',
        label: '↗ Organ squeeze: Muscles → Smooth',
        onClick: () => {
          st().focusPart('muscles')
          st().setSub('smooth')
        },
      },
      {
        key: 'elbow',
        label: '↗ Compare Arm → Bones (elbow hinge)',
        onClick: () => {
          st().focusPart('arm', 1)
          st().setSub('bones')
        },
      },
    )
  }
  if (part === 'bones' && sub === 'spine') {
    links.push(
      {
        key: 'spinal-cord',
        label: '↗ Inside: Nerves → Spinal cord',
        onClick: () => {
          st().focusPart('nerves')
          st().setSub('spinal')
        },
      },
      {
        key: 'canal-recall-memory',
        label: '↗ Canal recall: Brain → Memory',
        onClick: () => {
          st().focusPart('brain')
          st().setSub('memory')
          useStore.setState({ handoff: '🪜 Yellow zips **canal recall** through the spine.' })
        },
      },
      {
        key: 'stack-recall-ribs',
        label: '↗ Stack recall: Bones → Rib cage',
        onClick: () => {
          st().focusPart('bones')
          st().setSub('ribs')
          useStore.setState({ handoff: '🪜 **stack recall** along sternum mid-breath.' })
        },
      },
      {
        key: 'canal-crest-memory',
        label: '↗ Canal crest: Brain → Memory',
        onClick: () => {
          st().focusPart('brain')
          st().setSub('memory')
          useStore.setState({ handoff: '🪜 **canal crest** gold zips along the stack.' })
        },
      },
    )
  }
  if (part === 'nerves' && (sub === 'spinal' || sub === 'myelin')) {
    links.push(
      {
        key: 'bones-spine',
        label: '↗ Vertebrae: Bones → Spine',
        onClick: () => {
          st().focusPart('bones')
          st().setSub('spine')
        },
      },
      sub === 'spinal'
        ? {
            key: 'reflex-blink-coach',
            label: '↗ Blink coach: Nerves → Reflex',
            onClick: () => {
              st().setSub('reflex')
              useStore.setState({ handoff: '👁 **blink coach** — Eye → Pupil shortcut when arc fires.' })
            },
          }
        : {
            key: 'touch-myelin',
            label: '↗ Touch: Skin → Touch',
            onClick: () => {
              st().focusPart('skin')
              st().setSub('touch')
            },
          },
    )
  }
  if (part === 'muscles' && sub === 'smooth') {
    links.push({
      key: 'bones-joints',
      label: '↗ Joint fluid: Bones → Joints & fluid',
      onClick: () => {
        st().focusPart('bones')
        st().setSub('joints')
      },
    })
  }
  if (part === 'blood' && sub === 'lymph') {
    links.push(
      {
        key: 'skin-def',
        label: '↗ Node patrol: Skin → Immune',
        onClick: () => {
          st().focusPart('skin')
          st().setSub('defense')
        },
      },
      {
        key: 'platelets-patrol',
        label: '↗ Same arc: Blood → Platelets',
        onClick: () => {
          st().focusPart('blood')
          st().setSub('platelets')
        },
      },
      {
        key: 'filter-lymph',
        label: '↗ Glomerulus: Kidneys → Filtration',
        onClick: () => {
          st().focusPart('kidneys')
          st().setSub('filter')
          useStore.setState({ handoff: '💚 Lymph drain meets the kidney filter knob.' })
        },
      },
      {
        key: 'lymph-steady',
        label: '↗ Steady green shortcut (no Jump!)',
        onClick: () =>
          useStore.setState({
            handoff: '💧 Pale-green motes link these nodes under the skin.',
          }),
      },
      {
        key: 'saliva-tonsil',
        label: '↗ Tonsil gate: Mouth → Saliva',
        onClick: () => {
          st().focusPart('mouth')
          st().setSub('saliva')
          useStore.setState({ handoff: '🛡️ Cyan motes loop back — chew chip shows gate too.' })
        },
      },
    )
  }
  if (part === 'blood' && sub === 'capillaries') {
    links.push(
      {
        key: 'lymph-drain',
        label: '↗ Green motes? Open Lymph chip',
        onClick: () => st().setSub('lymph'),
      },
      {
        key: 'glomerulus-filter',
        label: '↗ Filter end: Kidneys → Filtration',
        onClick: () => {
          st().focusPart('kidneys')
          st().setSub('filter')
        },
      },
      {
        key: 'kidney-nephron',
        label: '↗ Coil close-up: Kidneys → Nephron',
        onClick: () => {
          st().focusPart('kidneys')
          st().setSub('nephron')
        },
      },
      {
        key: 'cap-jump-waste',
        label: '↗ Press Jump! — green waste zips',
        onClick: () =>
          useStore.setState({
            excite: true,
            handoff: '💚 Green motes race capillary mesh toward the glomerulus.',
          }),
      },
      {
        key: 'stomach-mesh',
        label: '↗ Orange soak: Tummy → Stomach',
        onClick: () => {
          st().focusPart('tummy')
          st().setSub('stomach')
          useStore.setState({ handoff: '🕸️ Capillary mesh lights around the acid vat.' })
        },
      },
    )
  }
  if (part === 'kidneys' && (sub === 'filter' || sub === 'nephron')) {
    links.push(
      {
        key: 'capillary-mesh',
        label: '↗ Mesh preview: Blood → Capillaries',
        onClick: () => {
          st().focusPart('blood')
          st().setSub('capillaries')
          useStore.setState({ handoff: '🕸️ Fuzzy capillary rings glow — steady glomerulus bridge.' })
        },
      },
      sub === 'filter'
        ? {
            key: 'nephron-coil',
            label: '↗ Purple coil: Nephron chip',
            onClick: () => st().setSub('nephron'),
          }
        : {
            key: 'filter-knob',
            label: '↗ Filtration chip',
            onClick: () => st().setSub('filter'),
          },
      {
        key: 'adh-reclaim-hud',
        label: '↗ Tubule ring: Kidneys → ADH',
        onClick: () => {
          st().setSub('adh')
          useStore.setState({ handoff: '💧 **tubule ring** reclaim when bladder is full.' })
        },
      },
      sub === 'filter'
        ? {
            key: 'coach-ring-adh',
            label: '↗ Coach ring: ADH + heart HUD',
            onClick: () => {
              st().setSub('adh')
              useStore.setState({ handoff: '💧 **coach ring** blue glow on heart icon.' })
            },
          }
        : {
            key: 'filter-coach',
            label: '↗ Filtration coach ring',
            onClick: () => st().setSub('filter'),
          },
      {
        key: 'drain-ring-bladder',
        label: '↗ Tubule drain: Kidneys → Bladder',
        onClick: () => {
          st().setSub('bladder')
          useStore.setState({ handoff: '💧 **tubule drain** ureter reclaim motes.' })
        },
      },
      sub === 'filter'
        ? {
            key: 'platelets-knob',
            label: '↗ Amber plug: Blood → Platelets',
            onClick: () => {
              st().focusPart('blood')
              st().setSub('platelets')
              useStore.setState({ handoff: '🩹 Platelet zips dock the glomerulus red knob.' })
            },
          }
        : {
            key: 'filter-knob-plate',
            label: '↗ Filtration knob',
            onClick: () => st().setSub('filter'),
          },
      {
        key: 'artery-pressure',
        label: '↗ Sprint pressure: Blood → Arteries',
        onClick: () => {
          st().focusPart('blood')
          st().setSub('arteries')
          useStore.setState({
            excite: true,
            handoff: '💓 Red **sprint pressure** zips hit the glomerulus knob.',
          })
        },
      },
      {
        key: 'nephron-jump',
        label: '↗ Press Jump! — capillary waste rush',
        onClick: () =>
          useStore.setState({
            excite: true,
            handoff: '💚 Bright green zips along the capillary↔glomerulus bridge.',
          }),
      },
      {
        key: 'tubule-reclaim-adh-chip',
        label: '↗ Tubule reclaim: Kidneys → ADH',
        onClick: () => {
          st().setSub('adh')
          useStore.setState({ handoff: '💧 **tubule reclaim** along coil when water is scarce.' })
        },
      },
    )
  }
  if (part === 'kidneys' && sub === 'filter') {
    links.push(
      {
        key: 'purple-drain-out',
        label: '↗ Purple drain: Urethra',
        onClick: () => {
          st().setSub('out')
          useStore.setState({ handoff: '💜 **purple drain** along waste path while bladder empties.' })
        },
      },
      {
        key: 'coil-drain-bladder',
        label: '↗ Coil drain: Bladder',
        onClick: () => {
          st().setSub('bladder')
          useStore.setState({ handoff: '💧 **coil drain** along ureter coil while storage fills.' })
        },
      },
      {
        key: 'pressure-coil-nephron',
        label: '↗ Pressure coil: Nephron',
        onClick: () => {
          st().setSub('nephron')
          useStore.setState({ handoff: '💜 **pressure coil** — glomerulus knob meets tubule.' })
        },
      },
      {
        key: 'reclaim-coil-adh',
        label: '↗ Reclaim coil: Kidneys → ADH',
        onClick: () => {
          st().setSub('adh')
          useStore.setState({ handoff: '💜 **reclaim coil** — hormones tighten water recovery.' })
        },
      },
    )
  }
  if (part === 'bones' && sub === 'skull') {
    links.push(
      {
        key: 'brain-memory-wrap',
        label: '↗ Helmet recall: Brain → Memory',
        onClick: () => {
          st().focusPart('brain')
          st().setSub('memory')
          useStore.setState({ handoff: '🪖 **helmet recall** gold arc through bone.' })
        },
      },
      {
        key: 'brain-hemi',
        label: '↗ Helmet split: Brain → Two halves',
        onClick: () => {
          st().focusPart('brain')
          st().setSub('hemispheres')
          useStore.setState({ handoff: '⛑️ Pink/blue **helmet split** inside the skull.' })
        },
      },
      {
        key: 'skull-zaps',
        label: '↗ Stem zaps: Brain → Neurons',
        onClick: () => {
          st().focusPart('brain')
          st().setSub('zaps')
          useStore.setState({ handoff: '💀 Helmet shell mirrors yellow stem through bone.' })
        },
      },
      {
        key: 'crest-stack-spine',
        label: '↗ Crest stack: Bones → Spine',
        onClick: () => {
          st().focusPart('bones')
          st().setSub('spine')
          useStore.setState({ handoff: '🪜 **crest stack** helmet→vertebrae mid-breath.' })
        },
      },
      {
        key: 'helmet-crest-memory',
        label: '↗ Helmet crest: Brain → Memory',
        onClick: () => {
          st().focusPart('brain')
          st().setSub('memory')
          useStore.setState({ handoff: '⛑️ **helmet crest** gold recall along cranium mid-breath.' })
        },
      },
      {
        key: 'split-crest-hemispheres',
        label: '↗ Split crest: Brain → Two halves',
        onClick: () => {
          st().focusPart('brain')
          st().setSub('hemispheres')
          useStore.setState({ handoff: '↔️ **split crest** pink/blue along sutures mid-breath.' })
        },
      },
      {
        key: 'helmet-split-hemispheres',
        label: '↗ Helmet split: Brain → Two halves',
        onClick: () => {
          st().focusPart('brain')
          st().setSub('hemispheres')
          useStore.setState({ handoff: '⛑️ **helmet split** pink/blue arcs on cranium.' })
        },
      },
    )
  }
  if (part === 'brain' && sub === 'hemispheres') {
    links.push(
      {
        key: 'bones-skull',
        label: '↗ Helmet: Bones → Skull',
        onClick: () => {
          st().focusPart('bones')
          st().setSub('skull')
        },
      },
      {
        key: 'zaps-mirror',
        label: '↗ Matched sparks: Brain → Neurons',
        onClick: () => {
          st().setSub('zaps')
          useStore.setState({ handoff: '⚡ Yellow arcs fire on pink and blue in sync.' })
        },
      },
      {
        key: 'spinal-lr-highway',
        label: '↗ Canal split: Nerves → Spinal cord',
        onClick: () => {
          st().focusPart('nerves')
          st().setSub('spinal')
          useStore.setState({ handoff: '↔️ Gold **L/R highway** forks on the stem.' })
        },
      },
      {
        key: 'split-crest-skull',
        label: '↗ Split crest: Bones → Skull',
        onClick: () => {
          st().focusPart('bones')
          st().setSub('skull')
          useStore.setState({ handoff: '↔️ **split crest** arcs on cranium with pink/blue cortex.' })
        },
      },
    )
  }
  if (part === 'brain' && sub === 'zaps') {
    links.push(
      {
        key: 'nerves-signals',
        label: '↗ Stem highway: Nerves → Action potentials',
        onClick: () => {
          st().focusPart('nerves')
          st().setSub('signals')
          useStore.setState({ handoff: '⚡ Watch zips run down the cord and back up.' })
        },
      },
      {
        key: 'hemispheres-split',
        label: '↗ Split view: Brain → Two halves',
        onClick: () => {
          st().setSub('hemispheres')
          useStore.setState({ handoff: '🌓 Symmetry teaching — both halves get the same zap train.' })
        },
      },
      {
        key: 'motor-recall',
        label: '↗ Practice arc: Arm → Muscles',
        onClick: () => {
          st().focusPart('arm', 1)
          st().setSub('muscles')
          useStore.setState({ handoff: '🏃 Jump! — gold motor recall climbs to Memory.' })
        },
      },
      {
        key: 'zaps-motor-jump',
        label: '↗ Press Jump! — motor recall',
        onClick: () =>
          useStore.setState({
            excite: true,
            handoff: '🏃 Zap train brightens the arm practice highway.',
          }),
      },
    )
  }
  if (part === 'nerves' && sub === 'signals') {
    links.push(
      {
        key: 'brain-zaps',
        label: '↗ Skull sparks: Brain → Neurons',
        onClick: () => {
          st().focusPart('brain')
          st().setSub('zaps')
          useStore.setState({ handoff: '⚡ Second pulse train on the stem when both chips open.' })
        },
      },
      {
        key: 'ventricle-squeeze',
        label: '↗ Beat landing: Heart → Ventricles',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('ventricles')
          useStore.setState({ handoff: '💛 SA timing meets pink wall squeeze on the stem.' })
        },
      },
      {
        key: 'spinal-stem-split',
        label: '↗ Stem split: Nerves → Spinal cord',
        onClick: () => {
          st().setSub('spinal')
          useStore.setState({ handoff: '⚡ Gold highway **stem split** down the canal.' })
        },
      },
    )
  }
  if (part === 'blood' && sub === 'platelets') {
    links.push(
      {
        key: 'germ-chase',
        label: '↗ Press Jump! — germ chase on loop',
        onClick: () =>
          useStore.setState({
            excite: true,
            handoff: '🩹 Green chase + Skin → Immune patrol sync — tap Rest when done.',
          }),
      },
      {
        key: 'skin-patrol',
        label: '↗ Under skin: Skin → Immune',
        onClick: () => {
          st().focusPart('skin')
          st().setSub('defense')
        },
      },
      {
        key: 'marrow-platelets',
        label: '↗ Origin: Bones → Marrow',
        onClick: () => {
          st().focusPart('bones')
          st().setSub('marrow')
          useStore.setState({ handoff: '🩹 Amber platelet highway climbs from the femur.' })
        },
      },
      {
        key: 'patrol-steady',
        label: '↗ Steady patrol: Blood → Lymph',
        onClick: () => {
          st().focusPart('blood')
          st().setSub('lymph')
          useStore.setState({ handoff: '💚 Green arc to skin nodes without Jump!.' })
        },
      },
      {
        key: 'filter-plug',
        label: '↗ Glomerulus: Kidneys → Filtration',
        onClick: () => {
          st().focusPart('kidneys')
          st().setSub('filter')
          useStore.setState({ handoff: '🩹 Amber platelets dock the red knob — teaching plug-the-leak.' })
        },
      },
    )
  }
  if (part === 'blood' && sub === 'cells') {
    links.push(
      {
        key: 'hormone-fleet',
        label: '↗ Hormones → Chemical signals',
        onClick: () => {
          st().focusPart('hormones')
          st().setSub('messengers')
        },
      },
      {
        key: 'cells-jump',
        label: '↗ Press Jump! — rush gold motes',
        onClick: () =>
          useStore.setState({
            excite: true,
            handoff: '💌 Hormone preview motes race through the plasma river.',
          }),
      },
      {
        key: 'marrow-factory-mesh',
        label: '↗ Spawn site: Bones → Marrow',
        onClick: () => {
          st().focusPart('bones')
          st().setSub('marrow')
          useStore.setState({ handoff: '🏭 Factory mesh links capillaries when cells chip glows.' })
        },
      },
      {
        key: 'cap-factory-mesh',
        label: '↗ Mesh leg: Blood → Capillaries',
        onClick: () => {
          st().setSub('capillaries')
          useStore.setState({ handoff: '🕸️ Jump! **factory mesh** — red cells surf the coil.' })
        },
      },
    )
  }
  if (part === 'blood' && sub === 'veins') {
    links.push(
      {
        key: 'kidney-adh-loop',
        label: '↗ Water reclaim: Kidneys → ADH',
        onClick: () => {
          st().focusPart('kidneys')
          st().setSub('adh')
          useStore.setState({ handoff: '💧 Blue motes rejoin the blue return loop.' })
        },
      },
      {
        key: 'bones-legs',
        label: '↗ Muscle pump: Bones → Legs',
        onClick: () => {
          st().focusPart('bones')
          st().setSub('legs')
        },
      },
      {
        key: 'vein-jump',
        label: '↗ Press Jump! — leg pump surge',
        onClick: () =>
          useStore.setState({
            excite: true,
            handoff: '⬅️ Blue return flow surges with knee sway and leg bands.',
          }),
      },
      {
        key: 'nephron-mesh',
        label: '↗ Tubule mesh: Kidneys → Nephron',
        onClick: () => {
          st().focusPart('kidneys')
          st().setSub('nephron')
          useStore.setState({ handoff: '💧 Blue reclaim zips from veins meet the purple coil.' })
        },
      },
      {
        key: 'gut-postmeal',
        label: '↗ Orange tail: Tummy → Intestines',
        onClick: () => {
          st().focusPart('tummy')
          st().setSub('gut')
          useStore.setState({ handoff: '🍽️ Post-meal peristalsis feeds blue return on this chip.' })
        },
      },
      {
        key: 'return-root-circ',
        label: '↗ Return root: Heart → Two loops',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('circulation')
          useStore.setState({ handoff: '🫀 Blue leg **return root** meets atria refill.' })
        },
      },
      {
        key: 'return-echo-atria',
        label: '↗ Return echo: Heart → Atria',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('atria')
          useStore.setState({ handoff: '💧 Pink **return echo** on inhale refill.' })
        },
      },
      {
        key: 'echo-surge-atria',
        label: '↗ Echo surge: Heart → Atria',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('atria')
          useStore.setState({ handoff: '🫀 **echo surge** when breath + return align.' })
        },
      },
      {
        key: 'root-surge-loops',
        label: '↗ Root surge: Heart → Two loops',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('circulation')
          useStore.setState({ handoff: '🫀 **root surge** meets pump tour on strong inhale.' })
        },
      },
    )
  }
  if (part === 'bones' && sub === 'legs') {
    links.push(
      {
        key: 'blood-veins',
        label: '↗ Return highway: Blood → Veins',
        onClick: () => {
          st().focusPart('blood')
          st().setSub('veins')
        },
      },
      {
        key: 'legs-jump',
        label: '↗ Press Jump! — vein pump',
        onClick: () =>
          useStore.setState({
            excite: true,
            handoff: '⬅️ Knee swing pumps blue motes toward the heart.',
          }),
      },
    )
  }
  if (part === 'tummy' && sub === 'pancreas') {
    links.push(
      {
        key: 'bile-duo',
        label: '↗ Fat team: Bile & gallbladder',
        onClick: () => {
          st().focusPart('tummy')
          st().setSub('bile')
          useStore.setState({ handoff: '💛 Yellow bile meets gold enzyme duct pulses.' })
        },
      },
      {
        key: 'hormones-messengers',
        label: '↗ Mission control: Hormones → Chemical signals',
        onClick: () => {
          st().focusPart('hormones')
          st().setSub('messengers')
        },
      },
      {
        key: 'pancreas-jump',
        label: '↗ Press Jump! — post-snack rush',
        onClick: () =>
          useStore.setState({
            excite: true,
            handoff: '🍬 Pancreas swells — insulin fleet speeds up.',
          }),
      },
      {
        key: 'thyroid-throttle',
        label: '↗ Throttle meet: Hormones → Thyroid',
        onClick: () => {
          st().focusPart('hormones')
          st().setSub('thyroid')
          useStore.setState({ handoff: '🦋 Gold insulin + thyroid **throttle meet** at ventricles.' })
        },
      },
    )
  }
  if (part === 'hormones' && sub === 'messengers') {
    links.push(
      {
        key: 'pancreas-src',
        label: '↗ Follow bridge to Tummy → Pancreas',
        onClick: () => {
          st().focusPart('tummy')
          st().setSub('pancreas')
        },
      },
      {
        key: 'plasma-cells',
        label: '↗ Same motes: Blood → Cells & plasma',
        onClick: () => {
          st().focusPart('blood')
          st().setSub('cells')
        },
      },
      {
        key: 'messenger-jump',
        label: '↗ Press Jump! — speed the fleet',
        onClick: () =>
          useStore.setState({
            excite: true,
            handoff: '💌 Gold hormones rush through vessels — same preview on Blood.',
          }),
      },
    )
  }
  if (part === 'skin' && sub === 'defense') {
    links.push(
      {
        key: 'platelets-chase',
        label: '↗ Same chase: Blood → Platelets',
        onClick: () => {
          st().focusPart('blood')
          st().setSub('platelets')
        },
      },
      {
        key: 'defense-jump',
        label: '↗ Press Jump! — speed patrol',
        onClick: () =>
          useStore.setState({
            excite: true,
            handoff: '🛡️ Green cruisers sync with the platelet germ chase.',
          }),
      },
      {
        key: 'blood-lymph',
        label: '↗ Drain story: Blood → Lymph',
        onClick: () => {
          st().focusPart('blood')
          st().setSub('lymph')
        },
      },
    )
  }
  if (part === 'hormones' && sub === 'thyroid') {
    links.push(
      {
        key: 'loops-meta',
        label: '↗ Metabolic HUD: Heart → Two loops',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('circulation')
          useStore.setState({ handoff: '🦋 Heart/lung icons tint with pump + breath — metabolic HUD.' })
        },
      },
      {
        key: 'mouth-iodine',
        label: '↗ Iodine from: Mouth → Teeth',
        onClick: () => {
          st().focusPart('mouth')
          st().setSub('teeth')
        },
      },
      {
        key: 'sun-melanin',
        label: '↗ Sun vitamin: Skin → Melanin',
        onClick: () => {
          st().focusPart('skin')
          st().setSub('melanin')
        },
      },
      {
        key: 'ventricle-squeeze-thy',
        label: '↗ Pink squeeze: Heart → Ventricles',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('ventricles')
          useStore.setState({ handoff: '🦋 Metabolic throttle zips land on ventricle walls.' })
        },
      },
    )
  }
  if (part === 'skin' && sub === 'melanin') {
    links.push(
      {
        key: 'thyroid-vit',
        label: '↗ Neck gland: Hormones → Thyroid',
        onClick: () => {
          st().focusPart('hormones')
          st().setSub('thyroid')
          useStore.setState({ handoff: '☀️ Golden arc climbs toward the butterfly gland.' })
        },
      },
      {
        key: 'melanin-warm',
        label: '↗ Press Jump! — granules swell',
        onClick: () =>
          useStore.setState({
            excite: true,
            handoff: '☀️ Cartoon skin warms — vitamin trail still steady.',
          }),
      },
    )
  }
  if (part === 'mouth' && sub === 'teeth') {
    links.push(
      {
        key: 'thyroid-gland',
        label: '↗ Metabolism: Hormones → Thyroid',
        onClick: () => {
          st().focusPart('hormones')
          st().setSub('thyroid')
        },
      },
      {
        key: 'gut-peristalsis',
        label: '↗ Downstream: Tummy → Intestines',
        onClick: () => {
          st().focusPart('tummy')
          st().setSub('gut')
        },
      },
      {
        key: 'enamel-gate',
        label: '↗ Shell chip: Enamel',
        onClick: () => {
          st().setSub('enamel')
          useStore.setState({ handoff: '🛡️ Pearly shields — HUD **mouth gate** patrol zips.' })
        },
      },
      {
        key: 'grind-gate-tongue',
        label: '↗ Taste gate: Tongue chip',
        onClick: () => {
          st().setSub('tongue')
          useStore.setState({ handoff: '👅 **grind gate** — taste while jaws chew.' })
        },
      },
      {
        key: 'grind-foam-enamel',
        label: '↗ Grind foam: Enamel chip',
        onClick: () => {
          st().setSub('enamel')
          useStore.setState({ handoff: '🛡️ **grind foam** on shields while molars work.' })
        },
      },
      {
        key: 'taste-foam-tongue',
        label: '↗ Taste foam: Tongue chip',
        onClick: () => {
          st().setSub('tongue')
          useStore.setState({ handoff: '👅 **taste foam** — taste buds meet grinders.' })
        },
      },
    )
  }
  if (part === 'mouth' && sub === 'enamel') {
    links.push(
      {
        key: 'platelet-gate',
        label: '↗ Amber guard: Blood → Platelets',
        onClick: () => {
          st().focusPart('blood')
          st().setSub('platelets')
        },
      },
      {
        key: 'immune-patrol',
        label: '↗ Green patrol: Skin → Immune',
        onClick: () => {
          st().focusPart('skin')
          st().setSub('defense')
          useStore.setState({ handoff: '🛡️ Same **mouth gate** loop as chew shield.' })
        },
      },
      {
        key: 'teeth-base',
        label: '↗ Shield grind: Teeth chip',
        onClick: () => {
          st().setSub('teeth')
          useStore.setState({ handoff: '🛡️ **shield grind** icy motes at molars.' })
        },
      },
      {
        key: 'lymph-tonsil-gate',
        label: '↗ Tonsil gate: Blood → Lymph',
        onClick: () => {
          st().focusPart('blood')
          st().setSub('lymph')
          useStore.setState({ handoff: '🛡️ Green **tonsil gate** beside enamel mouth gate.' })
        },
      },
      {
        key: 'rinse-foam-saliva',
        label: '↗ Rinse foam: Saliva chip',
        onClick: () => {
          st().setSub('saliva')
          useStore.setState({ handoff: '💧 **rinse foam** shiny drops coat the shields.' })
        },
      },
      {
        key: 'grind-foam-teeth',
        label: '↗ Grind foam: Teeth chip',
        onClick: () => {
          st().setSub('teeth')
          useStore.setState({ handoff: '🦷 **grind foam** at crowns while chewing.' })
        },
      },
    )
  }
  if (part === 'blood' && sub === 'arteries') {
    links.push(
      {
        key: 'heart-ventricles',
        label: '↗ Pump source: Heart → Ventricles',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('ventricles')
          useStore.setState({ handoff: '💪 Pink squeeze lights this red highway.' })
        },
      },
      {
        key: 'heart-vessels',
        label: '↗ Root pulse: Heart → Vessels',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('vessels')
        },
      },
      {
        key: 'arm-blood',
        label: '↗ Limb side: Arm → Blood supply',
        onClick: () => {
          st().focusPart('arm', 1)
          st().setSub('blood')
        },
      },
      {
        key: 'filter-pressure',
        label: '↗ Pressure knob: Kidneys → Filtration',
        onClick: () => {
          st().focusPart('kidneys')
          st().setSub('filter')
          useStore.setState({ handoff: '💓 Glomerulus sends red sprint pressure upstream.' })
        },
      },
      {
        key: 'circulation-aortic',
        label: '↗ Aortic root: Heart → Two loops',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('circulation')
          useStore.setState({ handoff: '🫀 Red systemic leg brightens at the **aortic root**.' })
        },
      },
      {
        key: 'artery-jump',
        label: '↗ Press Jump! — red surge',
        onClick: () =>
          useStore.setState({
            excite: true,
            handoff: '🔴 Arm vessels pulse faster with the body loop.',
          }),
      },
    )
  }
  if (part === 'arm' && sub === 'blood') {
    links.push(
      {
        key: 'body-arteries',
        label: '↗ Body loop: Blood → Arteries',
        onClick: () => {
          st().focusPart('blood')
          st().setSub('arteries')
        },
      },
      {
        key: 'arm-blood-jump',
        label: '↗ Press Jump! — sync pulses',
        onClick: () =>
          useStore.setState({
            excite: true,
            handoff: '🔴 Matching motes race toward this arm.',
          }),
      },
    )
  }
  if (part === 'brain' && sub === 'balance') {
    links.push(
      {
        key: 'ear-canals',
        label: '↗ Inner ear: Ears → Semicircular canals',
        onClick: () => {
          st().focusPart('ears')
          st().setSub('balance')
        },
      },
      {
        key: 'cerebellum-knob',
        label: '↗ Coach knob: Cerebellum',
        onClick: () => st().setSub('cerebellum'),
      },
    )
  }
  if (part === 'brain' && sub === 'cerebellum') {
    links.push(
      {
        key: 'ear-canals-cere',
        label: '↗ Canal loops: Ears → Semicircular canals',
        onClick: () => {
          st().focusPart('ears')
          st().setSub('balance')
        },
      },
      {
        key: 'balance-team',
        label: '↗ Team chip: Balance',
        onClick: () => st().setSub('balance'),
      },
      {
        key: 'reflex-coach',
        label: '↗ Shortcut: Nerves → Reflex',
        onClick: () => {
          st().focusPart('nerves')
          st().setSub('reflex')
          useStore.setState({ handoff: '🦵 Purple coach arc meets the arm reflex highway.' })
        },
      },
    )
  }
  if (part === 'ears' && sub === 'balance') {
    links.push(
      {
        key: 'brain-balance',
        label: '↗ Coach: Brain → Balance',
        onClick: () => {
          st().focusPart('brain')
          st().setSub('balance')
        },
      },
      {
        key: 'brain-cerebellum',
        label: '↗ Knob: Brain → Cerebellum',
        onClick: () => {
          st().focusPart('brain')
          st().setSub('cerebellum')
        },
      },
      {
        key: 'cochlea-bridge',
        label: '↗ Hearing stem: Ears → Cochlea',
        onClick: () => {
          st().focusPart('ears')
          st().setSub('cochlea')
        },
      },
      {
        key: 'spin-weave-jump',
        label: '↗ Press Jump! — ripple spin',
        onClick: () =>
          useStore.setState({
            excite: true,
            handoff: '🌀 **ripple spin** — purple canal weave meets cochlea stem.',
          }),
      },
      {
        key: 'lub-spin-cochlea',
        label: '↗ Lub spin: Ears → Cochlea',
        onClick: () => {
          st().focusPart('ears')
          st().setSub('cochlea')
          useStore.setState({ handoff: '🥁 **lub spin** yellow stem on SA lub.' })
        },
      },
      {
        key: 'dub-weave-drum',
        label: '↗ Dub weave: Ears → Eardrum',
        onClick: () => {
          st().setSub('drum')
          useStore.setState({ handoff: '🥁 **dub weave** balance↔membrane mid-beat.' })
        },
      },
    )
  }
  if (part === 'eye' && sub === 'retina') {
    links.push(
      {
        key: 'brain-memory',
        label: '↗ Learning: Brain → Memory',
        onClick: () => {
          st().focusPart('brain')
          st().setSub('memory')
        },
      },
      {
        key: 'retina-jump',
        label: '↗ Press Jump! — optic binge',
        onClick: () =>
          useStore.setState({
            excite: true,
            handoff: '🎞️ Yellow zips race sight toward memory sparkles.',
          }),
      },
      {
        key: 'cornea-ray',
        label: '↗ Ray bounce: Eye → Cornea',
        onClick: () => {
          st().setSub('cornea')
          useStore.setState({ handoff: '↩️ Gold **ray trace out** reverses through the clear dome.' })
        },
      },
    )
  }
  if (part === 'mouth' && sub === 'saliva') {
    links.push(
      {
        key: 'stomach-acid',
        label: '↗ Downstream: Tummy → Stomach',
        onClick: () => {
          st().focusPart('tummy')
          st().setSub('stomach')
        },
      },
      {
        key: 'adh-dry',
        label: '↗ Conserve: Kidneys → ADH',
        onClick: () => {
          st().focusPart('kidneys')
          st().setSub('adh')
          useStore.setState({ handoff: '💧 HUD **dry · conserve** pairs with this saliva chip.' })
        },
      },
      {
        key: 'enamel-wet-shield',
        label: '↗ Wet shield: Enamel chip',
        onClick: () => {
          st().setSub('enamel')
          useStore.setState({ handoff: '💧 Pearly shields share **wet shield** with saliva.' })
        },
      },
      {
        key: 'tongue-taste',
        label: '↗ Taste wet: Tongue chip',
        onClick: () => {
          st().setSub('tongue')
          useStore.setState({ handoff: '👅 **taste wet** motes from shiny saliva drops.' })
        },
      },
      {
        key: 'rinse-gate-teeth',
        label: '↗ Rinse gate: Teeth chip',
        onClick: () => {
          st().setSub('teeth')
          useStore.setState({ handoff: '💧 **rinse gate** icy shield at molars while chewing.' })
        },
      },
      {
        key: 'rinse-foam-enamel',
        label: '↗ Rinse foam: Enamel chip',
        onClick: () => {
          st().setSub('enamel')
          useStore.setState({ handoff: '💧 **rinse foam** icy shields between chews.' })
        },
      },
      {
        key: 'wet-foam-chew',
        label: '↗ Wet foam: Chew chip',
        onClick: () => {
          st().setSub('chew')
          useStore.setState({ handoff: '💧 **wet foam** while bolus moves with saliva.' })
        },
      },
    )
  }
  if (part === 'mouth' && sub === 'tongue') {
    links.push(
      {
        key: 'saliva-taste',
        label: '↗ Foam gate: Saliva chip',
        onClick: () => {
          st().setSub('saliva')
          useStore.setState({ handoff: '🫧 **foam gate** shiny bubbles on the pad.' })
        },
      },
      {
        key: 'chew-tongue',
        label: '↗ While chewing: Chew chip',
        onClick: () => {
          st().setSub('chew')
        },
      },
    )
  }
  if (part === 'heart' && sub === 'vessels') {
    links.push(
      {
        key: 'blood-arteries',
        label: '↗ Highway: Blood → Arteries',
        onClick: () => {
          st().focusPart('blood')
          st().setSub('arteries')
        },
      },
      {
        key: 'atria-return-wave',
        label: '↗ Return wave: Heart → Atria',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('atria')
          useStore.setState({ handoff: '💧 Pink **return wave** tops up atria on inhale.' })
        },
      },
      {
        key: 'wave-echo-veins',
        label: '↗ Wave echo: Blood → Veins',
        onClick: () => {
          st().focusPart('blood')
          st().setSub('veins')
          useStore.setState({ handoff: '🫀 **wave echo** blue leg meets vessel bridge.' })
        },
      },
      {
        key: 'wave-surge-ventricles',
        label: '↗ Wave surge: Heart → Ventricles',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('ventricles')
          useStore.setState({ handoff: '🫀 **wave surge** on fill+squeeze — watch blue highway.' })
        },
      },
      {
        key: 'wave-return-atria',
        label: '↗ Wave return: Heart → Atria',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('atria')
          useStore.setState({ handoff: '💧 **wave return** — veins pour in on inhale.' })
        },
      },
    )
  }
  if (part === 'tummy' && sub === 'bile') {
    links.push(
      {
        key: 'stomach-duct',
        label: '↗ Duct bridge: Stomach chip',
        onClick: () => {
          st().focusPart('tummy')
          st().setSub('stomach')
        },
      },
      {
        key: 'pancreas-enzyme',
        label: '↗ Enzyme duct: Tummy → Pancreas',
        onClick: () => {
          st().focusPart('tummy')
          st().setSub('pancreas')
        },
      },
      {
        key: 'liver-factory',
        label: '↗ Source: Tummy → Liver',
        onClick: () => {
          st().focusPart('tummy')
          st().setSub('liver')
        },
      },
    )
  }
  if (part === 'tummy' && sub === 'liver') {
    links.push({
      key: 'bile-storage',
      label: '↗ Storage squirt: Bile chip',
      onClick: () => {
        st().focusPart('tummy')
        st().setSub('bile')
      },
    })
  }
  if (part === 'eye' && sub === 'pupil') {
    links.push(
      {
        key: 'stem-blink-reflex',
        label: '↗ Stem blink: Nerves → Reflex',
        onClick: () => {
          st().focusPart('nerves')
          st().setSub('reflex')
          useStore.setState({ handoff: '👁 **stem blink** arc without Flashlight.' })
        },
      },
      {
        key: 'stress-dilate',
        label: '↗ Jump! on Hormones → Stress',
        onClick: () => {
          st().focusPart('hormones')
          st().setSub('stress')
          useStore.setState({ handoff: '🔥 Jump! — pupils dilate like adrenaline.' })
        },
      },
      {
        key: 'stem-dub-reflex-link',
        label: '↗ Stem dub: Nerves → Reflex',
        onClick: () => {
          st().focusPart('nerves')
          st().setSub('reflex')
          useStore.setState({ handoff: '👁 **stem dub** lid snap timed to ventricular dub.' })
        },
      },
    )
  }
  if (part === 'hormones' && (sub === 'stress' || sub === 'adrenal')) {
    links.push(
      {
        key: 'cortisol-jump',
        label: '↗ Press Jump! — surge + nerve arc',
        onClick: () =>
          useStore.setState({
            excite: true,
            handoff: '🔥 Pink blood zips + purple→yellow arc up the cord — tap Rest to calm.',
          }),
      },
      {
        key: 'vent-surge',
        label: '↗ Vent surge: Heart → Ventricles',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('ventricles')
          useStore.setState({ handoff: '💨 Stress Jump! — HUD vent surge on thick walls.' })
        },
      },
      {
        key: 'sprint-lub',
        label: '↗ Sprint lub: Heart → Pacemaker',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('pacemaker')
          useStore.setState({
            excite: true,
            handoff: '🔥 HUD **sprint lub** — SA sparkle rate doubles with Jump!.',
          })
        },
      },
      {
        key: 'sprint-dub-pacemaker',
        label: '↗ Sprint dub: Heart → Pacemaker',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('pacemaker')
          useStore.setState({
            excite: true,
            handoff: '🥁 **sprint dub** — SA doubles dub tempo on Jump!.',
          })
        },
      },
      {
        key: 'sprint-blink-pupil',
        label: '↗ Sprint blink: Eye → Pupil',
        onClick: () => {
          st().focusPart('eye')
          st().setSub('pupil')
          useStore.setState({
            excite: true,
            handoff: '👁 Jump! **sprint blink** — purple lid snap with dilate.',
          })
        },
      },
      {
        key: 'heart-sprint',
        label: '↗ Mid-sprint: Heart tour',
        onClick: () => {
          st().focusPart('heart')
          useStore.setState({ excite: true, handoff: '❤️ HUD beats/min brightens — lung motes too.' })
        },
      },
      {
        key: 'lungs-sprint',
        label: '↗ Mid-sprint: Lungs tour',
        onClick: () => {
          st().focusPart('lungs')
          useStore.setState({ excite: true, handoff: '🫁 Breath HUD climbs with the stress Jump!.' })
        },
      },
      {
        key: 'airways-bronchi',
        label: '↗ Bronchi widen: Lungs → Airways',
        onClick: () => {
          st().focusPart('lungs')
          st().setSub('airways')
          useStore.setState({ excite: true, handoff: '🌬️ Cyan airway pulses with cortisol Jump!.' })
        },
      },
      {
        key: 'pupil-dilate',
        label: '↗ Eyes: Pupil & iris',
        onClick: () => {
          st().focusPart('eye')
          st().setSub('pupil')
          useStore.setState({
            excite: true,
            handoff: '👁 HUD puff **dilate · sprint** on pupil chip.',
          })
        },
      },
      {
        key: 'cardiac-stress',
        label: '↗ Muscle surge: Muscles → Cardiac',
        onClick: () => {
          st().focusPart('muscles')
          st().setSub('cardiac')
          useStore.setState({
            excite: true,
            handoff: '❤️ Pink wall tissue — Jump! red surge with stress HUD climb.',
          })
        },
      },
      {
        key: 'pacemaker-sprint',
        label: '↗ SA doubles: Heart → Pacemaker',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('pacemaker')
          useStore.setState({ excite: true, handoff: '💛 Gold SA tempo doubles with stress Jump!.' })
        },
      },
      {
        key: 'nerve-stress-highway',
        label: '↗ Same highway: Nerves → Action potentials',
        onClick: () => {
          st().focusPart('nerves')
          st().setSub('signals')
        },
      },
    )
  }
  if (part === 'hormones' && sub === 'adrenal') {
    links.push(
      {
        key: 'lungs-air-adrenal',
        label: '↗ Airways preview: Lungs → Airways',
        onClick: () => {
          st().focusPart('lungs')
          st().setSub('airways')
        },
      },
      {
        key: 'adrenal-jump',
        label: '↗ Press Jump! — bronchi streak',
        onClick: () =>
          useStore.setState({
            excite: true,
            handoff: '🌬️ Purple cortisol + cyan airway pulses widen bronchi.',
          }),
      },
    )
  }
  if (part === 'heart' && sub === 'pacemaker') {
    links.push(
      {
        key: 'signals-pacemaker',
        label: '↗ Spinal sync: Nerves → Action potentials',
        onClick: () => {
          st().focusPart('nerves')
          st().setSub('signals')
        },
      },
      {
        key: 'stress-pace',
        label: '↗ Stress Jump!: Hormones → Stress',
        onClick: () => {
          st().focusPart('hormones')
          st().setSub('stress')
          useStore.setState({ excite: true, handoff: '💛 Same Jump! doubles SA sparkle rate here.' })
        },
      },
      {
        key: 'ventricles-lub',
        label: '↗ Lub-dub walls: Heart → Ventricles',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('ventricles')
          useStore.setState({ handoff: '💛 SA spark lands on thick walls in time with valves.' })
        },
      },
      {
        key: 'valves-dub-phase',
        label: '↗ Dub phase: Heart → Valves',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('valves')
          useStore.setState({ handoff: '🥁 HUD **dub phase** lands on flaps with SA timing.' })
        },
      },
      {
        key: 'cochlea-ripple-phase',
        label: '↗ Phase lub: Ears → Cochlea',
        onClick: () => {
          st().focusPart('ears')
          st().setSub('cochlea')
          useStore.setState({ handoff: '🥁 **phase lub** — SA beat into spiral early systole.' })
        },
      },
      {
        key: 'lub-blink-pupil',
        label: '↗ Lub blink: Eye → Pupil',
        onClick: () => {
          st().focusPart('eye')
          st().setSub('pupil')
          useStore.setState({ handoff: '👁 **lub blink** lid snap timed to SA lub.' })
        },
      },
      {
        key: 'sprint-dub-stress',
        label: '↗ Sprint dub: Hormones → Stress',
        onClick: () => {
          st().focusPart('hormones')
          st().setSub('stress')
          useStore.setState({ excite: true, handoff: '🥁 **sprint dub** doubles SA tempo on Jump!.' })
        },
      },
      {
        key: 'lub-dub-drum',
        label: '↗ Lub dub: Ears → Eardrum',
        onClick: () => {
          st().focusPart('ears')
          st().setSub('drum')
          useStore.setState({ handoff: '🥁 **lub dub** SA gold lands on drum mid-beat.' })
        },
      },
      {
        key: 'spin-lub-drum',
        label: '↗ Spin lub: Ears → Eardrum',
        onClick: () => {
          st().focusPart('ears')
          st().setSub('drum')
          useStore.setState({ handoff: '🥁 **spin lub** — SA beat along hearing arc.' })
        },
      },
    )
  }
  if (part === 'nerves' && sub === 'signals') {
    links.push(
      {
        key: 'pacemaker-sa',
        label: '↗ SA node: Heart → Pacemaker',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('pacemaker')
          useStore.setState({ handoff: '💛 Same gold path — SA sparkles already preview here.' })
        },
      },
      {
        key: 'brain-neurons',
        label: '↗ Inside skull: Brain → Neurons',
        onClick: () => {
          st().focusPart('brain')
          st().setSub('zaps')
        },
      },
      {
        key: 'sprint-dub-pupil-jump',
        label: '↗ Press Jump! — sprint dub pupil',
        onClick: () => {
          useStore.setState({
            excite: true,
            handoff: '⚡ **sprint dub** — Eye → Pupil cranial path on Jump!.',
          })
          st().focusPart('eye')
          st().setSub('pupil')
        },
      },
    )
  }
  if (part === 'arm' && (sub === 'nerves' || sub === 'muscles')) {
    links.push(
      {
        key: 'reflex-nerves',
        label: '↗ Full lesson: Nerves → Reflex',
        onClick: () => {
          st().focusPart('nerves')
          st().setSub('reflex')
        },
      },
      {
        key: 'arm-reflex-jump',
        label: '↗ Press Jump! — sprint reflex',
        onClick: () =>
          useStore.setState({
            excite: true,
            handoff: '⚡ Faster nerve zips on this arm — matches Nerves → Reflex.',
          }),
      },
    )
  }
  if (part === 'nerves' && sub === 'reflex') {
    links.push(
      {
        key: 'arm-reflex',
        label: '↗ Try Arm → Nerves + Jump!',
        onClick: () => {
          st().focusPart('arm', 1)
          st().setSub('nerves')
          useStore.setState({ handoff: '🦵 Jump! sprints the same shortcut arc on the arm path.' })
        },
      },
      {
        key: 'reflex-jump',
        label: '↗ Press Jump! — faster zips',
        onClick: () =>
          useStore.setState({
            excite: true,
            handoff: '⚡ Spinal shortcut arc streaks faster — arm nerves flash too.',
          }),
      },
      {
        key: 'spinal-canal',
        label: '↗ Canal: Nerves → Spinal cord',
        onClick: () => {
          st().setSub('spinal')
          useStore.setState({ handoff: '🪜 Same gold highway — Bones → Spine glows the vertebrae.' })
        },
      },
      {
        key: 'spine-bones',
        label: '↗ Vertebrae: Bones → Spine',
        onClick: () => {
          st().focusPart('bones')
          st().setSub('spine')
        },
      },
      {
        key: 'signals-stem-arc',
        label: '↗ Stem arc: Nerves → Action potentials',
        onClick: () => {
          st().focusPart('nerves')
          st().setSub('signals')
          useStore.setState({ handoff: '⚡ Gold **stem arc** shares timing with reflex blink.' })
        },
      },
      {
        key: 'stem-sprint-signals-jump',
        label: '↗ Press Jump! — stem sprint spikes',
        onClick: () => {
          useStore.setState({
            excite: true,
            handoff: '⚡ **stem sprint** — Action potentials spike train meets shortcut loop.',
          })
          st().focusPart('nerves')
          st().setSub('signals')
        },
      },
      {
        key: 'blink-lub-pacemaker',
        label: '↗ Blink lub: Heart → Pacemaker',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('pacemaker')
          useStore.setState({ handoff: '👁 **blink lub** — SA lub times lid with Eye → Pupil.' })
        },
      },
      {
        key: 'sprint-lub-stress',
        label: '↗ Sprint lub: Hormones → Stress',
        onClick: () => {
          st().focusPart('hormones')
          st().setSub('stress')
          useStore.setState({
            excite: true,
            handoff: '🔥 Jump! **sprint lub** doubles SA — reflex arc sprints.',
          })
        },
      },
      {
        key: 'blink-dub-stress',
        label: '↗ Blink dub: Hormones → Stress',
        onClick: () => {
          st().focusPart('hormones')
          st().setSub('stress')
          useStore.setState({
            excite: true,
            handoff: '👁 **blink dub** — lid snap meets dub beat on Jump!.',
          })
        },
      },
      {
        key: 'stem-dub-pupil',
        label: '↗ Stem dub: Eye → Pupil',
        onClick: () => {
          st().focusPart('eye')
          st().setSub('pupil')
          useStore.setState({ handoff: '👁 **stem dub** cranial shortcut on dub-timed blink.' })
        },
      },
      {
        key: 'zaps-fast',
        label: '↗ Stem sprint: Brain → Neurons',
        onClick: () => {
          st().focusPart('brain')
          st().setSub('zaps')
          useStore.setState({ handoff: '⚡ Jump! **fast arc** mirrors zap trains on the cord.' })
        },
      },
    )
  }
  if (part === 'heart' && sub === 'valves') {
    links.push(
      {
        key: 'drum-preview',
        label: '↗ Feel it: Ears → Eardrum (Sounds off OK)',
        onClick: () => {
          st().focusPart('ears')
          st().setSub('drum')
          useStore.setState({ handoff: '🔔 Cream pulses bridge lub-dub without audio.' })
        },
      },
      {
        key: 'pace-dub',
        label: '↗ SA timing: Heart → Pacemaker',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('pacemaker')
          useStore.setState({ handoff: '💛 Gold dub zips hit the flaps in time with SA spark.' })
        },
      },
      {
        key: 'loops-pulm',
        label: '↗ Pulmonary leg: Heart → Two loops',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('circulation')
          useStore.setState({ handoff: '🚪 Valve dub syncs blue lung loop on inhale.' })
        },
      },
      {
        key: 'sounds-lub',
        label: useStore.getState().sound ? '↗ Sounds on — lub-dub sync' : '↗ Turn Sounds on for lub-dub',
        onClick: () =>
          useStore.setState({
            sound: true,
            handoff: '🔔 Gold valve flaps flash with each lub and dub.',
          }),
      },
      {
        key: 'dub-spin-cochlea',
        label: '↗ Dub spin: Ears → Cochlea',
        onClick: () => {
          st().focusPart('ears')
          st().setSub('cochlea')
          useStore.setState({ handoff: '🥁 **dub spin** violet weave on valve dub.' })
        },
      },
      {
        key: 'atria-backpressure',
        label: '↗ Fill side: Heart → Atria',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('atria')
          useStore.setState({ handoff: '🚪 Dub **back-pressure** meets atria **fill wave**.' })
        },
      },
      {
        key: 'dub-phase-pace',
        label: '↗ Dub phase: Heart → Pacemaker',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('pacemaker')
          useStore.setState({ handoff: '🥁 HUD **dub phase** — SA outlet timing on flaps.' })
        },
      },
    )
  }
  if (part === 'ears' && sub === 'drum') {
    links.push(
      {
        key: 'valves-lub',
        label: '↗ Same beat: Heart → Valves',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('valves')
        },
      },
      {
        key: 'pace-drum',
        label: '↗ SA trace: Heart → Pacemaker',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('pacemaker')
          useStore.setState({ handoff: '💛 Gold pulses land on the drum with ventricle squeeze.' })
        },
      },
      {
        key: 'sounds-ears',
        label: useStore.getState().sound ? '↗ Sounds on — drums syncing' : '↗ Turn Sounds on — feel the drums',
        onClick: () =>
          useStore.setState({
            sound: true,
            handoff: '🥁 Eardrums and cyan waves pulse with lub-dub ripples.',
          }),
      },
      {
        key: 'valves-dub-wiggle',
        label: '↗ Dub wiggle: Heart → Valves',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('valves')
          useStore.setState({ handoff: '🥁 Cream drum **dub wiggle** matches gold flaps.' })
        },
      },
      {
        key: 'ripple-dub-pace',
        label: '↗ Ripple dub: Heart → Pacemaker',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('pacemaker')
          useStore.setState({ handoff: '🥁 SA gold **ripple dub** lands with ventricle beat.' })
        },
      },
      {
        key: 'dub-spin-balance',
        label: '↗ Dub spin: Ears → Balance',
        onClick: () => {
          st().setSub('balance')
          useStore.setState({ handoff: '🌀 **dub spin** purple loops weave on dub beat.' })
        },
      },
      {
        key: 'dub-lub-cochlea',
        label: '↗ Dub lub: Ears → Cochlea',
        onClick: () => {
          st().setSub('cochlea')
          useStore.setState({ handoff: '🥁 **dub lub** drum→spiral arc on mid-vent dub.' })
        },
      },
      {
        key: 'lub-dub-pace',
        label: '↗ Lub dub: Heart → Pacemaker',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('pacemaker')
          useStore.setState({ handoff: '🥁 **lub dub** timing shares with this drum wiggle.' })
        },
      },
      {
        key: 'ripple-lub-cochlea',
        label: '↗ Ripple lub: Ears → Cochlea',
        onClick: () => {
          st().setSub('cochlea')
          useStore.setState({ handoff: '🥁 **ripple lub** from membrane into spiral.' })
        },
      },
      {
        key: 'spin-lub-pace',
        label: '↗ Spin lub: Heart → Pacemaker',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('pacemaker')
          useStore.setState({ handoff: '🥁 **spin lub** from SA node to this drum.' })
        },
      },
      {
        key: 'dub-weave-balance',
        label: '↗ Dub weave: Ears → Balance',
        onClick: () => {
          st().setSub('balance')
          useStore.setState({ handoff: '🥁 **dub weave** purple loops ↔ drum.' })
        },
      },
    )
  }
  if (part === 'lungs' && sub === 'sacs') {
    links.push(
      {
        key: 'pulmonary-gas',
        label: '↗ Vessel side: Blood → Lung loop',
        onClick: () => {
          st().focusPart('blood')
          st().setSub('pulmonary')
        },
      },
      {
        key: 'heart-circ',
        label: '↗ Same loop: Heart → Two loops',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('circulation')
        },
      },
      {
        key: 'o2-ring',
        label: '↗ Steady O₂ wall (no Jump!)',
        onClick: () =>
          useStore.setState({
            handoff: '💙 Blue ring motes on the sac — Blood → Lung loop matches.',
          }),
      },
      {
        key: 'gas-jump',
        label: '↗ Press Jump! — faster O₂/CO₂',
        onClick: () =>
          useStore.setState({
            excite: true,
            handoff: '🫧 Cyan and amber motes race across the sac wall.',
          }),
      },
    )
  }
  if (part === 'skin' && sub === 'touch') {
    links.push(
      {
        key: 'myelin-cord',
        label: '↗ Insulation: Nerves → Myelin',
        onClick: () => {
          st().focusPart('nerves')
          st().setSub('myelin')
        },
      },
      {
        key: 'sweat-thermal',
        label: '↗ Heat budget: Skin → Sweat',
        onClick: () => {
          st().focusPart('skin')
          st().setSub('sweat')
          useStore.setState({ handoff: '🌡️ Jump! **heat flush** — ADH still **conserve** on kidneys.' })
        },
      },
      {
        key: 'adh-dry',
        label: '↗ Dry zip: Kidneys → ADH',
        onClick: () => {
          st().focusPart('kidneys')
          st().setSub('adh')
          useStore.setState({ handoff: '🏜️ HUD **dry skin** when bladder conserves water.' })
        },
      },
      {
        key: 'touch-flush',
        label: '↗ Press Jump! — heat flush',
        onClick: () =>
          useStore.setState({
            excite: true,
            handoff: '🌡️ Sensory zips warm — sweat beads slide on Sweat chip.',
          }),
      },
    )
  }
  if (part === 'nerves' && (sub === 'myelin' || sub === 'spinal')) {
    links.push(
      {
        key: 'skin-touch',
        label: '↗ Where it starts: Skin → Touch',
        onClick: () => {
          st().focusPart('skin')
          st().setSub('touch')
        },
      },
      ...(sub === 'myelin'
        ? [
            {
              key: 'spinal-highway',
              label: '↗ Full cord: Spinal cord',
              onClick: () => st().setSub('spinal'),
            },
          ]
        : []),
    )
  }
  if (part === 'kidneys' && sub === 'bladder') {
    links.push(
      {
        key: 'adh-hold',
        label: '↗ Hold ring: Kidneys → ADH',
        onClick: () => {
          st().setSub('adh')
          useStore.setState({ handoff: '💧 **hold ring** reclaim zips when balloon is swollen.' })
        },
      },
      {
        key: 'urethra-out',
        label: '↗ Exit tube: Urethra',
        onClick: () => st().setSub('out'),
      },
      {
        key: 'hold-drain-out',
        label: '↗ Hold drain: Urethra',
        onClick: () => {
          st().setSub('out')
          useStore.setState({ handoff: '💧 **hold drain** along exit when balloon is very full.' })
        },
      },
      {
        key: 'coil-drain-filter',
        label: '↗ Coil drain: Filtration',
        onClick: () => {
          st().setSub('filter')
          useStore.setState({ handoff: '💧 **coil drain** drips from nephron into storage coil.' })
        },
      },
      {
        key: 'hold-reclaim-adh',
        label: '↗ Hold reclaim: Kidneys → ADH',
        onClick: () => {
          st().setSub('adh')
          useStore.setState({ handoff: '💧 **hold reclaim** while ADH conserves mid-fill.' })
        },
      },
    )
  }
  if (part === 'kidneys' && sub === 'out') {
    links.push(
      {
        key: 'bladder-store',
        label: '↗ Storage: Bladder',
        onClick: () => st().setSub('bladder'),
      },
      {
        key: 'drain-puff',
        label: '↗ Watch HUD drain %',
        onClick: () =>
          useStore.setState({
            handoff: '🚽 Puff reads **drain · %** while the purple balloon shrinks.',
          }),
      },
      {
        key: 'sweat-budget',
        label: '↗ Balance: Skin → Sweat',
        onClick: () => {
          st().focusPart('skin')
          st().setSub('sweat')
          useStore.setState({ handoff: '💦 **water budget** on sweat — ADH conserve on kidneys.' })
        },
      },
      {
        key: 'cool-drain-adh',
        label: '↗ Cool drain: Kidneys → ADH',
        onClick: () => {
          st().setSub('adh')
          useStore.setState({ handoff: '💦 **cool drain** cyan motes along exit while bladder empties.' })
        },
      },
      {
        key: 'purple-drain-filter',
        label: '↗ Purple drain: Filtration',
        onClick: () => {
          st().setSub('filter')
          useStore.setState({ handoff: '💜 **purple drain** pairs glomerulus output while draining.' })
        },
      },
      {
        key: 'tubule-drain-nephron',
        label: '↗ Tubule drain: Kidneys → Nephron',
        onClick: () => {
          st().setSub('nephron')
          useStore.setState({ handoff: '💧 **tubule drain** along plumbing when balloon is full.' })
        },
      },
    )
  }
  if (part === 'blood' && sub === 'pulmonary') {
    links.push({
      key: 'alveoli-gas',
      label: '↗ Air side: Lungs → Alveoli',
      onClick: () => {
        st().focusPart('lungs')
        st().setSub('sacs')
      },
    })
  }
  if (part === 'bones' && sub === 'marrow') {
    links.push(
      {
        key: 'blood-cells-born',
        label: '↗ Into vessels: Blood → Cells',
        onClick: () => {
          st().focusPart('blood')
          st().setSub('cells')
        },
      },
      {
        key: 'marrow-jump',
        label: '↗ Press Jump! — factory surge',
        onClick: () =>
          useStore.setState({
            excite: true,
            handoff: '🩸 HUD puff **factory surge** — red + amber cells race out.',
          }),
      },
      {
        key: 'platelets-trail',
        label: '↗ Amber highway: Blood → Platelets',
        onClick: () => {
          st().focusPart('blood')
          st().setSub('platelets')
        },
      },
      {
        key: 'marrow-plate',
        label: '↗ Amber trail: Blood → Platelets',
        onClick: () => {
          st().focusPart('blood')
          st().setSub('platelets')
        },
      },
    )
  }
  if (part === 'blood' && sub === 'cells') {
    links.push(
      {
        key: 'marrow-factory',
        label: '↗ Born in: Bones → Marrow',
        onClick: () => {
          st().focusPart('bones')
          st().setSub('marrow')
        },
      },
      {
        key: 'cells-marrow-jump',
        label: '↗ Press Jump! — marrow surge',
        onClick: () =>
          useStore.setState({
            excite: true,
            handoff: '🩸 Same Jump! rush from Bones → Marrow factory.',
          }),
      },
    )
  }
  if (part === 'hormones' && sub === 'pituitary') {
    links.push(
      {
        key: 'kidney-adh',
        label: '↗ Reclaim loop: Kidneys → ADH',
        onClick: () => {
          st().focusPart('kidneys')
          st().setSub('adh')
        },
      },
      {
        key: 'growth-joints',
        label: '↗ Growth cartoon: Bones → Joints & fluid',
        onClick: () => {
          st().focusPart('bones')
          st().setSub('joints')
          useStore.setState({ handoff: '🫧 Slow sky-blue pulses to knee cartilage.' })
        },
      },
    )
  }
  if (part === 'heart' && !sub) {
    links.push({
      key: 'try-lungs',
      label: '↗ Try next: Lungs tour',
      onClick: () => {
        st().focusPart('lungs')
        useStore.setState({ handoff: '🫁 Compare breath rhythm — Jump! here after Heart sprint.' })
      },
    })
  }
  if (part === 'lungs' && !sub) {
    links.push({
      key: 'try-heart',
      label: '↗ Pair tour: Heart',
      onClick: () => {
        st().focusPart('heart')
        useStore.setState({ handoff: '❤️ Lub-dub vs breath — two systems, one body.' })
      },
    })
  }
  if (part === 'kidneys' && sub === 'adh') {
    links.push(
      {
        key: 'sweat-budget',
        label: '↗ Other side: Skin → Sweat',
        onClick: () => {
          st().focusPart('skin')
          st().setSub('sweat')
        },
      },
      {
        key: 'touch-dry',
        label: '↗ Dry skin: Skin → Touch',
        onClick: () => {
          st().focusPart('skin')
          st().setSub('touch')
          useStore.setState({ handoff: '🏜️ Thermal zips slow when bladder conserves water.' })
        },
      },
      {
        key: 'reclaim-coach',
        label: '↗ Reclaim coach: Nephron chip',
        onClick: () => {
          st().setSub('nephron')
          useStore.setState({ handoff: '💧 HUD **reclaim coach** + blue heart ring.' })
        },
      },
      {
        key: 'pressure-coil',
        label: '↗ Pressure coil: Nephron chip',
        onClick: () => {
          st().setSub('nephron')
          useStore.setState({ handoff: '💜 Purple coil **pressure coil** meets filter knob.' })
        },
      },
      {
        key: 'coil-ring-filter',
        label: '↗ Coil ring: Filter chip',
        onClick: () => {
          st().setSub('filter')
          useStore.setState({ handoff: '💧 HUD **coil ring** wraps the glomerulus knob.' })
        },
      },
      {
        key: 'pituitary-adh',
        label: '↗ Hormones → Pituitary',
        onClick: () => {
          st().focusPart('hormones')
          st().setSub('pituitary')
        },
      },
      {
        key: 'veins-reclaim',
        label: '↗ Return loop: Blood → Veins',
        onClick: () => {
          st().focusPart('blood')
          st().setSub('veins')
        },
      },
      {
        key: 'nephron-tubule',
        label: '↗ Tubule reclaim: Kidneys → Nephron',
        onClick: () => {
          st().setSub('nephron')
          useStore.setState({ handoff: '💧 Blue pulses + heart HUD ring while nephron is open.' })
        },
      },
      {
        key: 'cool-drain-out',
        label: '↗ Cool drain: Urethra chip',
        onClick: () => {
          st().setSub('out')
          useStore.setState({ handoff: '💦 **cool drain** along exit while balloon drains.' })
        },
      },
      {
        key: 'reclaim-coil-filter',
        label: '↗ Reclaim coil: Filtration',
        onClick: () => {
          st().setSub('filter')
          useStore.setState({ handoff: '💜 **reclaim coil** along glomerulus when ADH is high.' })
        },
      },
      {
        key: 'tubule-reclaim-nephron',
        label: '↗ Tubule reclaim: Nephron',
        onClick: () => {
          st().setSub('nephron')
          useStore.setState({ handoff: '💧 **tubule reclaim** on purple coil while bladder low.' })
        },
      },
      {
        key: 'hold-reclaim-bladder',
        label: '↗ Hold reclaim: Bladder',
        onClick: () => {
          st().setSub('bladder')
          useStore.setState({ handoff: '💧 **hold reclaim** when storage is mid-fill.' })
        },
      },
    )
  }
  if (part === 'skin' && sub === 'sweat') {
    links.push({
      key: 'adh-reclaim',
      label: '↗ Conserve side: Kidneys → ADH',
      onClick: () => {
        st().focusPart('kidneys')
        st().setSub('adh')
      },
    })
  }
  if (part === 'heart' && sub === 'circulation') {
    links.push(
      {
        key: 'pulmonary-full',
        label: '↗ Blood side: Blood → Lung loop',
        onClick: () => {
          st().focusPart('blood')
          st().setSub('pulmonary')
        },
      },
      {
        key: 'airways-prev',
        label: '↗ Air side: Lungs → Airways',
        onClick: () => {
          st().focusPart('lungs')
          st().setSub('airways')
        },
      },
      {
        key: 'circ-sacs',
        label: '↗ Gas swap: Lungs → Alveoli',
        onClick: () => {
          st().focusPart('lungs')
          st().setSub('sacs')
        },
      },
      {
        key: 'hud-two-loops',
        label: '↗ HUD puff: two loops',
        onClick: () =>
          useStore.setState({
            handoff: '🔁 Heart HUD sepia + lung HUD hue — puff reads **two loops**.',
          }),
      },
      {
        key: 'sternum-pump',
        label: '↗ Sternum lift: Bones → Rib cage',
        onClick: () => {
          st().focusPart('bones')
          st().setSub('ribs')
          useStore.setState({ handoff: '🫀 HUD **sternum pump** syncs ventricle beat on inhale.' })
        },
      },
      {
        key: 'root-echo-veins',
        label: '↗ Root echo: Blood → Veins',
        onClick: () => {
          st().focusPart('blood')
          st().setSub('veins')
          useStore.setState({ handoff: '🫀 Blue **root echo** at the atria inlet.' })
        },
      },
      {
        key: 'surge-return-ventricles',
        label: '↗ Surge return: Heart → Ventricles',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('ventricles')
          useStore.setState({ handoff: '💨 **surge return** along systemic leg after squeeze.' })
        },
      },
      {
        key: 'echo-return-atria',
        label: '↗ Echo return: Heart → Atria',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('atria')
          useStore.setState({ handoff: '🫀 **echo return** venous refill mid-breath.' })
        },
      },
      {
        key: 'root-surge-veins',
        label: '↗ Root surge: Blood → Veins',
        onClick: () => {
          st().focusPart('blood')
          st().setSub('veins')
          useStore.setState({ handoff: '🫀 **root surge** — systemic return leg on inhale.' })
        },
      },
    )
  }
  if (part === 'lungs' && sub === 'airways') {
    links.push(
      {
        key: 'heart-loops-air',
        label: '↗ Preview on Heart → Two loops',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('circulation')
        },
      },
      {
        key: 'mouth-chew-air',
        label: '↗ Throat trail: Mouth → Chew',
        onClick: () => {
          st().focusPart('mouth')
          st().setSub('chew')
        },
      },
      {
        key: 'adrenal-widen',
        label: '↗ Fight-flight: Hormones → Adrenals',
        onClick: () => {
          st().focusPart('hormones')
          st().setSub('adrenal')
        },
      },
      {
        key: 'ribs-cage-air',
        label: '↗ Chest volume: Bones → Rib cage',
        onClick: () => {
          st().focusPart('bones')
          st().setSub('ribs')
        },
      },
      {
        key: 'circ-loops-air',
        label: '↗ Vessel loop: Heart → Two loops',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('circulation')
          useStore.setState({ handoff: '🌬️ Cyan bronchi + blue lung loop bridge on breath.' })
        },
      },
    )
  }
  if (part === 'mouth' && sub === 'chew') {
    links.push(
      {
        key: 'gut-chain',
        label: '↗ Green wave: Tummy → Intestines',
        onClick: () => {
          st().focusPart('tummy')
          st().setSub('gut')
        },
      },
      {
        key: 'stomach-bolus',
        label: '↗ Stopover: Tummy → Stomach',
        onClick: () => {
          st().focusPart('tummy')
          st().setSub('stomach')
        },
      },
      {
        key: 'lungs-airways',
        label: '↗ Air path: Lungs → Airways',
        onClick: () => {
          st().focusPart('lungs')
          st().setSub('airways')
        },
      },
      {
        key: 'lymph-tonsil',
        label: '↗ Tonsil patrol: Blood → Lymph',
        onClick: () => {
          st().focusPart('blood')
          st().setSub('lymph')
          useStore.setState({ handoff: '🛡️ Green gate loop while you chew — Saliva chip too.' })
        },
      },
      {
        key: 'saliva-wet',
        label: '↗ Bubble gate: Mouth → Saliva',
        onClick: () => {
          st().focusPart('mouth')
          st().setSub('saliva')
          useStore.setState({ handoff: '🫧 **bubble gate** foam shines while jaws chew.' })
        },
      },
      {
        key: 'chew-shield',
        label: '↗ Press Jump! — chew shield',
        onClick: () =>
          useStore.setState({
            excite: true,
            handoff: '🛡️ Amber platelets + green lymph arc guard the gums.',
          }),
      },
      {
        key: 'taste-gate-tongue',
        label: '↗ Taste gate: Tongue chip',
        onClick: () => {
          st().focusPart('mouth')
          st().setSub('tongue')
          useStore.setState({ handoff: '👅 **taste gate** while bolus moves — Saliva too.' })
        },
      },
      {
        key: 'platelet-chewpatrol',
        label: '↗ Amber patrol: Blood → Platelets',
        onClick: () => {
          st().focusPart('blood')
          st().setSub('platelets')
        },
      },
      {
        key: 'bubble-foam-teeth',
        label: '↗ Bubble foam: Teeth chip',
        onClick: () => {
          st().focusPart('mouth')
          st().setSub('teeth')
          useStore.setState({ handoff: '🫧 **bubble foam** shines while jaws chew.' })
        },
      },
    )
  }
  if (part === 'blood' && sub === 'pulmonary') {
    links.push(
      {
        key: 'heart-loops',
        label: '↗ Preview: Heart → Two loops',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('circulation')
        },
      },
      {
        key: 'atria-return',
        label: '↗ Return side: Heart → Atria',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('atria')
        },
      },
      {
        key: 'dome-sync',
        label: '↗ Breath dome: Lungs → Diaphragm',
        onClick: () => {
          st().focusPart('lungs')
          st().setSub('diaphragm')
          useStore.setState({ handoff: '🫁 **dome sync** on inhale — blue lung leg brightens.' })
        },
      },
    )
  }
  if (part === 'heart' && sub === 'atria') {
    links.push(
      {
        key: 'pulmonary-return',
        label: '↗ Lung loop: Blood → Lung loop',
        onClick: () => {
          st().focusPart('blood')
          st().setSub('pulmonary')
          useStore.setState({ handoff: '🫁 Pink return train speeds when you breathe in.' })
        },
      },
      {
        key: 'inhale-jump',
        label: '↗ Press Jump! — breath sprint',
        onClick: () =>
          useStore.setState({
            excite: true,
            handoff: '🫁 Dual arcs brighten — blue out / pink return on inhale.',
          }),
      },
      {
        key: 'ventricle-fill',
        label: '↗ Pour-down: Heart → Ventricles',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('ventricles')
          useStore.setState({ handoff: '💧 Fill wave tops up thick walls before the squeeze.' })
        },
      },
      {
        key: 'fill-echo-circulation',
        label: '↗ Fill echo: Heart → Two loops',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('circulation')
          useStore.setState({ handoff: '💧 **fill echo** at atria inlet on inhale.' })
        },
      },
      {
        key: 'fill-surge-ventricles',
        label: '↗ Fill surge: Heart → Ventricles',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('ventricles')
          useStore.setState({ handoff: '💧 **fill surge** pours into walls before squeeze.' })
        },
      },
      {
        key: 'echo-surge-veins',
        label: '↗ Echo surge: Blood → Veins',
        onClick: () => {
          st().focusPart('blood')
          st().setSub('veins')
          useStore.setState({ handoff: '🫀 **echo surge** blue return leg on deep inhale.' })
        },
      },
      {
        key: 'return-surge-circulation',
        label: '↗ Return surge: Heart → Two loops',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('circulation')
          useStore.setState({ handoff: '🫀 **return surge** at systemic inlet on inhale.' })
        },
      },
      {
        key: 'echo-return-circulation',
        label: '↗ Echo return: Heart → Two loops',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('circulation')
          useStore.setState({ handoff: '🫀 **echo return** ripples both loops mid-breath.' })
        },
      },
      {
        key: 'wave-return-vessels',
        label: '↗ Wave return: Heart → Vessels',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('vessels')
          useStore.setState({ handoff: '💧 **wave return** on great vessels at atria inlet.' })
        },
      },
    )
  }
  if (part === 'muscles' && sub === 'skeletal') {
    links.push({
      key: 'arm-lever',
      label: '↗ Demo lever: Arm → Bones',
      onClick: () => {
        st().focusPart('arm', 1)
        st().setSub('bones')
        useStore.setState({ handoff: '🦴 Bend the elbow — muscles glow with the gold hinge.' })
      },
    })
  }
  if (part === 'arm' && sub === 'bones') {
    links.push({
      key: 'skeletal-chip',
      label: '↗ Same tissue: Muscles → Skeletal',
      onClick: () => {
        st().focusPart('muscles')
        st().setSub('skeletal')
      },
    })
  }
  if (part === 'eye' && sub === 'cornea') {
    links.push(
      {
        key: 'lens-rays',
        label: '↗ Through lens: Lens chip',
        onClick: () => {
          st().setSub('lens')
          useStore.setState({ handoff: '💎 Yellow refraction bridge lights both chips.' })
        },
      },
      {
        key: 'pupil-team',
        label: '↗ Pair: Pupil & iris',
        onClick: () => st().setSub('pupil'),
      },
      {
        key: 'flash-cornea',
        label: useStore.getState().flash ? '↗ Flashlight on' : '↗ Try Flashlight',
        onClick: () => useStore.setState({ flash: true, handoff: '🔦 White glare zips dome → pupil while iris pins down.' }),
      },
    )
  }
  if (part === 'eye' && sub === 'pupil') {
    links.push(
      {
        key: 'cornea-team',
        label: '↗ Pair: Cornea dome',
        onClick: () => st().setSub('cornea'),
      },
      {
        key: 'flash-pupil',
        label: useStore.getState().flash ? '↗ Flashlight on' : '↗ Try Flashlight',
        onClick: () => useStore.setState({ flash: true, handoff: '🔦 Same white streaks as Cornea — glare through the dome.' }),
      },
    )
  }
  if (part === 'eye' && sub === 'lens') {
    links.push(
      {
        key: 'cornea-dome',
        label: '↗ Front bend: Cornea dome',
        onClick: () => {
          st().setSub('cornea')
          useStore.setState({ handoff: '💎 Cornea–lens ray highway steady without Flashlight.' })
        },
      },
      {
        key: 'flash-lens',
        label: useStore.getState().flash ? '↗ Flashlight on' : '↗ Try Flashlight',
        onClick: () =>
          useStore.setState({
            flash: true,
            handoff: '🔦 Lens flattens a bit — yellow rays brighten (accommodation).',
          }),
      },
      {
        key: 'pupil-light',
        label: '↗ Brightness: Pupil & iris',
        onClick: () => st().setSub('pupil'),
      },
    )
  }
  if (part === 'tummy' && sub === 'stomach') {
    links.push(
      {
        key: 'gut-wave',
        label: '↗ Scroll: Intestines chip',
        onClick: () => st().setSub('gut'),
      },
      {
        key: 'bolus-chew',
        label: '↗ Source: Mouth → Chew',
        onClick: () => {
          st().focusPart('mouth')
          st().setSub('chew')
        },
      },
      {
        key: 'stomach-bile',
        label: '↗ Fat help: Bile & gallbladder',
        onClick: () => st().setSub('bile'),
      },
      {
        key: 'vein-return-stomach',
        label: '↗ Blue return: Blood → Veins',
        onClick: () => {
          st().focusPart('blood')
          st().setSub('veins')
          useStore.setState({ handoff: '🔵 Slow return motes after orange bolus leaves stomach.' })
        },
      },
    )
  }
  if (part === 'tummy' && sub === 'gut') {
    links.push(
      {
        key: 'stomach-prev',
        label: '↗ Preview was on Stomach',
        onClick: () => st().setSub('stomach'),
      },
      {
        key: 'mouth-chew-src',
        label: '↗ Source: Mouth → Chew',
        onClick: () => {
          st().focusPart('mouth')
          st().setSub('chew')
        },
      },
      {
        key: 'vein-return',
        label: '↗ Blue return: Blood → Veins',
        onClick: () => {
          st().focusPart('blood')
          st().setSub('veins')
          useStore.setState({ handoff: '🌀 Green peristalsis zips meet blue reclaim motes.' })
        },
      },
    )
  }
  if (part === 'heart' && sub === 'ventricles') {
    links.push(
      {
        key: 'pace-sa',
        label: '↗ SA spark: Heart → Pacemaker',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('pacemaker')
        },
      },
      {
        key: 'blood-arteries',
        label: '↗ Outflow: Blood → Arteries',
        onClick: () => {
          st().focusPart('blood')
          st().setSub('arteries')
        },
      },
      {
        key: 'cardiac-muscle',
        label: '↗ Same tissue: Muscles → Cardiac',
        onClick: () => {
          st().focusPart('muscles')
          st().setSub('cardiac')
        },
      },
      {
        key: 'pulmonary-inhale',
        label: '↗ Breath timed: Blood → Lung loop',
        onClick: () => {
          st().focusPart('blood')
          st().setSub('pulmonary')
          useStore.setState({ handoff: '💨 Inhale surge matches ventricle squeeze on breath in.' })
        },
      },
      {
        key: 'cage-pump-ribs',
        label: '↗ Cage pump: Bones → Rib cage',
        onClick: () => {
          st().focusPart('bones')
          st().setSub('ribs')
          useStore.setState({ handoff: '🛡️ Sternum **cage pump** locks to ventricle squeeze.' })
        },
      },
      {
        key: 'surge-echo-circulation',
        label: '↗ Surge echo: Heart → Two loops',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('circulation')
          useStore.setState({ handoff: '💨 **surge echo** at ventricle squeeze on loops HUD.' })
        },
      },
      {
        key: 'vent-return-circulation',
        label: '↗ Vent return: Heart → Two loops',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('circulation')
          useStore.setState({ handoff: '💨 **vent return** while chambers relax and refill.' })
        },
      },
      {
        key: 'fill-wave-atria',
        label: '↗ Fill wave: Heart → Atria',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('atria')
          useStore.setState({ handoff: '💧 **fill wave** pours down before ventricle squeeze.' })
        },
      },
      {
        key: 'surge-return-loops',
        label: '↗ Surge return: Heart → Two loops',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('circulation')
          useStore.setState({ handoff: '💨 **surge return** rebound on systemic leg HUD.' })
        },
      },
    )
  }
  if (part === 'muscles' && sub === 'cardiac') {
    links.push(
      {
        key: 'artery-jump',
        label: '↗ Press Jump! — artery surge',
        onClick: () => {
          useStore.setState({
            excite: true,
            handoff: '🔴 Red motes race through Blood → Arteries with the beat.',
          })
          st().focusPart('blood')
          st().setSub('arteries')
        },
      },
      {
        key: 'ventricles-heart',
        label: '↗ Pump side: Heart → Ventricles',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('ventricles')
        },
      },
      {
        key: 'pulmonary-sprint',
        label: '↗ Press Jump! — sprint loops',
        onClick: () => {
          useStore.setState({
            excite: true,
            handoff: '🔁 HUD **sprint loops** — open Blood → Lung loop too.',
          })
          st().focusPart('blood')
          st().setSub('pulmonary')
        },
      },
    )
  }
  if (part === 'arm' && sub === 'muscles') {
    links.push(
      {
        key: 'memory-trail',
        label: '↗ Spark trail: Brain → Memory',
        onClick: () => {
          st().focusPart('brain')
          st().setSub('memory')
        },
      },
      {
        key: 'motor-jump',
        label: '↗ Press Jump! — brighter gold arc',
        onClick: () =>
          useStore.setState({
            excite: true,
            handoff: '✨ Motor practice arc races to memory in one beat.',
          }),
      },
    )
  }
  if (part === 'brain' && sub === 'memory') {
    links.push(
      {
        key: 'arm-practice',
        label: '↗ Practice: Arm → Muscles',
        onClick: () => {
          st().focusPart('arm', 1)
          st().setSub('muscles')
          useStore.setState({ handoff: '💪 Bend or Jump! — gold motes climb to memory sparkles.' })
        },
      },
      {
        key: 'skull-bone',
        label: '↗ Crest recall: Bones → Skull',
        onClick: () => {
          st().focusPart('bones')
          st().setSub('skull')
          useStore.setState({ handoff: '🪖 **crest recall** gold arc through the helmet.' })
        },
      },
      {
        key: 'helmet-crest-skull',
        label: '↗ Helmet crest: Bones → Skull',
        onClick: () => {
          st().focusPart('bones')
          st().setSub('skull')
          useStore.setState({ handoff: '⛑️ **helmet crest** gold zips cranium mid-breath.' })
        },
      },
      {
        key: 'recall-split-hemispheres',
        label: '↗ Recall split: Brain → Two halves',
        onClick: () => {
          st().setSub('hemispheres')
          useStore.setState({ handoff: '↔️ **recall split** pink/blue arcs on Jump!.' })
        },
      },
      {
        key: 'eye-retina',
        label: '↗ Sight in: Eye → Retina',
        onClick: () => {
          st().focusPart('eye')
          st().setSub('retina')
          useStore.setState({ handoff: '🎞️ Steady gold optic highway already running.' })
        },
      },
      {
        key: 'hemi-split',
        label: '↗ Split cortex: Brain → Two halves',
        onClick: () => {
          st().setSub('hemispheres')
          useStore.setState({ handoff: '🌓 Retina gold forks pink and blue hemispheres.' })
        },
      },
      {
        key: 'spinal-recall-coach',
        label: '↗ Recall coach: Nerves → Spinal cord',
        onClick: () => {
          st().focusPart('nerves')
          st().setSub('spinal')
          useStore.setState({ handoff: '🧠 Gold arc rides the canal — Sounds on for ear recall.' })
        },
      },
      {
        key: 'memory-jump',
        label: '↗ Press Jump! — sight zips',
        onClick: () =>
          useStore.setState({
            excite: true,
            handoff: '🎞️ Optic nerve streaks faster from Eye → Retina.',
          }),
      },
    )
  }
  if (part === 'ears' && sub === 'cochlea') {
    links.push(
      {
        key: 'hemispheres-fork',
        label: '↗ Pink/blue: Brain → Two halves',
        onClick: () => {
          st().focusPart('brain')
          st().setSub('hemispheres')
          useStore.setState({ handoff: '🐚 Yellow cochlea stem forks both hemispheres.' })
        },
      },
      {
        key: 'brain-memory-aud',
        label: '↗ Auditory path: Brain → Memory',
        onClick: () => {
          st().focusPart('brain')
          st().setSub('memory')
        },
      },
      {
        key: 'ear-nerve',
        label: '↗ Nerve VIII chip',
        onClick: () => st().setSub('brain'),
      },
      {
        key: 'drum-spin-lub',
        label: '↗ Spin lub: Ears → Eardrum',
        onClick: () => {
          st().setSub('drum')
          useStore.setState({ handoff: '🥁 **spin lub** cyan weave spiral→drum on beat.' })
        },
      },
      {
        key: 'drum-dub-lub',
        label: '↗ Dub lub: Ears → Eardrum',
        onClick: () => {
          st().setSub('drum')
          useStore.setState({ handoff: '🥁 **dub lub** drum→spiral arc on mid-vent dub.' })
        },
      },
      {
        key: 'sounds-cochlea',
        label: useStore.getState().sound ? '↗ Sounds on — louder stem' : '↗ Turn Sounds on (optional)',
        onClick: () =>
          useStore.setState({
            sound: true,
            handoff: '🐚 Yellow pulses race cochlea → brain with the beat.',
          }),
      },
      {
        key: 'balance-canals',
        label: '↗ Balance loops: Semicircular canals',
        onClick: () => st().setSub('balance'),
      },
      {
        key: 'dub-wiggle-valves',
        label: '↗ Dub wiggle: Heart → Valves',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('valves')
          useStore.setState({ handoff: '🥁 **dub wiggle** spiral maps gold flap snap.' })
        },
      },
      {
        key: 'phase-lub-pace',
        label: '↗ Phase lub: Heart → Pacemaker',
        onClick: () => {
          st().focusPart('heart')
          st().setSub('pacemaker')
          useStore.setState({ handoff: '🥁 **phase lub** — SA metronome into spiral.' })
        },
      },
    )
  }
  if (part === 'ears' && sub === 'brain') {
    links.push(
      {
        key: 'cochlea-spiral',
        label: '↗ Spiral: Cochlea',
        onClick: () => st().setSub('cochlea'),
      },
      {
        key: 'brain-memory-aud',
        label: '↗ Cortex: Brain → Memory',
        onClick: () => {
          st().focusPart('brain')
          st().setSub('memory')
        },
      },
    )
  }
  if (part === 'brain' && (sub === 'memory' || sub === 'zaps' || !sub)) {
    links.push({
      key: 'cochlea-stem',
      label: '↗ Hearing stem: Ears → Cochlea',
      onClick: () => {
        st().focusPart('ears')
        st().setSub('cochlea')
      },
    })
  }
  const hasConnected = !!(sub && CONNECTED_TO[part]?.[sub])
  if (!links.length && !hasConnected) return null
  const linkCap = part === 'arm' ? 1 : 2
  return (
    <div className="cross-links">
      <ConnectedChip part={part} sub={sub} />
      {links.slice(0, linkCap).map((l) => (
        <button key={l.key} type="button" className="chip cross-link" onClick={(e) => { e.stopPropagation(); l.onClick() }}>
          {l.label}
        </button>
      ))}
    </div>
  )
}

function hintFor(part: Part, sub: string | null, inside: boolean, excite: boolean, soundOn: boolean, flashOn: boolean, visited: Part[], next: Part | null, headCoach: boolean, chestCoach: boolean): string | null {
  if (part === 'arm') {
    if (!sub) return 'Tap 💪 🩸 ⚡ to zoom deeper along the arm.'
    if (sub === 'muscles') return excite ? 'Muscles working harder!' : 'Bend the elbow. Next chip: Blood.'
    if (sub === 'blood') return excite ? 'Faster blood flow!' : 'Red arteries, blue veins. Next: Nerves.'
    if (sub === 'nerves') return excite ? 'Quick reflex zip!' : 'Signals to muscle. Optional: Bones chip.'
    if (sub === 'bones') return 'Elbow hinge — muscles pull on these bones.'
    return null
  }
  if (part === 'body') {
    if (excite && !inside) return 'Whoa, faster! Slide inside to see why.'
    if (excite && inside) return 'Tap the heart icon or chest.'
    if (!inside && visited.length === 0 && !headCoach) return 'Tap my face or a body icon — zoom opens automatically.'
    if (inside && visited.length === 0) return 'Tap 👁 👂 👃 on my face, or ❤️ on the chest.'
    if (inside && next && visited.length > 0) return `Tap a dot, or open ${PARTS[next].title} with the buttons below!`
    if (headCoach) return 'Tap a face icon — eyes, ears, nose, or mouth.'
    if (chestCoach) return 'Tap ❤️ or 🫁 — Jump! to feel beat and breath.'
    if (!inside && next && visited.length >= 1) return `Ready for ${PARTS[next].title}? Tap its icon on Milo! ${PARTS[next].emoji}`
    return null
  }
  if (excite) return part === 'heart' ? 'See? Your heart pumps faster when you run!' : part === 'lungs' ? 'Fast breaths while you run!' : part === 'skin' ? 'Getting warm — sweat beads should slide! Try the Sweat chip 💦' : part === 'hormones' ? 'Stress hormones surging — open Stress & Jump! 🧪' : 'Everything works harder when you run!'
  if (part === 'eye' || part === 'ears' || part === 'mouth' || part === 'brain') {
    const nxt = headNextSub(part, sub)
    const nxtInfo = nxt ? PARTS[part].subs.find((s) => s.id === nxt) : null
    if (!sub) return `Pick ${nxtInfo ? nxtInfo.title : 'a chip'} — peel zooms deeper.`
    if (nxtInfo) return `Deeper: ${nxtInfo.title} next, or tap the 3D part.`
    if (part === 'eye' && sub === 'retina') return 'Back of the eye — signals head toward brain.'
    return null
  }
  if (!sub) return `Tap a chip to zoom in, or press Next.`
  if (part === 'blood' && sub === 'platelets' && !excite) return 'HUD **steady patrol** — Lymph node loop + Skin → Immune. 🛡️'
  if (part === 'blood' && sub === 'lymph' && !excite) return 'HUD **tonsil gate** — Mouth → Saliva / Chew green loop. 🛡️'
  if (part === 'skin' && sub === 'defense' && !excite) return 'Same green node loop as Blood → Lymph / Platelets. 🛡️'
  if (part === 'tummy' && sub === 'bile' && !excite) return 'HUD **emulsify team** — Pancreas **enzyme meet** at duodenum. 🍋'
  if (part === 'tummy' && sub === 'pancreas' && !excite) return 'Smooth belly **post-meal wave** from Muscles chip. ⚗️'
  if (part === 'skin' && sub === 'melanin' && !excite) return 'HUD **vitamin trail** arcs to Hormones → Thyroid. ☀️'
  if (part === 'bones' && sub === 'ribs' && !excite) return 'HUD **cage breeze** / **rib wind** — try Lungs → Airways. 🛡️'
  if (part === 'blood' && sub === 'arteries' && !excite) return 'Red **mesh leg** zips into Blood → Capillaries. 🕸️'
  if (part === 'tummy' && sub === 'gut' && !excite) return 'HUD **waste return** green arcs toward capillary mesh. 🔄'
  if (part === 'muscles' && sub === 'smooth' && !excite) return 'HUD **post-meal wave** after Pancreas insulin. 🌊'
  if (part === 'blood' && sub === 'veins' && !excite) return 'HUD **root surge** / **root echo** — Two loops on inhale. 🫀'
  if (part === 'kidneys' && sub === 'filter' && excite) return 'HUD **sprint pressure** — red zips from Blood → Arteries. 💓'
  if (part === 'kidneys' && sub === 'filter' && !excite) return 'HUD **pressure pulse** — Jump! pairs artery sprint pressure. 💓'
  if (part === 'blood' && sub === 'arteries' && excite) return 'HUD **sprint pressure** upstream to Kidneys → Filtration. 💓'
  if (part === 'skin' && sub === 'touch' && excite) return 'HUD **heat flush** — Sweat chip cools beads on Jump!. 🌡️'
  if (part === 'skin' && sub === 'touch' && !excite) return 'HUD **thermal zip** or **dry skin** when ADH conserves. 🌡️'
  if (part === 'muscles' && sub === 'cardiac' && excite) return 'HUD **sprint loops** — Blood → Lung loop + heart tint. 🔁'
  if (part === 'heart' && sub === 'ventricles' && !excite) return 'HUD **aortic surge** / **surge return** — Arteries at outlet. 💨'
  if (part === 'tummy' && sub === 'stomach' && !excite) return 'HUD **slow return** — open Blood → Veins after bolus. 🔵'
  if (part === 'kidneys' && sub === 'adh' && !excite) return 'HUD **hold reclaim** / **tubule reclaim** — Bladder mid-fill. 💧'
  if (part === 'heart' && sub === 'atria' && !excite) return 'HUD **wave return** / **echo return** — Vessels pour on inhale. 💧'
  if (part === 'hormones' && sub === 'stress' && excite) return 'HUD **sprint dub** / **sprint lub** — Pacemaker + Reflex arc. 🔥'
  if (part === 'nerves' && sub === 'signals' && excite) return 'HUD **stem sprint** / **sprint dub** — Reflex arc on Jump!. ⚡'
  if (part === 'blood' && sub === 'capillaries' && !excite) return 'HUD **stomach mesh** / **mesh delivery** — Tummy → Stomach soak. 🕸️'
  if (part === 'heart' && sub === 'valves' && !soundOn) return 'HUD **dub wiggle** / **dub phase** — Cochlea spiral maps flaps. 🥁'
  if (part === 'lungs' && sub === 'diaphragm' && !excite) return 'HUD **inhale fill** / **dome breeze** — Heart → Atria. 🫁'
  if (part === 'blood' && sub === 'cells' && !excite) return 'HUD **marrow factory** — Capillaries **factory mesh** on Jump!. 🏭'
  if (part === 'blood' && sub === 'cells' && excite) return 'HUD **factory mesh** — Bones → Marrow red surge. 🕸️'
  if (part === 'hormones' && sub === 'thyroid' && !excite) return 'HUD **metabolic squeeze** — Heart → Ventricles throttle. 🦋'
  if (part === 'nerves' && sub === 'reflex' && excite) return 'HUD **stem sprint** — Nerves → Action potentials spike train. ⚡'
  if (part === 'heart' && sub === 'pacemaker' && excite) return 'HUD **lub sprint** / **sprint dub** — Reflex arc on Jump!. 🥁'
  if (part === 'heart' && sub === 'pacemaker' && !excite) return 'HUD **spin lub** / **phase lub** — Eardrum SA arc. 🥁'
  if (part === 'bones' && sub === 'ribs' && !excite) return 'HUD **stack recall** — Spine sternum→vertebrae mid-breath. 🪜'
  if (part === 'blood' && sub === 'pulmonary' && !excite) return 'HUD **dome sync** / **O₂ return** with Diaphragm inhale. 🫁'
  if (part === 'tummy' && sub === 'pancreas' && !excite) return 'HUD **throttle meet** — Hormones → Thyroid metabolic. 🦋'
  if (part === 'nerves' && sub === 'spinal' && !excite) return 'HUD **spinal zip** — Reflex **blink coach** when arc fires. 👁'
  if (part === 'heart' && sub === 'circulation' && !excite) return 'HUD **root surge** / **echo return** — Veins return leg peak. 🫀'
  if (part === 'heart' && sub === 'vessels' && !excite) return 'HUD **wave return** / **wave surge** — Atria inlet on inhale. 🫀'
  if (part === 'hormones' && sub === 'stress' && excite) return 'HUD **sprint lub** — Pacemaker SA doubles on Jump!. 🔥'
  if (part === 'heart' && sub === 'ventricles' && !excite) return 'HUD **cage pump** / **metabolic squeeze** — Ribs on beat. 🛡️'
  if (part === 'blood' && sub === 'arteries' && !excite) return 'HUD **aortic surge** / **aortic root** — Ventricles squeeze. 🫀'
  if (part === 'kidneys' && sub === 'adh' && !excite) return 'HUD **reclaim coach** — Nephron tubule + heart ring. 💧'
  if (part === 'heart' && sub === 'pacemaker' && !excite) return 'HUD **ripple phase** — Ears → Cochlea spiral sync. 🥁'
  if (part === 'blood' && sub === 'veins' && !excite) return 'HUD **return root** / **post-meal return** — Two loops blue leg. 🫀'
  if (part === 'kidneys' && sub === 'filter' && !excite) return 'HUD **reclaim coil** / **pressure coil** — ADH on strong vent. 💜'
  if (part === 'bones' && sub === 'skull' && !excite) return 'HUD **helmet split** / **split crest** — Brain → Two halves. ⛑️'
  if (part === 'nerves' && sub === 'signals' && !excite) return 'HUD **stem arc** / **stem split** — Reflex blink shares canal. ⚡'
  if (part === 'kidneys' && sub === 'nephron' && !excite) return 'HUD **tubule reclaim** / **pressure coil** — ADH when scarce. 💧'
  if (part === 'blood' && sub === 'veins' && !excite) return 'HUD **echo surge** / **return echo** — Heart → Atria on inhale. 💧'
  if (part === 'bones' && sub === 'skull' && !excite) return 'HUD **crest recall** — Brain → Memory through bone. 🪖'
  if (part === 'nerves' && sub === 'reflex' && excite) return 'HUD **lub sprint** / **sprint lub** — Pacemaker on Jump!. 🔥'
  if (part === 'nerves' && sub === 'reflex' && !excite) return 'HUD **stem dub** / **blink dub** — Eye → Pupil dub beat. 👁'
  if (part === 'bones' && sub === 'spine' && !excite) return 'HUD **canal crest** — Brain → Memory gold. 🪜'
  if (part === 'blood' && sub === 'pulmonary' && excite) return 'HUD **sprint loops** — pair Muscles → Cardiac Jump!. 🔁'
  if (part === 'blood' && sub === 'capillaries' && excite) return 'Green mesh rush — open Nephron for the glomerulus knob. 💚'
  if (part === 'kidneys' && (sub === 'nephron' || sub === 'filter') && excite) return 'Capillary↔glomerulus bridge bright — try Blood → Capillaries. 🔬'
  if (part === 'skin' && sub === 'defense' && !excite) return 'Steady green arc from Blood → Lymph or Platelets — Jump! optional. 🛡️'
  if (part === 'skin' && sub === 'melanin' && !excite) return 'Golden vitamin trail to Hormones → Thyroid — sunscreen still matters! ☀️'
  if (part === 'hormones' && sub === 'thyroid') return 'Metabolic HUD on heart/lung — open Heart → Two loops. 🦋'
  if (part === 'blood' && sub === 'capillaries') return 'Mesh + lymph motes — Filtration on Kidneys shows the glomerulus bridge. 🕸️'
  if (part === 'kidneys' && (sub === 'filter' || sub === 'nephron')) return 'Glomerulus meets capillaries — cross-link Blood → Capillaries. 🔬'
  if (part === 'nerves' && sub === 'signals') return 'Gold SA sparkles preview — Heart → Pacemaker shows the same beat. 💛'
  if (part === 'tummy' && sub === 'stomach' && !excite) return 'Yellow bile duct preview from gall sac — open Bile for full squirt. 🥣'
  if (part === 'tummy' && sub === 'gut') return 'Green peristalsis zips toward Blood → Veins blue return. 🌀'
  if (part === 'heart' && sub === 'atria') return 'Dual arcs — pink return speeds on inhale with Blood → Lung loop. 🫁'
  if (part === 'heart' && sub === 'pacemaker') return 'Gold reaches Ventricles — lub-dub timed to SA without Sounds. 💛'
  if (part === 'bones' && sub === 'spine') return 'Steady yellow zips — open Nerves → Spinal cord inside. 🪜'
  if (part === 'nerves' && sub === 'spinal') return 'Vertebrae glow from Bones → Spine shares the canal preview. 🪜'
  if (part === 'lungs' && sub === 'airways' && excite) return 'Bronchi widen with adrenal cortisol Jump! streaks. 🌬️'
  if (part === 'blood' && sub === 'cells' && excite) return 'Gold hormone motes racing — same fleet on Hormones → Chemical signals. 💌'
  if (part === 'blood' && sub === 'veins' && !excite) return 'Jump! with Bones → Legs — muscle pump pushes blue return flow. ⬅️'
  if (part === 'bones' && sub === 'legs' && !excite) return 'Knee sway + Jump! surges Blood → Veins — watch leg muscle bands. 🦵'
  if (part === 'lungs' && sub === 'airways') return 'Tap bronchi fork — faint breeze trail from Mouth → Chew. 🌬️'
  if (part === 'blood' && !sub) return 'Try the Capillaries + Lymph pair — delivery, leak, then drain-back. 🕸️'
  if (part === 'hormones' && sub === 'stress' && excite) return 'Watch beats/min + breaths/min HUD — heart/lung motes streak. 🏃'
  if (part === 'hormones' && sub === 'stress' && !excite) return 'Jump! — Muscles → Cardiac red surge + Pacemaker doubles tempo. 🔥'
  if (part === 'bones' && sub === 'skull') return 'Helmet mirrors Brain → Neurons stem zaps through bone. 💀'
  if (part === 'blood' && sub === 'capillaries') return 'Steady pink bridge to Kidneys → Nephron / Filtration. 🕸️'
  if (part === 'hormones' && sub === 'adrenal' && !excite) return 'Jump! — cyan airway streaks + Lungs → Airways bronchi widen. 🔥'
  if (part === 'nerves' && sub === 'reflex') return 'Gold highway up the canal — Nerves → Spinal cord or Bones → Spine. 🦵'
  if (part === 'heart' && sub === 'valves' && !soundOn) return 'Dub gold hits flaps with Pacemaker timing — Ears → Eardrum sync. 🔔'
  if (part === 'skin' && sub === 'sweat') return 'Jump! heats beads — slower drip when Kidneys → ADH reclaims. 💦'
  if (part === 'blood' && sub === 'arteries' && !excite) return 'Press Jump! — same surge reaches Arm → Blood supply. 🔴'
  if (part === 'blood' && sub === 'veins' && !excite) return 'Blue reclaim zips meet Kidneys → Nephron tubule mesh. 💧'
  if (part === 'kidneys' && sub === 'adh' && !excite) return 'Puff **conserve** / **hold** + bladder % — open Bladder balloon. 💧'
  if (part === 'kidneys' && sub === 'nephron' && !excite) return 'Tubule reclaim motes + heart HUD ring — pair ADH chip. 🔬'
  if (part === 'skin' && sub === 'sweat' && !excite) return 'HUD **water budget** — pair Kidneys → Urethra drain side. 💦'
  if (part === 'skin' && sub === 'sweat' && excite) return 'HUD reads **cool** — ADH side still **conserve** on Kidneys chip. 💦'
  if (part === 'nerves' && sub === 'signals') return 'Brain → Neurons adds a second train on the cord stem. 💥'
  if (part === 'heart' && sub === 'ventricles') return 'SA spark lands on walls — Jump! surges Blood → Arteries. 💪'
  if (part === 'muscles' && sub === 'cardiac' && !excite) return 'Press Jump! — red surge races Blood → Arteries with the beat. ❤️'
  if (part === 'blood' && sub === 'arteries' && !excite) return 'Aortic root syncs Heart → Ventricles — Jump! for surge. 🔴'
  if (part === 'lungs' && sub === 'sacs' && !excite) return 'Steady O₂ ring on sac wall — Blood → Lung loop matches. 🫧'
  if (part === 'lungs' && sub === 'diaphragm' && !excite) return 'Breath-locked pink link to Muscles → Smooth belly band. ⬇️'
  if (part === 'muscles' && sub === 'smooth' && !excite) return 'Belly ripples with diaphragm on inhale — Jump! sprint optional. 🌊'
  if (part === 'hormones' && sub === 'messengers') return 'Steady insulin bridge from Tummy → Pancreas — Jump! optional. 🍬'
  if (part === 'tummy' && sub === 'stomach') return 'Orange bolus + blue saliva motes from Mouth → Saliva. 🍊'
  if (part === 'heart' && sub === 'circulation') return 'HUD puff **two loops** — lung icon tints with breath vs pump. 🔁'
  if (part === 'blood' && sub === 'pulmonary' && !excite) return 'Pink return + HUD **two loops** with Heart → Two loops. 🫁'
  if (part === 'skin' && sub === 'touch') return 'Dermis hotspots — white zips link Nerves → Myelin on the cord. ✋'
  if (part === 'nerves' && sub === 'myelin') return 'Touch preview on Skin → Touch — sensory streak from dermis. 🧈'
  if (part === 'kidneys' && sub === 'out') return 'HUD **tubule drain** / **purple drain** — Nephron path when full. 🚽'
  if (part === 'kidneys' && sub === 'bladder') return 'HUD **hold reclaim** / **coil drain** — ADH mid-fill conserve. 🎈'
  if (part === 'lungs' && sub === 'airways') return 'Cyan bronchi bridge Heart → Two loops on inhale — tap the fork. 🌬️'
  if (part === 'heart' && sub === 'atria' && !excite) return 'HUD **air meets heart** — open Lungs → Airways on inhale. 🫁'
  if (part === 'blood' && sub === 'capillaries' && !excite) return 'HUD **mesh delivery** — Muscles → Smooth ripples belly. 🕸️'
  if (part === 'nerves' && sub === 'reflex' && !excite) return 'HUD **reflex ready** — blink arc hits Eye → Pupil. 👁'
  if (part === 'hormones' && sub === 'pituitary' && !excite) return 'HUD **calm · feedback** — try Stress without Jump!. 🌿'
  if (part === 'hormones' && sub === 'messengers' && !excite) return 'HUD **broadcast** — Thyroid chip adds **throttle**. 📡'
  if (part === 'bones' && sub === 'ribs' && !excite) return 'HUD **rib breath** — cage lift on inhale with Diaphragm. 🛡️'
  if (part === 'hormones' && sub === 'pituitary') return 'ADH to kidneys + slow growth pulses to Bones → Joints. 🎛️'
  if (part === 'bones' && sub === 'joints') return 'Sky-blue growth zips from Hormones → Pituitary — teal fluid beads too. 🫧'
  if (part === 'kidneys' && sub === 'adh') return 'Green pituitary zips from Hormones → Pituitary preview. 💧'
  if (part === 'bones' && sub === 'marrow' && !excite) return 'Jump! with Blood → Cells — red birth rush (no lungs). 🩸'
  if (part === 'heart' && !sub) return 'Try next chip: Lungs tour — compare pulse vs breath. ❤️'
  if (part === 'lungs' && !sub) return 'Pair with Heart — Jump! both for sprint sync pedagogy. 🫁'
  if (part === 'blood' && sub === 'pulmonary' && excite) return 'Gas exchange rushing — open Lungs → Alveoli for the sac view. 🫁'
  if (part === 'muscles' && sub === 'skeletal') return 'Striated pullers — try Arm → Bones and bend the elbow. 🦴'
  if (part === 'lungs' && sub === 'sacs' && !excite) return 'Gas rings sync Heart → Two loops — Jump! races motes. 🫧'
  if (part === 'bones' && sub === 'marrow' && !excite) return 'HUD puff **marrow factory** — amber trail to Blood → Platelets. 🏭'
  if (part === 'bones' && sub === 'marrow') return 'Jump! **factory surge** — red cells race with Blood → Cells. 🩸'
  if (part === 'blood' && sub === 'cells') return 'Cells born in Bones → Marrow — watch the red bridge. 🔴'
  if (part === 'blood' && sub === 'cells' && !excite) return 'HUD puff **marrow factory** — Jump! **factory surge** with Marrow. 🏭'
  if (part === 'bones' && sub === 'ribs') return 'Rib expand bridges Heart → Two loops pulmonary HUD. 🫁'
  if (part === 'bones' && sub === 'ribs') return 'Cyan airway pulses on inhale — open Lungs → Airways bronchi. 🛡️'
  if (part === 'blood' && sub === 'arteries') return 'Red pulses sync Heart → Vessels at the aortic root. 🔴'
  if (part === 'heart' && sub === 'vessels') return 'Same red highway as Blood → Arteries — watch the bridge. ❤️'
  if (part === 'tummy' && sub === 'bile') return 'Yellow bile meets Pancreas enzyme duct — emulsify then digest. 💛'
  if (part === 'tummy' && sub === 'pancreas' && !excite) return 'Gold insulin bridge + yellow bile link on Bile chip. 🍬'
  if (part === 'tummy' && sub === 'liver') return 'Gallbladder + bile preview on Bile chip. 🫀'
  if (part === 'muscles' && sub === 'cardiac' && excite) return 'Red artery surge matches ventricle squeeze — Heart → Ventricles too. ❤️'
  if (part === 'muscles' && sub === 'cardiac') return 'Pink tissue = ventricle walls — Jump! for Blood → Arteries rush. 💓'
  return null
}

export function UI() {
  const { part, sub, inside, excite, flash, reading, sound, peelTarget, peeked } = useStore()
  const st = useStore.getState()
  const info = PARTS[part]
  const subInfo = info.subs.find((s) => s.id === sub)
  const title = subInfo ? `${info.title}: ${subInfo.title}` : info.title

  useEffect(() => {
    stopSpeaking()
    useStore.getState().setReading(false)
  }, [part, sub])

  const read = () => {
    if (reading) {
      stopSpeaking()
      st.setReading(false)
    } else {
      st.setReading(true)
      void speak(part, sub, () => useStore.getState().setReading(false))
    }
  }

  const focused = part !== 'body'
  void inside
  const welcome = useStore((s) => s.welcome)
  const ending = useStore((s) => s.ending)
  const visited = useStore((s) => s.visited)
  const handoff = useStore((s) => s.handoff)
  const headCoach = useStore((s) => s.headCoach)
  const chestCoach = useStore((s) => s.chestCoach)
  const chestBoth = visited.includes('heart') && visited.includes('lungs')
  const rawText =
    !focused && part === 'body' && chestBoth
      ? 'Tap icons on Milo. Jump! makes heart and lungs work harder.'
      : !focused && part === 'body' && visited.length === 0
        ? 'Tap an icon on Milo to start — slide 🔍 anytime to peel inside.'
        : subInfo
          ? subInfo.text
          : info.text
  const deepCopy = useStore((s) => s.deepCopy)
  // Kid: short layer briefs. Deeper: full chip text (+ deep fact below).
  const text = deepCopy ? rawText : focused && zoomLadderFor(part) ? layerBrief(rawText) : rawText
  const next = st.nextPart()
  const deeperId = layerNextSub(part, sub) ?? (part === 'arm' ? armNextSub(sub) : headNextSub(part, sub))
  const deeperInfo = deeperId ? info.subs.find((s) => s.id === deeperId) : null
  const layerIds = focused ? layerVisibleSubs(part, sub) : null
  const [layerMore, setLayerMore] = useState(false)
  const hintRaw = hintFor(part, sub, inside, excite, sound, flash, visited, next, headCoach, chestCoach)
  const [hintGone, setHintGone] = useState(false)
  const [handoffGone, setHandoffGone] = useState(false)
  const [cardOpen, setCardOpen] = useState(false)
  const [voiceOpen, setVoiceOpen] = useState(false)
  const [toursOpen, setToursOpen] = useState(false)
  const [feedOpen, setFeedOpen] = useState(false)
  const [optionsOpen, setOptionsOpen] = useState(false)
  const [parentTipsOpen, setParentTipsOpen] = useState(false)
  const jumpTrail = useStore((s) => s.jumpTrail)
  const tickleTrail = useStore((s) => s.tickleTrail)
  const lastTour = useStore((s) => s.lastTour)
  const favoritePart = useStore((s) => s.favoritePart)
  const playlist = useStore((s) => s.playlist)
  const feverWarm = useStore((s) => s.feverWarm)
  const goosebump = useStore((s) => s.goosebump)
  const tummyFull = useStore((s) => s.tummyFull)
  const actionCoach = useStore((s) => s.actionCoach)
  const tourBusy = useStore(
    (s) =>
      s.jumpTrail > 0 ||
      s.tickleTrail > 0 ||
      s.swallowTrail > 0 ||
      s.restTrail > 0 ||
      s.compareTrail > 0 ||
      s.sparkTrail > 0 ||
      s.hotTrail > 0 ||
      s.coldTrail > 0 ||
      s.breatheTrail > 0 ||
      s.hearTrail > 0 ||
      s.lightTrail > 0 ||
      s.smellTrail > 0 ||
      s.sipTrail > 0 ||
      s.boobooTrail > 0,
  )
  const deepZoomLandmark = (() => {
    if (!focused || !sub) return false
    const ladder = zoomLadderFor(part)
    if (!ladder?.length) return peelTarget >= 0.85
    const i = ladder.indexOf(sub)
    return i >= 2 || peelTarget >= 0.88
  })()
  const showAgain = !!lastTour && !tourBusy && !welcome && !playlist
  const showStopPlaylist = !!playlist
  const showArmSide = part === 'arm' || jumpTrail > 0 || tickleTrail > 0
  const favOn = focused && favoritePart === part
  const favPress = useRef<number | null>(null)
  const favLong = useRef(false)
  const insideGuardAt = useRef(0)
  const celebrateBurst = useStore((s) => s.celebrateBurst)
  const soundOn = useStore((s) => s.sound)
  useEffect(() => {
    setLayerMore(false)
  }, [part, sub])
  useEffect(() => {
    const openVoice = () => setVoiceOpen(true)
    window.addEventListener('milo-open-voice', openVoice)
    return () => window.removeEventListener('milo-open-voice', openVoice)
  }, [])
  useEffect(() => {
    const headPart = part === 'eye' || part === 'ears' || part === 'mouth' || part === 'brain'
    setCardOpen(part === 'arm' || headPart ? !!sub : false)
  }, [focused, part, sub])
  useEffect(() => {
    if (welcome) {
      setHintGone(true)
      return
    }
    setHintGone(false)
    const t = setTimeout(() => setHintGone(true), 6000)
    return () => clearTimeout(t)
  }, [hintRaw, welcome])
  useEffect(() => {
    setHandoffGone(false)
    if (!handoff) return
    const t = setTimeout(() => {
      setHandoffGone(true)
      useStore.setState({ handoff: null })
    }, 4500)
    return () => clearTimeout(t)
  }, [handoff])
  useEffect(() => {
    if (!actionCoach) return
    const t = window.setTimeout(() => useStore.getState().clearActionCoach(), 4000)
    return () => window.clearTimeout(t)
  }, [actionCoach?.key])
  const reducedMotion = useStore((s) => s.reducedMotion)
  useEffect(() => {
    if (!celebrateBurst) return
    if (soundOn && !reducedMotion) {
      unlockAudio()
      stampChime()
    }
    const t = window.setTimeout(() => useStore.getState().clearCelebrateBurst(), reducedMotion ? 600 : 1400)
    return () => window.clearTimeout(t)
  }, [celebrateBurst, soundOn, reducedMotion])
  const hint = welcome || hintGone || actionCoach ? null : hintRaw
  const handoffShow = handoff && !handoffGone && !welcome && !ending
  const nudgeInside = !welcome && !focused && !inside && visited.length === 0 && !headCoach

  return (
    <div
      className="ui"
      data-inside={inside ? '1' : '0'}
      data-peel={peelTarget > 0.15 ? '1' : '0'}
      data-coach={headCoach ? '1' : '0'}
      data-chest-coach={chestCoach ? '1' : '0'}
      data-body-outside={!focused && peelTarget < DEEP_PEEL_BODY ? '1' : '0'}
      data-fever={feverWarm > 0.08 ? '1' : '0'}
      data-goosebump={goosebump > 0.08 ? '1' : '0'}
      data-tummy-full={tummyFull ? '1' : '0'}
      data-deep-zoom={deepZoomLandmark ? '1' : '0'}
      data-celebrate={celebrateBurst ? '1' : '0'}
    >
      <VoicePicker open={voiceOpen} onClose={() => setVoiceOpen(false)} />
      <ToursHub
        open={toursOpen}
        onClose={() => setToursOpen(false)}
        onFeedPick={() => setFeedOpen(true)}
      />
      <FeedFoodPicker open={feedOpen} onClose={() => setFeedOpen(false)} />
      <OptionsDrawer
        open={optionsOpen}
        onClose={() => setOptionsOpen(false)}
        onParentTips={() => setParentTipsOpen(true)}
      />
      <ParentTipsDrawer open={parentTipsOpen} onClose={() => setParentTipsOpen(false)} />
      {welcome && <Welcome onVoice={() => setVoiceOpen(true)} />}
      {ending && !welcome && <Ending />}
      <PinLayer />
      {!focused && (
        <div className="peel">
          <span className="peel-cap" title="See inside">🔍</span>
          <small className="peel-label">inside</small>
          <input
            id="peel-slider"
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={peelTarget}
            onChange={(e) => st.setPeel(+e.target.value)}
            aria-label="Peel from outside skin to inside layers"
          />
          <small className="peel-label">skin</small>
          <span className="peel-cap" title="Outside">🧒</span>
        </div>
      )}
      <div className="top">
        {focused || sub ? (
          <button className="btn round back" onClick={() => st.back()} aria-label="Back">
            <span>◀</span>
          </button>
        ) : (
          <div className="logo">
            <span className="logo-top">How it works</span>
            <span className="logo-main">My Body</span>
            <button type="button" className="btn voice-link" onClick={() => setVoiceOpen(true)} aria-label="Pick narrator voice">🎙️</button>
          </div>
        )}
        <div className="hud" aria-hidden>
          <div className="hud-item"><span id="hud-heart">❤️</span><b id="hud-bpm">75</b><small>beats/min</small></div>
          <div className="hud-item"><span id="hud-lung">🫁</span><b id="hud-br">15</b><small>breaths/min</small></div>
          <span id="hud-breath-puff" className="breath-puff" />
        </div>
        <TourProgress />
        <DepthCrumbs part={part} sub={sub} />
        <BodyGhostLandmark deep={deepZoomLandmark} />
      </div>

      <div className={'bottom' + (focused ? ' bottom-focus' : '')}>
        {handoffShow && <HandoffBanner text={handoff} />}
        {hint && !handoffShow && <div className="hint">{richHint(hint)}</div>}
        <AskGrownUpBanner />
        <div
          className={'card' + (focused ? '' : ' bodycard') + (cardOpen ? ' card-open' : ' card-collapsed')}
          style={{ ['--accent' as any]: info.color }}
          onClick={focused ? () => setCardOpen((o) => !o) : undefined}
          role={focused ? 'button' : undefined}
          tabIndex={focused ? 0 : undefined}
          onKeyDown={focused ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setCardOpen((o) => !o) } } : undefined}
        >
          <div className="card-head">
            <span className="card-emoji">{subInfo ? subInfo.emoji : info.emoji}</span>
            <h2>{title}</h2>
            {canSpeak && (
              <button className={'btn round speak' + (reading ? ' on' : '')} onClick={(e) => { e.stopPropagation(); read() }} aria-label={reading ? 'Stop Milo talking' : 'Hear Milo read this (cartoon voice, not robot)'} title="Milo&apos;s recorded voice">
                {reading ? '⏹' : '🔊'}
              </button>
            )}
          </div>
          <p>{richHint(text)}</p>
          {part === 'tummy' && sub === 'pancreas' && excite ? (
            <p className="hud-glucose" aria-live="polite">🍬 Blood sugar ↑ (cartoon)</p>
          ) : null}
          {part === 'hormones' && sub === 'stress' && excite ? (
            <p className="hud-cortisol" aria-live="polite">🔥 Cortisol surge — watch ❤️ beats/min + 🫁 breaths/min HUD climb</p>
          ) : null}
          {(part === 'kidneys' && sub === 'adh') || (part === 'skin' && sub === 'sweat') ? (
            <p className="hud-water" aria-live="polite">💧 Water budget: ADH reclaim ↔ sweat out</p>
          ) : null}
          <SubCrossLinks part={part} sub={sub} />
          {deepCopy && subInfo?.deep && (
            <p className="deep-fact">
              <span className="deep-label">Deeper dive</span> {richHint(subInfo.deep)}
            </p>
          )}
          {!focused && (
            <BodyPartExplorer visited={visited} next={next} chestCoach={chestCoach} onPick={(p) => { if (!openZoomFor(p)) st.focusPart(p) }} />
          )}
          {info.subs.length > 0 && (
            <>
              {layerIds && !layerMore ? (
                <p className="chip-cluster-label">One layer at a time — tap deeper when ready</p>
              ) : part === 'kidneys' && !sub ? (
                <p className="chip-cluster-label">Filter, nephron, pee path — or ADH &amp; water for conservation</p>
              ) : null}
              {(part === 'eye' || part === 'ears' || part === 'mouth' || part === 'brain') && (!layerIds || layerMore) ? (
                <p className="chip-cluster-label">Each chip zooms deeper inside</p>
              ) : null}
              {part === 'arm' ? (
                <div className="arm-rungs" onClick={(e) => e.stopPropagation()}>
                  {ARM_ZOOM_LADDER.map((id) => (
                    <button
                      key={id}
                      type="button"
                      className={'arm-rung' + (sub === id ? ' on' : '')}
                      aria-label={PARTS.arm.subs.find((s) => s.id === id)?.title ?? id}
                      onClick={() => st.setSub(id)}
                    >
                      <span>{ARM_RUNG_META[id]}</span>
                    </button>
                  ))}
                </div>
              ) : null}
              {part === 'arm' ? <ArmSideFlip show /> : null}
              <div className="chips">
                {[...info.subs]
                  .filter((s) => {
                    if (part === 'arm' && ARM_ZOOM_LADDER.includes(s.id as (typeof ARM_ZOOM_LADDER)[number])) return false
                    if (layerIds && !layerMore) return layerIds.includes(s.id)
                    return true
                  })
                  .sort((a, b) => {
                    const ladder = zoomLadderFor(part) ?? HEAD_SUB_LADDER[part]
                    if (!ladder) return 0
                    return (ladder.indexOf(a.id) === -1 ? 99 : ladder.indexOf(a.id)) - (ladder.indexOf(b.id) === -1 ? 99 : ladder.indexOf(b.id))
                  })
                  .map((s) => (
                  <button key={s.id} className={'chip' + (sub === s.id ? ' on' : '')} onClick={(e) => { e.stopPropagation(); st.setSub(sub === s.id ? null : s.id) }}>
                    <span>{s.emoji}</span> {s.title}
                  </button>
                ))}
                {layerIds && !layerMore && info.subs.length > layerIds.length ? (
                  <button
                    type="button"
                    className="chip chip-more"
                    onClick={(e) => {
                      e.stopPropagation()
                      setLayerMore(true)
                    }}
                  >
                    <span>⋯</span> More
                  </button>
                ) : null}
              </div>
            </>
          )}
        </div>
        <div className="actions">
          {focused && (
            <div className="actions-row focus-nav">
              {deeperInfo ? (
                <button
                  className="btn big next"
                  onClick={() => {
                    st.setSub(deeperId!)
                  }}
                >
                  {deeperInfo.emoji} <b>Deeper: {deeperInfo.title}</b> ➜
                </button>
              ) : next ? (
                <button className="btn big next" onClick={() => st.focusPart(next)}>
                  {PARTS[next].emoji} <b>Next: {PARTS[next].title}</b> ➜
                </button>
              ) : null}
              <button className="btn big inside on" onClick={() => st.focusPart('body')}>
                🧒 <b>Whole body</b>
              </button>
            </div>
          )}
          <div className="actions-row">
          <ArmSideFlip show={showArmSide && part !== 'arm'} />
          {part === 'eye' && (
            <button className={'btn big' + (flash ? ' on' : '')} onClick={st.toggleFlash}>
              🔦 <b>{flash ? 'Lights off' : 'Flashlight'}</b>
            </button>
          )}
          <button
            className={'btn big snd' + (sound ? ' on' : ' mute')}
            onClick={() => {
              st.toggleSound()
              unlockAudio()
            }}
            aria-label={sound ? 'Sounds on' : 'Sounds off'}
            aria-pressed={!sound}
          >
            {sound ? '🔔' : '🔕'} <b>{sound ? 'Sounds' : 'Mute'}</b>
          </button>
          <span className="action-wrap">
            <button
              className={'btn big jump' + (excite ? ' on' : '')}
              onClick={() => {
                st.toggleExcite()
                useStore.getState().setActionCoach('jump', excite ? 'Resting — calm beat' : 'Jump! — feel the beat')
              }}
            >
              🏃 <b>{excite ? 'Rest' : 'Jump!'}</b>
            </button>
            {actionCoach?.near === 'jump' ? <span className="action-coach" role="status">{actionCoach.text}</span> : null}
          </span>
          {!focused && visited.length > 0 && (
            <button className="btn big soft-end" onClick={() => st.setEnding(true)}>😴 <b>I'm done</b></button>
          )}
          {!focused && (
            <span className="action-wrap">
              <button
                className="btn big feed tours-btn"
                onClick={() => {
                  setToursOpen(true)
                  useStore.getState().setActionCoach('tours', 'Pick a trip — watch the path')
                }}
              >
                🎮 <b>How it works</b>
              </button>
              {playlist ? (
                <span
                  className="fullday-dots"
                  role="status"
                  aria-label={`Full day ${playlist.done} of ${playlist.total} done`}
                >
                  {Array.from({ length: playlist.total }, (_, i) => (
                    <i key={i} className={i < playlist.done ? 'on' : i === playlist.done ? 'now' : ''} />
                  ))}
                </span>
              ) : null}
              {actionCoach?.near === 'tours' || actionCoach?.near === 'feed' ? (
                <span className="action-coach" role="status">{actionCoach.text}</span>
              ) : null}
            </span>
          )}
          {showStopPlaylist && (
            <button
              className="btn big stop-playlist-btn"
              onClick={() => useStore.getState().stopPlaylist()}
              aria-label="Stop Full day playlist"
            >
              ⏹ <b>Stop</b>
            </button>
          )}
          {showAgain && (
            <button
              className="btn big again-btn"
              onClick={() => useStore.getState().replayLastTour()}
              aria-label="Play last story again"
            >
              🔁 <b>Again</b>
            </button>
          )}
          {!focused && favoritePart && (
            <button
              className="btn big fav-btn"
              onClick={() => {
                if (favLong.current) {
                  favLong.current = false
                  return
                }
                useStore.getState().goFavorite()
              }}
              onPointerDown={() => {
                favLong.current = false
                if (favPress.current) window.clearTimeout(favPress.current)
                favPress.current = window.setTimeout(() => {
                  favLong.current = true
                  useStore.getState().replayTourForPart(favoritePart)
                }, 520)
              }}
              onPointerUp={() => {
                if (favPress.current) {
                  window.clearTimeout(favPress.current)
                  favPress.current = null
                }
              }}
              onPointerLeave={() => {
                if (favPress.current) {
                  window.clearTimeout(favPress.current)
                  favPress.current = null
                }
              }}
              aria-label={`Go to favorite ${PARTS[favoritePart].title}. Long-press to replay last tour.`}
            >
              ⭐ <b>{PARTS[favoritePart].title}</b>
            </button>
          )}
          {focused && (
            <button
              className={'btn big fav-btn' + (favOn ? ' on' : '')}
              onClick={() => {
                if (favLong.current) {
                  favLong.current = false
                  return
                }
                useStore.getState().toggleFavoritePart(part)
              }}
              onPointerDown={() => {
                favLong.current = false
                if (favPress.current) window.clearTimeout(favPress.current)
                favPress.current = window.setTimeout(() => {
                  favLong.current = true
                  if (!useStore.getState().replayTourForPart(part)) {
                    useStore.getState().toggleFavoritePart(part)
                  }
                }, 520)
              }}
              onPointerUp={() => {
                if (favPress.current) {
                  window.clearTimeout(favPress.current)
                  favPress.current = null
                }
              }}
              onPointerLeave={() => {
                if (favPress.current) {
                  window.clearTimeout(favPress.current)
                  favPress.current = null
                }
              }}
              aria-label={favOn ? 'Clear favorite. Long-press to replay tour.' : 'Star this part. Long-press to replay tour.'}
            >
              {favOn ? '⭐' : '☆'} <b>{favOn ? 'Favorite' : 'Star'}</b>
            </button>
          )}
          {!focused && (
            <button className="btn big soft-end" onClick={() => setOptionsOpen(true)}>
              ⚙️ <b>Options</b>
            </button>
          )}
          {!focused && (
            <button
              className={
                'btn big inside' +
                (nudgeInside ? ' nudge' : '') +
                (inside ? ' on' : '') +
                (headCoach && !inside ? ' inside-secondary' : '') +
                (peeked && !inside ? ' inside-secondary' : '') +
                (tourBusy ? ' inside-guard' : '')
              }
              onClick={() => {
                // R18: mid-trail tap-guard — confirm before peeling cancels a tour.
                if (tourBusy) {
                  const now = Date.now()
                  if (now - insideGuardAt.current > 1600) {
                    insideGuardAt.current = now
                    useStore.getState().setActionCoach('tours', 'Story playing — tap again to peel')
                    return
                  }
                }
                insideGuardAt.current = 0
                st.toggleInside()
              }}
            >
              {inside ? '🙈' : peelTarget > 0.35 ? '🧴' : '🔍'}{' '}
              <b>{inside ? 'Cover up' : peelTarget > 0.35 ? 'Peel skin' : 'Look inside'}</b>
            </button>
          )}
          </div>
          {tourBusy ? <div className="bottom-tap-guard" aria-hidden /> : null}
        </div>
      </div>
      {celebrateBurst ? (
        <div className="celebrate-burst" aria-live="polite">
          <span className="celebrate-spark" aria-hidden>
            ✦
          </span>
          <b>
            {PARTS[celebrateBurst].emoji} {PARTS[celebrateBurst].title}
          </b>
        </div>
      ) : null}
    </div>
  )
}
