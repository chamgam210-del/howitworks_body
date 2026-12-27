import { create } from 'zustand'
import { silenceExample } from './audio'
import type lines from './zoom/lines.json'
import type { TourId } from './zoom/explorer'

export type VoiceId = 'kid' | 'kokoro' | 'warm'
export type Line = keyof typeof lines

type Manifest = {
  voices: Record<VoiceId, { label: string; kokoroVoice: string }>
  clips: Record<VoiceId, Record<string, string>>
}
type Cues = Partial<Record<Line, number[]>>
const LS_VOICE = 'milo-voice'
let manifestP: Promise<Manifest> | null = null
let audio: HTMLAudioElement | null = null
let generation = 0
let paused = false
let currentLine: Line | null = null
let storyCues: number[] | undefined
const cues: Partial<Record<VoiceId, Cues>> = {}

export const useVoice = create<{
  muted: boolean
  playing: boolean
  toggle: () => void
}>((set, get) => ({
  muted: import.meta.env.MODE !== 'sample' && localStorage.getItem('milo-muted') === 'true',
  playing: false,
  toggle() {
    const muted = !get().muted
    if (import.meta.env.MODE !== 'sample') localStorage.setItem('milo-muted', String(muted))
    if (muted) silenceExample()
    if (audio) audio.muted = muted
    set({ muted })
  },
}))

function loadManifest() {
  if (!manifestP) {
    manifestP = fetch('/audio/manifest.json').then(r => {
      if (!r.ok) throw Error('Missing narration manifest')
      return r.json()
    }).catch(error => {
      manifestP = null
      throw error
    })
  }
  return manifestP
}

export async function listVoices(): Promise<{ id: VoiceId; label: string }[]> {
  const m = await loadManifest()
  return [{ id: 'kid', label: 'Milo (kid)' }, ...Object.entries(m.voices).map(([id, v]) => ({ id: id as VoiceId, label: v.label }))]
}

export function getVoice(): VoiceId {
  if (import.meta.env.MODE === 'sample') return 'kid'
  const saved = localStorage.getItem(LS_VOICE)
  return saved === 'warm' || saved === 'kokoro' ? saved : 'kid'
}

export function setVoice(id: VoiceId) {
  localStorage.setItem(LS_VOICE, id)
  preloadNarration()
}

export function clipKey(part: string, sub: string | null) {
  return sub ? `${part}__${sub}` : part
}

export const canSpeak = true

function play(el: HTMLAudioElement) {
  void el.play().catch(() => {
    if (audio === el && !paused) el.dispatchEvent(new Event('error'))
  })
}

function start(path: string, onEnd?: () => void, onError = onEnd, classicKid = false) {
  const el = new Audio(path)
  audio = el
  el.muted = useVoice.getState().muted
  if (classicKid) {
    // Classic peel has its own WAV library predating the explorer voice.
    el.preservesPitch = false
    el.playbackRate = 1.13
  }
  const finish = (done?: () => void) => {
    if (el !== audio) return
    stopSpeaking()
    done?.()
  }
  el.onended = () => finish(onEnd)
  el.onerror = () => finish(onError)
  el.onplaying = () => {
    if (audio === el) useVoice.setState({ playing: true })
  }
  if (!paused) play(el)
}

// Keep legacy inside views working. Ignore late manifest responses after navigation.
async function playKey(key: string, voice: VoiceId, onEnd?: () => void) {
  stopSpeaking()
  const id = generation
  const m = await loadManifest().catch(() => null)
  if (id !== generation) return
  const path = m?.clips[voice]?.[key] ?? m?.clips.kokoro?.[key]
  if (path) start('/audio/' + path, onEnd, onEnd, voice === 'kid')
  else onEnd?.()
}

export function speak(part: string, sub: string | null, onEnd?: () => void) {
  return playKey(clipKey(part, sub), getVoice(), onEnd)
}

export function speakSampleFor(id: VoiceId, onEnd?: () => void) {
  return playKey('sample', id, onEnd)
}

export function speakSample(onEnd?: () => void) {
  return speakSampleFor(getVoice(), onEnd)
}

let voice: VoiceId = getVoice()
export function speakLine(line: Line, onEnd?: () => void, onError?: () => void, story?: TourId) {
  stopSpeaking()
  voice = getVoice()
  currentLine = line
  if (!story) return start(`/audio/zoom/${voice}/${line}.mp3`, onEnd, onError)
  const clip = `/audio/zoom/stories/${voice}/${story}-${line}`
  const id = generation
  if (['head', 'eye', 'nose', 'mouth', 'chest'].includes(line)) {
    void fetch(clip + '.json').then(r => r.json()).then(data => {
      if (generation === id) storyCues = data
    }).catch(() => {})
  }
  start(clip + '.mp3', onEnd, onError)
}

export function speakClue(key: string) {
  stopSpeaking()
  start(`/audio/zoom/clues/${getVoice()}/${key}.mp3`)
}

export function narrationTime() {
  return audio?.currentTime ?? null
}

// Match demonstrations to the recording, including alternate voices and replay.
// Hold the last pose during the short gap before the next chapter.
export function narrationProgress(line: Line) {
  if (currentLine !== line || !audio) return null
  return Number.isFinite(audio.duration) && audio.duration > 0
    ? Math.min(1, audio.currentTime / audio.duration) : 0
}

export function pauseSpeaking(pause: boolean) {
  paused = pause
  if (!audio) return
  if (pause) audio.pause()
  else play(audio)
}

// Sample the rendered clip's amplitude at its actual playback time. Silence
// and pauses immediately close the mouth, including on a slow renderer.
export function mouthOpening() {
  if (!audio || !currentLine || audio.paused) return 0
  const a = storyCues ?? cues[voice]?.[currentLine]
  if (!a) return 0
  const t = audio.currentTime * 20
  const i = Math.floor(t)
  return ((a[i] ?? 0) * (1 - t + i) + (a[i + 1] ?? 0) * (t - i)) / 100
}

export function stopSpeaking() {
  silenceExample()
  generation++
  paused = false
  currentLine = null
  storyCues = undefined
  if (audio) {
    audio.onended = audio.onerror = audio.onplaying = null
    audio.pause()
    audio = null
  }
  if (useVoice.getState().playing) useVoice.setState({ playing: false })
}

export function preloadNarration() {
  const v = getVoice()
  if (cues[v]) return
  void fetch(`/audio/zoom/${v}/mouth.json`).then(r => r.json())
    .then(data => { cues[v] = data }).catch(() => {})
}
