import React from 'react';
import { AlertTriangle, RotateCcw, Home } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    // Keep diagnostics in the console; no data leaves the browser.
    console.error('[APEX GARAGE] Render error:', error, info?.componentStack);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (!this.state.hasError) return this.props.children;
    const message = this.state.error?.message || 'An unexpected error occurred while rendering this view.';
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-6 py-20">
        <div className="panel relative w-full max-w-xl overflow-hidden p-8 sm:p-10">
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-rosso-500/20 blur-3xl" />
          <div className="flex items-center gap-3 text-rosso-400">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            <span className="label-mono text-rosso-400">Pit lane incident</span>
          </div>
          <h1 className="mt-4 font-display text-5xl tracking-wide text-bone-50 sm:text-6xl">SOMETHING STALLED.</h1>
          <p className="mt-3 text-sm leading-relaxed text-bone-300">
            A component on this page failed to render. The rest of the platform is still running — you can retry this
            view or head back to the showroom.
          </p>
          <pre className="mt-5 max-h-32 overflow-auto rounded-2xl border border-white/10 bg-ink-950/80 p-4 font-mono text-[11px] leading-relaxed text-bone-400">
            {message}
          </pre>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" className="btn-primary" onClick={this.handleReset}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" /> Try again
            </button>
            <a href="/" className="btn-secondary" onClick={this.handleReset}>
              <Home className="h-4 w-4" aria-hidden="true" /> Back to home
            </a>
          </div>
        </div>
      </div>
    );
  }
}
