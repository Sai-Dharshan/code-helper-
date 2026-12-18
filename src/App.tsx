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
      <main className="mx-auto w-full max-w-[1320px] px-4 pb-16 pt-6 sm:px-6">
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
