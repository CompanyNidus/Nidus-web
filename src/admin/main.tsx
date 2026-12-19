import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import AdminApp from './AdminApp'
import { prepararApp } from './sistema/instalar'
import '../index.css'
import './sistema/sistema.css'

prepararApp()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AdminApp />
  </StrictMode>,
)
