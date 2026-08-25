import React, { useState } from 'react';
import { Link, useLocation, Outlet, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap, LayoutDashboard, Rocket, GitBranch, Server, Brain, Activity,
  Lock, Users, Settings, Bell, ChevronLeft, Menu, X, LogOut
} from 'lucide-react';
import { ThemeToggle, useToast } from '@/components/shared';

const sidebarItems = [
  { icon: LayoutDashboard, label: 'Overview', to: '/dashboard' },
  { icon: Rocket, label: 'Deployments', to: '/dashboard/deployments' },
  { icon: GitBranch, label: 'Pipelines', to: '/dashboard/pipelines' },
  { icon: Server, label: 'Infrastructure', to: '/dashboard/infrastructure' },
  { icon: Brain, label: 'AI Insights', to: '/dashboard/ai-insights' },
  { icon: Activity, label: 'Monitoring', to: '/dashboard/monitoring' },
  { icon: Lock, label: 'Secrets', to: '/dashboard/secrets' },
  { icon: Users, label: 'Team', to: '/dashboard/team' },
  { icon: Settings, label: 'Settings', to: '/dashboard/settings' },
];

// ─── Sidebar ───────────────────────────────────────────
const Sidebar: React.FC<{
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (v: boolean) => void;
}> = ({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const isActive = (to: string) => {
    if (to === '/dashboard') return location.pathname === '/dashboard';
    return location.pathname.startsWith(to);
  };

  const handleLogout = () => {
    addToast({ type: 'info', message: 'You have been logged out.' });
    setTimeout(() => navigate('/login'), 500);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="h-16 flex items-center px-4 border-b border-[var(--border-color)]">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-accent to-purple-accent flex items-center justify-center flex-shrink-0">
            <Zap size={16} className="text-white" />
          </div>
          {!collapsed && (
            <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-base font-bold text-[var(--text-base)] font-display whitespace-nowrap">
              Neural Command
            </motion.span>
          )}
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        {sidebarItems.map(item => {
          const active = isActive(item.to);
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group focus:outline-none focus:ring-2 focus:ring-cyan-accent/50 ${
                active
                  ? 'bg-gradient-to-r from-cyan-accent/15 to-purple-accent/10 text-cyan-accent border border-cyan-accent/20'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-base)] hover:bg-[var(--bg-elevated)]'
              }`}
            >
              <item.icon size={18} className={active ? 'text-cyan-accent' : 'text-[var(--text-muted)] group-hover:text-[var(--text-base)]'} />
              {!collapsed && <span className="whitespace-nowrap">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Bottom: User info + Logout */}
      <div className="border-t border-[var(--border-color)] p-3">
        {!collapsed && (
          <div className="flex items-center gap-2.5 px-3 py-2 mb-1">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-accent to-purple-accent flex items-center justify-center text-white text-xs font-bold flex-shrink-0">SC</div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium text-[var(--text-base)] truncate">Sarah Chen</div>
              <div className="text-xs text-[var(--text-muted)] truncate">sarah@neuralcommand.dev</div>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="flex justify-center mb-1">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-accent to-purple-accent flex items-center justify-center text-white text-xs font-bold">SC</div>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm text-[var(--text-muted)] hover:text-critical hover:bg-critical/10 transition focus:outline-none focus:ring-2 focus:ring-critical/50"
        >
          <LogOut size={18} />
          {!collapsed && <span>Log out</span>}
        </button>
      </div>

      {/* Collapse toggle (desktop) */}
      <div className="hidden lg:block border-t border-[var(--border-color)] p-3">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm text-[var(--text-muted)] hover:text-[var(--text-base)] hover:bg-[var(--bg-elevated)] transition focus:outline-none focus:ring-2 focus:ring-cyan-accent/50"
        >
          <ChevronLeft size={18} className={`transition-transform ${collapsed ? 'rotate-180' : ''}`} />
          {!collapsed && <span>Collapse</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className={`hidden lg:flex flex-col h-full border-r border-[var(--border-color)] bg-[var(--bg-surface)] transition-all duration-300 ${collapsed ? 'w-[72px]' : 'w-64'}`}>
        {sidebarContent}
      </aside>

      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden" />
            <motion.aside initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed left-0 top-0 bottom-0 w-72 bg-[var(--bg-surface)] border-r border-[var(--border-color)] z-50 lg:hidden">
              <button onClick={() => setMobileOpen(false)} className="absolute top-4 right-4 p-1 text-[var(--text-muted)] hover:text-[var(--text-base)]">
                <X size={18} />
              </button>
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

// ─── TopBar ────────────────────────────────────────────
const TopBar: React.FC<{ onMenuClick: () => void }> = ({ onMenuClick }) => {
  const location = useLocation();

  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/dashboard') return 'Overview';
    const segments = path.split('/').filter(Boolean);
    const last = segments[segments.length - 1] || '';
    return last.charAt(0).toUpperCase() + last.slice(1).replace(/-/g, ' ');
  };

  return (
    <header className="h-16 flex items-center justify-between px-6 border-b border-[var(--border-color)] bg-[var(--bg-surface)]/50 backdrop-blur-sm">
      <div className="flex items-center gap-4">
        <button onClick={onMenuClick} className="lg:hidden p-2 text-[var(--text-muted)] hover:text-[var(--text-base)] focus:outline-none focus:ring-2 focus:ring-cyan-accent/50 rounded-lg">
          <Menu size={20} />
        </button>
        <div className="flex items-center gap-2 text-sm text-[var(--text-muted)]">
          <Link to="/dashboard" className="hover:text-[var(--text-base)] transition">Dashboard</Link>
          {location.pathname !== '/dashboard' && (
            <><span>/</span><span className="text-[var(--text-base)]">{getPageTitle()}</span></>
          )}
        </div>
      </div>
      <div className="flex items-center gap-3">
        <ThemeToggle />
        <Link to="/dashboard/notifications" className="relative p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-base)] hover:bg-[var(--bg-elevated)] transition">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-critical" />
        </Link>
        <Link to="/dashboard/profile" className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-[var(--bg-elevated)] transition">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-accent to-purple-accent flex items-center justify-center text-white text-xs font-bold">SC</div>
        </Link>
      </div>
    </header>
  );
};

// ─── DashboardLayout ───────────────────────────────────
export const DashboardLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--bg-primary)]">
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <div className="flex flex-col flex-1 overflow-hidden">
        <TopBar onMenuClick={() => setMobileOpen(true)} />
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
