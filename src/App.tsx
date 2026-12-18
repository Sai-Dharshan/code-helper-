import { Suspense, lazy, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppShell, PageFrame } from './components/shell/Shell';
import { ToastProvider } from './components/Toast';
import { SITE_NAME } from './config';
import DashboardPage from './pages/DashboardPage';
import NotFound from './pages/NotFound';
import ProblemListPage from './pages/ProblemListPage';
import SettingsPage from './pages/SettingsPage';
import TopicsPage, { TopicProblemsPage } from './pages/TopicsPage';

// the problem page (markdown, hints, compare view) is its own chunk
const ProblemPage = lazy(() => import('./pages/ProblemPage'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

/** `/` is the dashboard; old `/?q=…` list links (from before the dashboard) keep working. */
function Home() {
  const { search } = useLocation();
  return <Navigate to={search ? `/problems${search}` : '/dashboard'} replace />;
}

function NotFoundPage() {
  return (
    <PageFrame crumbs={[{ label: 'Not found' }]}>
      <NotFound />
    </PageFrame>
  );
}

export default function App() {
  useEffect(() => {
    document.title = SITE_NAME;
  }, []);

  return (
    <ToastProvider>
      <a
        href="#main"
        className="sr-only z-[70] rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-fg focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Skip to content
      </a>
      <ScrollToTop />
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<Home />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="problems" element={<ProblemListPage />} />
          <Route
            path="problems/:slug"
            element={
              <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
                <ProblemPage />
              </Suspense>
            }
          />
          <Route path="topics" element={<TopicsPage />} />
          <Route path="topics/:topicId" element={<TopicProblemsPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </ToastProvider>
  );
}
