import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Server, Cpu, HardDrive, MemoryStick, MapPin, Activity, AlertTriangle, CheckCircle } from 'lucide-react';
import { cn } from '@/utils/cn';
import { mockClusters, mockNodes } from '@/lib/mockData';

const healthColors: Record<string, string> = {
  healthy: 'text-success', warning: 'text-warning', critical: 'text-critical'
};
const healthBg: Record<string, string> = {
  healthy: 'bg-success/20 text-success', warning: 'bg-warning/20 text-warning', critical: 'bg-critical/20 text-critical'
};

const UsageBar: React.FC<{ value: number; color?: string }> = ({ value, color }) => (
  <div className="flex items-center gap-2">
    <div className="flex-1 h-2 rounded-full bg-[var(--bg-elevated)]">
      <div className={cn('h-full rounded-full transition-all', color || (value > 85 ? 'bg-critical' : value > 70 ? 'bg-warning' : 'bg-success'))}
        style={{ width: `${value}%` }} />
    </div>
    <span className="text-xs text-[var(--text-muted)] w-10 text-right">{value}%</span>
  </div>
);

const InfrastructurePage: React.FC = () => {
  const [view, setView] = useState<'overview' | 'clusters' | 'nodes'>('overview');
  const path = window.location.pathname;
  const activeView = path.includes('/clusters') ? 'clusters' : path.includes('/nodes') ? 'nodes' : view;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-base)] font-display">Infrastructure</h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">{mockClusters.length} clusters · {mockNodes.length} nodes</p>
        </div>
      </div>

      {/* View tabs */}
      <div className="flex gap-2 mb-6">
        {(['overview', 'clusters', 'nodes'] as const).map(v => (
          <button key={v} onClick={() => setView(v)}
            className={cn('px-4 py-2 rounded-lg text-sm font-medium capitalize transition',
              activeView === v ? 'bg-cyan-accent/15 text-cyan-accent' : 'bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-base)]'
            )}>{v}</button>
        ))}
      </div>

      {activeView === 'overview' && (
        <div className="space-y-6">
          {/* Cluster health overview */}
          <div className="grid sm:grid-cols-3 gap-4">
            {[
              { label: 'Healthy Clusters', value: mockClusters.filter(c => c.status === 'healthy').length, total: mockClusters.length, icon: CheckCircle, color: 'text-success' },
              { label: 'Warnings', value: mockClusters.filter(c => c.status === 'warning').length, total: mockClusters.length, icon: AlertTriangle, color: 'text-warning' },
              { label: 'Critical', value: mockClusters.filter(c => c.status === 'critical').length, total: mockClusters.length, icon: AlertTriangle, color: 'text-critical' },
            ].map(stat => (
              <div key={stat.label} className="p-5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)]">
                <div className="flex items-center gap-3">
                  <stat.icon size={20} className={stat.color} />
                  <div>
                    <div className="text-2xl font-bold text-[var(--text-base)]">{stat.value}<span className="text-sm text-[var(--text-muted)] font-normal">/{stat.total}</span></div>
                    <div className="text-xs text-[var(--text-muted)]">{stat.label}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Node map visualization */}
          <div className="p-6 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)]">
            <h3 className="text-base font-semibold text-[var(--text-base)] mb-4">Cluster Map</h3>
            <div className="relative h-64 bg-[var(--bg-elevated)] rounded-lg overflow-hidden">
              {/* Simplified node graph visualization */}
              <svg viewBox="0 0 800 250" className="w-full h-full">
                {/* Connection lines */}
                {mockClusters.map((cluster, ci) => {
                  const cx = 100 + ci * 180;
                  const cy = 80;
                  return mockNodes.filter(n => n.clusterId === cluster.id).map((node, ni) => {
                    const nx = cx - 40 + (ni % 3) * 40;
                    const ny = 160 + Math.floor(ni / 3) * 40;
                    return <line key={`${cluster.id}-${node.id}`} x1={cx} y1={cy} x2={nx} y2={ny}
                      stroke="rgba(148,163,184,0.15)" strokeWidth="1" />;
                  });
                })}
                {/* Cluster nodes */}
                {mockClusters.map((cluster, ci) => (
                  <g key={cluster.id}>
                    <circle cx={100 + ci * 180} cy={80} r="25"
                      fill={cluster.status === 'healthy' ? 'rgba(16,185,129,0.15)' : cluster.status === 'warning' ? 'rgba(245,158,11,0.15)' : 'rgba(239,68,68,0.15)'}
                      stroke={cluster.status === 'healthy' ? '#10B981' : cluster.status === 'warning' ? '#F59E0B' : '#EF4444'}
                      strokeWidth="2" />
                    <text x={100 + ci * 180} y={78} textAnchor="middle" fill="currentColor" className="text-[10px]" style={{ fill: 'var(--text-base)' }}>{cluster.nodes}</text>
                    <text x={100 + ci * 180} y={92} textAnchor="middle" fill="currentColor" className="text-[7px]" style={{ fill: 'var(--text-muted)' }}>nodes</text>
                    <text x={100 + ci * 180} y={45} textAnchor="middle" className="text-[9px] font-medium" style={{ fill: 'var(--text-base)' }}>{cluster.name}</text>
                  </g>
                ))}
                {/* Worker nodes */}
                {mockClusters.map((cluster, ci) =>
                  mockNodes.filter(n => n.clusterId === cluster.id).map((node, ni) => {
                    const nx = 100 + ci * 180 - 40 + (ni % 3) * 40;
                    const ny = 160 + Math.floor(ni / 3) * 40;
                    return (
                      <circle key={node.id} cx={nx} cy={ny} r="8"
                        fill={node.status === 'healthy' ? 'rgba(16,185,129,0.3)' : node.status === 'warning' ? 'rgba(245,158,11,0.3)' : 'rgba(239,68,68,0.3)'}
                        stroke={node.status === 'healthy' ? '#10B981' : node.status === 'warning' ? '#F59E0B' : '#EF4444'}
                        strokeWidth="1.5">
                        <title>{node.name} - CPU: {node.cpu}%</title>
                      </circle>
                    );
                  })
                )}
              </svg>
            </div>
          </div>

          {/* Cluster cards */}
          <div className="grid md:grid-cols-2 gap-4">
            {mockClusters.map((cluster, i) => (
              <motion.div key={cluster.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="p-5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)]">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <Server size={18} className={healthColors[cluster.status]} />
                    <div>
                      <h4 className="text-sm font-semibold text-[var(--text-base)]">{cluster.name}</h4>
                      <div className="flex items-center gap-1 text-xs text-[var(--text-muted)]"><MapPin size={10} /> {cluster.region}</div>
                    </div>
                  </div>
                  <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium capitalize', healthBg[cluster.status])}>{cluster.status}</span>
                </div>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs mb-1"><span className="text-[var(--text-muted)]">CPU</span><span className="text-[var(--text-base)]">{cluster.cpu}%</span></div>
                    <UsageBar value={cluster.cpu} />
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1"><span className="text-[var(--text-muted)]">Memory</span><span className="text-[var(--text-base)]">{cluster.memory}%</span></div>
                    <UsageBar value={cluster.memory} />
                  </div>
                  <div className="flex items-center justify-between text-xs text-[var(--text-muted)] pt-2">
                    <span>{cluster.nodes} nodes</span>
                    <span>Kubernetes {cluster.version}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {activeView === 'clusters' && (
        <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] overflow-hidden">
          <div className="grid grid-cols-6 gap-4 px-5 py-3 border-b border-[var(--border-color)] text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
            <div className="col-span-2">Cluster</div><div>Region</div><div>Status</div><div>CPU</div><div>Memory</div>
          </div>
          {mockClusters.map(cluster => (
            <div key={cluster.id} className="grid grid-cols-6 gap-4 px-5 py-4 border-b border-[var(--border-color)] last:border-0 hover:bg-[var(--bg-elevated)]/50 transition items-center">
              <div className="col-span-2">
                <div className="text-sm font-medium text-[var(--text-base)]">{cluster.name}</div>
                <div className="text-xs text-[var(--text-muted)]">{cluster.nodes} nodes · k8s {cluster.version}</div>
              </div>
              <div className="text-sm text-[var(--text-muted)]">{cluster.region}</div>
              <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium capitalize', healthBg[cluster.status])}>{cluster.status}</span>
              <UsageBar value={cluster.cpu} />
              <UsageBar value={cluster.memory} />
            </div>
          ))}
        </div>
      )}

      {activeView === 'nodes' && (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {mockNodes.map((node, i) => (
            <motion.div key={node.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="p-5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)]">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Activity size={16} className={healthColors[node.status]} />
                  <h4 className="text-sm font-semibold text-[var(--text-base)]">{node.name}</h4>
                </div>
                <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium capitalize', healthBg[node.status])}>{node.status}</span>
              </div>
              <div className="space-y-2.5">
                <div><div className="flex justify-between text-xs mb-1"><span className="text-[var(--text-muted)] flex items-center gap-1"><Cpu size={10} /> CPU</span></div><UsageBar value={node.cpu} /></div>
                <div><div className="flex justify-between text-xs mb-1"><span className="text-[var(--text-muted)] flex items-center gap-1"><MemoryStick size={10} /> Memory</span></div><UsageBar value={node.memory} /></div>
                <div><div className="flex justify-between text-xs mb-1"><span className="text-[var(--text-muted)] flex items-center gap-1"><HardDrive size={10} /> Disk</span></div><UsageBar value={node.disk} /></div>
              </div>
              <div className="flex items-center justify-between text-xs text-[var(--text-muted)] mt-3 pt-3 border-t border-[var(--border-color)]">
                <span>{node.pods} pods</span><span>Uptime: {node.uptime}</span>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default InfrastructurePage;
