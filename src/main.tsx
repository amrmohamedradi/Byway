import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Toaster } from 'react-hot-toast'
import './index.css'
import App from './App.tsx'

// Swap any image that fails to load (dead URL, blocked host) for a neutral
// placeholder instead of the browser's broken-image icon. Capture phase is
// needed because image error events don't bubble.
const IMAGE_PLACEHOLDER =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 100"><rect width="160" height="100" fill="#eef1f6"/><path d="M62 64l14-16 10 11 7-8 13 13z" fill="#c8cfdc"/><circle cx="96" cy="40" r="6" fill="#c8cfdc"/></svg>',
  )
window.addEventListener(
  'error',
  (event) => {
    const el = event.target
    if (el instanceof HTMLImageElement && el.src !== IMAGE_PLACEHOLDER) {
      el.srcset = ''
      el.src = IMAGE_PLACEHOLDER
    }
  },
  true,
)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    <Toaster position="top-right" toastOptions={{ duration: 4500 }} />
  </StrictMode>,
)

