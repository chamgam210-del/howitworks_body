export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window

export function speak(text: string, onEnd?: () => void) {
  if (!canSpeak) return
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.rate = 0.95
  u.pitch = 1.15
  const voices = window.speechSynthesis.getVoices()
  const v = voices.find((x) => /en[-_](US|GB)/i.test(x.lang) && /female|samantha|google|zira/i.test(x.name)) ?? voices.find((x) => /^en/i.test(x.lang))
  if (v) u.voice = v
  u.onend = () => onEnd?.()
  u.onerror = () => onEnd?.()
  window.speechSynthesis.speak(u)
}

export function stopSpeaking() {
  if (canSpeak) window.speechSynthesis.cancel()
}
