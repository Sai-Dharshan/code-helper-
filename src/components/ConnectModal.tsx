import { Check, Search, X } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useModal } from '../hooks/useModal';
import { ApiError, fetchProfile, saveCachedProfile } from '../lib/platforms/client';
import { PLATFORMS, type PlatformId } from '../lib/platforms/meta';
import type { PlatformProfile } from '../lib/platforms/types';
import { connectAccount } from '../lib/settings';
import { PlatformIcon, StatsPanel, statsFor, subtitle } from './platformDisplay';
import { useToast } from './Toast';

type CheckState =
  | { status: 'idle' }
  | { status: 'checking'; username: string }
  | { status: 'ok'; username: string; profile: PlatformProfile }
  | { status: 'error'; username: string; error: ApiError };

/**
 * Connect or change one platform's username: type it (validated as you type),
 * Check it against our API to see a preview, then Save.
 */
export function ConnectModal({ id, open, onClose, initialUsername = '' }: { id: PlatformId; open: boolean; onClose: () => void; initialUsername?: string }) {
  if (!open) return null;
  return createPortal(<Dialog id={id} onClose={onClose} initialUsername={initialUsername} />, document.body);
}

function Dialog({ id, onClose, initialUsername }: { id: PlatformId; onClose: () => void; initialUsername: string }) {
  const p = PLATFORMS[id];
  const toast = useToast();
  const panel = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const controller = useRef<AbortController | null>(null);
  const [draft, setDraft] = useState(initialUsername);
  const [check, setCheck] = useState<CheckState>({ status: 'idle' });
  const titleId = useId();
  const hintId = useId();
  useModal(panel, true, onClose, input);
  useEffect(() => () => controller.current?.abort(), []);

  const username = draft.trim();
  const valid = p.usernamePattern.test(username);
  const showInvalid = username !== '' && !valid;
  // a result only counts for the exact username that was checked
  const current = check.status !== 'idle' && check.username === username ? check : null;
  const notFound = current?.status === 'error' && current.error.code === 'USER_NOT_FOUND';

  const runCheck = () => {
    if (!valid) return;
    controller.current?.abort();
    const ctrl = new AbortController();
    controller.current = ctrl;
    setCheck({ status: 'checking', username });
    fetchProfile(id, username, ctrl.signal).then(
      (profile) => !ctrl.signal.aborted && setCheck({ status: 'ok', username, profile }),
      (e: unknown) =>
        !ctrl.signal.aborted && setCheck({ status: 'error', username, error: e instanceof ApiError ? e : new ApiError('UPSTREAM_DOWN', String(e)) }),
    );
  };

  const save = () => {
    if (!valid || notFound) return;
    // Codeforces and LeetCode report the canonical spelling; keep that
    const name = current?.status === 'ok' ? current.profile.username : username;
    if (connectAccount(id, name)) return;
    if (current?.status === 'ok') saveCachedProfile(id, name, current.profile);
    toast(`${p.name} connected as @${name}`);
    onClose();
  };

  // Enter checks first, then saves
  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (current?.status === 'ok') save();
    else if (current?.status !== 'checking') runCheck();
  };

  const canSave = valid && !notFound && current?.status !== 'checking';
  const saveLabel = current?.status === 'error' && !notFound ? 'Save anyway' : 'Save';

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center p-0 sm:items-center sm:p-4">
      <div className="absolute inset-0 animate-fade-in bg-overlay/40 dark:bg-overlay/60" onClick={onClose} aria-hidden />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative w-full max-w-md animate-fade-in rounded-t-2xl border border-line bg-card shadow-xl sm:rounded-2xl"
      >
        <div className="flex items-center gap-3 border-b border-line px-5 py-4">
          <PlatformIcon id={id} size="sm" />
          <h2 id={titleId} className="text-[15px] font-semibold">
            {initialUsername ? `Change ${p.name} username` : `Connect ${p.name}`}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="ml-auto inline-flex h-8 w-8 items-center justify-center rounded-md text-muted hover:bg-muted hover:text-primary"
            aria-label="Close"
          >
            <X size={17} aria-hidden />
          </button>
        </div>

        <form onSubmit={onSubmit} noValidate className="px-5 py-4">
          <label htmlFor={`${titleId}-input`} className="block text-sm font-medium text-body">
            Your public {p.name} username
          </label>
          <div className="mt-1.5 flex gap-2">
            <input
              ref={input}
              id={`${titleId}-input`}
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              aria-invalid={showInvalid}
              aria-describedby={hintId}
              placeholder="username"
              className={`h-10 min-w-0 flex-1 rounded-lg border bg-card px-3 font-mono text-sm placeholder:text-placeholder ${showInvalid ? 'border-rose-300 dark:border-rose-500/40' : 'border-input'}`}
            />
            <button
              type="button"
              onClick={runCheck}
              disabled={!valid || current?.status === 'checking'}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-line bg-card px-3 text-sm font-medium text-body transition-colors hover:border-line-strong hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Search size={14} aria-hidden /> {current?.status === 'checking' ? 'Checking…' : 'Check'}
            </button>
          </div>
          <p id={hintId} className={`mt-1.5 text-xs ${showInvalid ? 'text-rose-700 dark:text-rose-300' : 'text-muted'}`}>
            {showInvalid ? `That doesn't look like a ${p.name} username. Use ${p.usernameHint}.` : `${p.usernameHint}. No password needed.`}
          </p>

          <div className="mt-4 min-h-[112px]" aria-live="polite">
            {current?.status === 'checking' && (
              <div className="rounded-xl border border-line-subtle bg-subtle">
                <StatsPanel loading />
              </div>
            )}
            {current?.status === 'ok' && <Preview profile={current.profile} />}
            {current?.status === 'error' && (
              <div className="rounded-xl border border-rose-100 dark:border-rose-500/20 bg-rose-50 dark:bg-rose-500/10 px-4 py-3 text-sm text-rose-800 dark:text-rose-300" role="alert">
                {notFound ? (
                  <>
                    No {p.name} user called <span className="font-mono">{username}</span>. Check the spelling.
                  </>
                ) : (
                  <>{current.error.message} You can still save the username and the stats will load later.</>
                )}
              </div>
            )}
            {!current && (
              <p className="rounded-xl border border-dashed border-line px-4 py-3 text-sm text-muted">
                Press <span className="font-medium text-body">Check</span> to preview your {p.statsBlurb} before saving.
              </p>
            )}
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 items-center rounded-lg border border-line bg-card px-3.5 text-sm text-body hover:border-line-strong hover:text-primary"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={save}
              disabled={!canSave}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-sm font-medium text-primary-fg transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Check size={14} aria-hidden /> {saveLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Preview({ profile }: { profile: PlatformProfile }) {
  const sub = subtitle(profile);
  return (
    <div className="rounded-xl border border-emerald-100 dark:border-emerald-500/20 bg-subtle">
      <div className="flex items-center justify-between gap-3 px-4 pt-3">
        <span className="min-w-0 truncate text-sm font-medium">@{profile.username}</span>
        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
          <Check size={13} aria-hidden /> Found
        </span>
      </div>
      {sub && <p className="truncate px-4 text-xs">{sub}</p>}
      <StatsPanel stats={statsFor(profile)} loading={false} />
    </div>
  );
}
