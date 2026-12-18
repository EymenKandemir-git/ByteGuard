import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error) {
    console.error('ByteGuard UI error:', error)
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
        <div className="rounded-2xl border-[1.5px] border-line bg-card p-6 shadow-sm">
          <h1 className="font-display text-xl font-extrabold text-ink">Something went wrong</h1>
          <p className="mt-2 text-sm text-muted">
            ByteGuard hit an unexpected error. Your saved progress is safe — reload the page to continue.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-xl bg-brand px-4 py-2 text-sm font-bold text-on-brand hover:opacity-95"
            >
              Reload
            </button>
            <button
              type="button"
              onClick={() => {
                window.location.hash = '#/learn'
                window.location.reload()
              }}
              className="rounded-xl border border-line-strong px-4 py-2 text-sm font-bold text-ink hover:bg-soft"
            >
              Go to Learn
            </button>
          </div>
        </div>
      </main>
    )
  }
}
