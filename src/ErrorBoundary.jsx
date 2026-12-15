import React from 'react'

// Catches render errors so one bad entry can't blank the whole page.
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('Render error caught by ErrorBoundary:', error, info)
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <div role="alert" style={{ padding: '48px 24px', textAlign: 'center', color: '#fff', fontFamily: "'Georgia',serif" }}>
        <h2 style={{ margin: '0 0 12px' }}>Something went wrong on this floor.</h2>
        <p style={{ opacity: 0.6, margin: '0 0 20px' }}>This page hit an error. The rest of the Hotel is fine.</p>
        <button
          onClick={() => window.location.reload()}
          style={{ padding: '10px 20px', borderRadius: 8, border: '1px solid rgba(247,147,26,0.5)', background: 'rgba(247,147,26,0.1)', color: '#f7931a', cursor: 'pointer', fontSize: 14 }}
        >
          Reload
        </button>
      </div>
    )
  }
}
