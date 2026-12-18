import { Download, ExternalLink, Link2, Pencil, RotateCcw, Unlink, Upload } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ConnectModal } from '../components/ConnectModal';
import { PlatformIcon } from '../components/platformDisplay';
import { PageFrame } from '../components/shell/Shell';
import { THEME_OPTIONS } from '../components/shell/ThemeToggle';
import { useToast } from '../components/Toast';
import { SITE_NAME } from '../config';
import { PLATFORM_ORDER, PLATFORMS, type PlatformId } from '../lib/platforms/meta';
import { exportProgress, importProgress, resetProgress } from '../lib/progress';
import { disconnectAccount, setDisplayName, setThemeSetting, useSettings, type AccountLink, type ThemeSetting } from '../lib/settings';

const btn =
  'inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-card px-3 text-sm text-body transition-colors hover:border-line-strong hover:text-primary';
/** Destructive actions: neutral at rest, red on hover (exactly how they looked before dark mode). */
const dangerBtn =
  'inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-card px-3 text-sm text-body transition-colors hover:border-line-strong hover:text-rose-800 dark:hover:text-rose-300';
const primary =
  'inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-sm font-medium text-primary-fg transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-40';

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
        <p className="mt-1 text-sm text-muted">Everything here is stored only in this browser.</p>

        <Section title="Profile" description="Your name is used for the greeting and the initials in the sidebar.">
          <NameField value={settings.displayName} />
        </Section>

        <Section
          title="Appearance"
          description="Light, dark, or follow your device. Shift+D switches between light and dark anywhere on the site."
          themeControl
        >
          <ThemePicker value={settings.theme} />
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
                autoOpen={focusId === id}
                onAutoOpenDone={() => setSp({}, { replace: true })}
              />
            ))}
          </ul>
        </Section>

        <ProgressSection />
      </div>
    </PageFrame>
  );
}

function Section({
  title,
  description,
  children,
  themeControl,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  themeControl?: boolean;
}) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="card mt-5 px-5 py-5" data-theme-control={themeControl || undefined}>
      <h2 id={id} className="text-[15px] font-semibold">
        {title}
      </h2>
      <p className="mt-1 text-sm text-muted">{description}</p>
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** Light / Dark / System as a radio group (arrow keys move between them). */
function ThemePicker({ value }: { value: ThemeSetting }) {
  const name = useId();
  return (
    <fieldset>
      <legend className="sr-only">Theme</legend>
      <div className="grid grid-cols-3 gap-2 sm:max-w-md">
        {THEME_OPTIONS.map(({ id, label, icon: Icon }) => (
          <label
            key={id}
            className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border px-3 py-3 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-focus has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-card ${
              value === id ? 'border-primary bg-subtle font-medium text-primary' : 'border-line text-secondary hover:border-line-strong hover:text-primary'
            }`}
          >
            <input type="radio" name={name} value={id} checked={value === id} onChange={() => setThemeSetting(id)} className="sr-only" />
            <Icon size={18} aria-hidden />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function NameField({ value }: { value: string }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-body">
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
        className="mt-1.5 h-10 w-full max-w-sm rounded-lg border border-input bg-card px-3 text-sm placeholder:text-placeholder"
      />
      <p className="mt-1.5 text-xs text-muted">Saved as you type.</p>
    </div>
  );
}

function AccountRow({
  id,
  account,
  autoOpen,
  onAutoOpenDone,
}: {
  id: PlatformId;
  account?: AccountLink;
  autoOpen: boolean;
  onAutoOpenDone: () => void;
}) {
  const p = PLATFORMS[id];
  const toast = useToast();
  const [open, setOpen] = useState(false);

  // arriving with ?connect=<id>: open this platform's dialog once
  useEffect(() => {
    if (!autoOpen) return;
    setOpen(true);
    onAutoOpenDone();
  }, [autoOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  const disconnect = () => {
    disconnectAccount(id);
    toast(`${p.name} disconnected`);
  };

  return (
    <li id={`account-${id}`} className="py-4 first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-center gap-3">
        <PlatformIcon id={id} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">{p.name}</p>
          {account ? (
            <a
              href={p.profileUrl(account.username)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex max-w-full items-center gap-1 text-sm text-secondary hover:text-primary"
            >
              <span className="truncate">@{account.username}</span>
              <ExternalLink size={12} aria-hidden className="shrink-0" />
              <span className="sr-only">(opens {p.name} in a new tab)</span>
            </a>
          ) : (
            <p className="text-sm text-muted">Not connected</p>
          )}
        </div>
        <div className="flex gap-2">
          {account ? (
            <>
              <button type="button" className={btn} onClick={() => setOpen(true)}>
                <Pencil size={14} aria-hidden /> Edit <span className="sr-only">{p.name} username</span>
              </button>
              <button type="button" className={dangerBtn} onClick={disconnect}>
                <Unlink size={14} aria-hidden /> Disconnect <span className="sr-only">{p.name}</span>
              </button>
            </>
          ) : (
            <button type="button" className={primary} onClick={() => setOpen(true)}>
              <Link2 size={14} aria-hidden /> Connect <span className="sr-only">{p.name}</span>
            </button>
          )}
        </div>
      </div>
      <ConnectModal id={id} open={open} onClose={() => setOpen(false)} initialUsername={account?.username} />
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
        <button type="button" className={dangerBtn} onClick={reset}>
          <RotateCcw size={14} aria-hidden /> Reset progress…
        </button>
      </div>
      <input ref={fileInput} type="file" accept="application/json,.json" className="hidden" onChange={onFile} aria-hidden tabIndex={-1} />
    </Section>
  );
}
