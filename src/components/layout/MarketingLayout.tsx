import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Zap, Mail, Globe, MessageCircle, ExternalLink } from 'lucide-react';
import { ThemeToggle } from '@/components/shared';

// MarketingNav
export const MarketingNav: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  const links = [
    { to: '/features', label: 'Features' },
    { to: '/pricing', label: 'Pricing' },
    { to: '/about', label: 'About' },
    { to: '/help', label: 'Help' },
  ];

  return (
    <nav className={cn(
      'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
      scrolled ? 'bg-[var(--bg-primary)]/90 backdrop-blur-xl border-b border-[var(--border-color)]' : 'bg-transparent'
    )}>
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-accent to-purple-accent flex items-center justify-center">
            <Zap size={16} className="text-white" />
          </div>
          <span className="text-lg font-bold text-[var(--text-base)] font-display">Neural Command</span>
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-8">
          {links.map(link => (
            <Link
              key={link.to}
              to={link.to}
              className={cn(
                'text-sm font-medium transition-colors',
                location.pathname === link.to ? 'text-cyan-accent' : 'text-[var(--text-muted)] hover:text-[var(--text-base)]'
              )}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          <ThemeToggle />
          <Link to="/login" className="text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-base)] px-3 py-2 transition">
            Login
          </Link>
          <Link to="/signup" className="text-sm font-medium px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-accent to-purple-accent text-white hover:opacity-90 transition">
            Get Started
          </Link>
        </div>

        {/* Mobile toggle */}
        <div className="flex md:hidden items-center gap-2">
          <ThemeToggle />
          <button onClick={() => setMobileOpen(!mobileOpen)} className="p-2 text-[var(--text-muted)]">
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-[var(--bg-surface)] border-b border-[var(--border-color)] overflow-hidden"
          >
            <div className="px-6 py-4 space-y-3">
              {links.map(link => (
                <Link key={link.to} to={link.to} className="block text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-base)] py-2">
                  {link.label}
                </Link>
              ))}
              <div className="pt-3 border-t border-[var(--border-color)] flex gap-3">
                <Link to="/login" className="flex-1 text-center text-sm font-medium py-2 rounded-lg bg-[var(--bg-elevated)] text-[var(--text-base)]">Login</Link>
                <Link to="/signup" className="flex-1 text-center text-sm font-medium py-2 rounded-lg bg-gradient-to-r from-cyan-accent to-purple-accent text-white">Get Started</Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}

// MarketingFooter
export const MarketingFooter: React.FC = () => {
  const footerLinks = {
    Product: [
      { label: 'Features', to: '/features' },
      { label: 'Pricing', to: '/pricing' },
      { label: 'Changelog', to: '#' },
      { label: 'Documentation', to: '/help' },
    ],
    Company: [
      { label: 'About', to: '/about' },
      { label: 'Blog', to: '#' },
      { label: 'Careers', to: '#' },
      { label: 'Contact', to: '#' },
    ],
    Resources: [
      { label: 'Help Center', to: '/help' },
      { label: 'API Docs', to: '#' },
      { label: 'Status', to: '#' },
      { label: 'Community', to: '#' },
    ],
    Legal: [
      { label: 'Privacy', to: '#' },
      { label: 'Terms', to: '#' },
      { label: 'Security', to: '#' },
      { label: 'Compliance', to: '#' },
    ],
  };

  return (
    <footer className="bg-[var(--bg-surface)] border-t border-[var(--border-color)]">
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-accent to-purple-accent flex items-center justify-center">
                <Zap size={16} className="text-white" />
              </div>
              <span className="text-lg font-bold text-[var(--text-base)] font-display">Neural Command</span>
            </Link>
            <p className="text-sm text-[var(--text-muted)] mb-4">AI-powered DevOps command center for modern engineering teams.</p>
            <div className="flex gap-3">
              {[Globe, MessageCircle, ExternalLink, Mail].map((Icon, i) => (
                <a key={i} href="#" className="p-2 rounded-lg bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-base)] transition">
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h4 className="text-sm font-semibold text-[var(--text-base)] mb-4">{category}</h4>
              <ul className="space-y-2.5">
                {links.map(link => (
                  <li key={link.label}>
                    <Link to={link.to} className="text-sm text-[var(--text-muted)] hover:text-[var(--text-base)] transition">{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 pt-8 border-t border-[var(--border-color)] flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-[var(--text-muted)]">© 2025 Neural Command. All rights reserved.</p>
          <p className="text-sm text-[var(--text-muted)]">Built with AI. Designed for engineers.</p>
        </div>
      </div>
    </footer>
  );
};
