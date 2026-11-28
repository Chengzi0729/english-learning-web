import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Layout } from '@/components/Layout';

const DashboardPage = lazy(() => import('@/pages/DashboardPage/DashboardPage'));
const WordsPage = lazy(() => import('@/pages/WordsPage/WordsPage'));
const VocabTestPage = lazy(() => import('@/pages/VocabTestPage/VocabTestPage'));
const SentencesPage = lazy(() => import('@/pages/SentencesPage/SentencesPage'));
const ReadingPage = lazy(() => import('@/pages/ReadingPage/ReadingPage'));
const ReadingDetailPage = lazy(() => import('@/pages/ReadingDetailPage/ReadingDetailPage'));
const MistakesPage = lazy(() => import('@/pages/MistakesPage/MistakesPage'));
const StatsPage = lazy(() => import('@/pages/StatsPage/StatsPage'));
const ExamsPage = lazy(() => import('@/pages/ExamsPage/ExamsPage'));
const AiChatPage = lazy(() => import('@/pages/AiChatPage/AiChatPage'));
const SettingsPage = lazy(() => import('@/pages/SettingsPage/SettingsPage'));
const EvalPage = lazy(() => import('@/pages/EvalPage/EvalPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage/NotFoundPage'));

function PageFallback() {
  return (
    <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">
      页面加载中…
    </div>
  );
}

export default function App() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<DashboardPage />} />
          <Route path="words" element={<WordsPage />} />
          <Route path="vocab-test" element={<VocabTestPage />} />
          <Route path="sentences" element={<SentencesPage />} />
          <Route path="reading" element={<ReadingPage />} />
          <Route path="reading/:id" element={<ReadingDetailPage />} />
          <Route path="mistakes" element={<MistakesPage />} />
          <Route path="stats" element={<StatsPage />} />
          <Route path="exams" element={<ExamsPage />} />
          <Route path="ai-chat" element={<AiChatPage />} />
          <Route path="eval" element={<EvalPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
