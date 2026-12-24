import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { TOURS, type TourId } from '../zoom/explorer'
import { useZoom } from '../zoom/zoomStore'
import { Icon } from './Icon'

const family: Partial<Record<TourId, 'senses' | 'food' | 'heart' | 'move'>> = {
  head: 'senses', smell: 'senses', hear: 'senses', see: 'senses', signals: 'senses',
  feed: 'food', digestion: 'food', heart: 'heart', bloodTour: 'heart',
  pull: 'move', message: 'senses', bonesTour: 'move', circulate: 'heart', hands: 'move', stride: 'move', move: 'move',
}

export function TourPicker({ feed = false, onClose }: { feed?: boolean; onClose: () => void }) {
  const [chooseFood, setChooseFood] = useState(feed)
  const start = useZoom(s => s.startTour)
  const grid = useRef<HTMLDivElement>(null)
  const [more, setMore] = useState(false)
  const header = grid.current?.closest('dialog')?.querySelector('header')
  useEffect(() => {
    const dialog = grid.current?.closest('dialog')
    if (!dialog) {
      setMore(false)
      return
    }
    const check = () => setMore(dialog.scrollTop + dialog.clientHeight < dialog.scrollHeight - 8)
    const observer = new ResizeObserver(check)
    observer.observe(dialog)
    observer.observe(grid.current!)
    dialog.addEventListener('scroll', check)
    return () => {
      observer.disconnect()
      dialog.removeEventListener('scroll', check)
    }
  }, [chooseFood])
  if (chooseFood) {
    return (
      <div className="feed-choice">
        <p>Pick a snack. Follow it from the first bite all the way to poop!</p>
        <button className="tour-choice" onClick={() => { onClose(); start('feed', 'apple') }}>
          <Icon name="feed" size={46} />
          <span>Apple <small>Follow the first bite</small></span>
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
        {!feed && <button className="other-tours" onClick={() => setChooseFood(false)}><Icon name="back" size={19} /> All stories</button>}
      </div>
    )
  }
  return (
    <div ref={grid} className="tour-grid">
      {(Object.keys(TOURS) as TourId[]).map(id => {
        const { icon, title, steps } = TOURS[id]
        return (
          <button key={id} data-family={family[id]} className="tour-choice" onClick={() => {
            if (id === 'feed') return setChooseFood(true)
            onClose()
            start(id)
          }}>
            <Icon name={icon} size={32} />
            <span>{title}<small>{steps.length} steps</small></span>
            <Icon name="play" size={15} />
          </button>
        )
      })}
      {more && header && createPortal(<button type="button" className="more-tours" onClick={() => {
        const dialog = grid.current?.closest('dialog')
        if (dialog) dialog.scrollBy(0, Math.max(120, dialog.clientHeight - 160))
      }}>More stories <Icon name="next" size={18} /></button>, header)}
    </div>
  )
}
