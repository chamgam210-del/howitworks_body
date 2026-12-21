import { useState } from 'react'
import { TOURS, type TourId } from '../zoom/explorer'
import { useZoom } from '../zoom/zoomStore'
import { Icon } from './Icon'

export function TourPicker({ feed = false, onClose }: { feed?: boolean; onClose: () => void }) {
  const [chooseFood, setChooseFood] = useState(feed)
  const start = useZoom(s => s.startTour)
  if (chooseFood) {
    return (
      <div className="feed-choice">
        <p>Pick a snack. Follow it from the first bite all the way to poop!</p>
        <button className="tour-choice" onClick={() => { onClose(); start('feed', 'apple') }}>
          <Icon name="feed" size={46} />
          <span>Apple <small>Crunch and chew</small></span>
          <Icon name="play" size={20} />
        </button>
        <button className="tour-choice" onClick={() => { onClose(); start('feed', 'bean') }}>
          <svg width="46" height="46" viewBox="0 0 48 48" aria-hidden>
            <path d="M7 12C19-2 44 9 42 27S21 49 20 35Q22 24 13 25C4 25 3 18 7 12" fill="#a44d3a" />
            <path d="M11 15Q16 9 27 14" stroke="#edb18a" strokeWidth="4" strokeLinecap="round" fill="none" />
          </svg>
          <span>Bean <small>Mash it up</small></span>
          <Icon name="play" size={20} />
        </button>
        {!feed && <button className="other-tours" onClick={() => setChooseFood(false)}><Icon name="back" size={19} /> All tours</button>}
      </div>
    )
  }
  return (
    <div className="tour-grid">
      {(Object.keys(TOURS) as TourId[]).map(id => {
        const { icon, title, steps } = TOURS[id]
        return (
          <button key={id} className="tour-choice" onClick={() => {
            if (id === 'feed') return setChooseFood(true)
            onClose()
            start(id)
          }}>
            <Icon name={icon} size={32} />
            <span>{title}<small>{steps.length} stops</small></span>
            <Icon name="play" size={15} />
          </button>
        )
      })}
    </div>
  )
}
