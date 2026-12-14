import { useEffect, useMemo, useState } from 'react'
import * as THREE from 'three'
import { pinReg } from '../pins'
import { useStore, TOUR, type Part } from '../store'
import { PARTS } from '../data'
import { unlockAudio } from '../audio'
import { canSpeak, speak, speakSample, stopSpeaking, getVoice, setVoice, listVoices, preloadNarration, type VoiceId } from '../narration'

interface PinDef { id: string; emoji: string; label: string; pos: [number, number, number]; inOnly?: boolean; onTap: () => void }

function PinLayer() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const inside = useStore((s) => s.inside)
  const visited = useStore((s) => s.visited)
  const side = useStore((s) => s.side)
  const unlockInsidePins = visited.length > 0

  const pins: PinDef[] = useMemo(() => {
    const st = useStore.getState
    const go = (p: Part, s?: 1 | -1) => () => {
      st().focusPart(p, s)
      useStore.setState({ inside: true })
    }
    if (part === 'body') {
      return [
        { id: 'arm', emoji: '💪', label: 'Arm', pos: [0.78, 1.75, 0.2], onTap: go('arm', 1) },
        { id: 'muscles', emoji: '🏋️', label: 'Muscles', pos: [-0.45, 1.72, 0.32], inOnly: true, onTap: go('muscles') },
        { id: 'eye', emoji: '👁️', label: 'Eyes', pos: [0.62, 2.9, 0.42], onTap: go('eye') },
        { id: 'ears', emoji: '👂', label: 'Ears', pos: [-0.55, 2.86, 0.05], inOnly: true, onTap: go('ears') },
        { id: 'mouth', emoji: '👄', label: 'Mouth', pos: [0.05, 2.68, 0.45], inOnly: true, onTap: go('mouth') },
        { id: 'heart', emoji: '❤️', label: 'Heart', pos: [0.1, 1.98, 0.42], onTap: go('heart') },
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
      smell: [0, 2.74, 0.4], nares: [0, 2.74, 0.42], sinuses: [0.06, 2.8, 0.32], ethmoid: [0.04, 2.77, 0.26], frontal: [0.06, 2.85, 0.24], maxillary: [0.1, 2.76, 0.3], sphenoid: [0.02, 2.82, 0.16], vomer: [0, 2.72, 0.3], turbinates: [0.04, 2.75, 0.34], septum: [0, 2.73, 0.33], cribriform: [0.02, 2.79, 0.2], larynx: [0, 2.54, 0.3], vocalfolds: [0, 2.545, 0.285], airways: [0, 2.35, 0.2], bronchioles: [0.12, 2.05, 0.18], alveolarduct: [0.28, 1.88, 0.2], sacs: [0.45, 1.75, 0.2], type1: [0.43, 1.74, 0.21], bloodair: [0.435, 1.745, 0.215], endothelium: [0.438, 1.748, 0.218], basement: [0.436, 1.746, 0.216], pericyte: [0.44, 1.75, 0.22], tightjunc: [0.442, 1.752, 0.222], claudin: [0.444, 1.754, 0.224], occludin: [0.446, 1.756, 0.226], zo1: [0.448, 1.758, 0.228], actinlink: [0.45, 1.76, 0.23], vinculin: [0.452, 1.762, 0.232], talin: [0.454, 1.764, 0.234], integrin: [0.456, 1.766, 0.236], collagen: [0.458, 1.768, 0.238], laminin: [0.46, 1.77, 0.24], nidogen: [0.462, 1.772, 0.242], perlecan: [0.464, 1.774, 0.244], heparan: [0.466, 1.776, 0.246], sulfation: [0.468, 1.778, 0.248], fgfbind: [0.47, 1.78, 0.25], fgfr: [0.472, 1.782, 0.252], rasmapk: [0.474, 1.784, 0.254], erk: [0.476, 1.786, 0.256], creb: [0.478, 1.788, 0.258], fos: [0.48, 1.79, 0.26], jun: [0.482, 1.792, 0.262], ap1: [0.484, 1.794, 0.264], txnprog: [0.486, 1.796, 0.266], matrixgene: [0.488, 1.798, 0.268], collsyn: [0.49, 1.8, 0.27], fibassemble: [0.492, 1.802, 0.272], crosslink: [0.494, 1.804, 0.274], basesheet: [0.496, 1.806, 0.276], sheetseal: [0.498, 1.808, 0.278], sealclamp: [0.5, 1.81, 0.28], edgeglue: [0.502, 1.812, 0.282], rimweld: [0.504, 1.814, 0.284], seamcure: [0.506, 1.816, 0.286], flexskin: [0.508, 1.818, 0.288], gaspass: [0.51, 1.82, 0.29], o2lane: [0.512, 1.822, 0.292], transferok: [0.514, 1.824, 0.294], crosscheck: [0.516, 1.826, 0.296], barrierok: [0.518, 1.828, 0.298], exchangefix: [0.52, 1.83, 0.3], airbloodfix: [0.522, 1.832, 0.302], planelock: [0.524, 1.834, 0.304], gasready: [0.526, 1.836, 0.306], o2ready: [0.528, 1.838, 0.308], breathok: [0.53, 1.84, 0.31], inhalego: [0.532, 1.842, 0.312], fillready: [0.534, 1.844, 0.314], airin: [0.536, 1.846, 0.316], cyclearm: [0.538, 1.848, 0.318], macrophage: [0.44, 1.73, 0.23], surfactant: [0.42, 1.72, 0.22], type2: [0.4, 1.7, 0.24], lamellar: [0.395, 1.695, 0.25], diaphragm: [0.05, 1.72, 0.35],
      cornea: [0.18, 2.86, 0.48], conjunctiva: [0.18, 2.855, 0.44], limbus: [0.17, 2.842, 0.41], zonules: [0.13, 2.848, 0.38], lenscapsule: [0.14, 2.845, 0.36], tears: [0.1, 2.85, 0.38], caruncle: [0.08, 2.848, 0.38], lacrimal: [0.16, 2.87, 0.36], nasolacrimal: [0.08, 2.845, 0.35], meibomian: [0.11, 2.845, 0.4], sclera: [0.14, 2.84, 0.4], ciliary: [0.11, 2.855, 0.36], aqueous: [0.12, 2.852, 0.37], rpe: [0.15, 2.845, 0.33],
      sensory: [0.08, 3.02, 0.12],
      pupil: [0.19, 2.85, 0.5], iris: [0.16, 2.85, 0.39], vitreous: [0.13, 2.84, 0.34], choroid: [0.15, 2.84, 0.32], schlemm: [0.17, 2.848, 0.4], lens: [0.35, 2.7, 0.4], retina: [0.17, 2.97, 0.3], macula: [0.14, 2.85, 0.35], fovea: [0.14, 2.85, 0.36], chiasm: [0, 2.9, 0.14], opticdisc: [0.12, 2.86, 0.28], opticnerve: [0.1, 2.85, 0.26],
      outer: [-0.48, 2.82, 0.12], pinna: [0.4, 2.8, 0.02], tragus: [0.39, 2.805, 0.04], drum: [-0.38, 2.8, 0.02], tympanic: [-0.38, 2.8, -0.02], tympaniccavity: [-0.36, 2.81, -0.01], ossicles: [-0.36, 2.81, -0.02], cochlea: [-0.32, 2.84, -0.04], endolymph: [-0.33, 2.84, -0.045], scalamedia: [-0.329, 2.835, -0.043], reissner: [-0.328, 2.837, -0.042], perilymph: [-0.335, 2.835, -0.05], haircells: [-0.328, 2.838, -0.042], innerhc: [-0.327, 2.837, -0.041], outerhc: [-0.325, 2.838, -0.04], stereocilia: [-0.326, 2.839, -0.039], tiplinks: [-0.3255, 2.84, -0.0385], metchannel: [-0.325, 2.841, -0.038], kentry: [-0.3245, 2.842, -0.0375], hcdepol: [-0.324, 2.843, -0.037], ribbonsyn: [-0.3235, 2.844, -0.0365], glutves: [-0.323, 2.845, -0.036], amparec: [-0.3225, 2.846, -0.0355], nmdarec: [-0.322, 2.847, -0.035], cacurrent: [-0.3215, 2.848, -0.0345], anspike: [-0.321, 2.849, -0.034], cochnuc: [-0.3205, 2.85, -0.0335], bushycell: [-0.32, 2.851, -0.033], endbulb: [-0.3195, 2.852, -0.0325], activezone: [-0.319, 2.853, -0.032], snare: [-0.3185, 2.854, -0.0315], syt: [-0.318, 2.855, -0.031], complexin: [-0.3175, 2.856, -0.0305], munc18: [-0.317, 2.857, -0.03], munc13: [-0.3165, 2.858, -0.0295], snap25: [-0.316, 2.859, -0.029], vamp: [-0.3155, 2.86, -0.0285], fport: [-0.315, 2.861, -0.028], glutout: [-0.3145, 2.862, -0.0275], spill: [-0.314, 2.863, -0.027], extrasyn: [-0.3135, 2.864, -0.0265], nmdaextra: [-0.313, 2.865, -0.026], caextra: [-0.3125, 2.866, -0.0255], plastictune: [-0.312, 2.867, -0.025], gainset: [-0.3115, 2.868, -0.0245], endgain: [-0.311, 2.869, -0.024], spikeamp: [-0.3105, 2.87, -0.0235], bushydrive: [-0.31, 2.871, -0.023], timingpush: [-0.3095, 2.872, -0.0225], coincidelock: [-0.309, 2.873, -0.022], beatsnap: [-0.3085, 2.874, -0.0215], zerolat: [-0.308, 2.875, -0.021], phasefit: [-0.3075, 2.876, -0.0205], syncpad: [-0.307, 2.877, -0.02], latlock: [-0.3065, 2.878, -0.0195], holdlat: [-0.306, 2.879, -0.019], beatsafe: [-0.3055, 2.88, -0.0185], timingok: [-0.305, 2.881, -0.018], coincok: [-0.3045, 2.882, -0.0175], firego: [-0.304, 2.883, -0.017], burstok: [-0.3035, 2.884, -0.0165], spikeok: [-0.303, 2.885, -0.016], nerveok: [-0.3025, 2.886, -0.0155], traingo: [-0.302, 2.887, -0.015], axonrun: [-0.3015, 2.888, -0.0145], hearready: [-0.301, 2.889, -0.014], hearok: [-0.3005, 2.89, -0.0135], organofcorti: [-0.326, 2.836, -0.041], spiralganglion: [-0.322, 2.836, -0.045], modiolus: [-0.32, 2.834, -0.048], basilar: [-0.327, 2.834, -0.042], helicotrema: [-0.318, 2.842, -0.038], tectorial: [-0.326, 2.838, -0.04], stria: [-0.325, 2.832, -0.04], otoliths: [-0.295, 2.875, -0.065], canalloops: [-0.27, 2.89, -0.07], cupula: [-0.265, 2.892, -0.072], ampulla: [-0.262, 2.888, -0.068], crista: [-0.263, 2.89, -0.07], vestibule: [-0.3, 2.87, -0.06], utricle: [-0.3, 2.87, -0.06], saccule: [-0.29, 2.865, -0.055], earsBalance: [-0.28, 2.88, -0.06], earsBrain: [0.05, 2.98, -0.05],
      glands: [-0.4, 2.74, 0.2], parotid: [-0.44, 2.76, 0.14], submandibular: [0.08, 2.6, 0.34], sublingual: [0.02, 2.63, 0.42],
      teeth: [0.05, 2.7, 0.48], gingiva: [0.06, 2.68, 0.46], periodontal: [0.055, 2.67, 0.45], cementum: [0.05, 2.665, 0.44], dentin: [0.05, 2.678, 0.425], denttubules: [0.052, 2.677, 0.428], pulp: [0.05, 2.675, 0.42], odontoblast: [0.048, 2.676, 0.422], predentin: [0.049, 2.677, 0.424], mineralfront: [0.05, 2.678, 0.426], hapcrystal: [0.051, 2.679, 0.428], fluorapat: [0.052, 2.68, 0.43], remin: [0.053, 2.681, 0.432], salivamin: [0.054, 2.682, 0.434], enamelpell: [0.055, 2.683, 0.436], plaque: [0.056, 2.684, 0.438], plaqueacid: [0.057, 2.685, 0.44], whitespot: [0.058, 2.686, 0.442], enamelpore: [0.059, 2.687, 0.444], porefluid: [0.06, 2.688, 0.446], caion: [0.061, 2.689, 0.448], phosphate: [0.062, 2.69, 0.45], apatite: [0.063, 2.691, 0.452], lattice: [0.064, 2.692, 0.454], fluseed: [0.065, 2.693, 0.456], caf2: [0.066, 2.694, 0.458], frelease: [0.067, 2.695, 0.46], acidbuf: [0.068, 2.696, 0.462], phguard: [0.069, 2.697, 0.464], reminlock: [0.07, 2.698, 0.466], chalkheal: [0.071, 2.699, 0.468], enamelshine: [0.072, 2.7, 0.47], hardface: [0.073, 2.701, 0.472], acidresist: [0.074, 2.702, 0.474], fluorarmor: [0.075, 2.703, 0.476], plaqueblock: [0.076, 2.704, 0.478], sugarguard: [0.077, 2.705, 0.48], mealguard: [0.078, 2.706, 0.482], biteguard: [0.079, 2.707, 0.484], chewshield: [0.08, 2.708, 0.486], grindpad: [0.081, 2.709, 0.488], forceface: [0.082, 2.71, 0.49], bitebrace: [0.083, 2.711, 0.492], axisring: [0.084, 2.712, 0.494], biteaxis: [0.085, 2.713, 0.496], holdface: [0.086, 2.714, 0.498], gripset: [0.087, 2.715, 0.5], enamelok: [0.088, 2.716, 0.502], biteok: [0.089, 2.717, 0.504], chewok: [0.09, 2.718, 0.506], chewrun: [0.091, 2.719, 0.508], loadgo: [0.092, 2.72, 0.51], forceok: [0.093, 2.721, 0.512], enamelgo: [0.094, 2.722, 0.514], surfaceok: [0.095, 2.723, 0.516], bitenext: [0.096, 2.724, 0.518], chewnext: [0.097, 2.725, 0.52], mouthok: [0.098, 2.726, 0.522], tongue: [0.02, 2.65, 0.46], taste: [0.04, 2.64, 0.44], palate: [0, 2.7, 0.36], swallow: [0.02, 2.58, 0.36], epiglottis: [0, 2.59, 0.33], uvula: [0, 2.63, 0.37],
      chew: [0.08, 2.66, 0.42], saliva: [0.12, 2.64, 0.44], buccinator: [0.18, 2.72, 0.36], temporalis: [0.2, 2.86, 0.18], chorda: [-0.34, 2.805, -0.01], masseter: [0.22, 2.7, 0.34], scm: [0.1, 2.57, 0.2],
      layers: [0.12, 1.82, 0.42], sweat: [0.42, 1.72, 0.4], melanin: [0.02, 1.95, 0.38], touch: [0.28, 1.78, 0.36], face: [0.2, 2.8, 0.36], defense: [-0.18, 1.88, 0.32],
      tonsils: [0, 2.62, 0.38], adenoids: [0, 2.68, 0.32],
      canal: [-0.4, 2.81, 0.0], cerumen: [-0.39, 2.802, 0.01], eustachian: [-0.3, 2.76, 0.1], malleus: [-0.37, 2.805, -0.025], incus: [-0.35, 2.812, -0.038], stapes: [-0.332, 2.824, -0.048], roundwindow: [-0.34, 2.82, -0.05], ovalwindow: [-0.33, 2.83, -0.04], stapedius: [-0.35, 2.81, -0.03], tensortympani: [-0.36, 2.8, 0.0], mastoid: [-0.42, 2.78, -0.08],
      arteries: [0.2, 2.05, 0.35], veins: [-0.25, 2.2, 0.25], pulmonary: [-0.15, 1.95, 0.3], cells: [0.05, 1.9, 0.4],
      spinal: [0, 2.25, -0.02], signals: [0.15, 2.95, 0.05], reflex: [0.55, 1.7, 0.25],
      skeletal: [0.35, 1.85, 0.35], cardiac: [0.15, 1.98, 0.28], smooth: [0, 1.58, 0.32], fiber: [0.2, 1.75, 0.38],
      bones: [side * 0.95, 2.05, 0.1], armMuscles: [side * 0.95, 1.85, 0.1], armBlood: [side * 0.95, 1.65, 0.1], armNerves: [side * 0.95, 1.45, 0.1],
      zaps: [0.3, 3.1, 0.2], memory: [-0.25, 3.05, 0.15], balance: [0.15, 2.88, -0.2], brainBalance: [0.15, 2.88, -0.2],
      stomach: [0.38, 1.78, 0.3], gut: [-0.38, 1.45, 0.3], liver: [0.05, 1.72, 0.25],
      skull: [0.05, 3.05, 0.15], sella: [0.03, 2.9, 0.1], foramen: [0, 2.87, -0.07], zygomatic: [0.22, 2.8, 0.14], jaw: [0, 2.66, 0.4], tmj: [0.08, 2.66, 0.36], hyoid: [0, 2.56, 0.28], spine: [0, 2.2, -0.05], ribs: [-0.42, 2.05, 0.25], legs: [0.28, 0.65, 0.15], marrow: [0.22, 0.95, 0.2],
      trigeminal: [0.1, 2.9, 0.1], oculomotor: [0.14, 2.86, 0.3], abducens: [0.14, 2.86, 0.3], facial: [0.1, 2.86, 0.26],
      thalamus: [0.04, 2.91, 0.08], carotid: [0.12, 2.56, 0.22], jugular: [-0.1, 2.54, 0.2],
      hypoglossal: [0.04, 2.64, 0.4], vagus: [0.06, 2.9, 0.04], glossopharyngeal: [0.08, 2.83, 0.14],
      meninges: [0, 2.95, 0.04], dura: [0, 2.945, 0.05], falx: [0, 2.96, 0.02], tentorium: [0, 2.93, -0.06], sagittalsinus: [0, 3.0, 0.0], arachnoidgran: [0, 3.01, 0.01], arachnoid: [0, 2.938, 0.045], pia: [0, 2.932, 0.04], choroidplexus: [0.02, 2.925, 0.035], csf: [0, 2.93, 0.03], aqueduct: [0, 2.915, 0.0], fourthventricle: [0, 2.9, -0.04], magendie: [0, 2.888, -0.05], luschka: [0.025, 2.895, -0.045], cisternamagna: [0, 2.875, -0.06], hypothalamus: [0.03, 2.89, 0.05], pineal: [0, 2.92, -0.02], brainstem: [0, 2.91, -0.02], midbrain: [0, 2.92, -0.01], colliculus: [0, 2.925, -0.005], incolliculus: [0, 2.918, -0.008], lemniscus: [0.02, 2.912, -0.01], llnuclei: [0.025, 2.908, -0.012], ildmap: [0.03, 2.905, -0.014], itdmap: [0.035, 2.902, -0.016], delayline: [0.04, 2.9, -0.018], coincell: [0.045, 2.898, -0.02], mso: [0.05, 2.896, -0.022], lso: [0.055, 2.894, -0.024], soc: [0.06, 2.892, -0.026], trapz: [0.065, 2.89, -0.028], mntb: [0.07, 2.888, -0.03], glycine: [0.075, 2.886, -0.032], glyrec: [0.08, 2.884, -0.034], gephyrin: [0.085, 2.882, -0.036], clion: [0.09, 2.88, -0.038], kcc2: [0.095, 2.878, -0.04], nkcc1: [0.1, 2.876, -0.042], ecl: [0.105, 2.874, -0.044], shunt: [0.11, 2.872, -0.046], ildhush: [0.115, 2.87, -0.048], sidebias: [0.12, 2.868, -0.05], spacecode: [0.125, 2.866, -0.052], wherecue: [0.13, 2.864, -0.054], audspace: [0.135, 2.862, -0.056], locmap: [0.14, 2.86, -0.058], hemifield: [0.145, 2.858, -0.06], laterality: [0.15, 2.856, -0.062], sideselect: [0.155, 2.854, -0.064], wherelock: [0.16, 2.852, -0.066], placelock: [0.165, 2.85, -0.068], mapanchor: [0.17, 2.848, -0.07], gridstake: [0.175, 2.846, -0.072], placepeg: [0.18, 2.844, -0.074], cellfix: [0.185, 2.842, -0.076], cellseal: [0.19, 2.84, -0.078], mapcell: [0.195, 2.838, -0.08], wherecell: [0.2, 2.836, -0.082], nametag: [0.205, 2.834, -0.084], wheretag: [0.21, 2.832, -0.086], sideok: [0.215, 2.83, -0.088], whereok: [0.22, 2.828, -0.09], mapready: [0.225, 2.826, -0.092], spacego: [0.23, 2.824, -0.094], placego: [0.235, 2.822, -0.096], audok: [0.24, 2.82, -0.098], locgo: [0.245, 2.818, -0.1], mapdone: [0.25, 2.816, -0.102], wheredone: [0.255, 2.814, -0.104], locok: [0.26, 2.812, -0.106], nigra: [0.015, 2.918, -0.015], rednucleus: [-0.012, 2.916, -0.012], pons: [0, 2.905, -0.02], medulla: [0, 2.895, -0.03],
      willis: [0.06, 2.86, 0.08],
      accessory: [0.05, 2.88, -0.02], trochlear: [0.13, 2.87, 0.28],
      corpus: [0.02, 2.96, 0.05], olfactorytract: [0.06, 2.94, 0.12], olfactorybulb: [0.04, 2.93, 0.14],
      pituitary: [0.05, 2.92, 0.15], thyroid: [0, 2.52, 0.3], adrenal: [-0.2, 1.55, 0.1], messengers: [0.15, 2.0, 0.35], stress: [0.2, 1.9, 0.3],
      nephron: [-0.24, 1.56, -0.08], filter: [-0.28, 1.55, -0.05], bladder: [0.02, 1.22, 0.2], out: [0.05, 1.08, 0.22],
    }
    const extra: PinDef[] =
      part === 'arm' && st().sub === 'muscles'
        ? [
            { id: 'biceps', emoji: '💪', label: 'Biceps', pos: [side * 0.8, 1.98, 0.3], onTap: () => {} },
            { id: 'triceps', emoji: '🔶', label: 'Triceps', pos: [side * 0.8, 1.72, -0.3], onTap: () => {} },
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
    return [...extra, ...PARTS[part].subs.filter((s) => !(extra.length && s.id === 'muscles')).map((s) => ({
      id: s.id, emoji: s.emoji, label: s.title,
      pos: subPos[subKey(s.id)] ?? [0, 2, 0.3],
      onTap: () => st().setSub(s.id === st().sub ? null : s.id),
    }))]
  }, [part, side, sub, inside, unlockInsidePins])

  useEffect(() => () => pinReg.clear(), [])
  return (
    <div className="pins">
      {pins.map((p) => {
        if (p.inOnly && (!inside || !unlockInsidePins)) return null
        return (
          <button
            key={part + p.id}
            ref={(el) => {
              if (el) pinReg.set(part + p.id, { el, pos: new THREE.Vector3(...p.pos) })
              else pinReg.delete(part + p.id)
            }}
            className={'pin' + (sub === p.id ? ' active' : '')}
            onClick={p.onTap}
            aria-label={p.label}
          >
            <span>{p.emoji}</span>
            <em>{p.label}</em>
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
            <button key={v.id} className={'chip voice-chip' + (pick === v.id ? ' on' : '')} onClick={() => { setPick(v.id); setVoice(v.id); void speakSample() }}>
              {v.id === 'kokoro' ? '🌟' : '🧡'} {v.label}
            </button>
          ))}
        </div>
        <div className="row">
          <button className="btn big go" onClick={onClose}>✓ <b>Use this voice</b></button>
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
          <li><span>1</span> Press <b>Look inside</b> 🔍</li>
          <li><span>2</span> Tap a glowing dot ❤️</li>
          <li><span>3</span> Try <b>Jump!</b> 🏃</li>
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
  return <div className="handoff" role="status">{text}</div>
}

function TourProgress() {
  const visited = useStore((s) => s.visited)
  const part = useStore((s) => s.part)
  if (part === 'body' && !visited.length) return null
  return (
    <div className="tour-progress" aria-label={`Explored ${visited.length} of ${TOUR.length} parts`}>
      {TOUR.map((p) => (
        <span key={p} className={'dot' + (visited.includes(p) ? ' done' : '') + (part === p ? ' here' : '')} title={PARTS[p].title}>
          {PARTS[p].emoji}
        </span>
      ))}
    </div>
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

function hintFor(part: Part, sub: string | null, inside: boolean, excite: boolean, visited: Part[], next: Part | null): string | null {
  if (part === 'body') {
    if (excite && !inside) return 'Whoa, faster! Press Look inside to see why. 🔍'
    if (excite && inside) return 'Tap the Heart to see it race! ❤️'
    if (!inside && visited.length === 0) return 'Press Look inside to peek under my skin!'
    if (inside && visited.length === 0) return 'Try the Heart first — tap the dot or the chip below! ❤️'
    if (inside && next && visited.length > 0) return `Tap a dot, or open ${PARTS[next].title} with the buttons below!`
    if (!inside && next && visited.length >= 1) return `Ready for ${PARTS[next].title}? Look inside and tap the dot! ${PARTS[next].emoji}`
    return null
  }
  if (excite) return part === 'heart' ? 'See? Your heart pumps faster when you run!' : part === 'lungs' ? 'Fast breaths while you run!' : part === 'skin' ? 'Getting warm — sweat beads should slide! Try the Sweat chip 💦' : part === 'hormones' ? 'Stress hormones surging — open Stress & Jump! 🧪' : 'Everything works harder when you run!'
  if (!sub) return `Tap a part of the ${PARTS[part].title.toLowerCase()} to learn more. When you're ready, press Next! ➜`
  return null
}

export function UI() {
  const { part, sub, inside, excite, flash, reading, sound, peelTarget } = useStore()
  const st = useStore.getState()
  const info = PARTS[part]
  const subInfo = info.subs.find((s) => s.id === sub)
  const text = subInfo ? subInfo.text : info.text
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
  const next = st.nextPart()
  const hintRaw = hintFor(part, sub, inside, excite, visited, next)
  const [hintGone, setHintGone] = useState(false)
  const [handoffGone, setHandoffGone] = useState(false)
  const [cardOpen, setCardOpen] = useState(false)
  const [voiceOpen, setVoiceOpen] = useState(false)
  useEffect(() => {
    setCardOpen(!focused)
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
  const hint = welcome || hintGone ? null : hintRaw
  const handoffShow = handoff && !handoffGone && !welcome && !ending
  const nudgeInside = !welcome && !focused && !inside && visited.length === 0

  return (
    <div className="ui" data-inside={inside ? '1' : '0'} data-peel={peelTarget > 0.15 ? '1' : '0'}>
      <VoicePicker open={voiceOpen} onClose={() => setVoiceOpen(false)} />
      {welcome && <Welcome onVoice={() => setVoiceOpen(true)} />}
      {ending && !welcome && <Ending />}
      <PinLayer />
      {!focused && (
        <div className="peel">
          <span>🔍</span>
          <input
            id="peel-slider"
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={peelTarget}
            onChange={(e) => st.setPeel(+e.target.value)}
            aria-label="Peel the skin"
          />
          <span>🧒</span>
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
        <div className="crumbs">
          {focused && (
            <>
              <button className="crumb" onClick={() => st.focusPart('body')}>🧒 Body</button>
              <span>›</span>
              <button className={'crumb' + (sub ? '' : ' on')} onClick={() => st.setSub(null)}>{info.emoji} {info.title}</button>
              {subInfo && (
                <>
                  <span>›</span>
                  <span className="crumb on">{subInfo.emoji} {subInfo.title}</span>
                </>
              )}
            </>
          )}
        </div>
      </div>

      <div className={'bottom' + (focused ? ' bottom-focus' : '')}>
        {handoffShow && <HandoffBanner text={handoff} />}
        {hint && !handoffShow && <div className="hint">{hint}</div>}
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
              <button className={'btn round speak' + (reading ? ' on' : '')} onClick={(e) => { e.stopPropagation(); read() }} aria-label="Read aloud">
                {reading ? '⏹' : '🔊'}
              </button>
            )}
          </div>
          <p>{text}</p>
          {subInfo?.deep && <p className="deep-fact"><span className="deep-label">Deeper dive</span> {subInfo.deep}</p>}
          {!focused && (
            <div className="chips picker">
              {TOUR.map((p) => (
                <button key={p} className={'chip' + (visited.includes(p) ? ' done' : '')} onClick={() => st.focusPart(p)}>
                  {PARTS[p].emoji} {PARTS[p].title}{visited.includes(p) ? ' ✓' : ''}
                </button>
              ))}
            </div>
          )}
          {info.subs.length > 0 && (
            <div className="chips">
              {info.subs.map((s) => (
                <button key={s.id} className={'chip' + (sub === s.id ? ' on' : '')} onClick={(e) => { e.stopPropagation(); st.setSub(sub === s.id ? null : s.id) }}>
                  <span>{s.emoji}</span> {s.title}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="actions">
          {focused && (
            <div className="actions-row focus-nav">
              {next && (
                <button className="btn big next" onClick={() => st.focusPart(next)}>
                  {PARTS[next].emoji} <b>Next: {PARTS[next].title}</b> ➜
                </button>
              )}
              <button className="btn big inside on" onClick={() => st.focusPart('body')}>
                🧒 <b>Whole body</b>
              </button>
            </div>
          )}
          <div className="actions-row">
          {part === 'eye' && (
            <button className={'btn big' + (flash ? ' on' : '')} onClick={st.toggleFlash}>
              🔦 <b>{flash ? 'Lights off' : 'Flashlight'}</b>
            </button>
          )}
          <button className={'btn big snd' + (sound ? ' on' : '')} onClick={() => { st.toggleSound(); unlockAudio() }} aria-label="Body sounds">
            {sound ? '🔔' : '🔕'} <b>Sounds</b>
          </button>
          <button className={'btn big jump' + (excite ? ' on' : '')} onClick={st.toggleExcite}>
            🏃 <b>{excite ? 'Rest' : 'Jump!'}</b>
          </button>
          {!focused && visited.length > 0 && (
            <button className="btn big soft-end" onClick={() => st.setEnding(true)}>😴 <b>I'm done</b></button>
          )}
          {!focused && (
            <button className={'btn big inside' + (nudgeInside ? ' nudge' : '') + (inside ? ' on' : '')} onClick={() => st.toggleInside()}>
              {inside ? '🙈' : '🔍'} <b>{inside ? 'Cover up' : 'Look inside'}</b>
            </button>
          )}
          </div>
        </div>
      </div>
    </div>
  )
}
