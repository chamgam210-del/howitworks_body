import { useEffect, useRef, useState } from 'react'
import { isMap } from './SystemSwitcher'
import { Icon, type IconName } from '../ui/Icon'
import { SoundButton } from '../ui/BodyExplorer'
import { speakLine, stopSpeaking, useVoice } from '../narration'
import { triggerTeachBlink } from '../life'
import stories from './stories.json'
import { lines, STAGES, TOURS, type Stage } from './explorer'
import { useZoom } from './zoomStore'

export function ZoomHeader({ path }: { path: Stage[] }) {
  const guiding = useZoom(s => !!s.tour)
  const jump = useZoom(s => s.jump)
  const back = useZoom(s => s.back)
  const nav = useRef<HTMLElement>(null!)
  useEffect(() => {
    if (nav.current) nav.current.scrollLeft = nav.current.scrollWidth
  }, [path])
  return (
    <div className="zoom-top">
      <button type="button" className="round-tool zback" onClick={back} aria-label={guiding ? 'Zoom out and leave story' : 'Back one step'}>
        <Icon name="back" size={22} /> {guiding ? 'Zoom out' : 'Back'}
      </button>
      <button className="round-tool" aria-label="Whole body" onClick={() => jump(0)}>
        <Icon name="home" size={23} />
      </button>
      <nav className="ztrail" ref={nav} aria-label="Zoom steps">
        {path.map((s, i) => (
          <span key={i + '-' + s} className="ztrail-pair">
            {i > 0 && <Icon name="forward" size={18} />}
            {i === path.length - 1
              ? <b aria-current="step">{STAGES[s].crumb}</b>
              : <button onClick={() => jump(i + 1)}>{STAGES[s].crumb}</button>}
          </span>
        ))}
      </nav>
      <SoundButton />
    </div>
  )
}

const inside: Partial<Record<Stage, Stage>> = {
  eye: 'sight', mouth: 'chew', nose: 'sniff', chest: 'breathe',
}

const tryLabels: Partial<Record<Stage, [string, string?]>> = {
  skull: ['Open jaw', 'Close jaw'], pelvis: ['Swing leg', 'Lower leg'],
  muscular: ['Flex', 'Relax'], pair: ['Bend', 'Straighten'], fibers: ['Tighten', 'Relax'], core: ['Curl up', 'Lie back'],
  nervous: ['Send'], relay: ['Send'], synapse: ['Send'],
  circulation: ['Slow down', 'Speed up'], artery: ['Slow down', 'Speed up'],
  bodyCaps: ['Slow down', 'Speed up'], vein: ['Slow down', 'Speed up'],
  redCell: ['Deliver!'], whiteCell: ['Catch!'], platelet: ['Patch!'], plasma: ['Slow down', 'Speed up'], marrow: ['Make cells'],
  liver: ['Follow bile'], gallbladder: ['Squeeze!'], pancreas: ['Send juice'], villi: ['Absorb!'], bile: ['Split!'],
  neck: ['Nod', 'Look up'], back: ['Bend', 'Straighten'], shoulder: ['Raise', 'Lower'],
  vertebra: ['Stack bones', 'One bone'], disc: ['Press', 'Release'],
  calf: ['Tiptoe', 'Relax'], thigh: ['Straighten', 'Bend'], eyebrow: ['Raise', 'Lower'],
  armNerve: ['Send signal'], balance: ['Wobble!'], neuron: ['Send spark'], spine: ['Send signal'],
  goosebumps: ['Cold', 'Warm'], sweat: ['Sweat!'], hair: ['Grow!'], nail: ['Grow!'], fat: ['Squish!'],
  hand: ['Grip', 'Open'], finger: ['Curl', 'Stretch'], thumb: ['Pinch', 'Open'], touch: ['Press', 'Release'],
  bladder: ['Fill', 'Empty'], ureters: ['Send drops'],
  iris: ['Dim light', 'Bright light'], lens: ['See near', 'See far'],
  ossicles: ['Ring bell'], cochlea: ['High note', 'Low note'], hairCells: ['Move bristles'], nerve: ['Send signal'],
  heart: ['Lub dub!'], ear: ['Ring bell'], eardrum: ['Ring bell'], canal: ['Ring bell'],
  diaphragm: ['Breathe in', 'Breathe out'], airway: ['Breathe in', 'Breathe out'],
  airSacs: ['Breathe in', 'Breathe out'], capillary: ['Slow down', 'Normal speed'],
  lungs: ['Breathe in', 'Breathe out'], ribs: ['Breathe in', 'Breathe out'], breathe: ['Breathe in', 'Breathe out'],
  arm: ['Flex', 'Stretch'], muscle: ['Flex', 'Stretch'], bone: ['Bend', 'Stretch'],
  kneecap: ['Bend', 'Stretch'], toes: ['Wiggle!'], ankle: ['Point', 'Lift'],
  heel: ['Land', 'Lift'], arch: ['Press', 'Release'],
  knee: ['Bend', 'Stretch'], foot: ['Step!'], chew: ['Bite!'], swallow: ['Gulp!'], teeth: ['Chomp!'],
  sniff: ['Sniff!'], smell: ['Sniff!'], poop: ['Again!'], stomach: ['Churn!'],
}

const experimentIcons: Partial<Record<Stage, IconName>> = {
  head: 'blink', neuron: 'spark', spine: 'spark', balance: 'jump', hand: 'grip',
  finger: 'grip', thumb: 'grip', touch: 'grip', bladder: 'water', ureters: 'water',
  iris: 'light', lens: 'blink', heart: 'heart', ear: 'sound', cochlea: 'sound', ossicles: 'sound', eardrum: 'sound', canal: 'sound',
  lungs: 'chest', diaphragm: 'chest', breathe: 'chest', airway: 'chest', airSacs: 'chest',
  arm: 'arm', muscle: 'arm', bone: 'arm', knee: 'legs', foot: 'legs', chew: 'feed', teeth: 'feed',
}

function Experiment({ stage }: { stage: Stage }) {
  const action = useZoom(s => s.action)
  const labels = tryLabels[stage]
  const button = stage === 'head' ? 'Blink!' : labels && (labels[action % 2] ?? labels[0])
  if (!button) return null
  return (
    <button className="zbtn experiment" onClick={() => {
      if (stage === 'head') triggerTeachBlink()
      useZoom.getState().tryIt()
    }}>
      <Icon name={experimentIcons[stage] ?? 'replay'} size={21} /> {button}
    </button>
  )
}

function ExploreButtons({ stage }: { stage: Stage }) {
  const { startTour, into } = useZoom.getState()
  const tourId = STAGES[stage].tour
  const child = inside[stage]
  const directStomach = useZoom(s => stage === 'stomach' && s.path.length === 1)
  return (
    <div className="zcard-actions">
      <Experiment stage={stage} />
      {import.meta.env.MODE !== 'sample' && isMap(stage) && <button className="zbtn clue-start" onClick={()=>useZoom.getState().find(stage)}>
        <Icon name="inside" size={19}/> Find it
      </button>}
      {(stage === 'armBlood' || stage === 'capillary') && <button className="zbtn" onClick={() => into('bloodstream')}>Blood cells</button>}
      {(stage === 'bone' || stage === 'bloodstream') && <button className="zbtn" onClick={() => into('marrow')}>Bone marrow</button>}
      {directStomach && <button className="zbtn" onClick={() => useZoom.getState().open(['tummy'])}>Tummy</button>}
      {stage === 'gallbladder' && <button className="zbtn" onClick={() => into('bile')}>Bile</button>}
      {stage === 'hand' && <button className="zbtn" onClick={() => into('nail')}>Fingernail</button>}
      {stage === 'tummy' && <button className="zbtn" onClick={() => into('water')}><Icon name="water" size={19} /> Pee trail</button>}
      {child && <button className="zbtn" onClick={() => into(child)}><Icon name="inside" size={21} /> Look inside</button>}
      {import.meta.env.MODE !== 'sample' && <button className="zbtn zprimary" onClick={() => startTour(tourId)}>
        <Icon name="tour" size={23} /> How it works
      </button>}
    </div>
  )
}

function TourControls() {
  const tour = useZoom(s => s.tour)!
  const { stepTour, stopTour, pauseTour } = useZoom.getState()
  const last = tour.index === TOURS[tour.id].steps.length - 1
  return (
    <div className="tour-controls">
      <button className="zbtn" disabled={!tour.index} onClick={() => stepTour(-1)} aria-label="Previous step">
        <Icon name="back" size={18} /> Previous
      </button>
      <button className="zbtn zprimary" onClick={() => stepTour(1)}>
        {last ? 'Done' : 'Next'} <Icon name={last ? 'check' : 'next'} size={18} />
      </button>
      <button className="zbtn" onClick={() => pauseTour(!tour.paused)}>
        <Icon name={tour.paused ? 'play' : 'pause'} size={17} /> {tour.paused ? 'Resume' : 'Pause'}
      </button>
      <button className="zbtn" onClick={stopTour}><Icon name="stop" size={17} /> Stop</button>
    </div>
  )
}

export function ZoomPanel({ stage }: { stage: Stage }) {
  const { path, painted, tour, pauseTour, stepTour } = useZoom()
  const playing = useVoice(s => s.playing)
  const muted = useVoice(s => s.muted)
  const [replay, repeat] = useState(0)
  const [finished, setFinished] = useState(false)
  const info = STAGES[stage]
  const pitch = useZoom(s => stage === 'cochlea' && !s.tour ? s.action : 0)
  const action = useZoom(s => s.action)
  const reactions: Partial<Record<Stage, [string, string]>> = {
    disc: ['The cushion flattens and spreads a little.', 'The disc springs back into shape.'],
    vertebra: ['The openings line up to form a tunnel.', 'Find the hole in the middle.'],
    pair: ['The red biceps pulled. Now try the other side.', 'The teal triceps straightened my elbow.'],
    fibers: ['Shorter and thicker! Try relaxing the bundle.', 'Long and thin again. Try tightening it.'],
    core: ['My ribs moved closer to my hips.', 'My ribs and hips are farther apart.'],
    muscular: ['Find the short, thick muscles in my arms.', 'Now try the Biceps label.'],
  }
  const reaction = action && reactions[stage]?.[(action+1)%2]
  const prompt = reaction || (!pitch ? info.prompt : pitch % 2
    ? 'High notes make the biggest waves near the entrance. Try a low note.'
    : 'Low notes make the biggest waves deeper in the spiral. Try a high note.')
  const guide = tour && TOURS[tour.id]
  const story = tour?.id
  const chapters: Partial<Record<Stage, string>> | undefined = story && stories[story]
  const last = !!tour && tour.index === guide!.steps.length - 1
  const paused = !!tour?.paused

  useEffect(() => {
    if (!painted || !path.length) return
    setFinished(false)
    speakLine(stage, () => setFinished(true), () => {
      if (useZoom.getState().tour) pauseTour(true)
    }, story)
    return stopSpeaking
  }, [stage, path, painted, replay, pauseTour, story])

  useEffect(() => {
    if (!tour || !finished || paused || last) return
    const timer = window.setTimeout(() => stepTour(1), 1450)
    return () => window.clearTimeout(timer)
  }, [tour, finished, paused, last, stepTour])

  useEffect(() => {
    const hide = () => {
      if (document.hidden && useZoom.getState().tour) pauseTour(true)
    }
    document.addEventListener('visibilitychange', hide)
    return () => document.removeEventListener('visibilitychange', hide)
  }, [pauseTour])

  function listen() {
    if (muted) useVoice.getState().toggle()
    if (paused) pauseTour(false)
    if (!tour && playing && !muted) stopSpeaking()
    else {
      setFinished(false)
      repeat(i => i + 1)
    }
  }

  return (
    <aside className="zcard" aria-label={tour ? 'How it works' : 'Explore'}>
      {tour && guide && (
        <div className="tour-progress-row">
          <span>{guide.title}</span><b>{tour.index + 1} / {guide.steps.length}</b>
          <progress max={guide.steps.length} value={tour.index + 1} aria-label="Story progress" />
        </div>
      )}
      <div className="stage-copy" aria-live="polite" aria-atomic="true">
        <div className="stage-heading">
          <h2>{info.title}</h2>
          <button className="round-tool" onClick={listen}
            aria-label={!tour && playing && !muted ? 'Stop voice' : 'Replay narration'}>
            <Icon name={!tour && playing && !muted ? 'stop' : 'replay'} size={21} />
          </button>
        </div>
        <p className="zcard-fact">{chapters?.[stage] ?? lines[stage]}</p>
        {stage === 'circulation' && <div className="oxygen-key">
          <span>More oxygen</span><span>Less oxygen</span>
        </div>}
        {!tour && <p className="zcard-prompt">{prompt}</p>}
      </div>
      {tour && !paused && (stage === 'head' || stage === 'hand') && <Experiment stage={stage} />}
      {tour ? <TourControls /> : <ExploreButtons stage={stage} />}
    </aside>
  )
}
