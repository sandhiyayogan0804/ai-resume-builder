import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Home from './components/Home';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ResumeBuilder from './pages/ResumeBuilder';
import ResumeTemplates from './pages/ResumeTemplates';
import ResumePreviewPage from './pages/ResumePreviewPage';
import ATSAnalysisPage from './pages/ATSAnalysisPage';
import PDFDownloadPage from './pages/PDFDownloadPage';
import ThemeCustomizationPage from './pages/ThemeCustomizationPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/templates" element={<ResumeTemplates />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/resumes/:resumeId/edit"
            element={
              <ProtectedRoute>
                <ResumeBuilder />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/resumes/:resumeId/preview"
            element={
              <ProtectedRoute>
                <ResumePreviewPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/resumes/:resumeId/ats"
            element={
              <ProtectedRoute>
                <ATSAnalysisPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/resumes/:resumeId/download"
            element={
              <ProtectedRoute>
                <PDFDownloadPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/resumes/:resumeId/customize"
            element={
              <ProtectedRoute>
                <ThemeCustomizationPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
