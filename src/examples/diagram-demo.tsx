import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../index.css'
import { DiagramDemoExample } from './DiagramDemoExample'
import { SessionGate } from '../components/SessionGate'

const view = new URLSearchParams(window.location.search).get('view')
createRoot(document.getElementById('root')!).render(<StrictMode>
  <SessionGate>{() => <DiagramDemoExample framed={import.meta.env.DEV && view === 'iframe'} child={view === 'frame'} />}</SessionGate>
</StrictMode>)
