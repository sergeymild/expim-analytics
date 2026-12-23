import {StrictMode} from 'react'
import {createRoot} from 'react-dom/client'
import {QueryProvider} from './query-provider'
import {Router} from './router'
import './styles/global.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryProvider>
      <Router />
    </QueryProvider>
  </StrictMode>
)
