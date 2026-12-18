import { ArrowLeft, Compass } from 'lucide-react';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { SITE_NAME } from '../config';

export default function NotFound({ what = 'page' }: { what?: string }) {
  useEffect(() => {
    document.title = `Not found · ${SITE_NAME}`;
  }, []);
  return (
    <div className="mx-auto mt-16 max-w-md text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-line bg-card">
        <Compass size={22} className="text-muted" aria-hidden />
      </div>
      <p className="eyebrow mt-6">404</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">We couldn't find that {what}</h1>
      <p className="mt-2 text-sm text-muted">The link may be mistyped, or the problem hasn't been added to the sheet yet.</p>
      <Link
        to="/problems"
        className="mt-6 inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-fg hover:bg-primary-hover"
      >
        <ArrowLeft size={15} aria-hidden /> All problems
      </Link>
    </div>
  );
}
