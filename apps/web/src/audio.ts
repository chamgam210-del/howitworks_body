let ctx: AudioContext | null = null

function ac() {
  if (!ctx) ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

function thump(freq: number, vol: number, when = 0) {
  const c = ac()
  const t = c.currentTime + when
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = 'sine'
  o.frequency.setValueAtTime(freq, t)
  o.frequency.exponentialRampToValueAtTime(freq * 0.5, t + 0.12)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(vol, t + 0.015)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16)
  o.connect(g).connect(c.destination)
  o.start(t)
  o.stop(t + 0.2)
}

export function lubDub() {
  thump(95, 0.5)
  thump(75, 0.32, 0.2)
}

export function breathSound(inhale: boolean) {
  const c = ac()
  const t = c.currentTime
  const len = 1.2
  const buf = c.createBuffer(1, c.sampleRate * len, c.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * 0.5
  const src = c.createBufferSource()
  src.buffer = buf
  const f = c.createBiquadFilter()
  f.type = 'bandpass'
  f.frequency.value = inhale ? 900 : 600
  f.Q.value = 0.7
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(0.06, t + 0.5)
  g.gain.exponentialRampToValueAtTime(0.0001, t + len)
  src.connect(f).connect(g).connect(c.destination)
  src.start(t)
}

export function unlockAudio() {
  ac()
}

/** Soft stamp chime for first-visit celebrate (R18). */
export function stampChime() {
  const c = ac()
  const t = c.currentTime
  const ding = (freq: number, when: number, vol: number) => {
    const o = c.createOscillator()
    const g = c.createGain()
    o.type = 'triangle'
    o.frequency.setValueAtTime(freq, t + when)
    g.gain.setValueAtTime(0.0001, t + when)
    g.gain.exponentialRampToValueAtTime(vol, t + when + 0.02)
    g.gain.exponentialRampToValueAtTime(0.0001, t + when + 0.28)
    o.connect(g).connect(c.destination)
    o.start(t + when)
    o.stop(t + when + 0.32)
  }
  ding(660, 0, 0.12)
  ding(880, 0.08, 0.09)
}

// Sound experiments are short and user-triggered. A single bus lets a
// second tap or the mute button silence the previous note immediately.
let example: GainNode | undefined
export function silenceExample() {
  example?.disconnect()
  example = undefined
}

export function playExample(kind: 'bell' | 'drum' | 'high' | 'low') {
  silenceExample()
  const c = ac()
  const output = c.createGain()
  output.connect(c.destination)
  example = output
  const note = (frequency: number, end: number, level: number, decay: number, delay=0) => {
    const o = c.createOscillator()
    const g = c.createGain()
    const t = c.currentTime + delay
    o.frequency.setValueAtTime(frequency, t)
    o.frequency.exponentialRampToValueAtTime(end, t + 0.09)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(level, t + 0.007)
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay)
    o.connect(g).connect(output)
    o.start(t)
    o.stop(t + decay + 0.02)
  }
  if (kind === 'drum') {
    for (const delay of [0,0.24]) {
      note(234,110,0.36,0.32,delay)
      note(431,197,0.19,0.2,delay)
      note(1110,365,0.06,0.063,delay)
    }
  } else if (kind === 'bell') {
    note(740,740,0.19,1.4)
    note(1481,1481,0.065,0.85)
    note(2079,2079,0.033,0.53)
  } else {
    const f = kind === 'high' ? 990 : 220
    note(f,f,kind === 'high' ? 0.14 : 0.25,1.13)
  }
}

// A very short crackle for the apple skin, followed by softer bursts
// as the teeth close. The bean stays quiet. No spoken sound effects.
let biteBuffer: AudioBuffer | undefined
function renderBite(c: AudioContext) {
  const rate = c.sampleRate
  const buffer = c.createBuffer(1, Math.ceil(rate * 0.4), rate)
  const samples = buffer.getChannelData(0)
  let seed = 911
  const random = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  const bursts = [[0.006,0.82,0.02],[0.034,0.58,0.05],[0.123,0.49,0.038],[0.165,0.37,0.05],[0.264,0.2,0.029]]
  for (const [start,level,spread] of bursts) {
    for (let i=0; i<85; i++) {
      const time = start+random()**1.65*spread*1.65
      const offset = Math.floor(time*rate)
      const volume = level * (0.25+random()) / 9
      const freq = 250 + 3400*random()**2.4
      const decay = 0.0008+0.0019*random()
      for (let j=0; j<rate*decay*6; j++) {
        const t = j/rate
        const body = Math.sin(2*Math.PI*freq*t)
        const snap = random()*2-1
        samples[offset+j] += volume*(0.69*body + 0.5*snap)*Math.exp(-t/decay)
      }
    }
  }
  return buffer
}

export function playAppleBite() {
  silenceExample()
  const c = ac()
  biteBuffer ??= renderBite(c)
  const sound = c.createBufferSource()
  sound.buffer = biteBuffer
  const output = c.createGain()
  output.gain.value = 0.7
  sound.connect(output).connect(c.destination)
  example = output
  sound.start()
}
