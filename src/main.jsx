import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap-icons/font/bootstrap-icons.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import './styles/variables.css'
import './styles/global.css'
import './styles/navbar.css'
import './styles/sections.css'
import './styles/responsive.css'
import './styles/detail.css'
import './styles/account.css'
import './styles/shop.css'
import './styles/profile.css'
import './styles/confirm.css'
import './index.css'
import App from './App.jsx'
import { ConfirmProvider } from './confirm.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ConfirmProvider>
      <App />
    </ConfirmProvider>
  </StrictMode>,
)
