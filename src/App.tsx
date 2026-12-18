import { Suspense, lazy, useEffect } from 'react';
import { Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { AppHeader } from './components/AppHeader';
import { ToastProvider } from './components/Toast';
import { SITE_NAME } from './config';
import NotFound from './pages/NotFound';
import ProblemListPage from './pages/ProblemListPage';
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

function SiteLayout() {
  return (
    <div className="min-h-screen">
      <AppHeader />
      <main id="main" className="mx-auto w-full max-w-[1320px] px-4 pb-16 pt-6 sm:px-6">
        <Outlet />
      </main>
    </div>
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
        className="sr-only z-[70] rounded-md bg-ink px-3 py-2 text-sm font-medium text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Skip to content
      </a>
      <ScrollToTop />
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<ProblemListPage />} />
          <Route path="topics" element={<TopicsPage />} />
          <Route path="topics/:topicId" element={<TopicProblemsPage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route
          path="problems/:slug"
          element={
            <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
              <ProblemPage />
            </Suspense>
          }
        />
      </Routes>
    </ToastProvider>
  );
}
