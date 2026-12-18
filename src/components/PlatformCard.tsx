import { ChartColumn, ChefHat, CodeXml, ExternalLink, Link2, RefreshCw, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PLATFORMS, type PlatformId } from '../lib/platforms/meta';
import type { AccountLink } from '../lib/settings';

const ICONS: Record<PlatformId, LucideIcon> = { leetcode: CodeXml, codechef: ChefHat, codeforces: ChartColumn };

/** The platform's icon on its tinted tile. */
export function PlatformIcon({ id, size = 'md' }: { id: PlatformId; size?: 'sm' | 'md' }) {
  const Icon = ICONS[id];
  const p = PLATFORMS[id];
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-xl ${size === 'md' ? 'h-11 w-11' : 'h-9 w-9'}`}
      style={{ backgroundColor: p.tint, color: p.color }}
      aria-hidden
    >
      <Icon size={size === 'md' ? 20 : 17} strokeWidth={2.1} />
    </span>
  );
}

/**
 * One coding platform: coloured top border, icon + name + profile link, a grey
 * panel with three stats, and a footer with freshness + refresh.
 * Stats are "—" until the API step fills them in.
 */
export function PlatformCard({ id, account }: { id: PlatformId; account?: AccountLink }) {
  const p = PLATFORMS[id];
  const headingId = `platform-${id}`;

  return (
    <article
      aria-labelledby={headingId}
      className="card flex h-full flex-col overflow-hidden border-t-[3px]"
      style={{ borderTopColor: p.color }}
    >
      <div className="flex items-center gap-3 px-5 pt-5">
        <PlatformIcon id={id} />
        <div className="min-w-0">
          <h2 id={headingId} className="text-[15px] font-semibold leading-tight">
            {p.name}
          </h2>
          {account ? (
            <a
              href={p.profileUrl(account.username)}
              target="_blank"
              rel="noreferrer"
              className="mt-0.5 inline-flex max-w-full items-center gap-1 text-sm text-stone-600 transition-colors hover:text-ink"
            >
              <span className="truncate">@{account.username}</span>
              <ExternalLink size={12} aria-hidden className="shrink-0" />
              <span className="sr-only">(opens {p.name} in a new tab)</span>
            </a>
          ) : (
            <p className="mt-0.5 text-sm text-stone-500">Not connected</p>
          )}
        </div>
      </div>

      <div className="mx-4 mt-4 rounded-xl border border-stone-100 bg-stone-50">
        {account ? (
          <dl className="grid grid-cols-3 divide-x divide-stone-200 py-3.5">
            {p.statLabels.map((label) => (
              <div key={label} className="flex flex-col-reverse items-center gap-1 px-2 text-center">
                <dt className="text-[11px] leading-tight text-stone-500">{label}</dt>
                <dd className="font-mono text-lg font-semibold leading-none text-stone-500">
                  <span aria-hidden>—</span>
                  <span className="sr-only">not loaded yet</span>
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="px-4 py-4 text-sm leading-relaxed text-stone-600">
            Add your {p.name} username to see your {p.statsBlurb} here.
          </p>
        )}
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 px-5 pb-4 pt-3.5">
        {account ? (
          <>
            <span className="text-xs text-stone-500">Not fetched yet</span>
            <button
              type="button"
              disabled
              title="Live stats arrive in the next step"
              aria-label={`Refresh ${p.name} stats`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-stone-500 transition-colors hover:bg-stone-100 hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
            >
              <RefreshCw size={15} aria-hidden />
            </button>
          </>
        ) : (
          <>
            <span className="text-xs text-stone-500">Public username only, no password</span>
            <Link
              to={`/settings?connect=${id}`}
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-ink px-3 text-sm font-medium text-white transition-colors hover:bg-stone-800"
            >
              <Link2 size={14} aria-hidden /> Connect
              <span className="sr-only">{p.name}</span>
            </Link>
          </>
        )}
      </div>
    </article>
  );
}
