import { Download, RotateCcw, Settings, Upload } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { SITE_NAME } from '../config';
import { exportProgress, importProgress, resetProgress } from '../lib/progress';
import { useToast } from './Toast';

/** Header menu: export, import or reset the localStorage progress. */
export function SettingsMenu() {
  const [open, setOpen] = useState(false);
  const toast = useToast();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        button.current?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onClick);
    root.current?.querySelector<HTMLElement>('[role=menuitem]')?.focus();
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousedown', onClick);
    };
  }, [open]);

  const download = () => {
    const blob = new Blob([exportProgress()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${SITE_NAME.toLowerCase().replace(/\s+/g, '-')}-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setOpen(false);
    toast('Progress exported');
  };

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow importing the same file twice
    if (!file) return;
    const result = importProgress(await file.text());
    setOpen(false);
    toast(result.ok ? 'Progress imported' : result.error);
  };

  const reset = () => {
    setOpen(false);
    if (window.confirm('Reset all progress? Solved problems, bookmarks and revealed hints will be cleared.')) {
      resetProgress();
      toast('Progress reset');
    }
  };

  // simple arrow-key navigation between the three items
  const onMenuKey = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const items = [...(root.current?.querySelectorAll<HTMLElement>('[role=menuitem]') ?? [])];
    const i = items.indexOf(document.activeElement as HTMLElement);
    items[(i + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length]?.focus();
  };

  const item = 'flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm text-stone-700 hover:bg-stone-50 hover:text-ink focus-visible:bg-stone-50';

  return (
    <div ref={root} className="relative">
      <button
        ref={button}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Settings"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-stone-500 transition-colors hover:bg-stone-100 hover:text-ink"
      >
        <Settings size={16} aria-hidden />
      </button>
      {open && (
        <div
          role="menu"
          aria-label="Progress"
          onKeyDown={onMenuKey}
          className="absolute right-0 top-10 z-40 w-60 animate-fade-in rounded-xl border border-line bg-white p-1.5 shadow-lg"
        >
          <p className="px-2.5 pb-1 pt-1.5 text-[11px] uppercase tracking-wide text-stone-500">Your progress</p>
          <button type="button" role="menuitem" className={item} onClick={download}>
            <Download size={15} aria-hidden /> Export as JSON
          </button>
          <button type="button" role="menuitem" className={item} onClick={() => fileInput.current?.click()}>
            <Upload size={15} aria-hidden /> Import from JSON…
          </button>
          <div className="my-1 h-px bg-line" aria-hidden />
          <button type="button" role="menuitem" className={`${item} text-rose-700 hover:text-rose-800`} onClick={reset}>
            <RotateCcw size={15} aria-hidden /> Reset progress…
          </button>
          <p className="px-2.5 pb-1.5 pt-1 text-[11px] leading-snug text-stone-500">Progress is stored only in this browser.</p>
        </div>
      )}
      <input ref={fileInput} type="file" accept="application/json,.json" className="hidden" onChange={onFile} aria-hidden tabIndex={-1} />
    </div>
  );
}
