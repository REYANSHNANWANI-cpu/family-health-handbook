import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import { ToastProvider } from './components/Toast';
import HomePage from './pages/HomePage';
import HandbookPage from './pages/HandbookPage';
import ChapterDetailPage from './pages/ChapterDetailPage';
import FirstAidPage from './pages/FirstAidPage';
import TrackerPage from './pages/TrackerPage';
import ContactsPage from './pages/ContactsPage';
import MelaHubPage from './pages/MelaHubPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/handbook" element={<HandbookPage />} />
            <Route path="/handbook/:slug" element={<ChapterDetailPage />} />
            <Route path="/first-aid" element={<FirstAidPage />} />
            <Route path="/tracker" element={<TrackerPage />} />
            <Route path="/contacts" element={<ContactsPage />} />
            <Route path="/mela" element={<MelaHubPage />} />
            <Route path="*" element={<HomePage />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </ToastProvider>
  );
}
