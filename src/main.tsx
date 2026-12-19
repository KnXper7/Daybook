import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/plus-jakarta-sans'
import '@fontsource-variable/caveat'
import './index.css'
import App from './App'

if ('__TAURI_INTERNALS__' in window) document.documentElement.classList.add('tauri')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
