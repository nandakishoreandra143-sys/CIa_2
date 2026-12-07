import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary.jsx';
import { ToastProvider } from './components/ToastProvider.jsx';
import { Layout } from './components/Layout.jsx';
import { DirectoryPage } from './pages/DirectoryPage.jsx';
import { LocationDetailPage } from './pages/LocationDetailPage.jsx';
import { AddLocationPage } from './pages/AddLocationPage.jsx';
import { ModerationPage } from './pages/ModerationPage.jsx';
import { NotFoundPage } from './pages/NotFoundPage.jsx';

export function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <BrowserRouter>
          <Layout>
            <Routes>
              <Route path="/" element={<DirectoryPage />} />
              <Route path="/locations/:id" element={<LocationDetailPage />} />
              <Route path="/add" element={<AddLocationPage />} />
              <Route path="/review" element={<ModerationPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Layout>
        </BrowserRouter>
      </ToastProvider>
    </ErrorBoundary>
  );
}

export default App;
