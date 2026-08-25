import React, { useReducer, useEffect, useRef, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Rocket, Plus, Filter, Search, ArrowLeft, Clock, User, GitCommit, Layers, ChevronRight,
  Globe, Shield, Monitor, CreditCard, Cpu, Database, Bell, Zap, Check, X as XIcon,
  AlertTriangle, ChevronDown, Minus, RotateCcw
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { useToast } from '@/components/shared';
import { mockDeployments } from '@/lib/mockData';
import type { Deployment, Status } from '@/types';

// ─── Shared ────────────────────────────────────────────
const StatusBadge: React.FC<{ status: Status; pulsing?: boolean }> = ({ status, pulsing }) => {
  const c: Record<Status, string> = { running: 'bg-cyan-accent/20 text-cyan-accent', success: 'bg-success/20 text-success', failed: 'bg-critical/20 text-critical', pending: 'bg-warning/20 text-warning', cancelled: 'bg-[var(--text-muted)]/20 text-[var(--text-muted)]' };
  return <span className={cn('text-xs px-2.5 py-1 rounded-full font-medium capitalize inline-flex items-center gap-1.5', c[status])}>
    <span className={cn('w-1.5 h-1.5 rounded-full', pulsing ? 'animate-pulse' : '', status === 'running' ? 'bg-cyan-accent' : status === 'success' ? 'bg-success' : status === 'failed' ? 'bg-critical' : status === 'pending' ? 'bg-warning' : 'bg-[var(--text-muted)]')} />
    {status}
  </span>;
};

// ─── Service definitions ───────────────────────────────
const services = [
  { id: 'api-gateway', name: 'API Gateway', icon: Globe, version: 'v3.2.1', env: 'production', health: 'healthy' as const, lastDeploy: '3h ago', branch: 'main' },
  { id: 'auth-service', name: 'Auth Service', icon: Shield, version: 'v2.1.0', env: 'production', health: 'healthy' as const, lastDeploy: '1h ago', branch: 'main' },
  { id: 'frontend', name: 'Frontend App', icon: Monitor, version: 'v4.0.0', env: 'staging', health: 'degraded' as const, lastDeploy: '6h ago', branch: 'feature/redesign' },
  { id: 'payment', name: 'Payment Processor', icon: CreditCard, version: 'v1.8.3', env: 'production', health: 'healthy' as const, lastDeploy: '2h ago', branch: 'main' },
  { id: 'ml-pipeline', name: 'ML Pipeline', icon: Cpu, version: 'v2.0.1', env: 'staging', health: 'healthy' as const, lastDeploy: '12h ago', branch: 'main' },
  { id: 'data-ingester', name: 'Data Ingester', icon: Database, version: 'v3.1.0', env: 'production', health: 'healthy' as const, lastDeploy: '8h ago', branch: 'main' },
  { id: 'notifications', name: 'Notification Service', icon: Bell, version: 'v1.2.0', env: 'development', health: 'healthy' as const, lastDeploy: '1d ago', branch: 'develop' },
  { id: 'cache-layer', name: 'Cache Layer', icon: Layers, version: 'v1.5.2', env: 'production', health: 'healthy' as const, lastDeploy: '4h ago', branch: 'main' },
  { id: 'worker-queue', name: 'Worker Queue', icon: Zap, version: 'v0.9.4', env: 'staging', health: 'warning' as const, lastDeploy: '5h ago', branch: 'develop' },
];

const healthColor = (h: string) => h === 'healthy' ? 'bg-success' : h === 'degraded' ? 'bg-critical' : 'bg-warning';
const envColor = (e: string) => e === 'production' ? 'bg-purple-accent/15 text-purple-accent' : e === 'staging' ? 'bg-warning/15 text-warning' : 'bg-cyan-accent/15 text-cyan-accent';

// ─── Wizard state ──────────────────────────────────────
interface WizardState {
  step: number; selectedService: typeof services[0] | null;
  env: string; branch: string; version: string; replicas: number;
  strategy: string; maxSurge: number; canaryPercent: number;
  autoRollback: boolean; rollbackThreshold: number; healthGracePeriod: number; deployTimeout: number;
  deploying: boolean; deployComplete: boolean; deployFailed: boolean;
  deployLogs: Array<{ time: string; level: string; source: string; msg: string }>;
  currentStage: number; productionConfirmed: boolean; showAdvanced: boolean;
  versionError: string;
}

const initialState: WizardState = {
  step: 0, selectedService: null, env: 'staging', branch: 'main', version: '', replicas: 2,
  strategy: 'rolling', maxSurge: 25, canaryPercent: 10,
  autoRollback: true, rollbackThreshold: 5, healthGracePeriod: 30, deployTimeout: 10,
  deploying: false, deployComplete: false, deployFailed: false, deployLogs: [], currentStage: 0,
  productionConfirmed: false, showAdvanced: false, versionError: '',
};

type Action =
  | { type: 'SET_STEP'; step: number }
  | { type: 'SELECT_SERVICE'; service: typeof services[0] }
  | { type: 'SET_FIELD'; key: string; value: string | number | boolean }
  | { type: 'START_DEPLOY' }
  | { type: 'STAGE_COMPLETE'; stage: number }
  | { type: 'ADD_LOG'; log: WizardState['deployLogs'][0] }
  | { type: 'DEPLOY_COMPLETE' }
  | { type: 'DEPLOY_FAILED' }
  | { type: 'RESET' };

function reducer(state: WizardState, action: Action): WizardState {
  switch (action.type) {
    case 'SET_STEP': return { ...state, step: action.step };
    case 'SELECT_SERVICE': return { ...state, selectedService: action.service, step: 1, version: action.service.version, replicas: action.service.env === 'production' ? 3 : 2 };
    case 'SET_FIELD': return { ...state, [action.key]: action.value };
    case 'START_DEPLOY': return { ...state, deploying: true, step: 3, deployLogs: [], currentStage: 0, deployComplete: false, deployFailed: false };
    case 'STAGE_COMPLETE': return { ...state, currentStage: action.stage + 1 };
    case 'ADD_LOG': return { ...state, deployLogs: [...state.deployLogs, action.log] };
    case 'DEPLOY_COMPLETE': return { ...state, deployComplete: true, deploying: false };
    case 'DEPLOY_FAILED': return { ...state, deployFailed: true, deploying: false };
    case 'RESET': return { ...initialState };
    default: return state;
  }
}

const semverRegex = /^v?\d+\.\d+\.\d+(-[a-zA-Z0-9.]+)?$|^latest$/;
const validateVersion = (v: string) => semverRegex.test(v) ? '' : 'Must match semver (e.g. v1.2.3) or "latest"';

const deployStages = ['Initialize', 'Pull Image', 'Run Tests', 'Build Container', 'Push Registry', 'Deploy Pods', 'Health Check', 'Verify', 'Complete'];
const stageLogs: Record<string, Array<{ level: string; source: string; msg: string }>> = {
  'Initialize': [{ level: 'INFO', source: 'deploy-agent', msg: 'Initializing deployment environment...' }, { level: 'INFO', source: 'deploy-agent', msg: 'Loading configuration from pipeline' }],
  'Pull Image': [{ level: 'INFO', source: 'registry', msg: 'Pulling container image from registry...' }, { level: 'SUCCESS', source: 'registry', msg: 'Image pulled successfully (234 MB)' }],
  'Run Tests': [{ level: 'INFO', source: 'test-runner', msg: 'Running integration test suite...' }, { level: 'SUCCESS', source: 'test-runner', msg: 'All 47 tests passed (12.3s)' }],
  'Build Container': [{ level: 'INFO', source: 'builder', msg: 'Building container image...' }, { level: 'SUCCESS', source: 'builder', msg: 'Container built successfully' }],
  'Push Registry': [{ level: 'INFO', source: 'registry', msg: 'Pushing image to container registry...' }, { level: 'SUCCESS', source: 'registry', msg: 'Image pushed: sha256:a1b2c3d' }],
  'Deploy Pods': [{ level: 'INFO', source: 'k8s', msg: 'Applying Kubernetes manifests...' }, { level: 'INFO', source: 'k8s', msg: 'Waiting for pods to reach Ready state...' }, { level: 'SUCCESS', source: 'k8s', msg: 'All pods are Running and Ready (3/3)' }],
  'Health Check': [{ level: 'INFO', source: 'health', msg: 'Running health check probes...' }, { level: 'SUCCESS', source: 'health', msg: 'Health check passed — all endpoints responding 200' }],
  'Verify': [{ level: 'INFO', source: 'verify', msg: 'Verifying deployment integrity...' }, { level: 'SUCCESS', source: 'verify', msg: 'Deployment verified successfully' }],
  'Complete': [{ level: 'SUCCESS', source: 'deploy-agent', msg: 'Deployment completed successfully ✓' }],
};

// ─── New Deployment Wizard ─────────────────────────────
const NewDeployment: React.FC = () => {
  const [s, d] = useReducer(reducer, initialState);
  const { addToast } = useToast();
  const logRef = useRef<HTMLDivElement>(null);
  const stageTimers = useRef<ReturnType<typeof setTimeout>[]>([]);

  // Cleanup timers on unmount
  useEffect(() => () => stageTimers.current.forEach(t => clearTimeout(t)), []);

  // Auto-scroll logs
  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [s.deployLogs]);

  // Simulate deployment stages
  const startDeploySimulation = useCallback(() => {
    const isDegraded = s.selectedService?.health === 'degraded';
    const willFail = isDegraded; // degraded services always fail for demo
    const failStage = willFail ? 5 + Math.floor(Math.random() * 2) : -1; // fail at Deploy Pods or Health Check

    const now = Date.now();
    let delay = 800;

    deployStages.forEach((stage, i) => {
      const stageDelay = delay;
      delay += 1200 + Math.random() * 800;

      const timer = setTimeout(() => {
        // Add log lines for this stage
        const logs = stageLogs[stage] || [{ level: 'INFO', source: 'deploy', msg: `${stage}...` }];
        logs.forEach((log, j) => {
          setTimeout(() => {
            const time = new Date(now + (stageDelay - 800) + j * 300).toLocaleTimeString();
            d({ type: 'ADD_LOG', log: { time, level: log.level, source: log.source, msg: log.msg } });
          }, j * 300);
        });

        if (i === failStage) {
          setTimeout(() => {
            d({ type: 'ADD_LOG', log: { time: new Date().toLocaleTimeString(), level: 'ERROR', source: 'k8s', msg: 'Deployment failed: health check timeout — pod not responding within grace period' } });
            d({ type: 'DEPLOY_FAILED' });
          }, logs.length * 300 + 200);
        } else if (i < deployStages.length - 1) {
          d({ type: 'STAGE_COMPLETE', stage: i });
        } else {
          d({ type: 'STAGE_COMPLETE', stage: i });
          setTimeout(() => d({ type: 'DEPLOY_COMPLETE' }), 500);
        }
      }, stageDelay);

      stageTimers.current.push(timer);
    });
  }, [s.selectedService]);

  const handleDeploy = () => {
    d({ type: 'START_DEPLOY' });
    startDeploySimulation();
  };

  const stepLabels = ['Select Service', 'Configure', 'Review', 'Deploy'];

  // ─── Step Indicator ───
  const StepIndicator = () => (
    <div className="flex items-center gap-2 mb-8">
      {stepLabels.map((label, i) => (
        <React.Fragment key={label}>
          <div className={cn('flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition',
            i < s.step ? 'bg-success/15 text-success' : i === s.step ? 'bg-cyan-accent/15 text-cyan-accent' : 'bg-[var(--bg-surface)] text-[var(--text-muted)]'
          )}>
            <span className={cn('w-5 h-5 rounded-full flex items-center justify-center text-xs',
              i < s.step ? 'bg-success/20' : i === s.step ? 'bg-cyan-accent/20' : 'bg-[var(--bg-elevated)]'
            )}>
              {i < s.step ? <Check size={12} /> : i + 1}
            </span>
            <span className="hidden sm:inline">{label}</span>
          </div>
          {i < stepLabels.length - 1 && <div className={cn('w-6 h-px', i < s.step ? 'bg-success/40' : 'bg-[var(--border-color)]')} />}
        </React.Fragment>
      ))}
    </div>
  );

  // ─── Step 0: Select Service ───
  const StepSelectService = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-[var(--text-base)] mb-4">Select a service to deploy</h3>
      <div className="grid md:grid-cols-2 gap-3">
        {services.map(svc => (
          <motion.button key={svc.id} whileHover={{ scale: 1.01 }}
            onClick={() => d({ type: 'SELECT_SERVICE', service: svc })}
            className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] hover:border-cyan-accent/40 transition-all text-left group focus:outline-none focus:ring-2 focus:ring-cyan-accent/50">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-lg bg-[var(--bg-elevated)] text-cyan-accent"><svc.icon size={20} /></div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-[var(--text-base)]">{svc.name}</span>
                  <span className="text-xs font-mono text-[var(--text-muted)] bg-[var(--bg-elevated)] px-1.5 py-0.5 rounded">{svc.version}</span>
                </div>
                <div className="flex items-center gap-3 mt-2 text-xs text-[var(--text-muted)]">
                  <span className={cn('flex items-center gap-1 px-2 py-0.5 rounded-full', envColor(svc.env))}>{svc.env}</span>
                  <span className="flex items-center gap-1"><span className={cn('w-1.5 h-1.5 rounded-full', healthColor(svc.health))} />{svc.health}</span>
                  <span>{svc.lastDeploy}</span>
                </div>
              </div>
              <ChevronRight size={16} className="text-[var(--text-muted)] group-hover:text-cyan-accent transition" />
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );

  // ─── Step 1: Configure ───
  const StepConfigure = () => {
    const vErr = validateVersion(s.version);
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-[var(--text-base)] mb-4">Configure deployment for {s.selectedService?.name}</h3>
        <div className="grid md:grid-cols-2 gap-6">
          {/* Left column */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[var(--text-base)] mb-2">Environment</label>
              <div className="flex gap-2">
                {(['production', 'staging', 'development'] as const).map(e => (
                  <button key={e} onClick={() => { d({ type: 'SET_FIELD', key: 'env', value: e }); if (e === 'production') d({ type: 'SET_FIELD', key: 'replicas', value: 3 }); else if (e === 'development') d({ type: 'SET_FIELD', key: 'replicas', value: 1 }); else d({ type: 'SET_FIELD', key: 'replicas', value: 2 }); }}
                    className={cn('px-4 py-2 rounded-lg text-sm font-medium capitalize transition flex items-center gap-1.5 focus:outline-none focus:ring-2 focus:ring-cyan-accent/50',
                      s.env === e ? 'bg-cyan-accent/15 text-cyan-accent border border-cyan-accent/40' : 'bg-[var(--bg-elevated)] text-[var(--text-muted)] border border-transparent hover:text-[var(--text-base)]'
                    )}>
                    {e === 'production' && <span className="w-1.5 h-1.5 rounded-full bg-critical" />} {e}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text-base)] mb-2">Branch</label>
              <input value={s.branch} onChange={e => d({ type: 'SET_FIELD', key: 'branch', value: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-base)] font-mono text-sm focus:outline-none focus:ring-2 focus:ring-cyan-accent/50" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text-base)] mb-2">Version / Tag</label>
              <div className="relative">
                <input value={s.version} onChange={e => { d({ type: 'SET_FIELD', key: 'version', value: e.target.value }); d({ type: 'SET_FIELD', key: 'versionError', value: validateVersion(e.target.value) }); }}
                  placeholder={s.selectedService?.version || 'v1.0.0'}
                  className={cn('w-full px-4 py-2.5 rounded-lg bg-[var(--bg-elevated)] border text-[var(--text-base)] font-mono text-sm focus:outline-none focus:ring-2 focus:ring-cyan-accent/50 pr-10',
                    vErr ? 'border-critical/50' : s.version && !vErr ? 'border-success/50' : 'border-[var(--border-color)]'
                  )} />
                {s.version && !vErr && <Check size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-success" />}
                {vErr && s.version && <XIcon size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-critical" />}
              </div>
              {vErr && s.version && <p className="text-xs text-critical mt-1">{vErr}</p>}
            </div>
          </div>
          {/* Right column */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[var(--text-base)] mb-2">Replica Count</label>
              <div className="flex items-center gap-3">
                <button onClick={() => d({ type: 'SET_FIELD', key: 'replicas', value: Math.max(1, s.replicas - 1) })} className="p-2 rounded-lg bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-base)] focus:outline-none focus:ring-2 focus:ring-cyan-accent/50"><Minus size={16} /></button>
                <span className="text-lg font-bold text-[var(--text-base)] w-8 text-center">{s.replicas}</span>
                <button onClick={() => d({ type: 'SET_FIELD', key: 'replicas', value: Math.min(20, s.replicas + 1) })} className="p-2 rounded-lg bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-base)] focus:outline-none focus:ring-2 focus:ring-cyan-accent/50"><Plus size={16} /></button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text-base)] mb-2">Deployment Strategy</label>
              <div className="flex gap-2">
                {(['rolling', 'blue-green', 'canary'] as const).map(st => (
                  <button key={st} onClick={() => d({ type: 'SET_FIELD', key: 'strategy', value: st })}
                    className={cn('flex-1 px-3 py-2 rounded-lg text-xs font-medium capitalize transition focus:outline-none focus:ring-2 focus:ring-cyan-accent/50',
                      s.strategy === st ? 'bg-cyan-accent/15 text-cyan-accent border border-cyan-accent/40' : 'bg-[var(--bg-elevated)] text-[var(--text-muted)] border border-transparent'
                    )}>{st.replace('-', '/')}</button>
                ))}
              </div>
            </div>
            {s.strategy === 'rolling' && (
              <div>
                <label className="block text-sm font-medium text-[var(--text-base)] mb-2">Max Surge: {s.maxSurge}%</label>
                <input type="range" min={0} max={100} value={s.maxSurge} onChange={e => d({ type: 'SET_FIELD', key: 'maxSurge', value: Number(e.target.value) })}
                  className="w-full accent-cyan-accent" />
              </div>
            )}
            {s.strategy === 'canary' && (
              <div>
                <label className="block text-sm font-medium text-[var(--text-base)] mb-2">Canary Traffic: {s.canaryPercent}% / Stable: {100 - s.canaryPercent}%</label>
                <input type="range" min={1} max={50} value={s.canaryPercent} onChange={e => d({ type: 'SET_FIELD', key: 'canaryPercent', value: Number(e.target.value) })}
                  className="w-full accent-cyan-accent" />
              </div>
            )}
          </div>
        </div>
        {/* Advanced Options */}
        <div className="border border-[var(--border-color)] rounded-xl overflow-hidden">
          <button onClick={() => d({ type: 'SET_FIELD', key: 'showAdvanced', value: !s.showAdvanced })}
            className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-base)] transition">
            Advanced Options <ChevronDown size={16} className={cn('transition-transform', s.showAdvanced && 'rotate-180')} />
          </button>
          {s.showAdvanced && (
            <div className="px-4 pb-4 grid sm:grid-cols-3 gap-4">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={s.autoRollback} onChange={e => d({ type: 'SET_FIELD', key: 'autoRollback', value: e.target.checked })} className="rounded" />
                Auto-rollback on error
              </label>
              <div><span className="text-xs text-[var(--text-muted)]">Health check grace (s)</span><input type="number" value={s.healthGracePeriod} onChange={e => d({ type: 'SET_FIELD', key: 'healthGracePeriod', value: Number(e.target.value) })} className="w-full mt-1 px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-base)] text-sm" /></div>
              <div><span className="text-xs text-[var(--text-muted)]">Timeout (min)</span><input type="number" value={s.deployTimeout} onChange={e => d({ type: 'SET_FIELD', key: 'deployTimeout', value: Number(e.target.value) })} className="w-full mt-1 px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-base)] text-sm" /></div>
            </div>
          )}
        </div>
        <div className="flex gap-3 pt-2">
          <button onClick={() => d({ type: 'SET_STEP', step: 0 })} className="px-4 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] text-[var(--text-base)] text-sm focus:outline-none focus:ring-2 focus:ring-cyan-accent/50">Back</button>
          <button onClick={() => { if (!s.version || validateVersion(s.version)) { addToast({ type: 'error', message: 'Please fix validation errors' }); return; } d({ type: 'SET_STEP', step: 2 }); }}
            className="px-6 py-2 rounded-lg bg-gradient-to-r from-cyan-accent to-purple-accent text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-cyan-accent/50">Continue</button>
        </div>
      </div>
    );
  };

  // ─── Step 2: Review ───
  const StepReview = () => (
    <div className="space-y-4 max-w-2xl">
      <h3 className="text-lg font-semibold text-[var(--text-base)] mb-4">Review deployment configuration</h3>

      {['Service', 'Environment', 'Safety'].map(section => (
        <div key={section} className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)]">
          <h4 className="text-sm font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-3">{section}</h4>
          <div className="space-y-2">
            {section === 'Service' && <>
              <div className="flex justify-between text-sm"><span className="text-[var(--text-muted)]">Name</span><span className="text-[var(--text-base)] font-medium">{s.selectedService?.name}</span></div>
              <div className="flex justify-between text-sm"><span className="text-[var(--text-muted)]">Current → Target</span><span className="font-mono"><span className="text-[var(--text-muted)]">{s.selectedService?.version}</span> → <span className="text-cyan-accent">{s.version}</span></span></div>
              <div className="flex justify-between text-sm"><span className="text-[var(--text-muted)]">Branch</span><span className="text-[var(--text-base)] font-mono">{s.branch}</span></div>
            </>}
            {section === 'Environment' && <>
              <div className="flex justify-between text-sm"><span className="text-[var(--text-muted)]">Target</span><span className={cn('px-2 py-0.5 rounded text-xs font-medium', envColor(s.env))}>{s.env}</span></div>
              <div className="flex justify-between text-sm"><span className="text-[var(--text-muted)]">Strategy</span><span className="text-[var(--text-base)] capitalize">{s.strategy.replace('-', '/')}</span></div>
              <div className="flex justify-between text-sm"><span className="text-[var(--text-muted)]">Replicas</span><span className="text-[var(--text-base)]">{s.replicas}</span></div>
            </>}
            {section === 'Safety' && <>
              <div className="flex justify-between text-sm"><span className="text-[var(--text-muted)]">Auto-rollback</span><span className={s.autoRollback ? 'text-success' : 'text-[var(--text-muted)]'}>{s.autoRollback ? 'On' : 'Off'}</span></div>
              <div className="flex justify-between text-sm"><span className="text-[var(--text-muted)]">Health Check Grace</span><span className="text-[var(--text-base)]">{s.healthGracePeriod}s</span></div>
              <div className="flex justify-between text-sm"><span className="text-[var(--text-muted)]">Timeout</span><span className="text-[var(--text-base)]">{s.deployTimeout} min</span></div>
            </>}
          </div>
        </div>
      ))}

      {s.env === 'production' && (
        <div className="p-4 rounded-xl bg-critical/10 border border-critical/30 text-sm flex items-start gap-3">
          <AlertTriangle size={18} className="text-critical flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-critical font-medium">Deploying to PRODUCTION</p>
            <p className="text-[var(--text-muted)] mt-1">This will affect live users. A rolling update will begin immediately after confirming. Ensure all smoke tests have passed.</p>
          </div>
        </div>
      )}

      {s.env === 'production' && (
        <label className="flex items-center gap-2 text-sm text-[var(--text-base)]">
          <input type="checkbox" checked={s.productionConfirmed} onChange={e => d({ type: 'SET_FIELD', key: 'productionConfirmed', value: e.target.checked })} className="rounded" />
          I understand this deployment targets the production environment
        </label>
      )}

      <div className="flex gap-3 pt-2">
        <button onClick={() => d({ type: 'SET_STEP', step: 1 })} className="px-4 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] text-[var(--text-base)] text-sm focus:outline-none focus:ring-2 focus:ring-cyan-accent/50">Back</button>
        <button onClick={handleDeploy}
          disabled={s.env === 'production' && !s.productionConfirmed}
          className={cn('px-6 py-2 rounded-lg bg-gradient-to-r from-cyan-accent to-purple-accent text-white text-sm font-medium flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-cyan-accent/50',
            s.env === 'production' && !s.productionConfirmed && 'opacity-40 cursor-not-allowed'
          )}>
          <Rocket size={16} /> Deploy Now
        </button>
      </div>
    </div>
  );

  // ─── Step 3: Live Deploy ───
  const StepDeploy = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-[var(--text-base)]">{s.selectedService?.name}</h3>
          <div className="flex items-center gap-2 mt-1 text-sm">
            <span className="font-mono text-[var(--text-muted)]">{s.selectedService?.version}</span>
            <span className="text-[var(--text-muted)]">→</span>
            <span className="font-mono text-cyan-accent">{s.version}</span>
            <span className={cn('px-2 py-0.5 rounded text-xs font-medium', envColor(s.env))}>{s.env}</span>
          </div>
        </div>
        {s.deployComplete && <StatusBadge status="success" pulsing />}
        {s.deployFailed && <StatusBadge status="failed" />}
        {s.deploying && <StatusBadge status="running" pulsing />}
      </div>

      {/* Stage Progress */}
      <div className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)]">
        <div className="flex items-center gap-1 overflow-x-auto pb-2">
          {deployStages.map((stage, i) => (
            <React.Fragment key={stage}>
              <div className="flex flex-col items-center gap-1.5 min-w-[70px]">
                <div className={cn('w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all',
                  i < s.currentStage ? 'bg-success/20 text-success' :
                  i === s.currentStage && s.deploying ? 'bg-cyan-accent/20 text-cyan-accent ring-2 ring-cyan-accent/30 animate-pulse' :
                  i === s.currentStage && s.deployFailed ? 'bg-critical/20 text-critical' :
                  'bg-[var(--bg-elevated)] text-[var(--text-muted)]'
                )}>
                  {i < s.currentStage ? <Check size={14} /> : i + 1}
                </div>
                <span className={cn('text-[10px] text-center whitespace-nowrap', i <= s.currentStage ? 'text-[var(--text-base)]' : 'text-[var(--text-muted)]')}>{stage}</span>
              </div>
              {i < deployStages.length - 1 && <div className={cn('w-4 h-0.5 mb-4 flex-shrink-0', i < s.currentStage ? 'bg-success/40' : 'bg-[var(--border-color)]')} />}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Live Log Terminal */}
      <div className="terminal-panel rounded-xl overflow-hidden">
        <div className="flex items-center gap-2 px-4 py-2.5 border-b border-[var(--border-color)]">
          <Layers size={14} className="text-[var(--text-muted)]" />
          <span className="text-xs text-[var(--text-muted)]">Deployment Logs</span>
          {s.deploying && <span className="w-2 h-2 rounded-full bg-cyan-accent animate-pulse" />}
        </div>
        <div ref={logRef} className="p-4 font-mono text-xs space-y-1 max-h-64 overflow-y-auto">
          {s.deployLogs.map((log, i) => (
            <div key={i} className={cn(
              log.level === 'ERROR' ? 'text-critical' : log.level === 'SUCCESS' ? 'text-success' : log.level === 'WARN' ? 'text-warning' : 'text-[var(--text-muted)]'
            )}>
              <span className="opacity-50">[{log.time}]</span> <span className="font-medium">[{log.level}]</span> <span className="opacity-70">{log.source}:</span> {log.msg}
            </div>
          ))}
          {s.deploying && <span className="text-cyan-accent animate-pulse">▊</span>}
        </div>
      </div>

      {/* Success / Failure actions */}
      {s.deployComplete && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4 relative">
          {/* Confetti burst */}
          <div className="absolute -top-8 left-1/2 -translate-x-1/2 w-0 h-0 pointer-events-none">
            {[{ cx: '-60px', cy: '-80px', bg: '#06B6D4' }, { cx: '60px', cy: '-80px', bg: '#8B5CF6' }, { cx: '-90px', cy: '-40px', bg: '#10B981' }, { cx: '90px', cy: '-40px', bg: '#F59E0B' }, { cx: '-40px', cy: '-100px', bg: '#EC4899' }, { cx: '40px', cy: '-100px', bg: '#3B82F6' }, { cx: '-100px', cy: '-70px', bg: '#F97316' }, { cx: '100px', cy: '-70px', bg: '#14B8A6' }].map((dot, i) => (
              <span key={i} className="confetti-dot" style={{ '--cx': dot.cx, '--cy': dot.cy, backgroundColor: dot.bg, left: 0, top: 0, animationDelay: `${i * 50}ms` } as React.CSSProperties} />
            ))}
          </div>
          <div className="p-4 rounded-xl bg-success/10 border border-success/30 flex items-center gap-3">
            <div className="text-success text-2xl">🎉</div>
            <div><p className="text-success font-semibold">Deployment Successful</p><p className="text-sm text-[var(--text-muted)]">{s.selectedService?.name} {s.version} is now live on {s.env}</p></div>
          </div>
          <div className="flex gap-3">
            <Link to="/dashboard/deployments" className="px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-accent to-purple-accent text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-cyan-accent/50">View Deployment</Link>
            <button onClick={() => d({ type: 'RESET' })} className="px-4 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] text-[var(--text-base)] text-sm focus:outline-none focus:ring-2 focus:ring-cyan-accent/50">Deploy Another</button>
          </div>
        </motion.div>
      )}

      {s.deployFailed && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <div className="p-4 rounded-xl bg-critical/10 border border-critical/30 flex items-center gap-3">
            <AlertTriangle size={20} className="text-critical" />
            <div><p className="text-critical font-semibold">Deployment Failed</p><p className="text-sm text-[var(--text-muted)]">The deployment encountered an error and could not complete.</p></div>
          </div>
          <div className="flex gap-3">
            <button onClick={() => addToast({ type: 'info', message: 'Rollback initiated' })} className="px-4 py-2 rounded-lg bg-critical text-white text-sm font-medium flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-critical/50"><RotateCcw size={14} /> Rollback to Previous</button>
            <button onClick={() => d({ type: 'RESET' })} className="px-4 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] text-[var(--text-base)] text-sm focus:outline-none focus:ring-2 focus:ring-cyan-accent/50">Start Over</button>
          </div>
        </motion.div>
      )}
    </div>
  );

  return (
    <div>
      <Link to="/dashboard/deployments" className="flex items-center gap-2 text-sm text-[var(--text-muted)] hover:text-[var(--text-base)] mb-6 transition focus:outline-none focus:ring-2 focus:ring-cyan-accent/50 rounded-lg w-fit">
        <ArrowLeft size={16} /> Back to Deployments
      </Link>
      <h1 className="text-2xl font-bold text-[var(--text-base)] font-display mb-2">New Deployment</h1>
      <p className="text-sm text-[var(--text-muted)] mb-6">Deploy a service to your infrastructure.</p>
      <StepIndicator />
      <div className="max-w-3xl">
        {s.step === 0 && <StepSelectService />}
        {s.step === 1 && <StepConfigure />}
        {s.step === 2 && <StepReview />}
        {s.step === 3 && <StepDeploy />}
      </div>
    </div>
  );
};

// ─── Deployments List ──────────────────────────────────
const DeploymentsList: React.FC<{ onSelect: (d: Deployment) => void }> = ({ onSelect }) => {
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const filtered = mockDeployments.filter(d => {
    const mf = filter === 'all' || d.status === filter || d.environment === filter;
    const ms = !search || d.name.toLowerCase().includes(search.toLowerCase()) || d.service.toLowerCase().includes(search.toLowerCase());
    return mf && ms;
  });

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div><h1 className="text-2xl font-bold text-[var(--text-base)] font-display">Deployments</h1><p className="text-sm text-[var(--text-muted)] mt-1">{mockDeployments.length} total deployments</p></div>
        <Link to="/dashboard/deployments/new" className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-accent to-purple-accent text-white font-medium text-sm hover:opacity-90 transition focus:outline-none focus:ring-2 focus:ring-cyan-accent/50"><Plus size={16} /> New Deployment</Link>
      </div>
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search deployments..." className="w-full pl-10 pr-4 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] text-[var(--text-base)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-cyan-accent/50 text-sm" /></div>
        <div className="flex gap-2 items-center"><Filter size={16} className="text-[var(--text-muted)]" />
          {['all', 'running', 'success', 'failed', 'production', 'staging'].map(f => (
            <button key={f} onClick={() => setFilter(f)} className={cn('px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition focus:outline-none focus:ring-2 focus:ring-cyan-accent/50',
              filter === f ? 'bg-cyan-accent/15 text-cyan-accent' : 'bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-base)]'
            )}>{f}</button>
          ))}
        </div>
      </div>
      <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] overflow-hidden">
        <div className="hidden md:grid grid-cols-12 gap-4 px-5 py-3 border-b border-[var(--border-color)] text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
          <div className="col-span-3">Name</div><div className="col-span-2">Service</div><div className="col-span-2">Environment</div><div className="col-span-2">Status</div><div className="col-span-2">Duration</div><div className="col-span-1"></div>
        </div>
        {filtered.map((dep, i) => (
          <motion.div key={dep.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
            onClick={() => onSelect(dep)} className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 px-5 py-4 border-b border-[var(--border-color)] last:border-0 hover:bg-[var(--bg-elevated)]/50 transition-colors cursor-pointer">
            <div className="md:col-span-3"><div className="font-medium text-sm text-[var(--text-base)]">{dep.name}</div><div className="text-xs text-[var(--text-muted)]">{dep.branch} · {dep.commit}</div></div>
            <div className="md:col-span-2 text-sm text-[var(--text-muted)]">{dep.service}</div>
            <div className="md:col-span-2"><span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', envColor(dep.environment))}>{dep.environment}</span></div>
            <div className="md:col-span-2"><StatusBadge status={dep.status} /></div>
            <div className="md:col-span-2 text-sm text-[var(--text-muted)]">{dep.duration || 'In progress...'}</div>
            <div className="md:col-span-1 flex justify-end"><ChevronRight size={16} className="text-[var(--text-muted)]" /></div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

// ─── Deployment Detail ─────────────────────────────────
const DeploymentDetail: React.FC<{ deployment: Deployment; onBack: () => void }> = ({ deployment: dep, onBack }) => (
  <div>
    <button onClick={onBack} className="flex items-center gap-2 text-sm text-[var(--text-muted)] hover:text-[var(--text-base)] mb-6 transition focus:outline-none focus:ring-2 focus:ring-cyan-accent/50 rounded-lg"><ArrowLeft size={16} /> Back to Deployments</button>
    <div className="flex items-start justify-between mb-6">
      <div><h1 className="text-2xl font-bold text-[var(--text-base)] font-display">{dep.name}</h1><p className="text-sm text-[var(--text-muted)] mt-1">{dep.service} · {dep.version}</p></div>
      <StatusBadge status={dep.status} />
    </div>
    <div className="grid md:grid-cols-3 gap-6 mb-8">
      {[{ icon: Clock, label: 'Started', value: new Date(dep.startedAt).toLocaleString() }, { icon: User, label: 'Author', value: dep.author }, { icon: GitCommit, label: 'Commit', value: dep.commit }].map(item => (
        <div key={item.label} className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] flex items-center gap-3">
          <div className="p-2 rounded-lg bg-[var(--bg-elevated)]"><item.icon size={16} className="text-[var(--text-muted)]" /></div>
          <div><div className="text-xs text-[var(--text-muted)]">{item.label}</div><div className="text-sm font-medium text-[var(--text-base)]">{item.value}</div></div>
        </div>
      ))}
    </div>
    <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] p-6 mb-6">
      <h3 className="text-base font-semibold text-[var(--text-base)] mb-4">Deployment Timeline</h3>
      <div className="space-y-4">
        {['Initialize', 'Pull Image', 'Health Check', 'Deploy', 'Verify'].map((stage, i) => {
          const isDone = i < 3 || (dep.status === 'success' && i < 5); const isActive = dep.status === 'running' && i === 3;
          return <div key={stage} className="flex items-center gap-4">
            <div className={cn('w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold', isDone ? 'bg-success/20 text-success' : isActive ? 'bg-cyan-accent/20 text-cyan-accent' : 'bg-[var(--bg-elevated)] text-[var(--text-muted)]')}>
              {isDone ? '✓' : isActive ? '⟳' : (i + 1)}
            </div>
            <div className={cn('text-sm font-medium', isDone || isActive ? 'text-[var(--text-base)]' : 'text-[var(--text-muted)]')}>{stage}</div>
            {isDone && <span className="text-xs text-[var(--text-muted)] ml-auto">{Math.floor(Math.random() * 30 + 5)}s</span>}
          </div>;
        })}
      </div>
    </div>
    <div className="terminal-panel rounded-xl overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-[var(--border-color)]"><Layers size={14} className="text-[var(--text-muted)]" /><span className="text-xs text-[var(--text-muted)]">Deployment Logs</span></div>
      <div className="p-4 font-mono text-xs space-y-1.5 max-h-60 overflow-y-auto">
        <div className="text-[var(--text-muted)]">[INFO] Starting deployment {dep.name}...</div>
        <div className="text-[var(--text-muted)]">[INFO] Pulling image: {dep.service}:{dep.version}</div>
        <div className="text-success">[INFO] Image pulled successfully</div>
        <div className="text-[var(--text-muted)]">[INFO] Running health checks...</div>
        <div className="text-success">[INFO] Health check passed</div>
        {dep.status === 'success' && <div className="text-success">[INFO] Deployment completed successfully ✓</div>}
        {dep.status === 'failed' && <div className="text-critical">[ERROR] Deployment failed: connection timeout</div>}
        {dep.status === 'running' && <div className="text-cyan-accent animate-pulse">[INFO] Deployment in progress...</div>}
      </div>
    </div>
    {dep.status === 'failed' && (
      <div className="mt-6 flex gap-3">
        <button className="px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-accent to-purple-accent text-white font-medium text-sm flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-cyan-accent/50"><Rocket size={16} /> Rollback</button>
        <button className="px-4 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] text-[var(--text-base)] text-sm focus:outline-none focus:ring-2 focus:ring-cyan-accent/50">Retry Deployment</button>
      </div>
    )}
  </div>
);

// ─── Page Router ───────────────────────────────────────
const DeploymentsPage: React.FC = () => {
  const path = window.location.pathname;
  if (path === '/dashboard/deployments/new') return <NewDeployment />;
  const id = path.split('/').pop();
  if (id && id !== 'deployments') {
    const dep = mockDeployments.find(d => d.id === id);
    if (dep) return <DeploymentDetail deployment={dep} onBack={() => window.history.back()} />;
  }
  return <DeploymentsList onSelect={(d) => { window.location.href = `/dashboard/deployments/${d.id}`; }} />;
};

export default DeploymentsPage;
