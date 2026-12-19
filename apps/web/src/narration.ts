export type VoiceId = 'kokoro' | 'warm'

type Manifest = {
  voices: Record<VoiceId, { label: string; kokoroVoice: string }>
  clips: Record<VoiceId, Record<string, string>>
}

const LS_VOICE = 'milo-voice'

let manifest: Manifest | null = null
let manifestP: Promise<Manifest> | null = null
let audio: HTMLAudioElement | null = null

async function loadManifest(): Promise<Manifest> {
  if (manifest) return manifest
  if (!manifestP) {
    manifestP = fetch('/audio/manifest.json')
      .then((r) => {
        if (!r.ok) throw new Error('manifest')
        return r.json()
      })
      .then((m) => {
        manifest = m
        return m
      })
  }
  return manifestP
}

export async function listVoices(): Promise<{ id: VoiceId; label: string }[]> {
  const m = await loadManifest()
  return Object.entries(m.voices).map(([id, v]) => ({ id: id as VoiceId, label: v.label }))
}

export function getVoice(): VoiceId {
  const v = localStorage.getItem(LS_VOICE)
  if (v === 'kokoro' || v === 'warm') return v
  return 'kokoro'
}

export function setVoice(id: VoiceId) {
  localStorage.setItem(LS_VOICE, id)
}

export function clipKey(part: string, sub: string | null) {
  return sub ? `${part}__${sub}` : part
}

function clipPath(m: Manifest, key: string): string | null {
  const voice = getVoice()
  const rel = m.clips[voice]?.[key] ?? m.clips.kokoro?.[key]
  return rel ? `/audio/${rel}` : null
}

export const canSpeak = true

export async function speak(part: string, sub: string | null, onEnd?: () => void) {
  stopSpeaking()
  const m = await loadManifest()
  const path = clipPath(m, clipKey(part, sub))
  if (!path) {
    onEnd?.()
    return
  }
  const el = new Audio(path)
  audio = el
  el.onended = () => {
    if (audio === el) audio = null
    onEnd?.()
  }
  el.onerror = () => {
    if (audio === el) audio = null
    onEnd?.()
  }
  void el.play()
}

export async function speakSampleFor(id: VoiceId, onEnd?: () => void) {
  stopSpeaking()
  const m = await loadManifest()
  const rel = m.clips[id]?.sample ?? m.clips.kokoro?.sample
  if (!rel) return onEnd?.()
  const el = new Audio(`/audio/${rel}`)
  audio = el
  el.onended = () => {
    if (audio === el) audio = null
    onEnd?.()
  }
  el.onerror = () => onEnd?.()
  void el.play()
}

export async function speakSample(onEnd?: () => void) {
  stopSpeaking()
  const m = await loadManifest()
  const voice = getVoice()
  const rel = m.clips[voice]?.sample ?? m.clips.kokoro?.sample
  if (!rel) return onEnd?.()
  const el = new Audio(`/audio/${rel}`)
  audio = el
  el.onended = () => {
    if (audio === el) audio = null
    onEnd?.()
  }
  el.onerror = () => onEnd?.()
  void el.play()
}

export function stopSpeaking() {
  if (audio) {
    audio.pause()
    audio.currentTime = 0
    audio = null
  }
}

export function preloadNarration() {
  void loadManifest()
}