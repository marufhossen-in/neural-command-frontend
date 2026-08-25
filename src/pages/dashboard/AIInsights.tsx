import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Brain, AlertTriangle, Lightbulb, Filter, ArrowRight, ShieldCheck, TrendingUp, Zap } from 'lucide-react';
import { cn } from '@/utils/cn';
import { mockAnomalies, mockRecommendations } from '@/lib/mockData';

const severityColors: Record<string, string> = {
  low: 'bg-success/15 text-success', medium: 'bg-warning/15 text-warning', high: 'bg-critical/15 text-critical', critical: 'bg-critical/20 text-critical'
};
const statusColors: Record<string, string> = {
  active: 'text-critical', investigating: 'text-warning', resolved: 'text-success'
};
const impactColors: Record<string, string> = {
  low: 'text-[var(--text-muted)]', medium: 'text-warning', high: 'text-cyan-accent'
};
const effortColors: Record<string, string> = {
  easy: 'text-success', moderate: 'text-warning', complex: 'text-critical'
};
const categoryIcons: Record<string, React.ElementType> = {
  performance: TrendingUp, cost: Zap, security: ShieldCheck, reliability: ArrowRight
};

const AIInsightsPage: React.FC = () => {
  const [tab, setTab] = useState<'overview' | 'anomalies' | 'recommendations'>('overview');
  const [sevFilter, setSevFilter] = useState<string>('all');
  const path = window.location.pathname;
  const activeTab = path.includes('/anomalies') ? 'anomalies' : path.includes('/recommendations') ? 'recommendations' : tab;

  const filteredAnomalies = mockAnomalies.filter(a => sevFilter === 'all' || a.severity === sevFilter);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-base)] font-display flex items-center gap-2">
            <Brain size={24} className="text-purple-accent" /> AI Insights
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">AI-powered analysis of your infrastructure</p>
        </div>
      </div>

      <div className="flex gap-2 mb-6">
        {(['overview', 'anomalies', 'recommendations'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={cn('px-4 py-2 rounded-lg text-sm font-medium capitalize transition',
              activeTab === t ? 'bg-cyan-accent/15 text-cyan-accent' : 'bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-base)]'
            )}>{t}</button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Summary cards */}
          <div className="grid sm:grid-cols-4 gap-4">
            {[
              { label: 'Active Anomalies', value: mockAnomalies.filter(a => a.status === 'active').length, color: 'text-critical' },
              { label: 'Investigating', value: mockAnomalies.filter(a => a.status === 'investigating').length, color: 'text-warning' },
              { label: 'Recommendations', value: mockRecommendations.length, color: 'text-cyan-accent' },
              { label: 'High Impact', value: mockRecommendations.filter(r => r.impact === 'high').length, color: 'text-purple-accent' },
            ].map(s => (
              <div key={s.label} className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)]">
                <div className={cn('text-2xl font-bold', s.color)}>{s.value}</div>
                <div className="text-xs text-[var(--text-muted)]">{s.label}</div>
              </div>
            ))}
          </div>

          {/* Recent anomalies */}
          <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)]">
            <div className="flex items-center justify-between p-5 border-b border-[var(--border-color)]">
              <h3 className="text-base font-semibold text-[var(--text-base)]">Recent Anomalies</h3>
              <button onClick={() => setTab('anomalies')} className="text-sm text-cyan-accent hover:underline flex items-center gap-1">View all <ArrowRight size={14} /></button>
            </div>
            <div className="divide-y divide-[var(--border-color)]">
              {mockAnomalies.slice(0, 3).map(a => (
                <div key={a.id} className="p-4 flex items-start gap-3">
                  <AlertTriangle size={18} className={cn('mt-0.5 flex-shrink-0', severityColors[a.severity].split(' ')[1])} />
                  <div className="flex-1">
                    <div className="text-sm font-medium text-[var(--text-base)]">{a.title}</div>
                    <div className="text-xs text-[var(--text-muted)] mt-1">{a.source} · {new Date(a.detectedAt).toLocaleString()}</div>
                  </div>
                  <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium capitalize', severityColors[a.severity])}>{a.severity}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Top recommendations */}
          <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)]">
            <div className="flex items-center justify-between p-5 border-b border-[var(--border-color)]">
              <h3 className="text-base font-semibold text-[var(--text-base)]">Top Recommendations</h3>
              <button onClick={() => setTab('recommendations')} className="text-sm text-cyan-accent hover:underline flex items-center gap-1">View all <ArrowRight size={14} /></button>
            </div>
            <div className="grid md:grid-cols-2 gap-4 p-5">
              {mockRecommendations.slice(0, 4).map(r => {
                const Icon = categoryIcons[r.category] || Lightbulb;
                return (
                  <div key={r.id} className="p-4 rounded-lg bg-[var(--bg-elevated)]/50 border border-[var(--border-color)]">
                    <div className="flex items-center gap-2 mb-2">
                      <Icon size={14} className="text-cyan-accent" />
                      <span className="text-sm font-medium text-[var(--text-base)]">{r.title}</span>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] mb-2">{r.description}</p>
                    <div className="flex gap-2">
                      <span className={cn('text-xs font-medium', impactColors[r.impact])}>Impact: {r.impact}</span>
                      <span className={cn('text-xs font-medium', effortColors[r.effort])}>Effort: {r.effort}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'anomalies' && (
        <div>
          <div className="flex gap-2 mb-4">
            <Filter size={16} className="text-[var(--text-muted)] mt-1" />
            {['all', 'critical', 'high', 'medium', 'low'].map(f => (
              <button key={f} onClick={() => setSevFilter(f)}
                className={cn('px-3 py-1 rounded-lg text-xs font-medium capitalize transition',
                  sevFilter === f ? 'bg-cyan-accent/15 text-cyan-accent' : 'bg-[var(--bg-surface)] text-[var(--text-muted)]'
                )}>{f}</button>
            ))}
          </div>
          <div className="space-y-3">
            {filteredAnomalies.map((a, i) => (
              <motion.div key={a.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="p-5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)]">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <AlertTriangle size={18} className={cn('flex-shrink-0', severityColors[a.severity].split(' ')[1])} />
                    <h4 className="text-sm font-semibold text-[var(--text-base)]">{a.title}</h4>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={cn('text-xs font-medium capitalize', statusColors[a.status])}>● {a.status}</span>
                    <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium capitalize', severityColors[a.severity])}>{a.severity}</span>
                  </div>
                </div>
                <p className="text-sm text-[var(--text-muted)] mb-2 ml-8">{a.description}</p>
                <div className="text-xs text-[var(--text-muted)] ml-8">{a.source} · {new Date(a.detectedAt).toLocaleString()}</div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'recommendations' && (
        <div className="grid md:grid-cols-2 gap-4">
          {mockRecommendations.map((r, i) => {
            const Icon = categoryIcons[r.category] || Lightbulb;
            return (
              <motion.div key={r.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="p-5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] hover:border-cyan-accent/20 transition-all">
                <div className="flex items-center gap-2 mb-3">
                  <div className="p-2 rounded-lg bg-[var(--bg-elevated)]"><Icon size={16} className="text-cyan-accent" /></div>
                  <h4 className="text-sm font-semibold text-[var(--text-base)]">{r.title}</h4>
                </div>
                <p className="text-sm text-[var(--text-muted)] mb-4">{r.description}</p>
                <div className="flex items-center justify-between">
                  <div className="flex gap-3">
                    <span className={cn('text-xs font-medium capitalize', impactColors[r.impact])}>Impact: {r.impact}</span>
                    <span className={cn('text-xs font-medium capitalize', effortColors[r.effort])}>Effort: {r.effort}</span>
                  </div>
                  <button className="text-xs text-cyan-accent hover:underline">Apply →</button>
                </div>
                <div className="text-xs text-[var(--text-muted)] mt-2 capitalize">{r.category}</div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AIInsightsPage;
