import React from 'react'
import ReactDOM from 'react-dom/client'
import './mcShell.js'
import App from './App.jsx'
import ErrorBoundary from './ErrorBoundary.jsx'
import { Analytics } from '@vercel/analytics/react'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
    {/* Vercel Web Analytics: counts page views for the project's Analytics tab, no cookies */}
    <Analytics />
  </React.StrictMode>,
)
