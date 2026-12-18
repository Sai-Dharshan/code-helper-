import { RotateCw, TriangleAlert } from 'lucide-react';
import { Component, type ErrorInfo, type ReactNode } from 'react';

/**
 * Catches render errors and failed lazy chunks (a deploy replaced the file,
 * or the connection dropped) so one broken part doesn't blank the page.
 * `resetKey` changing (e.g. the route) clears the error.
 */
export class ErrorBoundary extends Component<{ children: ReactNode; resetKey?: string; compact?: boolean; what?: string }, { error: Error | null }> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info.componentStack);
  }

  componentDidUpdate(prev: { resetKey?: string }) {
    if (this.state.error && prev.resetKey !== this.props.resetKey) this.setState({ error: null });
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    const chunk = /dynamically imported module|Failed to fetch|Importing a module script failed|chunk/i.test(error.message);
    const what = this.props.what ?? 'this page';
    return (
      <div role="alert" className={this.props.compact ? 'rounded-xl bg-subtle px-4 py-6 text-center' : 'mx-auto mt-16 max-w-md px-4 text-center'}>
        {!this.props.compact && (
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-line bg-card">
            <TriangleAlert size={20} className="text-amber-600 dark:text-amber-300" aria-hidden />
          </div>
        )}
        <p className={this.props.compact ? 'text-sm font-medium text-primary' : 'text-lg font-semibold tracking-tight'}>Couldn't load {what}</p>
        <p className="mt-1 text-sm text-muted">
          {chunk ? 'The site may have just been updated, or your connection dropped.' : 'Something went wrong while showing it.'}
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-fg hover:bg-primary-hover"
        >
          <RotateCw size={14} aria-hidden /> Reload
        </button>
      </div>
    );
  }
}
