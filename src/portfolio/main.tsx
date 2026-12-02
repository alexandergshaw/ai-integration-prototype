import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../index.css'
import { Portfolio } from './Portfolio'
import { SessionGate } from '../components/SessionGate'

createRoot(document.getElementById('root')!).render(
  <StrictMode><SessionGate>{onSignOut => <Portfolio pathname={window.location.pathname} onSignOut={onSignOut} />}</SessionGate></StrictMode>,
)
