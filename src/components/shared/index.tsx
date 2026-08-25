import React, { useState, useEffect, useCallback, createContext, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon, AlertCircle, Inbox, X, Loader2, CheckCircle, AlertTriangle, Info } from 'lucide-react';
import { cn } from '@/utils/cn';
import type { Status } from '@/types';

// ─── Toast System ──────────────────────────────────────
interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration?: number;
}

interface ToastContextType {
  addToast: (toast: Omit<Toast, 'id'>) => void;
}

const ToastContext = createContext<ToastContextType>({ addToast: () => {} });
export const useToast = () => useContext(ToastContext);

const toastIcons = { success: CheckCircle, error: AlertCircle, warning: AlertTriangle, info: Info };
const toastColors = {
  success: 'border-l-success bg-success/5',
  error: 'border-l-critical bg-critical/5',
  warning: 'border-l-warning bg-warning/5',
  info: 'border-l-cyan-accent bg-cyan-accent/5',
};
const toastIconColors = {
  success: 'text-success', error: 'text-critical', warning: 'text-warning', info: 'text-cyan-accent',
};

const ToastContainer: React.FC<{ toasts: Toast[]; onDismiss: (id: string) => void }> = ({ toasts, onDismiss }) => (
  <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 max-w-sm">
    <AnimatePresence>
      {toasts.map(toast => {
        const Icon = toastIcons[toast.type];
        return (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, x: 80, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 80, scale: 0.95 }}
            className={cn('flex items-center gap-3 px-4 py-3 rounded-lg border-l-4 shadow-lg bg-[var(--bg-surface)] border border-[var(--border-color)]', toastColors[toast.type])}
          >
            <Icon size={18} className={toastIconColors[toast.type]} />
            <span className="text-sm text-[var(--text-base)] flex-1">{toast.message}</span>
            <button onClick={() => onDismiss(toast.id)} className="text-[var(--text-muted)] hover:text-[var(--text-base)]"><X size={14} /></button>
          </motion.div>
        );
      })}
    </AnimatePresence>
  </div>
);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = Math.random().toString(36).slice(2, 9);
    setToasts(prev => [...prev.slice(-3), { ...toast, id }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), toast.duration || 3000);
  }, []);

  const dismiss = useCallback((id: string) => setToasts(prev => prev.filter(t => t.id !== id)), []);

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
};

// ─── ThemeToggle ───────────────────────────────────────
export const ThemeToggle: React.FC = () => {
  const [dark, setDark] = useState(() => (document.documentElement.getAttribute('data-theme') || 'dark') === 'dark');

  const toggle = () => {
    const next = dark ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('nc-theme', next);
    setDark(!dark);
    window.dispatchEvent(new CustomEvent('theme-change', { detail: next }));
  };

  return (
    <button onClick={toggle} className="relative p-2 rounded-lg hover:bg-[var(--bg-elevated)] transition" aria-label="Toggle theme">
      <motion.div animate={{ rotate: dark ? 0 : 180 }} transition={{ duration: 0.3 }}>
        {dark ? <Sun size={18} className="text-[var(--text-muted)]" /> : <Moon size={18} className="text-[var(--text-muted)]" />}
      </motion.div>
    </button>
  );
};

// ─── StatusBadge ───────────────────────────────────────
const statusColors: Record<Status, string> = {
  running: 'bg-cyan-accent/20 text-cyan-accent border-cyan-accent/30',
  success: 'bg-success/20 text-success border-success/30',
  failed: 'bg-critical/20 text-critical border-critical/30',
  pending: 'bg-warning/20 text-warning border-warning/30',
  cancelled: 'bg-text-muted/20 text-text-muted border-text-muted/30',
};
const statusDotColors: Record<Status, string> = {
  running: 'bg-cyan-accent', success: 'bg-success', failed: 'bg-critical', pending: 'bg-warning', cancelled: 'bg-text-muted',
};

export const StatusBadge: React.FC<{ status: Status; size?: 'sm' | 'md'; pulsing?: boolean }> = ({ status, size = 'sm', pulsing }) => (
  <span className={cn('inline-flex items-center gap-1.5 rounded-full border font-medium capitalize', statusColors[status],
    size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm'
  )}>
    <span className={cn('rounded-full', pulsing ? 'animate-pulse' : 'animate-pulse-glow', statusDotColors[status], size === 'sm' ? 'w-1.5 h-1.5' : 'w-2 h-2')} />
    {status}
  </span>
);

// ─── LoadingSpinner ────────────────────────────────────
export const LoadingSpinner: React.FC<{ variant?: 'full' | 'inline' | 'overlay'; size?: number }> = ({ variant = 'inline', size = 24 }) => {
  const spinner = <Loader2 size={size} className="animate-spin text-cyan-accent" />;
  if (variant === 'full') return <div className="flex items-center justify-center min-h-[60vh]"><div className="flex flex-col items-center gap-3">{spinner}<span className="text-sm text-[var(--text-muted)]">Loading...</span></div></div>;
  if (variant === 'overlay') return <div className="absolute inset-0 flex items-center justify-center bg-[var(--bg-primary)]/80 backdrop-blur-sm z-50">{spinner}</div>;
  return spinner;
};

// ─── EmptyState ────────────────────────────────────────
export const EmptyState: React.FC<{ icon?: React.ReactNode; title: string; description: string; action?: React.ReactNode }> = ({ icon, title, description, action }) => (
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center justify-center py-16 px-4 text-center">
    <div className="mb-4 text-[var(--text-muted)]">{icon || <Inbox size={48} />}</div>
    <h3 className="text-lg font-semibold text-[var(--text-base)] mb-2">{title}</h3>
    <p className="text-sm text-[var(--text-muted)] max-w-md mb-6">{description}</p>
    {action}
  </motion.div>
);

// ─── ConfirmModal ──────────────────────────────────────
export const ConfirmModal: React.FC<{
  open: boolean; title: string; message: string; confirmLabel?: string;
  variant?: 'default' | 'destructive'; onConfirm: () => void; onCancel: () => void;
  requireTyping?: string;
}> = ({ open, title, message, confirmLabel = 'Confirm', variant = 'default', onConfirm, onCancel, requireTyping }) => {
  const [typed, setTyped] = useState('');
  const canConfirm = !requireTyping || typed === requireTyping;

  useEffect(() => { if (!open) setTyped(''); }, [open]);
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onCancel(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onCancel]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={e => { if (e.target === e.currentTarget) onCancel(); }}>
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-md p-6 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] shadow-2xl"
        onClick={e => e.stopPropagation()}>
        <div className="flex items-start gap-4">
          <div className={cn('p-2 rounded-lg', variant === 'destructive' ? 'bg-critical/10' : 'bg-cyan-accent/10')}>
            <AlertCircle className={variant === 'destructive' ? 'text-critical' : 'text-cyan-accent'} size={20} />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-[var(--text-base)]">{title}</h3>
            <p className="mt-2 text-sm text-[var(--text-muted)]">{message}</p>
          </div>
          <button onClick={onCancel} className="text-[var(--text-muted)] hover:text-[var(--text-base)]"><X size={18} /></button>
        </div>
        {requireTyping && (
          <div className="mt-4">
            <label className="text-sm text-[var(--text-muted)]">Type <strong className="text-[var(--text-base)] font-mono">{requireTyping}</strong> to confirm</label>
            <input value={typed} onChange={e => setTyped(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-base)] font-mono text-sm focus:outline-none focus:ring-2 focus:ring-cyan-accent/50" />
          </div>
        )}
        <div className="flex gap-3 mt-6 justify-end">
          <button onClick={onCancel} className="px-4 py-2 text-sm rounded-lg bg-[var(--bg-elevated)] text-[var(--text-base)] hover:opacity-80 transition focus:outline-none focus:ring-2 focus:ring-cyan-accent/50">Cancel</button>
          <button onClick={onConfirm} disabled={!canConfirm}
            className={cn('px-4 py-2 text-sm rounded-lg font-medium transition focus:outline-none focus:ring-2 focus:ring-cyan-accent/50',
              variant === 'destructive' ? 'bg-critical text-white hover:bg-critical/90' : 'bg-cyan-accent text-deep-space hover:bg-cyan-accent/90',
              !canConfirm && 'opacity-40 cursor-not-allowed'
            )}>{confirmLabel}</button>
        </div>
      </motion.div>
    </div>
  );
};

// ─── Skeleton ──────────────────────────────────────────
export const Skeleton: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn('rounded-lg bg-[var(--bg-elevated)] animate-shimmer', className)} style={{ backgroundSize: '200% 100%', backgroundImage: 'linear-gradient(90deg, var(--bg-elevated) 25%, var(--bg-surface) 50%, var(--bg-elevated) 75%)' }} />
);

// ─── PageHero ──────────────────────────────────────────
export const PageHero: React.FC<{ title: string; subtitle: string }> = ({ title, subtitle }) => (
  <div className="relative pt-32 pb-20 px-6 text-center overflow-hidden">
    <div className="absolute inset-0 neural-bg" />
    <div className="absolute inset-0" style={{ background: 'radial-gradient(circle at 50% 0%, rgba(6,182,212,0.15) 0%, transparent 60%)' }} />
    <div className="relative max-w-3xl mx-auto">
      <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="text-4xl md:text-5xl font-bold text-[var(--text-base)] mb-4">{title}</motion.h1>
      <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="text-lg text-[var(--text-muted)] max-w-xl mx-auto">{subtitle}</motion.p>
    </div>
  </div>
);

// ─── MetricCard ────────────────────────────────────────
export const MetricCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode; trend?: { value: string; direction: 'up' | 'down' | 'flat' }; className?: string }> = ({ title, value, icon, trend, className }) => (
  <div className={cn('p-5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)]', className)}>
    <div className="flex items-center justify-between mb-3"><span className="text-sm text-[var(--text-muted)]">{title}</span><div className="p-2 rounded-lg bg-[var(--bg-elevated)]">{icon}</div></div>
    <div className="text-2xl font-bold text-[var(--text-base)]">{value}</div>
    {trend && <div className={cn('text-xs mt-1 font-medium', trend.direction === 'up' ? 'text-success' : trend.direction === 'down' ? 'text-critical' : 'text-[var(--text-muted)]')}>{trend.direction === 'up' ? '↑' : trend.direction === 'down' ? '↓' : '→'} {trend.value}</div>}
  </div>
);
