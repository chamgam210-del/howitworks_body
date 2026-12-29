const TAU = Math.PI * 2
const g = (p: number, c: number, w: number) => {
  let d = Math.abs(p - c)
  d = Math.min(d, 1 - d)
  return Math.exp(-(d * d) / (w * w))
}

export const life = {
  t: 0,
  greetAt: 0.28,
  reactAt: -10,
  breath: 0,
  flow: 0,
  beat: 0,
  atria: 0,
  vent: 0,
  blink: 0,
  excite: 0,
  breathT: 0,
  beatT: 0,
  nextBlink: 2,
  blinkT: -1,
  doubleBlink: false,
  teachingBlink: false,
  gaze: [0, 0] as [number, number],
  gazeGoal: [0, 0] as [number, number],
  nextGaze: 3,
  bounce: 0,
  flex: 0,
  bladder: 0,
  bladderT: 0,
  chew: 0,
  chewT: 0,
  soundRipple: 0,
}

/** Deliberately linger with the lids shut so a child can see the blink. */
export function triggerTeachBlink() {
  life.blinkT = 0
  life.teachingBlink = true
  life.doubleBlink = false
  life.nextBlink = 0
}

// A quick squint and grin in response to a tap on the cheek.
export function delight() {
  const t = life.t - life.reactAt
  return t >= 1.2 ? 0 : Math.sin(Math.PI * Math.pow(t / 1.2, 0.6))
}

export function updateLife(dt: number, excited: boolean) {
  const fr = (globalThis as any).__freeze
  if (fr) {
    Object.assign(life, fr)
    return
  }
  life.t += dt
  life.excite += ((excited ? 1 : 0) - life.excite) * (1 - Math.exp(-dt * 1.5))
  const e = life.excite

  const breathPeriod = 4.2 / (1 + e * 1.6)
  life.breathT += dt / breathPeriod
  const bp = life.breathT * TAU
  life.breath = 0.5 - 0.5 * Math.cos(bp)
  life.flow = (Math.PI / breathPeriod) * Math.sin(bp)

  const beatPeriod = 0.85 / (1 + e * 1.1)
  life.beatT += dt / beatPeriod
  const p = life.beatT % 1
  life.atria = g(p, 0.02, 0.048)
  life.vent = g(p, 0.14, 0.05)
  life.beat = Math.min(1, life.vent + 0.6 * g(p, 0.38, 0.04))

  life.nextBlink -= dt
  if (life.nextBlink <= 0 && life.blinkT < 0) {
    life.blinkT = 0
    life.doubleBlink = Math.random() < 0.25
  }
  if (life.blinkT >= 0) {
    life.blinkT += Math.min(dt, 0.105) / (life.teachingBlink ? 0.72 : 0.27)
    const close = life.teachingBlink ? 0.26 : 0.35
    const open = life.teachingBlink ? 0.63 : 0.47
    const p = life.blinkT
    const a = Math.max(0, Math.min(1, p < close ? p / close : (1 - p) / (1 - open)))
    life.blink = a * a * (3 - 2 * a)
    if (life.blinkT >= 1) {
      life.teachingBlink = false
      life.blinkT = -1
      life.blink = 0
      life.nextBlink = life.doubleBlink ? 0.12 : 2.5 + Math.random() * 3
      life.doubleBlink = false
    }
  }

  life.nextGaze -= dt
  if (life.nextGaze <= 0) {
    const center = Math.abs(life.gazeGoal[0]) > 0.04
    life.nextGaze = center ? 1.5 + Math.random() : 0.6 + Math.random() * 0.5
    life.gazeGoal = center ? [0, 0] : [(Math.random() > 0.5 ? 1 : -1) * (0.14 + 0.1 * Math.random()), (Math.random() - 0.5) * 0.3]
  }
  const k = 1 - Math.exp(-dt * 10)
  life.gaze[0] += (life.gazeGoal[0] - life.gaze[0]) * k
  life.gaze[1] += (life.gazeGoal[1] - life.gaze[1]) * k
  life.bounce = e * Math.abs(Math.sin(life.t * 5.2))

  const bladderPeriod = 9 / (1 + e * 0.35)
  life.bladderT += dt / bladderPeriod
  const bt = life.bladderT % 1
  life.bladder = bt < 0.55 ? bt / 0.55 : Math.max(0, 1 - (bt - 0.55) / 0.45)

  const chewPeriod = 1.8 / (1 + e * 0.5)
  life.chewT += dt / chewPeriod
  life.chew = 0.5 - 0.5 * Math.cos((life.chewT % 1) * TAU)

  life.soundRipple = 0.35 + 0.35 * Math.sin(life.t * 8.5) * Math.sin(life.t * 3.1)
}
