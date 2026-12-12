import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { page } from './site'
import Home from './pages/Home'
import Services from './pages/Services'
import Contact from './pages/Contact'

const Page = page === 'services' ? Services : page === 'contact' ? Contact : Home

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Page />
  </StrictMode>,
)
