import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Rocket, GitBranch, Server, Brain, TrendingUp, TrendingDown, AlertTriangle,
  CheckCircle, XCircle, Clock, ArrowRight
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { mockDeployments, mockPipelines, mockClusters, mockAnomalies, mockNotifications, generateTimeSeries } from '@/lib/mockData';
import type { Status } from '@/types';

// ─── Overview Cards ────────────────────────────────────
export const OverviewCards: React.FC = () => {
  const cards = [
    { title: 'Active Deployments', value: mockDeployments.filter(d => d.status === 'running').length, icon: Rocket, trend: { value: '12% from last week', direction: 'up' as const }, color: 'text-cyan-accent' },
    { title: 'Pipeline Success Rate', value: '96.4%', icon: GitBranch, trend: { value: '2.1% improvement', direction: 'up' as const }, color: 'text-purple-accent' },
    { title: 'Healthy Clusters', value: `${mockClusters.filter(c => c.status === 'healthy').length}/${mockClusters.length}`, icon: Server, trend: { value: '1 warning', direction: 'down' as const }, color: 'text-success' },
    { title: 'Active Anomalies', value: mockAnomalies.filter(a => a.status === 'active').length, icon: Brain, trend: { value: '2 new today', direction: 'down' as const }, color: 'text-warning' },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card, i) => (
        <motion.div
          key={card.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
          className="p-5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] hover:border-cyan-accent/20 transition-all"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-[var(--text-muted)]">{card.title}</span>
            <div className={cn('p-2 rounded-lg bg-[var(--bg-elevated)]', card.color)}>
              <card.icon size={16} />
            </div>
          </div>
          <div className="text-2xl font-bold text-[var(--text-base)]">{card.value}</div>
          <div className={cn(
            'text-xs mt-1 font-medium',
            card.trend.direction === 'up' ? 'text-success' : 'text-critical'
          )}>
            {card.trend.direction === 'up' ? <TrendingUp size={12} className="inline mr-1" /> : <TrendingDown size={12} className="inline mr-1" />}
            {card.trend.value}
          </div>
        </motion.div>
      ))}
    </div>
  );
};

// ─── Recent Deployments ────────────────────────────────
export const RecentDeployments: React.FC = () => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 0.2 }}
    className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)]"
  >
    <div className="flex items-center justify-between p-5 border-b border-[var(--border-color)]">
      <h3 className="text-base font-semibold text-[var(--text-base)]">Recent Deployments</h3>
      <Link to="/dashboard/deployments" className="text-sm text-cyan-accent hover:underline flex items-center gap-1">
        View all <ArrowRight size={14} />
      </Link>
    </div>
    <div className="divide-y divide-[var(--border-color)]">
      {mockDeployments.slice(0, 5).map((dep, i) => (
        <motion.div
          key={dep.id}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 + i * 0.05 }}
          className="flex items-center justify-between p-4 hover:bg-[var(--bg-elevated)]/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            {dep.status === 'success' ? <CheckCircle size={16} className="text-success" /> :
             dep.status === 'failed' ? <XCircle size={16} className="text-critical" /> :
             dep.status === 'running' ? <div className="w-4 h-4 rounded-full border-2 border-cyan-accent border-t-transparent animate-spin" /> :
             <Clock size={16} className="text-warning" />}
            <div>
              <Link to={`/dashboard/deployments/${dep.id}`} className="text-sm font-medium text-[var(--text-base)] hover:text-cyan-accent transition">{dep.name}</Link>
              <div className="text-xs text-[var(--text-muted)]">{dep.author} · {dep.branch}</div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className={cn(
              'text-xs px-2 py-0.5 rounded-full font-medium',
              dep.environment === 'production' ? 'bg-purple-accent/15 text-purple-accent' :
              dep.environment === 'staging' ? 'bg-warning/15 text-warning' :
              'bg-cyan-accent/15 text-cyan-accent'
            )}>
              {dep.environment}
            </span>
            <StatusBadge status={dep.status} />
          </div>
        </motion.div>
      ))}
    </div>
  </motion.div>
);

// ─── Pipeline Status Board ─────────────────────────────
export const PipelineStatusBoard: React.FC = () => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 0.3 }}
    className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)]"
  >
    <div className="flex items-center justify-between p-5 border-b border-[var(--border-color)]">
      <h3 className="text-base font-semibold text-[var(--text-base)]">Pipeline Status</h3>
      <Link to="/dashboard/pipelines" className="text-sm text-cyan-accent hover:underline flex items-center gap-1">
        View all <ArrowRight size={14} />
      </Link>
    </div>
    <div className="p-4 grid gap-3">
      {mockPipelines.slice(0, 4).map((pipe, i) => (
        <motion.div
          key={pipe.id}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 + i * 0.05 }}
          className="flex items-center gap-4 p-3 rounded-lg bg-[var(--bg-elevated)]/50 hover:bg-[var(--bg-elevated)] transition"
        >
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-[var(--text-base)]">{pipe.name}</span>
              <StatusBadge status={pipe.status} />
            </div>
            <div className="flex items-center gap-4 mt-1 text-xs text-[var(--text-muted)]">
              <span>{pipe.branch}</span>
              <span>{pipe.successRate}% success</span>
              <span>Avg {pipe.avgDuration}</span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {pipe.stages.map((stage) => (
              <div
                key={stage.id}
                className={cn(
                  'w-8 h-8 rounded-md flex items-center justify-center text-xs',
                  stage.status === 'success' ? 'bg-success/20 text-success' :
                  stage.status === 'running' ? 'bg-cyan-accent/20 text-cyan-accent animate-pulse' :
                  stage.status === 'failed' ? 'bg-critical/20 text-critical' :
                  'bg-[var(--bg-primary)] text-[var(--text-muted)]'
                )}
                title={stage.name}
              >
                {stage.status === 'success' ? '✓' : stage.status === 'failed' ? '✗' : stage.status === 'running' ? '⟳' : '·'}
              </div>
            ))}
          </div>
        </motion.div>
      ))}
    </div>
  </motion.div>
);

// ─── Simple Metrics Chart (SVG) ────────────────────────
export const MetricsChart: React.FC<{
  data?: Array<{ time: string; value: number }>;
  label?: string;
  color?: string;
  height?: number;
}> = ({ data, label = 'CPU Usage', color = '#06B6D4', height = 200 }) => {
  const chartData = data || generateTimeSeries(24, 65, 15);
  const max = Math.max(...chartData.map(d => d.value));
  const min = Math.min(...chartData.map(d => d.value));
  const range = max - min || 1;
  const w = 600;
  const padding = 30;

  const points = chartData.map((d, i) => {
    const x = padding + (i / (chartData.length - 1)) * (w - padding * 2);
    const y = height - padding - ((d.value - min) / range) * (height - padding * 2);
    return `${x},${y}`;
  }).join(' ');

  const areaPoints = `${padding},${height - padding} ${points} ${w - padding},${height - padding}`;

  return (
    <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-[var(--text-base)]">{label}</h3>
        <span className="text-xs text-[var(--text-muted)]">Last 24h</span>
      </div>
      <svg viewBox={`0 0 ${w} ${height}`} className="w-full" style={{ height: `${height}px` }}>
        <defs>
          <linearGradient id={`grad-${label}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.3" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map(frac => (
          <line
            key={frac}
            x1={padding}
            y1={height - padding - frac * (height - padding * 2)}
            x2={w - padding}
            y2={height - padding - frac * (height - padding * 2)}
            stroke="var(--border-color)"
            strokeWidth="0.5"
          />
        ))}
        {/* Area */}
        <polygon points={areaPoints} fill={`url(#grad-${label})`} />
        {/* Line */}
        <polyline points={points} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        {/* End dot */}
        {chartData.length > 0 && (() => {
          const lastI = chartData.length - 1;
          const lx = padding + (lastI / (chartData.length - 1)) * (w - padding * 2);
          const ly = height - padding - ((chartData[lastI].value - min) / range) * (height - padding * 2);
          return <circle cx={lx} cy={ly} r="4" fill={color} />;
        })()}
      </svg>
    </div>
  );
};

// ─── Activity Feed ─────────────────────────────────────
export const ActivityFeed: React.FC = () => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 0.4 }}
    className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)]"
  >
    <div className="p-5 border-b border-[var(--border-color)]">
      <h3 className="text-base font-semibold text-[var(--text-base)]">Recent Activity</h3>
    </div>
    <div className="divide-y divide-[var(--border-color)] max-h-80 overflow-y-auto">
      {mockNotifications.slice(0, 6).map((notif) => (
        <div key={notif.id} className={cn('p-4 flex items-start gap-3', !notif.read && 'bg-cyan-accent/5')}>
          <div className={cn(
            'p-1.5 rounded-md mt-0.5',
            notif.type === 'deployment' ? 'bg-cyan-accent/10 text-cyan-accent' :
            notif.type === 'pipeline' ? 'bg-purple-accent/10 text-purple-accent' :
            notif.type === 'alert' ? 'bg-critical/10 text-critical' :
            'bg-success/10 text-success'
          )}>
            {notif.type === 'deployment' ? <Rocket size={14} /> :
             notif.type === 'pipeline' ? <GitBranch size={14} /> :
             notif.type === 'alert' ? <AlertTriangle size={14} /> :
             <CheckCircle size={14} />}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-[var(--text-base)]">{notif.title}</p>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">{notif.message}</p>
            <p className="text-xs text-[var(--text-muted)] mt-1 opacity-60">
              {new Date(notif.createdAt).toLocaleString()}
            </p>
          </div>
          {!notif.read && <div className="w-2 h-2 rounded-full bg-cyan-accent mt-2" />}
        </div>
      ))}
    </div>
  </motion.div>
);

// StatusBadge inline
const StatusBadge: React.FC<{ status: Status }> = ({ status }) => {
  const colors: Record<Status, string> = {
    running: 'bg-cyan-accent/20 text-cyan-accent',
    success: 'bg-success/20 text-success',
    failed: 'bg-critical/20 text-critical',
    pending: 'bg-warning/20 text-warning',
    cancelled: 'bg-[var(--text-muted)]/20 text-[var(--text-muted)]',
  };
  return (
    <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium capitalize', colors[status])}>
      {status}
    </span>
  );
};
