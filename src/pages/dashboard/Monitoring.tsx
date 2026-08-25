import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, AlertTriangle, FileText, Search, RefreshCw, Bell, BellOff } from 'lucide-react';
import { cn } from '@/utils/cn';
import { mockLogs, mockAlerts, generateTimeSeries } from '@/lib/mockData';
import { MetricsChart } from '@/components/dashboard/OverviewComponents';

const levelColors: Record<string, string> = {
  info: 'text-cyan-accent', warn: 'text-warning', error: 'text-critical', debug: 'text-[var(--text-muted)]'
};
const severityStyles: Record<string, string> = {
  info: 'bg-cyan-accent/10 text-cyan-accent', warning: 'bg-warning/10 text-warning', critical: 'bg-critical/10 text-critical'
};

const MonitoringPage: React.FC = () => {
  const [tab, setTab] = useState<'overview' | 'logs' | 'alerts'>('overview');
  const path = window.location.pathname;
  const activeTab = path.includes('/logs') ? 'logs' : path.includes('/alerts') ? 'alerts' : tab;
  const [logSearch, setLogSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<string>('all');

  const filteredLogs = mockLogs.filter(l => {
    const matchSearch = !logSearch || l.message.toLowerCase().includes(logSearch.toLowerCase()) || l.source.toLowerCase().includes(logSearch.toLowerCase());
    const matchLevel = levelFilter === 'all' || l.level === levelFilter;
    return matchSearch && matchLevel;
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-base)] font-display flex items-center gap-2">
            <Activity size={24} className="text-cyan-accent" /> Monitoring
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">Logs, metrics, and alert management</p>
        </div>
      </div>

      <div className="flex gap-2 mb-6">
        {(['overview', 'logs', 'alerts'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={cn('px-4 py-2 rounded-lg text-sm font-medium capitalize transition',
              activeTab === t ? 'bg-cyan-accent/15 text-cyan-accent' : 'bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-base)]'
            )}>{t}</button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <MetricsChart data={generateTimeSeries(24, 120, 40)} label="Request Rate (req/s)" color="#06B6D4" />
            <MetricsChart data={generateTimeSeries(24, 45, 20)} label="Response Time (ms)" color="#8B5CF6" />
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <MetricsChart data={generateTimeSeries(24, 2.1, 1.5)} label="Error Rate (%)" color="#EF4444" />
            <MetricsChart data={generateTimeSeries(24, 850, 200)} label="Throughput (MB/s)" color="#10B981" />
          </div>

          {/* Active alerts summary */}
          <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)]">
            <div className="flex items-center justify-between p-5 border-b border-[var(--border-color)]">
              <h3 className="text-base font-semibold text-[var(--text-base)]">Active Alerts</h3>
              <button onClick={() => setTab('alerts')} className="text-sm text-cyan-accent hover:underline">View all →</button>
            </div>
            <div className="divide-y divide-[var(--border-color)]">
              {mockAlerts.filter(a => a.status === 'active').slice(0, 3).map(alert => (
                <div key={alert.id} className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3">
                    <AlertTriangle size={16} className={alert.severity === 'critical' ? 'text-critical' : 'text-warning'} />
                    <div>
                      <div className="text-sm font-medium text-[var(--text-base)]">{alert.name}</div>
                      <div className="text-xs text-[var(--text-muted)]">{alert.condition}</div>
                    </div>
                  </div>
                  <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium capitalize', severityStyles[alert.severity])}>{alert.severity}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'logs' && (
        <div>
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              <input value={logSearch} onChange={e => setLogSearch(e.target.value)} placeholder="Search logs..."
                className="w-full pl-10 pr-4 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] text-[var(--text-base)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-cyan-accent/50 text-sm" />
            </div>
            <div className="flex gap-2">
              {['all', 'info', 'warn', 'error', 'debug'].map(l => (
                <button key={l} onClick={() => setLevelFilter(l)}
                  className={cn('px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition',
                    levelFilter === l ? 'bg-cyan-accent/15 text-cyan-accent' : 'bg-[var(--bg-surface)] text-[var(--text-muted)]'
                  )}>{l}</button>
              ))}
            </div>
            <button className="flex items-center gap-1 px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] text-[var(--text-muted)] text-sm hover:text-[var(--text-base)] transition">
              <RefreshCw size={14} /> Refresh
            </button>
          </div>

          <div className="terminal-panel rounded-xl overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-2.5 border-b border-[var(--border-color)]">
              <FileText size={14} className="text-[var(--text-muted)]" />
              <span className="text-xs text-[var(--text-muted)]">{filteredLogs.length} log entries</span>
            </div>
            <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
              <table className="w-full">
                <tbody>
                  {filteredLogs.map(log => (
                    <tr key={log.id} className="border-b border-[rgba(148,163,184,0.06)] hover:bg-[rgba(148,163,184,0.04)]">
                      <td className="px-4 py-2 text-xs text-[var(--text-muted)] whitespace-nowrap font-mono">{new Date(log.timestamp).toLocaleTimeString()}</td>
                      <td className="px-3 py-2 text-xs font-mono font-medium uppercase w-16">
                        <span className={levelColors[log.level]}>{log.level}</span>
                      </td>
                      <td className="px-3 py-2 text-xs text-[var(--text-muted)] font-mono w-32 truncate">{log.source}</td>
                      <td className="px-3 py-2 text-xs text-[var(--text-muted)] font-mono">{log.message}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'alerts' && (
        <div className="space-y-3">
          {mockAlerts.map((alert, i) => (
            <motion.div key={alert.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="p-5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={cn('p-2 rounded-lg', severityStyles[alert.severity])}>
                  <AlertTriangle size={18} />
                </div>
                <div>
                  <div className="text-sm font-semibold text-[var(--text-base)]">{alert.name}</div>
                  <div className="text-xs text-[var(--text-muted)]">{alert.condition}</div>
                  {alert.lastTriggered && (
                    <div className="text-xs text-[var(--text-muted)] mt-1">Last triggered: {new Date(alert.lastTriggered).toLocaleString()}</div>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={cn('text-xs px-2.5 py-1 rounded-full font-medium capitalize', severityStyles[alert.severity])}>{alert.severity}</span>
                <button className={cn('p-2 rounded-lg transition',
                  alert.status === 'active' ? 'bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-base)]' : 'bg-success/10 text-success'
                )} title={alert.status === 'active' ? 'Silence' : 'Unsilence'}>
                  {alert.status === 'active' ? <BellOff size={16} /> : <Bell size={16} />}
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MonitoringPage;
