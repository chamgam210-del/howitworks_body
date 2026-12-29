import type { ReactNode } from 'react'

const symbols = {
  bell: <><path d="M4 23h24c-5-4-3-8-5-13C20 3 12 3 9 10 7 15 9 19 4 23Z" fill="#ffc133" stroke="#95541d" strokeWidth="2"/>
    <path d="M13 25q3 6 6 0m-3-22v2" stroke="#95541d" strokeWidth="2.8"/></>,
  drum: <><path d="M3 10v13c0 6 26 6 26 0V10" fill="#ed4665" stroke="#a32445" strokeWidth="2"/>
    <path d="m5 15 5 10 6-10 6 10 5-10" stroke="#fff4a7" strokeWidth="2"/>
    <ellipse cx="16" cy="10" rx="13" ry="5" fill="#fff3ba" stroke="#9b6529" strokeWidth="2"/><path d="m11 10-7-8m17 8 7-8" stroke="#87482d"/></>,
  skeleton: <path d="M10 6a4 4 0 1 0-4 6l1 1 12 12 1 1a4 4 0 1 0 6-4 4 4 0 1 0-4-6L16 10a4 4 0 1 0-6-4Z" fill="#fff1c6" stroke="#98703b" strokeWidth="2" />,
  circulation: <><path d="M24 8a11 11 0 0 0-18 12m0 0-3-5m3 5 5-2" stroke="#ef3458" strokeWidth="3.4"/>
    <path d="M8 24a11 11 0 0 0 18-12m0 0 3 5m-3-5-5 2" stroke="#356ee3" strokeWidth="3.4"/></>,
  nose: <><path d="M16 4C16 15 6 17 6 23c0 6 10 2 13 4 8 3 12-8 4-9l-2-9" stroke="#cc6f43" fill="#ffbf92" strokeWidth="2" /><path d="M15 25q4-5 7-2" stroke="#9d5039" strokeWidth="2" /><path d="M2 11q6-4 8 0M2 16h4" stroke="#42aacf" strokeWidth="2" /></>,
  blood: <><ellipse cx="12" cy="13" rx="10" ry="8" fill="#fc5368" stroke="#ba233f" strokeWidth="2"/><ellipse cx="12" cy="13" rx="5" ry="3" fill="#b61b3c" stroke="none"/><circle cx="22" cy="21" r="8" fill="white" stroke="#9866d8" strokeWidth="2"/><path d="M19 19q1 8 6 2" stroke="#9866d8" strokeWidth="4"/></>,
  brain: <><path d="M16 5Q8 1 7 9 1 11 4 17 0 24 8 25 11 31 16 27 22 31 24 25 32 24 28 17 31 11 25 9 23 1 16 5Z" fill="#ff99bb" stroke="#cf507e" strokeWidth="2"/><path d="M16 5v22M8 10q5 1 3 5m-7 2q4-2 5 2m16-9q-5 1-4 5m7 2q-5-2-6 3" stroke="#cf507e" strokeWidth="2"/></>,
  skin: <><path d="M3 15h26v13H3Z" fill="#fc9e92" stroke="#df6c63" strokeWidth="2"/><path d="M4 15h24" stroke="#ffc081" strokeWidth="5"/><path d="M12 22Q11 8 6 4m15 17q0-11 5-17" stroke="#824c35" strokeWidth="2.5"/></>,
  water: <><path d="M16 2Q5 16 5 20a11 11 0 0 0 22 0Q27 16 16 2Z" fill="#43bcff" stroke="#1766cb" /><path d="M10 19q-1 4 3 6" stroke="white" /></>,
  back: <path d="M19 6 9 16l10 10M9 16h18" />,
  next: <path d="m13 6 10 10-10 10M5 16h18" />,
  forward: <path d="m13 9 7 7-7 7" />,
  close: <path d="M8 8l16 16M24 8 8 24" />,
  play: <path d="M10 6v20l16-10Z" fill="currentColor" />,
  pause: <path d="M11 7v18M21 7v18" strokeWidth="6" />,
  stop: <rect x="7" y="7" width="18" height="18" rx="3" fill="currentColor" />,
  replay: <path d="M5 5v8h8M5 13a11 11 0 1 1 1 10" />,
  sound: <><path d="M4 12h5l7-6v20l-7-6H4Z" fill="currentColor" /><path d="M21 11q5 5 0 10M25 7q9 9 0 18" /></>,
  muted: <><path d="M4 12h5l7-6v20l-7-6H4Z" fill="currentColor" /><path d="m21 12 8 8m0-8-8 8" /></>,
  settings: <><path d="M13 3h6l.8 4 2.6 1.5 3.8-1.2 3 5.2-3 2.7v2.6l3 2.7-3 5.2-3.8-1.3-2.6 1.5-.8 3.1h-6l-.8-3.1-2.6-1.5-3.8 1.3-3-5.2 3-2.7v-2.6l-3-2.7 3-5.2 3.8 1.2L12.2 7Z" /><circle cx="16" cy="16" r="4.6" /></>,
  check: <path d="m6 16 7 7L26 9" strokeWidth="4" />,
  home: <path d="M3 15 16 4l13 11M7 12v15h7v-8h4v8h7V12" />,
  tour: <><path d="M6 6h20a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3Z"/><path d="m13 12 7 4-7 4z" fill="currentColor"/></>,
  inside: <><circle cx="13" cy="13" r="9" fill="#b4f3ff" /><path d="m20 20 8 8" strokeWidth="5"/><path d="M9 13h8m-4-4v8" /></>,
  jump: <><circle cx="16" cy="5" r="3" fill="currentColor" /><path d="m4 4 8 8h8l8-8M16 12v8l-9 4-4-5m13 1 9 4 4-5" strokeWidth="3.5"/></>,
  feed: <><path d="M16 10C5 2 0 14 7 25q3 5 9 2 6 3 9-2C32 14 27 2 16 10Z" fill="#ff5751" stroke="#c63339" strokeWidth="1.8"/><path d="M16 9q0-5-3-7" stroke="#704229"/><path d="M18 7q0-6 8-5-1 6-8 5" stroke="#1a9d65" fill="#4fc16b" strokeWidth="1.2" /><path d="M8 17q0-3 2-4" stroke="white"/></>,
  heart: <><path d="M16 28C-9 11 8-2 16 9 24-2 41 11 16 28Z" fill="#ff5961" stroke="#ec3e52" strokeWidth="2" /><path d="M5 16h6l2-4 3 8 3-6 2 2h6" stroke="white" strokeWidth="2" /></>,
  head: <><path d="M5 16C0 13 1 22 5 21Q6 29 16 29t11-8q5-8 0-5V8H5Z" fill="#ffbf83" stroke="#e87f4c" strokeWidth="1.4"/><path d="M5 16Q0 8 6 7L4 4q4 1 8-1 15-5 16 8l-1 5-5-8q-6 5-15 4Z" fill="#854323" stroke="#703521" strokeWidth="1.6"/><path d="M11 17v1m10-1v1m-8 4q3 3 6 0" stroke="#522b31" strokeWidth="2.2" /></>,
  chest: <><path d="M16 3v9l-6 7m6-7 6 7" stroke="#43a2cc" strokeWidth="4"/><path d="M12 9C6 6-1 27 5 27l6-2q3-1 2-8ZM20 9c6-3 13 18 7 18l-6-2q-3-1-2-8Z" stroke="#eb6379" fill="#ff91a1" strokeWidth="2" /></>,
  tummy: <path d="M12 3v6c0 6 5 4 5 10s-11-2-13 7l4 3c2-8 13 4 19-9C31 7 20 6 19 8c-2 1-2-2-2-5Z" fill="#ff9380" stroke="#ed614c" strokeWidth="2" />,
  blink: <><path d="M2 16q14-19 28 0-14 19-28 0Z" fill="white"/><circle cx="16" cy="16" r="5" fill="#804122"/><circle cx="15" cy="15" r="1.3" fill="white" stroke="none"/></>,
  grip: <><path d="M6 15V9q0-4 5-3 3-6 8-1 5-2 6 4 5 1 4 7l-2 8-5 5H11L4 20q-3-6 2-5Z" fill="#ffbf7f" stroke="#a95525" strokeWidth="2"/><path d="M6 15h10q3 5-4 5m0-13v6m6-7v7m6-4v5" stroke="#a95525" strokeWidth="2"/></>,
  light: <><circle cx="16" cy="16" r="7" fill="#ffcc40" stroke="#d98512"/><path d="M16 2v3m0 22v3M2 16h3m22 0h3M6 6l2 2m16 16 2 2M6 26l2-2M24 8l2-2" stroke="#e29010"/></>,
  spark: <path d="M18 2 5 18h9l-2 12 15-18H17Z" fill="#ffda56" stroke="#d7830a" strokeWidth="2"/>,
  arm: <path d="m4 22 3-15 6-3 5 5-3 4-4-1v6c5-5 11-5 15-1q6 8-5 10Q4 30 4 22Z" stroke="#d97d29" strokeWidth="2" fill="#ffce65"/>,
  legs: <><path d="M6 4h10v14L24 22l-15 2Z" fill="#ffcb92" stroke="#ec9054" strokeWidth="2"/><path d="M6 20q5 3 10-2l12 5v5H6Z" fill="#67c7ff" stroke="#318bd0" strokeWidth="2"/><path d="M6 27h22" stroke="white" strokeWidth="2" /></>,
} satisfies Record<string, ReactNode>
export type IconName = keyof typeof symbols
export function Icon({ name, size = 26 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeLinecap="round"
      strokeLinejoin="round" strokeWidth="2.8" aria-hidden="true" focusable="false">
      {symbols[name]}
    </svg>
  )
}
