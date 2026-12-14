import { createRoot } from 'react-dom/client'
import '@fontsource/fredoka/400.css'
import '@fontsource/fredoka/600.css'
import './ui/styles.css'
import App from './App'
import { life } from './life'
;(window as any).__life = life

createRoot(document.getElementById('root')!).render(<App />)
