import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  GitBranch, Plus, Play, ArrowLeft, Clock, BarChart3, Check, X as XIcon, Zap, Search,
  Filter, GripVertical, Trash2, ChevronDown, ChevronUp, FileText
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { useToast, ConfirmModal } from '@/components/shared';
import { mockPipelines } from '@/lib/mockData';
import type { Pipeline, Status } from '@/types';

const StatusBadge: React.FC<{ status: Status }> = ({ status }) => {
  const c: Record<Status, string> = { running: 'bg-cyan-accent/20 text-cyan-accent', success: 'bg-success/20 text-success', failed: 'bg-critical/20 text-critical', pending: 'bg-warning/20 text-warning', cancelled: 'bg-[var(--text-muted)]/20 text-[var(--text-muted)]' };
  return <span className={cn('text-xs px-2.5 py-1 rounded-full font-medium capitalize', c[status])}>{status}</span>;
};

// ─── Pipeline List View ────────────────────────────────
const PipelineListView: React.FC<{
  pipelines: Pipeline[];
  onSelect: (p: Pipeline) => void;
  onCreateNew: () => void;
}> = ({ pipelines, onSelect, onCreateNew }) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const filtered = pipelines.filter(p => {
    const ms = !search || p.name.toLowerCase().includes(search.toLowerCase());
    const mf = filter === 'all' || p.status === filter;
    return ms && mf;
  });

  const stats = [
    { label: 'Total Pipelines', value: pipelines.length, icon: GitBranch, color: 'text-cyan-accent' },
    { label: 'Running Now', value: pipelines.filter(p => p.status === 'running').length, icon: Play, color: 'text-purple-accent' },
    { label: 'Success Rate (7d)', value: '96.4%', icon: BarChart3, color: 'text-success' },
    { label: 'Avg Duration', value: '8m 12s', icon: Clock, color: 'text-warning' },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold text-[var(--text-base)] font-display">Pipelines</h1><p className="text-sm text-[var(--text-muted)] mt-1">{pipelines.length} pipelines configured</p></div>
        <button onClick={onCreateNew} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-accent to-purple-accent text-white font-medium text-sm hover:opacity-90 transition focus:outline-none focus:ring-2 focus:ring-cyan-accent/50"><Plus size={16} /> New Pipeline</button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {stats.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] flex items-center gap-3">
            <div className={cn('p-2 rounded-lg bg-[var(--bg-elevated)]', s.color)}><s.icon size={16} /></div>
            <div><div className="text-lg font-bold text-[var(--text-base)]">{s.value}</div><div className="text-xs text-[var(--text-muted)]">{s.label}</div></div>
          </motion.div>
        ))}
      </div>

      {/* Search + Filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search pipelines..." className="w-full pl-10 pr-4 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] text-[var(--text-base)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-cyan-accent/50 text-sm" /></div>
        <div className="flex gap-2 items-center"><Filter size={16} className="text-[var(--text-muted)]" />
          {['all', 'running', 'success', 'failed', 'pending'].map(f => (
            <button key={f} onClick={() => setFilter(f)} className={cn('px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition focus:outline-none focus:ring-2 focus:ring-cyan-accent/50',
              filter === f ? 'bg-cyan-accent/15 text-cyan-accent' : 'bg-[var(--bg-surface)] text-[var(--text-muted)]'
            )}>{f}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] overflow-hidden">
        <div className="hidden md:grid grid-cols-12 gap-4 px-5 py-3 border-b border-[var(--border-color)] text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
          <div className="col-span-3">Name</div><div className="col-span-1">Branch</div><div className="col-span-1">Last Run</div><div className="col-span-2">Stages</div><div className="col-span-2">Success Rate</div><div className="col-span-1">Duration</div><div className="col-span-1">Status</div><div className="col-span-1">Actions</div>
        </div>
        {filtered.map((p, i) => (
          <motion.div key={p.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} onClick={() => onSelect(p)}
            className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 px-5 py-4 border-b border-[var(--border-color)] last:border-0 hover:bg-[var(--bg-elevated)]/50 transition cursor-pointer items-center">
            <div className="md:col-span-3 flex items-center gap-2"><GitBranch size={14} className="text-cyan-accent" /><span className="text-sm font-medium text-[var(--text-base)]">{p.name}</span></div>
            <div className="md:col-span-1 text-xs text-[var(--text-muted)] font-mono">{p.branch}</div>
            <div className="md:col-span-1 text-xs text-[var(--text-muted)]">{new Date(p.lastRun).toLocaleDateString()}</div>
            <div className="md:col-span-2 flex items-center gap-1">{p.stages.map(s => (
              <div key={s.id} className={cn('w-3 h-3 rounded-sm', s.status === 'success' ? 'bg-success' : s.status === 'running' ? 'bg-cyan-accent animate-pulse' : s.status === 'failed' ? 'bg-critical' : 'bg-[var(--bg-elevated)]')} title={`${s.name}: ${s.status}`} />
            ))}</div>
            <div className="md:col-span-2 flex items-center gap-2">
              <div className="w-10 h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden"><div className={cn('h-full rounded-full', p.successRate > 95 ? 'bg-success' : p.successRate > 80 ? 'bg-warning' : 'bg-critical')} style={{ width: `${p.successRate}%` }} /></div>
              <span className="text-xs text-[var(--text-muted)]">{p.successRate}%</span>
            </div>
            <div className="md:col-span-1 text-xs text-[var(--text-muted)]">{p.avgDuration}</div>
            <div className="md:col-span-1"><StatusBadge status={p.status} /></div>
            <div className="md:col-span-1">
              <button onClick={e => { e.stopPropagation(); }} className="p-1.5 rounded-md bg-[var(--bg-elevated)] text-cyan-accent hover:bg-cyan-accent/20 transition"><Play size={12} /></button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

// ─── Pipeline Detail View ──────────────────────────────
const PipelineDetailView: React.FC<{ pipeline: Pipeline; onBack: () => void }> = ({ pipeline: p, onBack }) => {
  const [logsExpanded, setLogsExpanded] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const { addToast } = useToast();

  return (
    <div>
      <button onClick={onBack} className="flex items-center gap-2 text-sm text-[var(--text-muted)] hover:text-[var(--text-base)] mb-6 transition focus:outline-none focus:ring-2 focus:ring-cyan-accent/50 rounded-lg"><ArrowLeft size={16} /> Back to Pipelines</button>

      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-3"><h1 className="text-2xl font-bold text-[var(--text-base)] font-display">{p.name}</h1><StatusBadge status={p.status} /></div>
          <p className="text-sm text-[var(--text-muted)] mt-1">{p.branch} · {p.runs} runs · Last run {new Date(p.lastRun).toLocaleDateString()}</p>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-accent to-purple-accent text-white font-medium text-sm hover:opacity-90 transition focus:outline-none focus:ring-2 focus:ring-cyan-accent/50"><Play size={14} /> Trigger Run</button>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        {[{ label: 'Total Runs', value: p.runs }, { label: 'Success Rate', value: `${p.successRate}%` }, { label: 'Avg Duration', value: p.avgDuration }, { label: 'Last Triggered', value: 'Push to main' }].map(m => (
          <div key={m.label} className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)]">
            <div className="text-lg font-bold text-[var(--text-base)]">{m.value}</div>
            <div className="text-xs text-[var(--text-muted)]">{m.label}</div>
          </div>
        ))}
      </div>

      {/* Stage Timeline */}
      <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] p-6 mb-6">
        <h3 className="text-base font-semibold text-[var(--text-base)] mb-4">Stages</h3>
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {p.stages.map((stage, i) => (
            <React.Fragment key={stage.id}>
              <div className="flex flex-col items-center gap-2 min-w-[80px]">
                <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold transition-all',
                  stage.status === 'success' ? 'bg-success/20 text-success' : stage.status === 'running' ? 'bg-cyan-accent/20 text-cyan-accent ring-2 ring-cyan-accent/30 animate-pulse' : stage.status === 'failed' ? 'bg-critical/20 text-critical' : 'bg-[var(--bg-elevated)] text-[var(--text-muted)]'
                )}>
                  {stage.status === 'success' ? <Check size={18} /> : stage.status === 'running' ? <Zap size={18} /> : stage.status === 'failed' ? <XIcon size={18} /> : <span>{i + 1}</span>}
                </div>
                <span className="text-xs font-medium text-[var(--text-base)]">{stage.name}</span>
                <span className="text-[10px] text-[var(--text-muted)]">{stage.duration}</span>
              </div>
              {i < p.stages.length - 1 && <div className={cn('w-6 h-0.5 flex-shrink-0', stage.status === 'success' ? 'bg-success/40' : 'bg-[var(--border-color)]')} />}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Run History */}
      <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] mb-6">
        <div className="p-5 border-b border-[var(--border-color)]"><h3 className="text-base font-semibold text-[var(--text-base)]">Run History</h3></div>
        <div className="divide-y divide-[var(--border-color)]">
          {[1, 2, 3, 4, 5].map(run => {
            const status: Status = run === 1 ? p.status : run < 4 ? 'success' : 'failed';
            return (
              <div key={run} className="flex items-center justify-between px-5 py-3 hover:bg-[var(--bg-elevated)]/50 transition">
                <div className="flex items-center gap-4">
                  <span className="text-sm font-mono text-[var(--text-muted)]">#{p.runs - run + 1}</span>
                  <StatusBadge status={status} />
                  <span className="text-xs text-[var(--text-muted)]">{run === 1 ? 'main' : 'feature/branch-' + run}</span>
                </div>
                <div className="flex items-center gap-4 text-xs text-[var(--text-muted)]">
                  <span>{run === 1 ? p.avgDuration : `${Math.floor(Math.random() * 5 + 2)}m`}</span>
                  <span>{run === 1 ? 'Just now' : `${run}h ago`}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Logs */}
      <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] overflow-hidden mb-6">
        <button onClick={() => setLogsExpanded(!logsExpanded)} className="w-full flex items-center justify-between p-5 text-left hover:bg-[var(--bg-elevated)]/50 transition">
          <div className="flex items-center gap-2"><FileText size={16} className="text-[var(--text-muted)]" /><span className="text-base font-semibold text-[var(--text-base)]">Logs</span></div>
          {logsExpanded ? <ChevronUp size={16} className="text-[var(--text-muted)]" /> : <ChevronDown size={16} className="text-[var(--text-muted)]" />}
        </button>
        {logsExpanded && (
          <div className="terminal-panel border-t border-[var(--border-color)]">
            <div className="p-4 font-mono text-xs space-y-1 max-h-48 overflow-y-auto">
              <div className="text-cyan-accent">$ nc pipeline run {p.name}</div>
              <div className="text-[var(--text-muted)]">[{new Date().toLocaleTimeString()}] Pipeline triggered via push to {p.branch}</div>
              {p.stages.map(s => (
                <div key={s.id} className={s.status === 'success' ? 'text-success' : s.status === 'failed' ? 'text-critical' : 'text-[var(--text-muted)]'}>
                  [{new Date().toLocaleTimeString()}] {s.status === 'success' ? '✓' : s.status === 'failed' ? '✗' : '⟳'} {s.name} — {s.duration}
                </div>
              ))}
              <div className="text-success">Pipeline completed successfully</div>
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button className="px-4 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] text-[var(--text-base)] text-sm focus:outline-none focus:ring-2 focus:ring-cyan-accent/50">Edit Pipeline</button>
        <button className="px-4 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] text-[var(--text-muted)] text-sm focus:outline-none focus:ring-2 focus:ring-cyan-accent/50">Disable Pipeline</button>
        <button onClick={() => setShowDeleteModal(true)} className="px-4 py-2 rounded-lg bg-critical/10 text-critical text-sm focus:outline-none focus:ring-2 focus:ring-critical/50">Delete</button>
      </div>

      <ConfirmModal open={showDeleteModal} title="Delete Pipeline" message={`Are you sure you want to delete "${p.name}"? This action cannot be undone.`}
        variant="destructive" confirmLabel="Delete Pipeline" requireTyping={p.name} onConfirm={() => { addToast({ type: 'success', message: `Pipeline "${p.name}" deleted` }); onBack(); }} onCancel={() => setShowDeleteModal(false)} />
    </div>
  );
};

// ─── Create Pipeline Wizard ────────────────────────────
const stageTemplates: Record<string, { name: string; command: string }> = {
  'Node.js Test': { name: 'Test', command: 'npm test -- --coverage' },
  'Python Test': { name: 'Test', command: 'pytest --cov=src' },
  'Docker Build': { name: 'Build', command: 'docker build -t $IMAGE .' },
  'Terraform Plan': { name: 'Plan', command: 'terraform plan -out=tfplan' },
  'K8s Deploy': { name: 'Deploy', command: 'kubectl apply -f k8s/' },
  'Lighthouse Audit': { name: 'Audit', command: 'lighthouse $URL --output=json' },
};

interface NewStage { name: string; command: string; timeout: number; allowFailure: boolean; collapsed: boolean }

const CreatePipelineView: React.FC<{ onBack: () => void; onCreate: (name: string) => void }> = ({ onBack, onCreate }) => {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [nameError, setNameError] = useState('');
  const [description, setDescription] = useState('');
  const [branch, setBranch] = useState('main');
  const [triggerPush, setTriggerPush] = useState(true);
  const [triggerPR, setTriggerPR] = useState(false);
  const [triggerSchedule, setTriggerSchedule] = useState(false);
  const [cronExpr, setCronExpr] = useState('0 0 * * *');
  const [stages, setStages] = useState<NewStage[]>([
    { name: 'Lint', command: 'npm run lint', timeout: 5, allowFailure: false, collapsed: false },
    { name: 'Test', command: 'npm test', timeout: 15, allowFailure: false, collapsed: false },
    { name: 'Build', command: 'npm run build', timeout: 10, allowFailure: false, collapsed: false },
    { name: 'Deploy', command: 'nc deploy --env staging', timeout: 10, allowFailure: false, collapsed: false },
    { name: 'Verify', command: 'nc health-check', timeout: 5, allowFailure: false, collapsed: false },
  ]);
  const [showTemplates, setShowTemplates] = useState(false);
  const { addToast } = useToast();

  const validateName = (n: string) => /^[a-z][a-z0-9-]*$/.test(n) ? '' : 'Must be lowercase kebab-case (e.g. my-pipeline)';
  const cronToEnglish = (c: string) => {
    if (c === '0 0 * * *') return 'Every day at midnight';
    if (c === '0 */6 * * *') return 'Every 6 hours';
    if (c.startsWith('0 0 * * 1')) return 'Every Monday at midnight';
    return c;
  };

  const addStage = () => setStages([...stages, { name: 'New Stage', command: 'echo "hello"', timeout: 5, allowFailure: false, collapsed: false }]);
  const removeStage = (i: number) => setStages(stages.filter((_, j) => j !== i));
  const updateStage = (i: number, key: keyof NewStage, value: string | number | boolean) => {
    const updated = [...stages]; updated[i] = { ...updated[i], [key]: value }; setStages(updated);
  };
  const applyTemplate = (template: string) => {
    const t = stageTemplates[template];
    setStages([...stages, { name: t.name, command: t.command, timeout: 5, allowFailure: false, collapsed: false }]);
    setShowTemplates(false);
  };

  const handleCreate = () => {
    const err = validateName(name);
    if (err) { setNameError(err); return; }
    addToast({ type: 'success', message: `Pipeline "${name}" created successfully` });
    onCreate(name);
  };

  return (
    <div>
      <button onClick={onBack} className="flex items-center gap-2 text-sm text-[var(--text-muted)] hover:text-[var(--text-base)] mb-6 transition focus:outline-none focus:ring-2 focus:ring-cyan-accent/50 rounded-lg"><ArrowLeft size={16} /> Back to Pipelines</button>
      <h1 className="text-2xl font-bold text-[var(--text-base)] font-display mb-2">New Pipeline</h1>

      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-8">
        {['Basic Info', 'Stage Config', 'Triggers & Review'].map((label, i) => (
          <React.Fragment key={label}>
            <button onClick={() => i < step && setStep(i)} className={cn('flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition',
              i < step ? 'bg-success/15 text-success' : i === step ? 'bg-cyan-accent/15 text-cyan-accent' : 'bg-[var(--bg-surface)] text-[var(--text-muted)]'
            )}>
              <span className={cn('w-5 h-5 rounded-full flex items-center justify-center text-xs', i < step ? 'bg-success/20' : i === step ? 'bg-cyan-accent/20' : 'bg-[var(--bg-elevated)]')}>{i < step ? <Check size={12} /> : i + 1}</span>
              {label}
            </button>
            {i < 2 && <div className={cn('w-6 h-px', i < step ? 'bg-success/40' : 'bg-[var(--border-color)]')} />}
          </React.Fragment>
        ))}
      </div>

      {/* Step 0: Basic Info */}
      {step === 0 && (
        <div className="max-w-lg space-y-4">
          <div>
            <label className="block text-sm font-medium text-[var(--text-base)] mb-2">Pipeline Name <span className="text-critical">*</span></label>
            <input value={name} onChange={e => { setName(e.target.value); setNameError(validateName(e.target.value)); }}
              placeholder="my-pipeline" className={cn('w-full px-4 py-2.5 rounded-lg bg-[var(--bg-elevated)] border font-mono text-sm text-[var(--text-base)] focus:outline-none focus:ring-2 focus:ring-cyan-accent/50',
                nameError ? 'border-critical/50' : name && !nameError ? 'border-success/50' : 'border-[var(--border-color)]')} />
            {nameError && <p className="text-xs text-critical mt-1">{nameError}</p>}
          </div>
          <div><label className="block text-sm font-medium text-[var(--text-base)] mb-2">Description</label><textarea value={description} onChange={e => setDescription(e.target.value)} rows={3} className="w-full px-4 py-2.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-base)] text-sm focus:outline-none focus:ring-2 focus:ring-cyan-accent/50" placeholder="Optional description..." /></div>
          <div><label className="block text-sm font-medium text-[var(--text-base)] mb-2">Default Branch</label><input value={branch} onChange={e => setBranch(e.target.value)} className="w-full px-4 py-2.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-base)] font-mono text-sm focus:outline-none focus:ring-2 focus:ring-cyan-accent/50" /></div>
          <button onClick={() => { if (!name || nameError) { setNameError(nameError || 'Required'); return; } setStep(1); }}
            className="px-6 py-2 rounded-lg bg-gradient-to-r from-cyan-accent to-purple-accent text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-cyan-accent/50">Continue</button>
        </div>
      )}

      {/* Step 1: Stage Configuration */}
      {step === 1 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-[var(--text-base)]">Pipeline Stages</h3>
            <div className="relative">
              <button onClick={() => setShowTemplates(!showTemplates)} className="px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] text-sm text-[var(--text-muted)] hover:text-[var(--text-base)] transition focus:outline-none focus:ring-2 focus:ring-cyan-accent/50">+ Stage Templates</button>
              {showTemplates && (
                <div className="absolute right-0 top-full mt-1 w-56 bg-[var(--bg-surface)] border border-[var(--border-color)] rounded-lg shadow-xl z-10 py-1">
                  {Object.keys(stageTemplates).map(t => (
                    <button key={t} onClick={() => applyTemplate(t)} className="w-full px-4 py-2 text-sm text-left text-[var(--text-muted)] hover:text-[var(--text-base)] hover:bg-[var(--bg-elevated)] transition">{t}</button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2">
            {stages.map((stage, i) => (
              <div key={i} className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] overflow-hidden">
                <button onClick={() => updateStage(i, 'collapsed', !stage.collapsed)} className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[var(--bg-elevated)]/50 transition">
                  <GripVertical size={14} className="text-[var(--text-muted)]" />
                  <span className="text-sm font-medium text-[var(--text-base)] flex-1 text-left">{stage.name}</span>
                  <span className="text-xs text-[var(--text-muted)] font-mono">{stage.command.slice(0, 30)}</span>
                  {stage.collapsed ? <ChevronDown size={14} className="text-[var(--text-muted)]" /> : <ChevronUp size={14} className="text-[var(--text-muted)]" />}
                  {stages.length > 1 && <button onClick={e => { e.stopPropagation(); removeStage(i); }} className="p-1 text-[var(--text-muted)] hover:text-critical transition"><Trash2 size={14} /></button>}
                </button>
                {!stage.collapsed && (
                  <div className="px-4 pb-4 grid sm:grid-cols-2 gap-3 border-t border-[var(--border-color)] pt-3">
                    <div><label className="text-xs text-[var(--text-muted)]">Stage Name</label><input value={stage.name} onChange={e => updateStage(i, 'name', e.target.value)} className="w-full mt-1 px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-base)] text-sm" /></div>
                    <div><label className="text-xs text-[var(--text-muted)]">Command</label><input value={stage.command} onChange={e => updateStage(i, 'command', e.target.value)} className="w-full mt-1 px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-base)] text-sm font-mono" /></div>
                    <div><label className="text-xs text-[var(--text-muted)]">Timeout (min)</label><input type="number" value={stage.timeout} onChange={e => updateStage(i, 'timeout', Number(e.target.value))} className="w-full mt-1 px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-base)] text-sm" /></div>
                    <div className="flex items-end"><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={stage.allowFailure} onChange={e => updateStage(i, 'allowFailure', e.target.checked)} className="rounded" /><span className="text-[var(--text-muted)]">Allow Failure</span></label></div>
                  </div>
                )}
              </div>
            ))}
          </div>

          <button onClick={addStage} className="w-full py-2.5 rounded-lg border border-dashed border-[var(--border-color)] text-sm text-[var(--text-muted)] hover:text-cyan-accent hover:border-cyan-accent/30 transition focus:outline-none focus:ring-2 focus:ring-cyan-accent/50">+ Add Stage</button>

          <div className="flex gap-3 pt-2">
            <button onClick={() => setStep(0)} className="px-4 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] text-[var(--text-base)] text-sm focus:outline-none focus:ring-2 focus:ring-cyan-accent/50">Back</button>
            <button onClick={() => setStep(2)} className="px-6 py-2 rounded-lg bg-gradient-to-r from-cyan-accent to-purple-accent text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-cyan-accent/50">Continue</button>
          </div>
        </div>
      )}

      {/* Step 2: Triggers & Review */}
      {step === 2 && (
        <div className="max-w-lg space-y-6">
          <div>
            <h3 className="text-base font-semibold text-[var(--text-base)] mb-3">Trigger Configuration</h3>
            <div className="space-y-3">
              <label className="flex items-center gap-3 p-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)]">
                <input type="checkbox" checked={triggerPush} onChange={e => setTriggerPush(e.target.checked)} className="rounded" />
                <div><span className="text-sm text-[var(--text-base)]">Push to branch</span><input value={branch} className="ml-2 px-2 py-0.5 rounded bg-[var(--bg-elevated)] border border-[var(--border-color)] text-sm font-mono text-[var(--text-base)] w-24" /></div>
              </label>
              <label className="flex items-center gap-3 p-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)]">
                <input type="checkbox" checked={triggerPR} onChange={e => setTriggerPR(e.target.checked)} className="rounded" />
                <span className="text-sm text-[var(--text-base)]">Pull Request opened</span>
              </label>
              <label className="flex items-center gap-3 p-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)]">
                <input type="checkbox" checked={triggerSchedule} onChange={e => setTriggerSchedule(e.target.checked)} className="rounded" />
                <div className="flex-1"><span className="text-sm text-[var(--text-base)]">Schedule</span>
                  {triggerSchedule && <div className="mt-1"><input value={cronExpr} onChange={e => setCronExpr(e.target.value)} className="px-2 py-0.5 rounded bg-[var(--bg-elevated)] border border-[var(--border-color)] text-sm font-mono text-[var(--text-base)] w-32" /><span className="ml-2 text-xs text-[var(--text-muted)]">{cronToEnglish(cronExpr)}</span></div>}
                </div>
              </label>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)]">
            <h4 className="text-sm font-semibold text-[var(--text-base)] mb-3">Review</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-[var(--text-muted)]">Name</span><span className="font-mono text-[var(--text-base)]">{name}</span></div>
              <div className="flex justify-between"><span className="text-[var(--text-muted)]">Branch</span><span className="text-[var(--text-base)]">{branch}</span></div>
              <div className="flex justify-between"><span className="text-[var(--text-muted)]">Stages</span><span className="text-[var(--text-base)]">{stages.length} stages</span></div>
              <div className="flex justify-between"><span className="text-[var(--text-muted)]">Triggers</span><span className="text-[var(--text-base)]">{[triggerPush && 'Push', triggerPR && 'PR', triggerSchedule && 'Schedule'].filter(Boolean).join(', ') || 'Manual'}</span></div>
            </div>
          </div>

          <div className="flex gap-3">
            <button onClick={() => setStep(1)} className="px-4 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] text-[var(--text-base)] text-sm focus:outline-none focus:ring-2 focus:ring-cyan-accent/50">Back</button>
            <button onClick={handleCreate} className="px-6 py-2 rounded-lg bg-gradient-to-r from-cyan-accent to-purple-accent text-white text-sm font-medium flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-cyan-accent/50"><Zap size={14} /> Create Pipeline</button>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── Main Page ─────────────────────────────────────────
const PipelinesPage: React.FC = () => {
  const [view, setView] = useState<'list' | 'detail' | 'create'>('list');
  const [selectedPipeline, setSelectedPipeline] = useState<Pipeline | null>(null);
  const [pipelines, setPipelines] = useState(mockPipelines);
  const [newBadge, setNewBadge] = useState<string | null>(null);
  const path = window.location.pathname;

  if (path === '/dashboard/pipelines/new' && view !== 'create') { setView('create'); }

  if (view === 'create') return <CreatePipelineView onBack={() => setView('list')} onCreate={(name) => {
    const newP: Pipeline = { id: `pipe-new-${Date.now()}`, name, status: 'pending', stages: [{ id: 's1', name: 'Lint', status: 'pending', duration: '-', startedAt: new Date().toISOString() }], lastRun: new Date().toISOString(), runs: 0, successRate: 0, avgDuration: '-', branch: 'main' };
    setPipelines([newP, ...pipelines]); setNewBadge(name); setView('list');
    setTimeout(() => setNewBadge(null), 3000);
  }} />;

  if (view === 'detail' && selectedPipeline) return <PipelineDetailView pipeline={selectedPipeline} onBack={() => { setView('list'); setSelectedPipeline(null); }} />;

  return (
    <div>
      <PipelineListView pipelines={pipelines} onSelect={p => { setSelectedPipeline(p); setView('detail'); }} onCreateNew={() => setView('create')} />
      {newBadge && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 text-sm text-cyan-accent">Pipeline "{newBadge}" created ✓</motion.div>}
    </div>
  );
};

export default PipelinesPage;
