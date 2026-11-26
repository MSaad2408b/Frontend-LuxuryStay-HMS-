import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, message: '' }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unknown error' }
  }

  componentDidCatch(error, info) {
    console.error('UI error boundary caught an error', error, info)
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <div className="theme-guest flex min-h-screen items-center justify-center bg-paper px-6">
        <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-card">
          <p className="text-2xs font-semibold uppercase tracking-[0.2em] text-stone-400">Something broke</p>
          <h1 className="mt-2 font-display text-xl font-semibold text-stone-900">The screen stopped mid-sentence</h1>
          <p className="mt-2 text-sm leading-6 text-stone-500">
            This is on us, not you. Reload the page — if it happens again, tell the front desk what you were
            doing.
          </p>
          <p className="mt-3 rounded-md bg-stone-50 px-3 py-2 text-left text-[11px] text-stone-400">
            {this.state.message}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 inline-flex h-10 items-center rounded-md bg-stone-900 px-4 text-sm font-medium text-white hover:bg-stone-800"
          >
            Reload the page
          </button>
        </div>
      </div>
    )
  }
}
