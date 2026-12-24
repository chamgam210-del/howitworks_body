import { useEffect } from 'react'
import { speakClue, stopSpeaking, useVoice } from '../narration'
import { Icon } from '../ui/Icon'
import clues from './clues.json'
import { useZoom, type MapRound } from './zoomStore'

export function highlightedAnswer(round:MapRound | null) {
  if (!round || (!round.solved && round.attempts < 2)) return undefined
  return clues[round.system][round.index].label
}

export function FindIt({ round }: { round: MapRound }) {
  const playing = useVoice(s => s.playing && !s.muted)
  const { system, index, attempts, solved } = round
  const { find, finish, hint } = useZoom.getState()
  const list = clues[system]
  const clue = list[index]
  const last = index === list.length - 1
  const kind = solved ? 'answer' : attempts ? 'hint' : 'ask'
  const key = system+'-'+clue.target+'-'+kind
  useEffect(() => {
    speakClue(key)
    return stopSpeaking
  },[key, attempts])
  return <aside className="zcard find-it" aria-label="Find it">
    <div className="stage-copy" aria-live="polite">
      <div className="stage-heading">
        <h2>{solved && <Icon name="check" size={21}/>}{solved ? (last ? 'All found!' : 'You found it!') : attempts ? 'Here’s a hint' : 'Find it'}</h2>
        <button className="round-tool" aria-label={playing?'Stop voice':'Replay clue'}
          onClick={()=>playing ? stopSpeaking() : speakClue(key)}>
          <Icon name={playing?'stop':'replay'} size={20}/>
        </button>
      </div>
      <div className="clue-track" aria-label={`Clue ${index+1} of ${list.length}`}>
        {list.map((item,i)=><span key={item.target} data-filled={i<index || (i===index && solved)} />)}
      </div>
      <p className="zcard-fact">{clue[kind]}</p>
      {!solved && <p className="zcard-prompt">{attempts>1?'Tap the golden label.':'Tap the part or its name.'}</p>}
    </div>
    <div className="zcard-actions">
      <button className="zbtn" onClick={finish}>Explore</button>
      {solved ? <button className="zbtn zprimary" onClick={()=>find(system,last?0:index+1)}>
        {last?'Play again':'Next clue'}
      </button> : attempts>1 ? <button className="zbtn zprimary" onClick={()=>find(system,index)}>
        Ask again
      </button> : <button className="zbtn zprimary" onClick={hint}>
        {attempts?'Show me':'Hint'}
      </button>}
    </div>
  </aside>
}
