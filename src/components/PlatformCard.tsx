import { ExternalLink, Link2, RefreshCw, TriangleAlert } from 'lucide-react';
import { useRef, useState } from 'react';
import { timeAgo, usePlatformProfile, type ApiError } from '../lib/platforms/client';
import { PLATFORMS, type PlatformId } from '../lib/platforms/meta';
import type { PlatformProfile } from '../lib/platforms/types';
import type { AccountLink } from '../lib/settings';
import { ConnectModal } from './ConnectModal';
import { PlatformIcon, StatsPanel, statsFor, subtitle } from './platformDisplay';

export { PlatformIcon } from './platformDisplay';

function ErrorPanel({ error, onRetry, onEdit }: { error: ApiError; onRetry: () => void; onEdit: () => void }) {
  const notFound = error.code === 'USER_NOT_FOUND';
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-3.5" role="alert">
      <p className="min-w-0 text-sm font-medium text-rose-700 dark:text-rose-300">{notFound ? 'User not found' : error.message}</p>
      {notFound ? (
        <button type="button" onClick={onEdit} className="shrink-0 text-sm font-medium text-primary underline underline-offset-2">
          Edit username
        </button>
      ) : (
        <button type="button" onClick={onRetry} className="shrink-0 text-sm font-medium text-primary underline underline-offset-2">
          Try again
        </button>
      )}
    </div>
  );
}

function footerText(loading: boolean, profile: PlatformProfile | undefined, error: ApiError | undefined, showError: boolean): string {
  if (loading) return profile ? 'Refreshing…' : 'Loading stats…';
  if (error && profile && !showError) return `Couldn't refresh · updated ${timeAgo(profile.fetchedAt)}`;
  if (profile && !showError) return `Updated ${timeAgo(profile.fetchedAt)}`;
  return error ? 'No stats yet' : '';
}

/**
 * One coding platform: coloured top border, icon + name + profile link, a grey
 * panel with three stats, and a footer with freshness + refresh.
 */
export function PlatformCard({ id, account }: { id: PlatformId; account?: AccountLink }) {
  const p = PLATFORMS[id];
  const headingId = `platform-${id}`;
  const { profile, loading, error, refresh } = usePlatformProfile(id, account?.username);
  const [connecting, setConnecting] = useState(false);
  const refreshButton = useRef<HTMLButtonElement>(null);
  const connectButton = useRef<HTMLButtonElement>(null);
  // after the dialog closes, the button that opened it may be gone (Connect → stats)
  const closeDialog = () => {
    setConnecting(false);
    requestAnimationFrame(() => {
      if (document.activeElement && document.activeElement !== document.body) return;
      (refreshButton.current ?? connectButton.current)?.focus();
    });
  };
  const showError = !!error && (error.code === 'USER_NOT_FOUND' || !profile);
  const sub = profile && !showError ? subtitle(profile) : null;

  return (
    <article aria-labelledby={headingId} className="card flex h-full flex-col border-t-[3px]" style={{ borderTopColor: p.color }}>
      <div className="flex items-center gap-3 px-5 pt-5">
        <PlatformIcon id={id} />
        <div className="min-w-0">
          <h2 id={headingId} className="text-[15px] font-semibold leading-tight">
            {p.name}
          </h2>
          {account ? (
            <a
              href={profile?.profileUrl ?? p.profileUrl(account.username)}
              target="_blank"
              rel="noreferrer"
              className="mt-0.5 inline-flex max-w-full items-center gap-1 text-sm text-secondary transition-colors hover:text-primary"
            >
              <span className="truncate">@{profile?.username ?? account.username}</span>
              <ExternalLink size={12} aria-hidden className="shrink-0" />
              <span className="sr-only">(opens {p.name} in a new tab)</span>
            </a>
          ) : (
            <p className="mt-0.5 text-sm text-muted">Not connected</p>
          )}
          {sub && <p className="mt-0.5 truncate text-xs">{sub}</p>}
        </div>
      </div>

      <div className="mx-4 mt-4 rounded-xl border border-line-subtle bg-subtle">
        {!account ? (
          <p className="px-4 py-4 text-sm leading-relaxed text-secondary">
            Add your {p.name} username to see your {p.statsBlurb} here.
          </p>
        ) : showError && error ? (
          <ErrorPanel error={error} onRetry={refresh} onEdit={() => setConnecting(true)} />
        ) : (
          <StatsPanel stats={profile ? statsFor(profile) : undefined} loading={loading} />
        )}
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 px-5 pb-4 pt-3.5">
        {account ? (
          <>
            <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted" aria-live="polite">
              {profile && profile.warnings.length > 0 && !showError && (
                <span className="shrink-0 text-amber-600 dark:text-amber-300" title={profile.warnings.join('\n')}>
                  <TriangleAlert size={13} aria-hidden />
                  <span className="sr-only">Some stats could not be read: {profile.warnings.join(' ')}</span>
                </span>
              )}
              <span className="truncate">{footerText(loading, profile, error, showError)}</span>
            </span>
            <button
              ref={refreshButton}
              type="button"
              onClick={refresh}
              disabled={loading}
              title={error && profile ? error.message : `Refresh ${p.name} stats`}
              aria-label={`Refresh ${p.name} stats`}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted transition-colors hover:bg-muted hover:text-primary disabled:cursor-wait"
            >
              <RefreshCw size={15} aria-hidden className={loading ? 'animate-spin' : ''} />
            </button>
          </>
        ) : (
          <>
            <span className="text-xs text-muted">Public username only, no password</span>
            <button
              ref={connectButton}
              type="button"
              onClick={() => setConnecting(true)}
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-medium text-primary-fg transition-colors hover:bg-primary-hover"
            >
              <Link2 size={14} aria-hidden /> Connect
              <span className="sr-only">{p.name}</span>
            </button>
          </>
        )}
      </div>
      <ConnectModal id={id} open={connecting} onClose={closeDialog} initialUsername={account?.username} />
    </article>
  );
}
