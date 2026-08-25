import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from '@/store';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { CommandBar } from '@/components/dashboard/CommandBar';
import { ToastProvider } from '@/components/shared';
import LandingPage from '@/pages/LandingPage';
import FeaturesPage from '@/pages/FeaturesPage';
import PricingPage from '@/pages/PricingPage';
import AboutPage from '@/pages/AboutPage';
import HelpPage from '@/pages/HelpPage';
import LoginPage from '@/pages/LoginPage';
import SignupPage from '@/pages/SignupPage';
import NotFoundPage from '@/pages/NotFoundPage';
import DashboardOverview from '@/pages/dashboard/Overview';
import DeploymentsPage from '@/pages/dashboard/Deployments';
import PipelinesPage from '@/pages/dashboard/Pipelines';
import InfrastructurePage from '@/pages/dashboard/Infrastructure';
import AIInsightsPage from '@/pages/dashboard/AIInsights';
import MonitoringPage from '@/pages/dashboard/Monitoring';
import { SecretsPage, TeamPage, SettingsPage, NotificationsPage, ProfilePage } from '@/pages/dashboard/OtherPages';

// Scroll to top on route change
const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
};

// Initialize theme
const ThemeInit: React.FC = () => {
  useEffect(() => {
    const saved = localStorage.getItem('nc-theme') || 'dark';
    document.documentElement.setAttribute('data-theme', saved);
  }, []);
  return null;
};

// Command bar wrapper for dashboard
const CommandBarWrapper: React.FC = () => {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const isDashboard = location.pathname.startsWith('/dashboard');

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setOpen(p => !p);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  if (!isDashboard) return null;
  return <CommandBar open={open} onClose={() => setOpen(false)} />;
};

const AppRoutes: React.FC = () => (
  <>
    <ScrollToTop />
    <CommandBarWrapper />
    <Routes>
      {/* Marketing pages */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/features" element={<FeaturesPage />} />
      <Route path="/pricing" element={<PricingPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/help" element={<HelpPage />} />

      {/* Auth pages */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />

      {/* Dashboard */}
      <Route path="/dashboard" element={<DashboardLayout />}>
        <Route index element={<DashboardOverview />} />
        <Route path="deployments" element={<DeploymentsPage />} />
        <Route path="deployments/:id" element={<DeploymentsPage />} />
        <Route path="deployments/new" element={<DeploymentsPage />} />
        <Route path="pipelines" element={<PipelinesPage />} />
        <Route path="pipelines/new" element={<PipelinesPage />} />
        <Route path="infrastructure" element={<InfrastructurePage />} />
        <Route path="infrastructure/clusters" element={<InfrastructurePage />} />
        <Route path="infrastructure/nodes" element={<InfrastructurePage />} />
        <Route path="ai-insights" element={<AIInsightsPage />} />
        <Route path="ai-insights/anomalies" element={<AIInsightsPage />} />
        <Route path="ai-insights/recommendations" element={<AIInsightsPage />} />
        <Route path="monitoring" element={<MonitoringPage />} />
        <Route path="monitoring/logs" element={<MonitoringPage />} />
        <Route path="monitoring/alerts" element={<MonitoringPage />} />
        <Route path="secrets" element={<SecretsPage />} />
        <Route path="team" element={<TeamPage />} />
        <Route path="team/:memberId" element={<TeamPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="settings/general" element={<SettingsPage />} />
        <Route path="settings/integrations" element={<SettingsPage />} />
        <Route path="settings/billing" element={<SettingsPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  </>
);

const App: React.FC = () => (
  <Provider store={store}>
    <ThemeInit />
    <BrowserRouter>
      <ToastProvider>
        <AppRoutes />
      </ToastProvider>
    </BrowserRouter>
  </Provider>
);

export default App;
