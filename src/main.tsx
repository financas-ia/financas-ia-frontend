import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import ErrorBoundary from './components/ErrorBoundary.tsx'
import Toaster from './components/ui/Toaster.tsx'
import { wakeServer } from './services/serverWake.ts'

wakeServer(import.meta.env.VITE_API_URL)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
      <ErrorBoundary>
          <App />
      </ErrorBoundary>
      <Toaster />
  </StrictMode>,
)
