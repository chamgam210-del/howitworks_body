import { create } from 'zustand'
import { PARTS, tourPeelDepth, shouldChestCoach, exploredHead } from './data'
import { world } from './materials'
import { life, triggerTeachBlink } from './life'

export type Part = 'body' | 'arm' | 'eye' | 'ears' | 'mouth' | 'skin' | 'heart' | 'blood' | 'lungs' | 'brain' | 'nerves' | 'hormones' | 'muscles' | 'tummy' | 'bones' | 'kidneys'

export type FeedFood = 'apple' | 'milk' | 'bean'

export const FEED_FOODS: Record<FeedFood, { emoji: string; name: string; color: string; poop: string; speed: number; burp: boolean }> = {
  apple: { emoji: '🍎', name: 'Apple', color: '#ff922b', poop: '#a8793a', speed: 0.28, burp: false },
  milk: { emoji: '🥛', name: 'Milk', color: '#fff4e6', poop: '#c2a878', speed: 0.34, burp: false },
  bean: { emoji: '🫘', name: 'Bean', color: '#8b5a2b', poop: '#6b4423', speed: 0.22, burp: true },
}

export const TOUR: Part[] = ['heart', 'blood', 'lungs', 'brain', 'nerves', 'eye', 'ears', 'mouth', 'arm', 'muscles', 'bones', 'tummy', 'kidneys', 'hormones', 'skin']

const HEAD_FEATURE: Part[] = ['eye', 'ears', 'mouth']

export type TourKind =
  | 'feed'
  | 'jump'
  | 'rest'
  | 'compare'
  | 'spark'
  | 'breathe'
  | 'hear'
  | 'light'
  | 'tickle'
  | 'smell'
  | 'sip'
  | 'booboo'
  | 'hot'
  | 'cold'

type TrailKey =
  | 'swallowTrail'
  | 'jumpTrail'
  | 'restTrail'
  | 'compareTrail'
  | 'sparkTrail'
  | 'breatheTrail'
  | 'hearTrail'
  | 'lightTrail'
  | 'tickleTrail'
  | 'smellTrail'
  | 'sipTrail'
  | 'boobooTrail'
  | 'hotTrail'
  | 'coldTrail'


function pushTourHistory(kind: TourKind, hist: TourKind[]): TourKind[] {
  return [kind, ...hist.filter((k) => k !== kind)].slice(0, 3)
}

function clearOtherTrails(active: Partial<Record<TrailKey, number>>) {
  return {
    swallowTrail: 0,
    jumpTrail: 0,
    restTrail: 0,
    compareTrail: 0,
    sparkTrail: 0,
    breatheTrail: 0,
    hearTrail: 0,
    lightTrail: 0,
    tickleTrail: 0,
    smellTrail: 0,
    sipTrail: 0,
    boobooTrail: 0,
    hotTrail: 0,
    coldTrail: 0,
    ...active,
  }
}

function trailsActive(s: {
  swallowTrail: number
  jumpTrail: number
  restTrail: number
  compareTrail: number
  sparkTrail: number
  breatheTrail: number
  hearTrail: number
  lightTrail: number
  tickleTrail: number
  smellTrail: number
  sipTrail: number
  boobooTrail: number
  hotTrail: number
  coldTrail: number
}) {
  return (
    s.swallowTrail > 0 ||
    s.jumpTrail > 0 ||
    s.restTrail > 0 ||
    s.compareTrail > 0 ||
    s.sparkTrail > 0 ||
    s.breatheTrail > 0 ||
    s.hearTrail > 0 ||
    s.lightTrail > 0 ||
    s.tickleTrail > 0 ||
    s.smellTrail > 0 ||
    s.sipTrail > 0 ||
    s.boobooTrail > 0 ||
    s.hotTrail > 0 ||
    s.coldTrail > 0
  )
}

const SPARK_SEEN_KEY = 'milo-spark-hl'

const FAV_KEY = 'milo-favorite-part'
const JUMP_SEEN_KEY = 'milo-seen-jump'
const REST_SEEN_KEY = 'milo-seen-rest'
const ASK_GROWNUP_KEY = 'milo-ask-grownup-dismissed'

function readFav(): Part | null {
  try {
    const v = localStorage.getItem(FAV_KEY)
    if (v && PARTS[v as Part]) return v as Part
  } catch {
    /* ignore */
  }
  return null
}

function writeFav(p: Part | null) {
  try {
    if (p) localStorage.setItem(FAV_KEY, p)
    else localStorage.removeItem(FAV_KEY)
  } catch {
    /* ignore */
  }
}

function readFlag(key: string) {
  try {
    return localStorage.getItem(key) === '1'
  } catch {
    return false
  }
}

function writeFlag(key: string, on: boolean) {
  try {
    if (on) localStorage.setItem(key, '1')
    else localStorage.removeItem(key)
  } catch {
    /* ignore */
  }
}

interface State {
  welcome: boolean
  startPlay: () => void
  /** Ease camera to face until a head feature opens. */
  faceIntro: boolean
  /** Dim trunk/arm pins; run one-time icon pulse sequence. */
  headCoach: boolean
  chestCoach: boolean
  armFlexPing: 'biceps' | 'triceps' | null
  swallowTrail: number
  jumpTrail: number
  restTrail: number
  compareTrail: number
  sparkTrail: number
  breatheTrail: number
  hearTrail: number
  lightTrail: number
  tickleTrail: number
  smellTrail: number
  sipTrail: number
  boobooTrail: number
  hotTrail: number
  coldTrail: number
  feedFood: FeedFood
  lastTour: TourKind | null
  /** R19: last 3 tours for Tours hub stamp strip. */
  tourHistory: TourKind[]
  /** Full-day playlist: non-null while Combo runs; queue holds upcoming legs. */
  playlist: { queue: TourKind[]; done: number; total: number } | null
  startFullDayTour: () => void
  stopPlaylist: () => void
  /** Mild cartoon warm after Booboo/Hot (decays in Scene). */
  feverWarm: number
  startFeverHelper: () => void
  /** Mild cartoon arm pebbles after Cold (decays in Scene). */
  goosebump: number
  startGoosebumpHelper: () => void
  /** Last tour that focused each part — stamp long-press replay. */
  lastTourByPart: Partial<Record<Part, TourKind>>
  replayTourKind: (kind: TourKind) => void
  replayTourForPart: (p: Part) => boolean
  /** Short coach bubble beside Jump / Tours / Feed (auto-fades in UI). */
  actionCoach: { near: 'jump' | 'tours' | 'feed'; text: string; key: number } | null
  setActionCoach: (near: 'jump' | 'tours' | 'feed', text: string) => void
  clearActionCoach: () => void
  /** Feeds completed this session — soft full-tummy pause after 3. */
  feedCount: number
  tummyFull: boolean
  noteFeedDone: () => void
  clearTummyFull: () => void
  /** R20 soft: optional ask-a-grown-up line after first Feed/Rest (dismiss forever OK). */
  askGrownUp: string | null
  dismissAskGrownUp: () => void
  maybeAskGrownUp: (kind: 'feed' | 'rest') => void
  /** Heart+Lungs both visited → pulse↔breath spark unlock. */
  sparkReady: boolean
  sparkPlayed: boolean
  startHeartLungSpark: () => void
  favoritePart: Part | null
  setFavoritePart: (p: Part | null) => void
  toggleFavoritePart: (p: Part) => void
  goFavorite: () => void
  seenJump: boolean
  seenRest: boolean
  markJumpSeen: () => void
  markRestSeen: () => void
  startFeed: (food?: FeedFood, opts?: { keepPlaylist?: boolean }) => void
  startJumpTour: () => void
  startRestTour: () => void
  startCompareTour: () => void
  startBreatheTour: () => void
  startHearTour: () => void
  startLightTour: () => void
  startTickleTour: () => void
  startSmellTour: () => void
  startSipTour: (opts?: { keepPlaylist?: boolean }) => void
  startBoobooTour: () => void
  startHotTour: () => void
  startColdTour: () => void
  replayLastTour: () => void
  pingArmFlex: (which: 'biceps' | 'triceps') => void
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
  /** Outside pin text labels (default off — emoji pins). */
  showLabels: boolean
  toggleLabels: () => void
  reducedMotion: boolean
  toggleReducedMotion: () => void
  /** Deeper = full + HS deep facts; Kid (default) = short layer briefs. */
  deepCopy: boolean
  toggleDeepCopy: () => void
  /** Feed burp/toot comedy (default on). Off = calm eat→digest→poop only. */
  sillyGuts: boolean
  toggleSillyGuts: () => void
  /** Soft sparkle on first visit to a major part (R18). */
  celebrate: boolean
  toggleCelebrate: () => void
  celebrateBurst: Part | null
  clearCelebrateBurst: () => void
  flipSide: () => void
  focusPart: (p: Part, side?: 1 | -1) => void
  peekHead: () => void
  setSub: (s: string | null) => void
  back: () => void
  toggleInside: () => void
  toggleExcite: () => void
  setReading: (r: boolean) => void
}

export const useStore = create<State>((set, get) => ({
  welcome: location.search.includes('welcome=1'),
  startPlay: () =>
    set({
      welcome: false,
      faceIntro: false,
      headCoach: false,
      part: 'body',
      sub: null,
      inside: false,
      peelTarget: 0,
      handoff: null,
    }),
  faceIntro: false,
  headCoach: false,
  chestCoach: false,
  armFlexPing: null,
  swallowTrail: 0,
  jumpTrail: 0,
  restTrail: 0,
  compareTrail: 0,
  sparkTrail: 0,
  breatheTrail: 0,
  hearTrail: 0,
  lightTrail: 0,
  tickleTrail: 0,
  smellTrail: 0,
  sipTrail: 0,
  boobooTrail: 0,
  hotTrail: 0,
  coldTrail: 0,
  feedFood: 'apple',
  lastTour: null,
  tourHistory: [],
  playlist: null,
  feverWarm: 0,
  goosebump: 0,
  lastTourByPart: {},
  actionCoach: null,
  feedCount: 0,
  tummyFull: false,
  sparkReady: false,
  sparkPlayed: readFlag(SPARK_SEEN_KEY),
  favoritePart: readFav(),
  startHeartLungSpark: () => {
    writeFlag(SPARK_SEEN_KEY, true)
    set({
      ...clearOtherTrails({ sparkTrail: 0.02 }),
      lastTour: 'spark',
      tourHistory: pushTourHistory('spark', get().tourHistory),
      playlist: null,
      sparkReady: true,
      sparkPlayed: true,
      part: 'body',
      sub: null,
      inside: false,
      peelTarget: 0.28,
      excite: false,
      handoff: null,
      headCoach: false,
      faceIntro: false,
      chestCoach: false,
    })
  },
  setFavoritePart: (p) => {
    writeFav(p)
    set({ favoritePart: p, handoff: p ? `⭐ Favorite: ${PARTS[p].title} — tap ⭐ to return.` : null })
  },
  toggleFavoritePart: (p) => {
    const cur = get().favoritePart
    get().setFavoritePart(cur === p ? null : p)
  },
  goFavorite: () => {
    const p = get().favoritePart
    if (!p) return
    get().focusPart(p)
  },
  setActionCoach: (near, text) => {
    set({ actionCoach: { near, text, key: Date.now() } })
  },
  clearActionCoach: () => set({ actionCoach: null }),
  askGrownUp: null,
  dismissAskGrownUp: () => {
    writeFlag(ASK_GROWNUP_KEY, true)
    set({ askGrownUp: null })
  },
  maybeAskGrownUp: (kind) => {
    if (readFlag(ASK_GROWNUP_KEY)) return
    if (get().askGrownUp) return
    set({
      askGrownUp:
        kind === 'feed'
          ? 'Ask a grown-up: where does food go next?'
          : 'Ask a grown-up: how does Rest feel vs Jump?',
    })
  },
  noteFeedDone: () => {
    const n = get().feedCount + 1
    if (n >= 3) {
      set({
        feedCount: n,
        tummyFull: true,
        handoff: '🟠 Soft full tummy — cozy pause. Sip is still OK anytime!',
      })
      window.setTimeout(() => {
        if (useStore.getState().tummyFull) get().clearTummyFull()
      }, 45000)
    } else {
      set({ feedCount: n })
    }
    if (n === 1) get().maybeAskGrownUp('feed')
  },
  clearTummyFull: () => set({ tummyFull: false, feedCount: 0 }),
  startFullDayTour: () => {
    if (get().tummyFull) {
      get().setActionCoach('feed', 'Tummy full — Sip only for now')
      get().startSipTour()
      set({ handoff: '🥤 Tummy feels full — sipping is perfect!' })
      return
    }
    const f = FEED_FOODS.apple
    set({
      ...clearOtherTrails({ swallowTrail: 0.02 }),
      feedFood: 'apple',
      playlist: { queue: ['sip'], done: 0, total: 2 },
      lastTour: 'feed',
      tourHistory: pushTourHistory('feed', get().tourHistory),
      part: 'body',
      sub: null,
      inside: false,
      peelTarget: 0.18,
      excite: false,
      handoff: `${f.emoji} Full day — Feed, then Sip. Stop anytime.`,
      headCoach: false,
      faceIntro: false,
      chestCoach: false,
    })
    life.chewT = 0
    get().setActionCoach('tours', 'Full day: eat trip, then drink')
  },
  stopPlaylist: () => {
    set({
      ...clearOtherTrails({}),
      playlist: null,
      feverWarm: 0,
      goosebump: 0,
      excite: false,
      handoff: '⏹ Tours stopped — pick another anytime.',
    })
  },
  startFeverHelper: () => {
    get().focusPart('skin')
    get().setSub('defense')
    set({
      feverWarm: 1,
      inside: true,
      peelTarget: Math.max(get().peelTarget, 0.88),
      // Kid-friendly only — never clinical fever framing.
      handoff: '🧡 Soft warm glow — skin helpers give a gentle hug. Heart ticks a little faster, still cozy.',
    })
  },
  startGoosebumpHelper: () => {
    get().focusPart('skin')
    get().setSub('touch')
    set({
      goosebump: 1,
      inside: false,
      peelTarget: 0.22,
      handoff: '🧊 Tiny goosebumps — soft pebbles on the arms after cold!',
    })
  },
  replayTourKind: (kind) => {
    const st = get()
    switch (kind) {
      case 'feed':
        st.startFeed(st.feedFood)
        break
      case 'jump':
        st.startJumpTour()
        break
      case 'rest':
        st.startRestTour()
        break
      case 'compare':
        st.startCompareTour()
        break
      case 'spark':
        st.startHeartLungSpark()
        break
      case 'breathe':
        st.startBreatheTour()
        break
      case 'hear':
        st.startHearTour()
        break
      case 'light':
        st.startLightTour()
        break
      case 'tickle':
        st.startTickleTour()
        break
      case 'smell':
        st.startSmellTour()
        break
      case 'sip':
        st.startSipTour()
        break
      case 'booboo':
        st.startBoobooTour()
        break
      case 'hot':
        st.startHotTour()
        break
      case 'cold':
        st.startColdTour()
        break
    }
  },
  replayTourForPart: (p) => {
    const kind = get().lastTourByPart[p]
    if (!kind) return false
    get().replayTourKind(kind)
    set({
      handoff: `🔁 Replay — last tour that touched ${PARTS[p].title}.`,
    })
    return true
  },
  seenJump: readFlag(JUMP_SEEN_KEY),
  seenRest: readFlag(REST_SEEN_KEY),
  markJumpSeen: () => {
    writeFlag(JUMP_SEEN_KEY, true)
    set({ seenJump: true })
  },
  markRestSeen: () => {
    const first = !get().seenRest
    writeFlag(REST_SEEN_KEY, true)
    set({ seenRest: true })
    if (first) get().maybeAskGrownUp('rest')
  },
  pingArmFlex: (which) => {
    set({ armFlexPing: which })
    window.setTimeout(() => {
      if (useStore.getState().armFlexPing === which) set({ armFlexPing: null })
    }, 2200)
  },
  startFeed: (food = 'apple', opts) => {
    if (get().tummyFull && !opts?.keepPlaylist) {
      set({
        handoff: '🟠 Tummy feels full — cozy pause. Try Sip, or wait a bit!',
      })
      get().setActionCoach('feed', 'Full tummy — Sip is OK')
      return
    }
    const f = FEED_FOODS[food] ?? FEED_FOODS.apple
    set({
      ...clearOtherTrails({ swallowTrail: 0.02 }),
      feedFood: food,
      lastTour: 'feed',
      tourHistory: pushTourHistory('feed', get().tourHistory),
      playlist: opts?.keepPlaylist ? get().playlist : null,
      part: 'body',
      sub: null,
      inside: false,
      peelTarget: 0.18,
      excite: false,
      handoff: `${f.emoji} ${f.name} — chew → digest → out!`,
      headCoach: false,
      faceIntro: false,
      chestCoach: false,
    })
    life.chewT = 0
    get().setActionCoach('feed', `${f.emoji} Watch the tummy trip`)
  },
  startJumpTour: () => {
    set({
      ...clearOtherTrails({ jumpTrail: 0.02 }),
      lastTour: 'jump',
      tourHistory: pushTourHistory('jump', get().tourHistory),
      playlist: null,
      part: 'body',
      sub: null,
      inside: false,
      peelTarget: 0.22,
      excite: true,
      handoff: '🏃 Legs → muscles → heart → lungs!',
      headCoach: false,
      faceIntro: false,
      chestCoach: false,
    })
    get().setActionCoach('jump', 'Heart & lungs speed up!')
  },
  startRestTour: () => {
    set({
      ...clearOtherTrails({ restTrail: 0.02 }),
      lastTour: 'rest',
      tourHistory: pushTourHistory('rest', get().tourHistory),
      playlist: null,
      part: 'body',
      sub: null,
      inside: false,
      peelTarget: 0.22,
      excite: false,
      handoff: '😴 Heart → lungs settle — calm vs Jump!',
      headCoach: false,
      faceIntro: false,
      chestCoach: false,
      tummyFull: false,
      feedCount: 0,
    })
  },
  startCompareTour: () => {
    set({
      ...clearOtherTrails({ compareTrail: 0.02 }),
      lastTour: 'compare',
      tourHistory: pushTourHistory('compare', get().tourHistory),
      playlist: null,
      part: 'body',
      sub: null,
      inside: false,
      peelTarget: 0.25,
      excite: true,
      handoff: '⚖️ Fast Jump beat → then calm Rest!',
      headCoach: false,
      faceIntro: false,
      chestCoach: false,
    })
  },
  startBreatheTour: () => {
    set({
      ...clearOtherTrails({ breatheTrail: 0.02 }),
      lastTour: 'breathe',
      tourHistory: pushTourHistory('breathe', get().tourHistory),
      playlist: null,
      part: 'body',
      sub: null,
      inside: false,
      peelTarget: 0.2,
      excite: false,
      handoff: '🫁 Nose → airways → sacs ↔ heart!',
      headCoach: false,
      faceIntro: false,
      chestCoach: false,
    })
  },
  startHearTour: () => {
    set({
      ...clearOtherTrails({ hearTrail: 0.02 }),
      lastTour: 'hear',
      tourHistory: pushTourHistory('hear', get().tourHistory),
      playlist: null,
      sound: true,
      part: 'body',
      sub: null,
      inside: false,
      peelTarget: 0.2,
      excite: false,
      handoff: '👂 Drum → bones → cochlea → brain!',
      headCoach: false,
      faceIntro: false,
      chestCoach: false,
    })
  },
  startLightTour: () => {
    set({
      ...clearOtherTrails({ lightTrail: 0.02 }),
      lastTour: 'light',
      tourHistory: pushTourHistory('light', get().tourHistory),
      playlist: null,
      flash: true,
      part: 'body',
      sub: null,
      inside: false,
      peelTarget: 0.2,
      excite: false,
      handoff: '🔦 Cornea → pupil → lens → retina!',
      headCoach: false,
      faceIntro: false,
      chestCoach: false,
    })
  },
  startTickleTour: () => {
    set({
      ...clearOtherTrails({ tickleTrail: 0.02 }),
      lastTour: 'tickle',
      tourHistory: pushTourHistory('tickle', get().tourHistory),
      playlist: null,
      part: 'body',
      sub: null,
      inside: false,
      peelTarget: 0.25,
      excite: false,
      handoff: '🤭 Tickle → nerve zap → brain!',
      headCoach: false,
      faceIntro: false,
      chestCoach: false,
    })
  },
  startSmellTour: () => {
    set({
      ...clearOtherTrails({ smellTrail: 0.02 }),
      lastTour: 'smell',
      tourHistory: pushTourHistory('smell', get().tourHistory),
      playlist: null,
      part: 'body',
      sub: null,
      inside: false,
      peelTarget: 0.22,
      excite: false,
      handoff: '👃 Sniff → nose → bulb → memory!',
      headCoach: false,
      faceIntro: false,
      chestCoach: false,
    })
  },
  startSipTour: (opts) => {
    set({
      ...clearOtherTrails({ sipTrail: 0.02 }),
      lastTour: 'sip',
      tourHistory: pushTourHistory('sip', get().tourHistory),
      playlist: opts?.keepPlaylist ? get().playlist : null,
      part: 'body',
      sub: null,
      inside: false,
      peelTarget: 0.2,
      excite: false,
      handoff: '🥤 Sip → blood → kidneys → out!',
      headCoach: false,
      faceIntro: false,
      chestCoach: false,
      // Sip always welcome — clears soft full-tummy pause.
      tummyFull: false,
      feedCount: get().tummyFull ? 0 : get().feedCount,
    })
  },
  startBoobooTour: () => {
    set({
      ...clearOtherTrails({ boobooTrail: 0.02 }),
      lastTour: 'booboo',
      tourHistory: pushTourHistory('booboo', get().tourHistory),
      playlist: null,
      part: 'body',
      sub: null,
      inside: false,
      peelTarget: 0.28,
      excite: false,
      handoff: '🩹 Booboo → platelets → scab seal!',
      headCoach: false,
      faceIntro: false,
      chestCoach: false,
    })
  },
  startHotTour: () => {
    set({
      ...clearOtherTrails({ hotTrail: 0.02 }),
      lastTour: 'hot',
      tourHistory: pushTourHistory('hot', get().tourHistory),
      playlist: null,
      part: 'body',
      sub: null,
      inside: false,
      peelTarget: 0.26,
      excite: false,
      handoff: '🔥 Hot flush → nerve → brain thermostat!',
      headCoach: false,
      faceIntro: false,
      chestCoach: false,
    })
  },
  startColdTour: () => {
    set({
      ...clearOtherTrails({ coldTrail: 0.02 }),
      lastTour: 'cold',
      tourHistory: pushTourHistory('cold', get().tourHistory),
      playlist: null,
      part: 'body',
      sub: null,
      inside: false,
      peelTarget: 0.26,
      excite: false,
      handoff: '❄️ Cold chill → nerve → brain thermostat!',
      headCoach: false,
      faceIntro: false,
      chestCoach: false,
    })
  },
  replayLastTour: () => {
    const { lastTour } = get()
    if (!lastTour) return
    get().replayTourKind(lastTour)
  },
  showLabels: false,
  toggleLabels: () => set((s) => ({ showLabels: !s.showLabels })),
  reducedMotion:
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  toggleReducedMotion: () => set((s) => ({ reducedMotion: !s.reducedMotion })),
  deepCopy: false,
  toggleDeepCopy: () => set((s) => ({ deepCopy: !s.deepCopy })),
  sillyGuts: true,
  toggleSillyGuts: () => set((s) => ({ sillyGuts: !s.sillyGuts })),
  celebrate: true,
  toggleCelebrate: () => set((s) => ({ celebrate: !s.celebrate })),
  celebrateBurst: null,
  clearCelebrateBurst: () => set({ celebrateBurst: null }),
  flipSide: () => set((s) => ({ side: s.side === 1 ? -1 : 1 })),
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
  peekHead: () =>
    set({
      part: 'body',
      sub: null,
      inside: true,
      peelTarget: 0.46,
      peeked: true,
      faceIntro: false,
      handoff: 'Tap 👁 eyes, 👂 ears, or 👃 nose — zoom goes deeper.',
    }),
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
      set({
        part,
        sub: null,
        side: side ?? get().side,
        ending: done ? true : ending,
        handoff,
        chestCoach: shouldChestCoach(visited, get().headCoach),
      })
    } else {
      const first = !visited.includes(part)
      const tourIdx = TOUR.indexOf(part)
      const handoff =
        part === 'eye' && first
          ? '👁 Tap a chip to zoom into cornea, lens, and more.'
          : part === 'ears' && first
            ? '👂 Open a chip — peel goes deeper for inner ear detail.'
            : part === 'mouth' && first
              ? '👄 Pick teeth, tongue, or chewing — zoom follows.'
              : part === 'lungs' && first
                ? '👃 Nose layer first — each chip zooms deeper (turbinates → sinuses → airways).'
                : part === 'tummy' && first
                  ? '🍎 Stomach layer first — chips march through gut and liver.'
                  : part === 'kidneys' && first
                    ? '💧 Filter layer first — peel deepens toward bladder and out.'
                    : first
                      ? `${tourIdx === 0 ? 'Great start — ' : 'Nice! '}Explore ${PARTS[part].title}. ${PARTS[part].emoji}`
                      : null
      const openedHead = HEAD_FEATURE.includes(part)
      const nextVisited = visited.includes(part) ? visited : [...visited, part]
      const nextHeadCoach = openedHead ? false : get().headCoach
      const sniffHeadOpen = part === 'lungs'
      const chestCoach = shouldChestCoach(nextVisited, nextHeadCoach) && !sniffHeadOpen
      const openedChest = part === 'heart' || part === 'lungs'
      const sparkReady =
        nextVisited.includes('heart') && nextVisited.includes('lungs')
      const sparkJustReady = sparkReady && !get().sparkReady
      const layeredFirst: Partial<Record<Part, string>> = {
        lungs: 'smell',
        tummy: 'stomach',
        kidneys: 'filter',
      }
      const peelSub =
        part === 'arm' && first ? 'muscles' : first && layeredFirst[part] ? layeredFirst[part]! : null
      const peelTarget = tourPeelDepth(part, peelSub)
      const cur = get()
      const tourStamp =
        cur.lastTour && trailsActive(cur)
          ? { lastTourByPart: { ...cur.lastTourByPart, [part]: cur.lastTour } }
          : {}
      if (part === 'eye' && first) {
        triggerTeachBlink()
      }
      set({
        part,
        sub: peelSub,
        side: side ?? (part === 'arm' ? 1 : get().side),
        inside: true,
        peelTarget,
        visited: nextVisited,
        sparkReady,
        // R18: soft celebrate on first major-part visit (no scores).
        celebrateBurst: first && get().celebrate ? part : get().celebrateBurst,
        handoff:
          part === 'arm' && first
            ? null
            : part === 'eye' && first
              ? '👁 Lid tug — blink washes the eye!'
            : (part === 'lungs' || part === 'tummy' || part === 'kidneys') && first
              ? handoff
              : part === 'heart' && first && chestCoach
                ? '❤️ Jump! to feel the beat.'
                : part === 'lungs' && first && chestCoach
                  ? '🫁 Jump! to feel breath swell.'
                  : handoff,
        peeked: true,
        faceIntro: openedHead || sniffHeadOpen ? false : get().faceIntro,
        headCoach: openedHead || sniffHeadOpen ? false : nextHeadCoach,
        chestCoach: openedChest ? false : chestCoach,
        ...tourStamp,
      })
      // R17: first time both Heart+Lungs visited → auto pulse↔breath tour beat (visual, not a paragraph).
      if (sparkJustReady && !get().sparkPlayed && !trailsActive(get())) {
        window.setTimeout(() => {
          const s = useStore.getState()
          if (s.sparkReady && !s.sparkPlayed && !trailsActive(s)) s.startHeartLungSpark()
        }, 700)
      }
    }
  },
  setSub: (sub) => {
    const common: Record<string, string> = {
      cornea: 'Light bends here — open Lens next.',
      pupil: 'Iris opens and closes — try Flashlight.',
      lens: 'Focuses the picture — Flashlight flattens it.',
      nephron: '🔬 Nephrons are tiny filter coils — peek inside kidneys to see the glomerulus glow.',
      hemispheres: '🌓 Pink and blue halves are our cartoon split — real brains are diverse; watch them glow when this chip is open.',
      cerebellum: '🎳 Purple ear-loop preview — open Ears → Semicircular canals in sync.',
      retina: '↩️ HUD **ray trace out** — gold bounce to Eye → Cornea dome.',
      melanin: '☀️ HUD **vitamin trail** — dual arcs to Hormones → Thyroid butterfly.',
    }
    const byPart: Record<string, Record<string, string>> = {
      tummy: {
        gut: '🔄 Intestine layer — absorbs fuel; **waste return** arcs to Blood → Capillaries.',
        stomach: '🍊 Acid churn layer — bolus mixer + yellow **Bile** preview.',
        bile: '🍋 HUD **emulsify team** — Pancreas puff **enzyme meet** at duodenum.',
        pancreas: '⚗️ Gold insulin wave to Muscles → Smooth **post-meal wave**.',
        liver: '🫀 Bile factory — open Bile to see yellow drips from the gallbladder.',
      },
      brain: {
        balance: '⚖️ Canal wobble + **Cerebellum** chip — purple bridge from Ears → Semicircular canals.',
        memory: '🧠 Gold sight arc splits Brain → Two halves pink/blue — Eye → Retina steady.',
        cerebellum: '🤸 Purple **canal coach** zips from Ears → Semicircular canals.',
        hemispheres: '🌓 Yellow stem from Ears → Cochlea forks pink/blue — Retina arc too.',
        zaps: '⚡ Matched spark trains on Brain → Two halves — Nerves → Action potentials stem too.',
      },
      hormones: {
        pituitary: '🎛️ HUD **calm · feedback** with Stress chip — ADH zips to kidneys.',
        messengers: '💌 HUD puff **broadcast** — Hormones → Thyroid throttle zips too.',
        adrenal: '🔥 Jump! — cyan airway streaks widen bronchi; Lungs → Airways preview.',
        stress: '🔥 Sprint vs Pituitary **calm · feedback** when Rest — pupil dilates.',
        thyroid: '🦋 Metabolic HUD tint — Heart → Two loops + Blood → Cells factory rhythm.',
      },
      nerves: {
        myelin: '🧈 White rings — Bones → Spine vertebrae glow shares yellow zips.',
        spinal: '🪜 Reflex arc shares canal — Bones → Spine vertebrae glow.',
        reflex: '🦵 Blink arc on Eye → Pupil — HUD **reflex zip** on Jump!.',
        signals: '⚡ Brain → Neurons adds stem zips down the cord — Heart → Pacemaker too.',
      },
      arm: {
        muscles: 'Bend the elbow — watch biceps bunch.',
        blood: 'Red in, blue out. Jump! speeds the loop.',
        nerves: 'Yellow signals race to the muscle. Jump! for reflex.',
        bones: 'Gold hinge where upper and forearm bones meet.',
      },
      heart: {
        pacemaker: '💛 Gold zips reach Ventricles — Ears → Eardrum wiggles same beat, Sounds off.',
        ventricles: '💪 Pacemaker spark lands on walls; Blood → Arteries surges each squeeze.',
        atria: '🫁 HUD **air meets heart** — Lungs → Airways cyan on inhale return.',
        valves: '🚪 Dub flaps bridge Heart → Two loops blue pulmonary leg on inhale.',
        vessels: '🔴 Aortic pulses link Blood → Arteries — same red highway leaving the heart.',
        circulation: '🔁 Two-loop HUD + thyroid metabolic tint — ribs widen air path.',
      },
      blood: {
        lymph: '🛡️ **Node loop** with Platelets + Skin → Immune patrol steady.',
        capillaries: '🕸️ Red **mesh leg** from Blood → Arteries + gut waste return.',
        arteries: '🕸️ HUD puff **mesh leg** into capillary coil.',
        platelets: '🛡️ HUD **steady patrol** — Lymph **node loop** without Jump!.',
        cells: '💌 HUD puff **marrow factory** — Jump! **factory surge** with Marrow chip.',
        veins: '⬅️ Blue reclaim meets Kidneys → Nephron / Filtration capillary mesh.',
        pulmonary: '🫁 Pink return + HUD **two loops** puff with Heart → Two loops.',
      },
      ears: {
        drum: 'Eardrum wiggles with your heartbeat.',
        cochlea: 'Spiral for hearing — Sounds on for live map.',
        balance: 'Fluid loops sense spinning.',
        brain: 'Nerve pathway toward the brain stem.',
      },
      lungs: {
        smell: '👃 Sniff layer — open Nares or Turbinates to zoom deeper.',
        nares: '👃 Nostril openings — air enters here before turbinates warm it.',
        turbinates: '🌀 Scroll shelves warm air — Sinuses are the cave layer next.',
        sinuses: '🫧 Skull air pockets — try Ethmoid, Frontal, or Maxillary chips.',
        ethmoid: '🐝 Honeycomb between the eyes — shares pressure with **sinus haze**.',
        frontal: '🧊 Forehead vaults warm breath — Frontal grows through the teen years.',
        maxillary: '😷 Cheek caves above teeth — feel pressure when you dive or fly.',
        sphenoid: '🦋 Deep skull cave near pituitary — rare but serious when infected.',
        septum: '📏 Midline wall — Vomer bone anchors the keel below.',
        vomer: '📐 Keel bone under the septum — trauma can bruise both.',
        cribriform: '🕳️ Scent sieve to the brain — olfactory nerves poke through.',
        olfactorytract: '👃 Scent highway to memory — smell skips the usual relay.',
        airways: '↑ Inhale puff **cage breeze** with Bones → Rib cage.',
        larynx: '🎤 Voice box above the trachea — Epiglottis guards swallow.',
        sacs: '🫧 Steady O₂ wall motes + Blood → Lung loop ring — Jump! races both.',
        diaphragm: '⬇️ Pink belly+dome pulses lock to breath — Muscles → Smooth syncs without Jump!.',
      },
      kidneys: {
        adh: '🏜️ HUD **conserve** / **hold** + heart ring — Bladder % dims while reclaiming.',
        nephron: '🔬 Blue tubule reclaim + heart HUD ring — pair Kidneys → ADH & water.',
        filter: '🔬 First filter layer — open Nephron for the tubule coil.',
        bladder: '🎈 HUD puff **% full** — ADH & water tells you **hold** when swollen.',
        out: '🚽 Drain pairs Skin → Sweat **water budget** vs ADH conserve.',
      },
      muscles: {
        smooth: '🌊 HUD **post-meal wave** after Tummy → Pancreas insulin zips.',
        cardiac: '❤️ Hormones → Stress Jump! — red surge matches ventricle squeeze.',
        skeletal: '🦴 Lever tissue — open Arm → Bones and bend to see biceps/triceps glow with the hinge.',
      },
      mouth: {
        chew: '🍊 Orange bolus chains into green peristalsis on Tummy → Intestines.',
        teeth: '🦷 Enamel amber zips to Blood → Platelets — guard the gum line.',
        saliva: '💧 HUD **dry · conserve** pairs Kidneys → ADH & water reclaim.',
      },
      bones: {
        skull: '💀 Helmet zaps mirror Brain → Neurons stem through the bone shell.',
        joints: '🫧 Sky-blue growth pulses from Hormones → Pituitary — cartilage cartoon.',
        marrow: '🩸 HUD **marrow factory** — Blood → Platelets amber highway out.',
        spine: '🪜 Yellow zips inside stack — Nerves → Spinal cord preview.',
        ribs: '🛡️ HUD **cage breeze** / **rib wind** — Lungs → Airways inhale.',
        legs: '🦵 Knee sway — Jump! pumps Blood → Veins blue return highway.',
      },
      skin: {
        defense: '🛡️ **Steady patrol** node loop — same as Blood → Platelets.',
        sweat: '💦 **Water budget** puff — Kidneys → Urethra drain side.',
        touch: '✋ Dermis hotspots — white streak toward Nerves → Myelin on the cord.',
      },
    }
    set((s) => {
      const tip = sub && (byPart[s.part]?.[sub] ?? common[sub])
      const peelTarget = tourPeelDepth(s.part, sub)
      const sniffHead = s.part === 'lungs' && sub === 'smell'
      const visited = s.visited
      const headCoachNext = sniffHead ? false : s.headCoach
      return {
        sub,
        peelTarget,
        handoff: s.part === 'arm' ? null : tip ?? s.handoff,
        headCoach: headCoachNext,
        faceIntro: sniffHead ? false : s.faceIntro,
        chestCoach:
          s.part === 'body'
            ? shouldChestCoach(visited, headCoachNext) || (sniffHead && exploredHead(visited))
            : false,
      }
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
        handoff: !s.peeked && open ? 'Tap face icons or body dots — chips zoom deeper.' : s.handoff,
      }
    }),
  toggleExcite: () => set((s) => ({ excite: !s.excite })),
  setReading: (reading) => set({ reading }),
}))
;(window as any).__store = useStore
