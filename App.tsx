
import React, { useState } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { UserRole } from './types';
import { LanguageProvider } from './contexts/LanguageContext';

// Layouts
import PublicLayout from './components/layout/PublicLayout';
import InternalLayout from './components/layout/InternalLayout';

// Public Pages
import LandingPage from './pages/public/LandingPage';
import CampaignListing from './pages/public/CampaignListing';
import CampaignDetail from './pages/public/CampaignDetail';
import DonatePage from './pages/public/DonatePage';
import StatusPage from './pages/public/StatusPage';
import ThankYouPage from './pages/public/ThankYouPage';
import BlogPage from './pages/public/BlogPage';
import BlogDetail from './pages/public/BlogDetail';

// Internal Pages
import LoginPage from './pages/internal/LoginPage';
import Dashboard from './pages/internal/Dashboard';
import CampaignManagement from './pages/internal/CampaignManagement';
import CategoryManagement from './pages/internal/CategoryManagement';
import UserManagement from './pages/internal/UserManagement';
import Reports from './pages/internal/Reports';
import FraudDetection from './pages/internal/FraudDetection';
import Blog from './pages/internal/Blog';
import SettingsPage from './pages/internal/Settings';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<{ name: string; role: UserRole } | null>(null);

  return (
    <LanguageProvider>
      <HashRouter>
        <Routes>
        {/* Public Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/campaigns" element={<CampaignListing />} />
          <Route path="/campaign/:id" element={<CampaignDetail />} />
          <Route path="/donate/:id" element={<DonatePage />} />
          <Route path="/status" element={<StatusPage />} />
          <Route path="/thanks" element={<ThankYouPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/blog/:id" element={<BlogDetail />} />
        </Route>

        {/* Login */}
        <Route path="/login" element={<LoginPage onLogin={(user) => setCurrentUser(user)} />} />

        {/* Internal Routes */}
        <Route
          path="/admin/*"
          element={
            currentUser ? (
              <InternalLayout user={currentUser} onLogout={() => setCurrentUser(null)} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="campaigns" element={<CampaignManagement />} />
          <Route path="categories" element={<CategoryManagement />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="reports" element={<Reports />} />
          <Route path="blog" element={<Blog />} />
          <Route path="compliance" element={<FraudDetection />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
        </Routes>
      </HashRouter>
    </LanguageProvider>
  );
};

export default App;
