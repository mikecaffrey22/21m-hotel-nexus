import React from 'react'
import ReactDOM from 'react-dom/client'
import './mcShell.js'
import App from './App.jsx'
import { Analytics } from '@vercel/analytics/react'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    {/* Vercel Web Analytics: counts page views for the project's Analytics tab, no cookies */}
    <Analytics />
  </React.StrictMode>,
)
