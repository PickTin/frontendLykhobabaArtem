import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'bootstrap/dist/css/bootstrap.min.css'
import './styles/site.css'
import App from './App.jsx'
import bindButtonFeedback from './buttonFeedback.js'

const root = document.getElementById('root')
const disposeButtonFeedback = bindButtonFeedback(root)

if (import.meta.hot) import.meta.hot.dispose(disposeButtonFeedback)

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
