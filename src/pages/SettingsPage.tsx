import { Check, Download, ExternalLink, Link2, Pencil, RotateCcw, Unlink, Upload } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PlatformIcon } from '../components/PlatformCard';
import { PageFrame } from '../components/shell/Shell';
import { useToast } from '../components/Toast';
import { SITE_NAME } from '../config';
import { PLATFORM_ORDER, PLATFORMS, type PlatformId } from '../lib/platforms/meta';
import { exportProgress, importProgress, resetProgress } from '../lib/progress';
import { connectAccount, disconnectAccount, setDisplayName, useSettings, type AccountLink } from '../lib/settings';

const btn =
  'inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-sm text-stone-700 transition-colors hover:border-stone-300 hover:text-ink';
const primary =
  'inline-flex h-9 items-center gap-1.5 rounded-lg bg-ink px-3.5 text-sm font-medium text-white transition-colors hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-40';

export default function SettingsPage() {
  const settings = useSettings();
  const [sp, setSp] = useSearchParams();
  const requested = sp.get('connect');
  const focusId = PLATFORM_ORDER.includes(requested as PlatformId) ? (requested as PlatformId) : null;

  useEffect(() => {
    document.title = `Settings · ${SITE_NAME}`;
  }, []);

  return (
    <PageFrame crumbs={[{ label: 'Settings' }]}>
      <div className="mx-auto max-w-3xl">
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-stone-500">Everything here is stored only in this browser.</p>

        <Section title="Profile" description="Your name is used for the greeting and the initials in the sidebar.">
          <NameField value={settings.displayName} />
        </Section>

        <Section
          title="Connected accounts"
          description="Add your public username on each platform. No password or sign-in is needed, and you can disconnect at any time."
        >
          <ul className="divide-y divide-line">
            {PLATFORM_ORDER.map((id) => (
              <AccountRow
                key={id}
                id={id}
                account={settings.accounts[id]}
                autoEdit={focusId === id}
                onAutoEditDone={() => setSp({}, { replace: true })}
              />
            ))}
          </ul>
        </Section>

        <ProgressSection />
      </div>
    </PageFrame>
  );
}

function Section({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="card mt-5 px-5 py-5">
      <h2 id={id} className="text-[15px] font-semibold">
        {title}
      </h2>
      <p className="mt-1 text-sm text-stone-500">{description}</p>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function NameField({ value }: { value: string }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-stone-700">
        Display name
      </label>
      <input
        id={id}
        type="text"
        value={value}
        maxLength={40}
        autoComplete="name"
        placeholder="e.g. Sam Rivera"
        onChange={(e) => setDisplayName(e.target.value)}
        className="mt-1.5 h-10 w-full max-w-sm rounded-lg border border-line bg-white px-3 text-sm placeholder:text-stone-400"
      />
      <p className="mt-1.5 text-xs text-stone-500">Saved as you type.</p>
    </div>
  );
}

function AccountRow({
  id,
  account,
  autoEdit,
  onAutoEditDone,
}: {
  id: PlatformId;
  account?: AccountLink;
  autoEdit: boolean;
  onAutoEditDone: () => void;
}) {
  const p = PLATFORMS[id];
  const toast = useToast();
  const [editing, setEditing] = useState(autoEdit);
  const [draft, setDraft] = useState(account?.username ?? '');
  const input = useRef<HTMLInputElement>(null);
  const rowRef = useRef<HTMLLIElement>(null);
  const inputId = useId();
  const hintId = useId();

  // arriving from a dashboard "Connect" button: open this row's form
  useEffect(() => {
    if (!autoEdit) return;
    setEditing(true);
    rowRef.current?.scrollIntoView({ block: 'center' });
    onAutoEditDone();
  }, [autoEdit]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (editing) input.current?.focus();
  }, [editing]);

  const trimmed = draft.trim();
  const invalid = trimmed !== '' && !p.usernamePattern.test(trimmed);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (connectAccount(id, trimmed)) return; // returns an error message when invalid
    setEditing(false);
    toast(`${p.name} connected as @${trimmed}`);
  };

  const disconnect = () => {
    disconnectAccount(id);
    setDraft('');
    toast(`${p.name} disconnected`);
  };

  return (
    <li ref={rowRef} id={`account-${id}`} className="py-4 first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-center gap-3">
        <PlatformIcon id={id} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">{p.name}</p>
          {account ? (
            <a
              href={p.profileUrl(account.username)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex max-w-full items-center gap-1 text-sm text-stone-600 hover:text-ink"
            >
              <span className="truncate">@{account.username}</span>
              <ExternalLink size={12} aria-hidden className="shrink-0" />
              <span className="sr-only">(opens {p.name} in a new tab)</span>
            </a>
          ) : (
            <p className="text-sm text-stone-500">Not connected</p>
          )}
        </div>
        {!editing && (
          <div className="flex gap-2">
            {account ? (
              <>
                <button
                  type="button"
                  className={btn}
                  onClick={() => {
                    setDraft(account.username);
                    setEditing(true);
                  }}
                >
                  <Pencil size={14} aria-hidden /> Edit <span className="sr-only">{p.name} username</span>
                </button>
                <button type="button" className={`${btn} text-rose-700 hover:border-rose-200 hover:text-rose-800`} onClick={disconnect}>
                  <Unlink size={14} aria-hidden /> Disconnect <span className="sr-only">{p.name}</span>
                </button>
              </>
            ) : (
              <button type="button" className={primary} onClick={() => setEditing(true)}>
                <Link2 size={14} aria-hidden /> Connect <span className="sr-only">{p.name}</span>
              </button>
            )}
          </div>
        )}
      </div>

      {editing && (
        <form onSubmit={save} className="mt-3 rounded-xl border border-line bg-stone-50 p-3 sm:ml-12" noValidate>
          <label htmlFor={inputId} className="text-sm font-medium text-stone-700">
            {p.name} username
          </label>
          <div className="mt-1.5 flex flex-wrap gap-2">
            <input
              ref={input}
              id={inputId}
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              aria-invalid={invalid}
              aria-describedby={hintId}
              className={`h-9 min-w-0 flex-1 rounded-lg border bg-white px-3 font-mono text-sm ${invalid ? 'border-rose-300' : 'border-line'}`}
            />
            <button type="submit" className={primary} disabled={!trimmed || invalid}>
              <Check size={14} aria-hidden /> Save
            </button>
            <button type="button" className={btn} onClick={() => setEditing(false)}>
              Cancel
            </button>
          </div>
          <p id={hintId} className={`mt-1.5 text-xs ${invalid ? 'text-rose-700' : 'text-stone-500'}`} aria-live="polite">
            {invalid ? `That doesn't look like a ${p.name} username. Use ${p.usernameHint}.` : `Your public handle: ${p.usernameHint}.`}
          </p>
        </form>
      )}
    </li>
  );
}

function ProgressSection() {
  const toast = useToast();
  const fileInput = useRef<HTMLInputElement>(null);

  const download = () => {
    const blob = new Blob([exportProgress()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${SITE_NAME.toLowerCase().replace(/\s+/g, '-')}-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast('Progress exported');
  };

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow importing the same file twice
    if (!file) return;
    const result = importProgress(await file.text());
    toast(result.ok ? 'Progress imported' : result.error);
  };

  const reset = () => {
    if (window.confirm('Reset all progress? Solved problems, bookmarks, revealed hints and streaks will be cleared.')) {
      resetProgress();
      toast('Progress reset');
    }
  };

  return (
    <Section
      title="Your progress"
      description="Solved problems, bookmarks, revealed hints and streak days. Export a copy to move it to another browser."
    >
      <div className="flex flex-wrap gap-2">
        <button type="button" className={btn} onClick={download}>
          <Download size={14} aria-hidden /> Export as JSON
        </button>
        <button type="button" className={btn} onClick={() => fileInput.current?.click()}>
          <Upload size={14} aria-hidden /> Import from JSON…
        </button>
        <button type="button" className={`${btn} text-rose-700 hover:border-rose-200 hover:text-rose-800`} onClick={reset}>
          <RotateCcw size={14} aria-hidden /> Reset progress…
        </button>
      </div>
      <input ref={fileInput} type="file" accept="application/json,.json" className="hidden" onChange={onFile} aria-hidden tabIndex={-1} />
    </Section>
  );
}
