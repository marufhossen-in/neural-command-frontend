import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ArrowRight, Sparkles, LayoutDashboard, Rocket, GitBranch, Server, Brain, Activity, Settings } from 'lucide-react';

interface CommandItem {
  id: string;
  label: string;
  icon: React.ElementType;
  to: string;
  category: string;
}

const commands: CommandItem[] = [
  { id: '1', label: 'Go to Overview', icon: LayoutDashboard, to: '/dashboard', category: 'Navigation' },
  { id: '2', label: 'Go to Deployments', icon: Rocket, to: '/dashboard/deployments', category: 'Navigation' },
  { id: '3', label: 'New Deployment', icon: Rocket, to: '/dashboard/deployments/new', category: 'Action' },
  { id: '4', label: 'Go to Pipelines', icon: GitBranch, to: '/dashboard/pipelines', category: 'Navigation' },
  { id: '5', label: 'New Pipeline', icon: GitBranch, to: '/dashboard/pipelines/new', category: 'Action' },
  { id: '6', label: 'Go to Infrastructure', icon: Server, to: '/dashboard/infrastructure', category: 'Navigation' },
  { id: '7', label: 'Go to AI Insights', icon: Brain, to: '/dashboard/ai-insights', category: 'Navigation' },
  { id: '8', label: 'Go to Monitoring', icon: Activity, to: '/dashboard/monitoring', category: 'Navigation' },
  { id: '9', label: 'Go to Settings', icon: Settings, to: '/dashboard/settings', category: 'Navigation' },
  { id: '10', label: 'Show failed deployments', icon: Rocket, to: '/dashboard/deployments', category: 'AI' },
  { id: '11', label: 'Check cluster health', icon: Server, to: '/dashboard/infrastructure', category: 'AI' },
  { id: '12', label: 'View recent anomalies', icon: Brain, to: '/dashboard/ai-insights', category: 'AI' },
];

export const CommandBar: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = commands.filter(c =>
    c.label.toLowerCase().includes(query.toLowerCase()) ||
    c.category.toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelected(0);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        // Toggle is handled by parent
      }
      if (open) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setSelected(s => Math.min(s + 1, filtered.length - 1));
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          setSelected(s => Math.max(s - 1, 0));
        } else if (e.key === 'Enter' && filtered[selected]) {
          navigate(filtered[selected].to);
          onClose();
        } else if (e.key === 'Escape') {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, selected, filtered, navigate, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            className="fixed top-[20%] left-1/2 -translate-x-1/2 w-full max-w-lg z-50"
          >
            <div className="bg-[var(--bg-surface)] border border-[var(--border-color)] rounded-2xl shadow-2xl overflow-hidden">
              <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--border-color)]">
                {query.startsWith('> ') ? <Sparkles size={18} className="text-purple-accent" /> : <Search size={18} className="text-[var(--text-muted)]" />}
                <input
                  ref={inputRef}
                  value={query}
                  onChange={e => { setQuery(e.target.value); setSelected(0); }}
                  placeholder={query.startsWith('> ') ? 'Ask AI anything...' : 'Search commands, pages, actions...'}
                  className="flex-1 bg-transparent text-[var(--text-base)] placeholder:text-[var(--text-muted)] outline-none text-sm"
                />
                <kbd className="px-2 py-0.5 rounded text-xs bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-muted)]">ESC</kbd>
              </div>
              <div className="max-h-72 overflow-y-auto p-2">
                {filtered.length === 0 ? (
                  <div className="py-8 text-center text-sm text-[var(--text-muted)]">
                    No results found for "{query}"
                  </div>
                ) : (
                  filtered.map((item, i) => (
                    <button
                      key={item.id}
                      onClick={() => { navigate(item.to); onClose(); }}
                      onMouseEnter={() => setSelected(i)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors ${
                        i === selected ? 'bg-cyan-accent/10 text-[var(--text-base)]' : 'text-[var(--text-muted)] hover:bg-[var(--bg-elevated)]'
                      }`}
                    >
                      <item.icon size={16} className={i === selected ? 'text-cyan-accent' : ''} />
                      <span className="flex-1 text-sm font-medium">{item.label}</span>
                      <span className="text-xs opacity-50">{item.category}</span>
                      {i === selected && <ArrowRight size={14} className="text-cyan-accent" />}
                    </button>
                  ))
                )}
              </div>
              <div className="flex items-center gap-4 px-4 py-2.5 border-t border-[var(--border-color)] text-xs text-[var(--text-muted)]">
                <span>↑↓ Navigate</span>
                <span>↵ Select</span>
                <span>ESC Close</span>
                <span className="ml-auto">Type &gt; for AI mode</span>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
