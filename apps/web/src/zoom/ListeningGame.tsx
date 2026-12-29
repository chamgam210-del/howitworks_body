import { useEffect, useState } from 'react'
import { playExample, silenceExample } from '../audio'
import { stopSpeaking, useVoice } from '../narration'
import { Icon } from '../ui/Icon'
import { useZoom } from './zoomStore'

type Sound = 'bell' | 'drum'

export function ListeningGame() {
  const [sound, setSound] = useState<Sound>()
  const [guess, setGuess] = useState<Sound>()
  const muted = useVoice(s => s.muted)
  const playing = useVoice(s => s.playing)
  const paused = useZoom(s => s.tour?.paused)
  const solved = !!guess && sound === guess
  useEffect(() => () => silenceExample(), [])
  useEffect(() => {
    if (muted || paused || playing) silenceExample()
  }, [muted, paused, playing])
  if (paused) return null
  const listen = () => {
    stopSpeaking()
    if (muted) useVoice.getState().toggle()
    const next = sound && !solved ? sound : Math.random() < 0.5 ? 'bell' : 'drum'
    setSound(next)
    setGuess(undefined)
    playExample(next)
  }
  return <div className="listening-game">
    <div role="status">{solved ? (sound === 'bell' ? 'Yes! A bell rings.' : 'Yes! Two drum beats.') :
      guess ? 'Listen again and try the other one.' : 'Which sound do you hear?'}</div>
    <div>
      <button onClick={listen}><Icon name="sound" size={19}/>{muted ? 'Unmute & play' : solved ? 'Play again' : sound ? 'Replay' : 'Play a sound'}</button>
      {sound && !solved && !muted && <>
        <button onClick={() => setGuess('bell')}> <Icon name="bell" size={23}/>Bell</button>
        <button onClick={() => setGuess('drum')}> <Icon name="drum" size={23}/>Drum</button>
      </>}
    </div>
  </div>
}
