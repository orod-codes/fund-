
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { UserRole } from './types';
import { LanguageProvider } from './contexts/LanguageContext';
import { authAPI, getAuthToken } from './services/api';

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
import CRM from './pages/internal/CRM';
import ErrorBoundary from './components/common/ErrorBoundary';
import SystemCheck from './pages/internal/SystemCheck';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<{ name: string; role: UserRole } | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  // Check if user is already logged in on app load
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = getAuthToken();
        if (token) {
          try {
            const response = await authAPI.getMe();
            // Handle both response formats: { success: true, user: {...} } or { user: {...} }
            const userData = response.user || (response.success ? response.data?.user : null) || response;
            if (userData && userData.name) {
              setCurrentUser({
                name: userData.name,
                role: userData.role === 'admin' ? UserRole.SUPER_ADMIN : UserRole.SUPER_ADMIN
              });
            }
          } catch (error) {
            // Token is invalid or expired, remove it
            console.error('Auth check failed:', error);
            localStorage.removeItem('authToken');
          }
        }
      } catch (error) {
        console.error('Error checking auth:', error);
      } finally {
        setIsCheckingAuth(false);
      }
    };

    checkAuth();
  }, []);

  // Show loading state while checking authentication
  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#004685] mx-auto mb-4"></div>
          <p className="text-black/50 font-medium">Loading...</p>
        </div>
      </div>
    );
  }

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
              <InternalLayout 
                user={currentUser} 
                onLogout={() => {
                  setCurrentUser(null);
                  localStorage.removeItem('authToken');
                }} 
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="campaigns" element={<CampaignManagement />} />
          <Route path="categories" element={<CategoryManagement />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="crm" element={<ErrorBoundary><CRM /></ErrorBoundary>} />
          <Route path="reports" element={<Reports />} />
          <Route path="blog" element={<Blog />} />
          <Route path="system" element={<SystemCheck />} />
          <Route path="compliance" element={<FraudDetection />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
        </Routes>
      </HashRouter>
    </LanguageProvider>
  );
};

export default App;
