import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Lock, Eye, EyeOff, RefreshCw, Plus, Users, Clock,
  Bell, CheckCircle, Copy, Trash2, Upload, Check, X,
  Search, Download, AlertTriangle,
  Mail, Send, Camera, CheckCheck, ExternalLink, Shield,
  Webhook
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { useToast, ConfirmModal } from '@/components/shared';
import { mockSecrets, mockTeam, mockNotifications } from '@/lib/mockData';

// ─── SECRETS PAGE ──────────────────────────────────────
export const SecretsPage: React.FC = () => {
  const { addToast } = useToast();
  const [secrets, setSecrets] = useState(mockSecrets.map(s => ({ ...s, type: 'API Key' as string, value: 'sk_live_a1b2c3d4e5f6g7h8i9j0', expiry: null as string | null })));
  const [showValues, setShowValues] = useState<Record<string, boolean>>({});
  const [search, setSearch] = useState('');
  const [envFilter, setEnvFilter] = useState('all');
  const [bulkSelected, setBulkSelected] = useState<string[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showRotateModal, setShowRotateModal] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [newValue, setNewValue] = useState('');
  const [newEnv, setNewEnv] = useState('production');
  const [newType, setNewType] = useState('API Key');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [rotationPolicy, setRotationPolicy] = useState(30);

  const filtered = secrets.filter(s => {
    const ms = !search || s.name.toLowerCase().includes(search.toLowerCase());
    const me = envFilter === 'all' || s.environment === envFilter;
    return ms && me;
  });

  const envCounts = { all: secrets.length, production: secrets.filter(s => s.environment === 'production').length, staging: secrets.filter(s => s.environment === 'staging').length, development: secrets.filter(s => s.environment === 'development').length };

  const addSecret = () => {
    if (!newName || !newValue) return;
    const upperName = newName.toUpperCase().replace(/[^A-Z0-9_]/g, '_');
    setSecrets([{ id: `sec-${Date.now()}`, name: upperName, environment: newEnv, lastRotated: new Date().toISOString(), createdBy: 'Sarah Chen', type: newType, value: newValue, expiry: null }, ...secrets]);
    setShowAddModal(false); setNewName(''); setNewValue('');
    addToast({ type: 'success', message: `Secret ${upperName} added successfully` });
  };

  const copySecret = (id: string, value: string) => {
    navigator.clipboard.writeText(value);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };
  const deleteSecret = (id: string) => { setSecrets(secrets.filter(s => s.id !== id)); setShowDeleteModal(null); addToast({ type: 'success', message: 'Secret deleted' }); };
  const rotateSecret = (id: string) => { setSecrets(secrets.map(s => s.id === id ? { ...s, lastRotated: new Date().toISOString() } : s)); setShowRotateModal(null); addToast({ type: 'success', message: 'Secret rotated successfully' }); };
  const generateValue = () => { const arr = new Uint8Array(32); crypto.getRandomValues(arr); setNewValue(Array.from(arr, b => b.toString(16).padStart(2, '0')).join('')); };
  const toggleBulk = (id: string) => setBulkSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  // Strength meter for secret value
  const getStrength = (v: string) => {
    if (!v) return { pct: 0, label: '', color: '' };
    let score = 0;
    if (v.length >= 16) score++;
    if (v.length >= 32) score++;
    if (/[A-Z]/.test(v) && /[a-z]/.test(v)) score++;
    if (/[0-9]/.test(v)) score++;
    if (/[^A-Za-z0-9]/.test(v)) score++;
    if (score <= 1) return { pct: 20, label: 'Weak', color: 'bg-critical' };
    if (score <= 2) return { pct: 40, label: 'Fair', color: 'bg-warning' };
    if (score <= 3) return { pct: 60, label: 'Good', color: 'bg-cyan-accent' };
    if (score <= 4) return { pct: 80, label: 'Strong', color: 'bg-success' };
    return { pct: 100, label: 'Excellent', color: 'bg-success' };
  };
  const strength = getStrength(newValue);

  const secretsDueForRotation = secrets.filter(s => {
    const daysSince = Math.floor((Date.now() - new Date(s.lastRotated).getTime()) / 86400000);
    return daysSince > rotationPolicy - 14 && daysSince <= rotationPolicy;
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold text-[var(--text-base)] font-display flex items-center gap-2"><Lock size={24} className="text-cyan-accent" /> Secrets</h1><p className="text-sm text-[var(--text-muted)] mt-1">{secrets.length} secrets configured</p></div>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] text-[var(--text-muted)] text-sm hover:text-[var(--text-base)] transition focus:outline-none focus:ring-2 focus:ring-cyan-accent/50"><Upload size={14} /> Import .env</button>
          <button onClick={() => setShowAddModal(true)} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-accent to-purple-accent text-white font-medium text-sm hover:opacity-90 transition focus:outline-none focus:ring-2 focus:ring-cyan-accent/50"><Plus size={14} /> Add Secret</button>
        </div>
      </div>

      {/* Env tabs */}
      <div className="flex gap-2 mb-4">
        {['all', 'production', 'staging', 'development'].map(env => (
          <button key={env} onClick={() => setEnvFilter(env)} className={cn('px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition focus:outline-none focus:ring-2 focus:ring-cyan-accent/50',
            envFilter === env ? 'bg-cyan-accent/15 text-cyan-accent' : 'bg-[var(--bg-surface)] text-[var(--text-muted)]'
          )}>{env === 'all' ? 'All Environments' : env} <span className="ml-1 opacity-50">{envCounts[env as keyof typeof envCounts]}</span></button>
        ))}
      </div>

      {/* Search */}
      <div className="relative mb-4"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search secrets..." className="w-full pl-10 pr-4 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] text-[var(--text-base)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-cyan-accent/50 text-sm" /></div>

      {/* Table */}
      <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] overflow-hidden">
        <div className="hidden lg:grid grid-cols-12 gap-3 px-5 py-3 border-b border-[var(--border-color)] text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
          <div className="col-span-1"></div><div className="col-span-2">Name</div><div className="col-span-2">Value</div><div className="col-span-1">Type</div><div className="col-span-1">Env</div><div className="col-span-2">Last Rotated</div><div className="col-span-3">Actions</div>
        </div>
        {filtered.map(secret => {
          const daysSince = Math.floor((Date.now() - new Date(secret.lastRotated).getTime()) / 86400000);
          const rotationColor = daysSince < 30 ? 'text-success' : daysSince < 60 ? 'text-warning' : 'text-critical';
          const isCopied = copiedId === secret.id;
          return (
            <div key={secret.id} className="grid grid-cols-1 lg:grid-cols-12 gap-2 lg:gap-3 px-5 py-3 border-b border-[var(--border-color)] last:border-0 items-center hover:bg-[var(--bg-elevated)]/50 transition">
              <div className="lg:col-span-1"><input type="checkbox" checked={bulkSelected.includes(secret.id)} onChange={() => toggleBulk(secret.id)} className="rounded" /></div>
              <div className="lg:col-span-2 flex items-center gap-1.5"><Lock size={12} className="text-[var(--text-muted)]" /><span className="font-mono text-sm text-[var(--text-base)] font-medium">{secret.name}</span></div>
              <div className="lg:col-span-2 flex items-center gap-1.5">
                <span className="font-mono text-xs text-[var(--text-muted)]">{showValues[secret.id] ? secret.value : '••••••••••••'}</span>
                <button onClick={() => setShowValues(p => ({ ...p, [secret.id]: !p[secret.id] }))} className="text-[var(--text-muted)] hover:text-[var(--text-base)] focus:outline-none">{showValues[secret.id] ? <EyeOff size={12} /> : <Eye size={12} />}</button>
              </div>
              <div className="lg:col-span-1"><span className="text-xs bg-[var(--bg-elevated)] px-1.5 py-0.5 rounded text-[var(--text-muted)]">{secret.type}</span></div>
              <div className="lg:col-span-1"><span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', secret.environment === 'production' ? 'bg-purple-accent/15 text-purple-accent' : 'bg-warning/15 text-warning')}>{secret.environment}</span></div>
              <div className="lg:col-span-2 text-xs"><span className={rotationColor}>{daysSince}d ago</span> {daysSince > 60 && <AlertTriangle size={10} className="inline text-critical ml-1" />}</div>
              <div className="lg:col-span-3 flex gap-1.5">
                <button onClick={() => copySecret(secret.id, secret.value)} className="p-1.5 rounded-md bg-[var(--bg-elevated)] transition focus:outline-none" title="Copy">
                  {isCopied ? <CheckCheck size={12} className="text-success" /> : <Copy size={12} className="text-[var(--text-muted)] hover:text-cyan-accent" />}
                </button>
                <button onClick={() => setShowRotateModal(secret.id)} className="p-1.5 rounded-md bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-warning transition focus:outline-none" title="Rotate"><RefreshCw size={12} /></button>
                <button onClick={() => setShowDeleteModal(secret.id)} className="p-1.5 rounded-md bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-critical transition focus:outline-none" title="Delete"><Trash2 size={12} /></button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bulk actions bar */}
      <AnimatePresence>{bulkSelected.length > 0 && (
        <motion.div initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }}
          className="fixed bottom-4 left-1/2 -translate-x-1/2 px-6 py-3 rounded-xl bg-[var(--bg-surface)] border border-cyan-accent/30 shadow-xl flex items-center gap-4 z-30">
          <span className="text-sm text-[var(--text-base)]">{bulkSelected.length} selected</span>
          <button onClick={() => { addToast({ type: 'success', message: `${bulkSelected.length} secrets rotated` }); setBulkSelected([]); }} className="px-3 py-1.5 rounded-lg bg-warning/15 text-warning text-sm font-medium focus:outline-none">Rotate Selected</button>
          <button onClick={() => { setSecrets(secrets.filter(s => !bulkSelected.includes(s.id))); setBulkSelected([]); addToast({ type: 'success', message: 'Secrets deleted' }); }} className="px-3 py-1.5 rounded-lg bg-critical/15 text-critical text-sm font-medium focus:outline-none">Delete Selected</button>
        </motion.div>
      )}</AnimatePresence>

      {/* Rotation Policy */}
      <div className="mt-8 p-5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)]">
        <div className="flex items-center justify-between mb-3"><h3 className="text-sm font-semibold text-[var(--text-base)]">Rotation Policy</h3>
          <div className="flex gap-2">{[7, 14, 30, 60, 90].map(d => (<button key={d} onClick={() => setRotationPolicy(d)} className={cn('px-2 py-1 rounded text-xs font-medium', rotationPolicy === d ? 'bg-cyan-accent/15 text-cyan-accent' : 'bg-[var(--bg-elevated)] text-[var(--text-muted)]')}>{d}d</button>))}</div></div>
        <p className="text-xs text-[var(--text-muted)]">Default rotation reminder: <strong>{rotationPolicy} days</strong>. Secrets older than {rotationPolicy} days trigger a warning.</p>
        {secretsDueForRotation.length > 0 && (
          <div className="mt-3 space-y-1.5">{secretsDueForRotation.map(s => (<div key={s.id} className="flex items-center gap-2 text-xs"><AlertTriangle size={12} className="text-warning" /><span className="text-[var(--text-base)]">{s.name}</span><span className="text-[var(--text-muted)]">— due in {rotationPolicy - Math.floor((Date.now() - new Date(s.lastRotated).getTime()) / 86400000)} days</span></div>))}</div>
        )}
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={e => { if (e.target === e.currentTarget) setShowAddModal(false); }}>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-lg p-6 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] shadow-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4"><h3 className="text-lg font-semibold text-[var(--text-base)]">Add Secret</h3><button onClick={() => setShowAddModal(false)} className="text-[var(--text-muted)] hover:text-[var(--text-base)] focus:outline-none"><X size={18} /></button></div>
            <div className="space-y-4">
              <div><label className="block text-sm font-medium text-[var(--text-base)] mb-1">Secret Name <span className="text-critical">*</span></label>
                <input value={newName} onChange={e => setNewName(e.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, '_'))} placeholder="DATABASE_URL" className="w-full px-3 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-base)] font-mono text-sm focus:outline-none focus:ring-2 focus:ring-cyan-accent/50" />
                {newName && !/^[A-Z][A-Z0-9_]*$/.test(newName) && <p className="text-xs text-critical mt-1">Must be uppercase letters, numbers, and underscores</p>}</div>
              <div>
                <div className="flex items-center justify-between mb-1"><label className="text-sm font-medium text-[var(--text-base)]">Secret Value <span className="text-critical">*</span></label>
                  <button onClick={generateValue} className="text-xs text-cyan-accent hover:underline focus:outline-none">Generate secure value</button></div>
                <textarea value={newValue} onChange={e => setNewValue(e.target.value)} rows={3} className="w-full px-3 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-base)] font-mono text-sm focus:outline-none focus:ring-2 focus:ring-cyan-accent/50" />
                {/* Strength meter */}
                {newValue && (<div className="mt-2"><div className="flex items-center justify-between mb-1"><div className="h-1.5 flex-1 rounded-full bg-[var(--bg-elevated)] overflow-hidden"><div className={cn('h-full rounded-full strength-meter-fill', strength.color)} style={{ width: `${strength.pct}%` }} /></div><span className={cn('text-xs ml-2 font-medium', strength.color.replace('bg-', 'text-'))}>{strength.label}</span></div></div>)}
              </div>
              <div><label className="block text-sm font-medium text-[var(--text-base)] mb-1">Type</label><select value={newType} onChange={e => setNewType(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-base)] text-sm focus:outline-none">{['API Key', 'Database URL', 'Certificate', 'Token', 'Connection String', 'Other'].map(t => <option key={t}>{t}</option>)}</select></div>
              <div><label className="block text-sm font-medium text-[var(--text-base)] mb-2">Environment</label><div className="flex gap-2">{['production', 'staging', 'development'].map(e => (<button key={e} onClick={() => setNewEnv(e)} className={cn('px-3 py-1.5 rounded-lg text-xs font-medium capitalize focus:outline-none', newEnv === e ? 'bg-cyan-accent/15 text-cyan-accent border border-cyan-accent/40' : 'bg-[var(--bg-elevated)] text-[var(--text-muted)] border border-transparent')}>{e}</button>))}</div></div>
              <div className="flex gap-3 pt-2"><button onClick={() => setShowAddModal(false)} className="px-4 py-2 rounded-lg bg-[var(--bg-elevated)] text-[var(--text-base)] text-sm focus:outline-none">Cancel</button><button onClick={addSecret} disabled={!newName || !newValue} className={cn('px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-accent to-purple-accent text-white text-sm font-medium focus:outline-none', (!newName || !newValue) && 'opacity-40')}>Save Secret</button></div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Rotate Modal */}
      <ConfirmModal open={!!showRotateModal} title="Rotate Secret" message={`Rotating "${secrets.find(s => s.id === showRotateModal)?.name}" will invalidate the current value immediately. Ensure all services are updated.`}
        variant="destructive" confirmLabel="Rotate" requireTyping={secrets.find(s => s.id === showRotateModal)?.name || ''}
        onConfirm={() => showRotateModal && rotateSecret(showRotateModal)} onCancel={() => setShowRotateModal(null)} />

      {/* Delete Modal */}
      <ConfirmModal open={!!showDeleteModal} title="Delete Secret" message={`Permanently delete "${secrets.find(s => s.id === showDeleteModal)?.name}"? This cannot be undone. All services using this secret will need updating.`}
        variant="destructive" confirmLabel="Delete" requireTyping={secrets.find(s => s.id === showDeleteModal)?.name || ''}
        onConfirm={() => showDeleteModal && deleteSecret(showDeleteModal)} onCancel={() => setShowDeleteModal(null)} />
    </div>
  );
};

// ─── TEAM PAGE ─────────────────────────────────────────
const pendingInvites = [
  { id: 'inv-1', email: 'jordan@techcorp.io', role: 'member', invitedBy: 'Sarah Chen', sentAt: '2025-01-14', expiresIn: 5 },
  { id: 'inv-2', email: 'nina@startup.dev', role: 'viewer', invitedBy: 'Marcus Johnson', sentAt: '2025-01-13', expiresIn: 3 },
  { id: 'inv-3', email: 'kai@bigcorp.com', role: 'admin', invitedBy: 'Sarah Chen', sentAt: '2025-01-10', expiresIn: 0 },
];

const roleColors: Record<string, string> = { admin: 'bg-purple-accent/15 text-purple-accent', member: 'bg-cyan-accent/15 text-cyan-accent', viewer: 'bg-[var(--text-muted)]/15 text-[var(--text-muted)]' };

const roleDescriptions: Record<string, { desc: string; perms: string[] }> = {
  admin: { desc: 'Full access to all resources', perms: ['Manage team & billing', 'Configure integrations', 'Deploy to any environment'] },
  member: { desc: 'Standard team access', perms: ['Deploy to staging/prod', 'Manage secrets', 'View analytics'] },
  viewer: { desc: 'Read-only access', perms: ['View dashboards', 'Access logs', 'View deployments'] },
};

export const TeamPage: React.FC = () => {
  const { addToast } = useToast();
  const [members, setMembers] = useState(mockTeam.map(m => ({ ...m, online: Math.random() > 0.5 })));
  const [tab, setTab] = useState<'members' | 'pending' | 'roles'>('members');
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmails, setInviteEmails] = useState<string[]>([]);
  const [inviteEmailInput, setInviteEmailInput] = useState('');
  const [inviteRole, setInviteRole] = useState('member');
  const [inviteMessage, setInviteMessage] = useState('');
  const [inviteExpiry, setInviteExpiry] = useState(14);
  const [showRemoveModal, setShowRemoveModal] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  const filteredMembers = members.filter(m => {
    const ms = !searchQuery || m.name.toLowerCase().includes(searchQuery.toLowerCase()) || m.email.toLowerCase().includes(searchQuery.toLowerCase());
    const mr = roleFilter === 'all' || m.role === roleFilter;
    return ms && mr;
  });

  const addInviteEmail = () => {
    if (inviteEmailInput && inviteEmailInput.includes('@') && !inviteEmails.includes(inviteEmailInput)) {
      if (members.some(m => m.email === inviteEmailInput)) { addToast({ type: 'warning', message: 'This user is already a team member' }); return; }
      setInviteEmails([...inviteEmails, inviteEmailInput]); setInviteEmailInput('');
    }
  };
  const removeInviteEmail = (email: string) => setInviteEmails(inviteEmails.filter(e => e !== email));
  const sendInvites = () => {
    setShowInviteModal(false); addToast({ type: 'success', message: `Invitations sent to ${inviteEmails.length} recipient${inviteEmails.length > 1 ? 's' : ''}` }); setInviteEmails([]);
  };
  const removeMember = (id: string) => { setMembers(members.filter(m => m.id !== id)); setShowRemoveModal(null); addToast({ type: 'success', message: 'Member removed' }); };
  const updateRole = (id: string, role: string) => {
    const member = members.find(m => m.id === id);
    if (member?.role === 'admin' && members.filter(m => m.role === 'admin').length <= 1) { addToast({ type: 'error', message: 'Cannot demote the only admin' }); return; }
    setMembers(members.map(m => m.id === id ? { ...m, role: role as 'admin' | 'member' | 'viewer' } : m)); addToast({ type: 'success', message: 'Role updated' });
  };

  const permissions = [
    { name: 'Deploy to Production', admin: true, member: true, viewer: false },
    { name: 'Manage Secrets', admin: true, member: true, viewer: false },
    { name: 'Invite Members', admin: true, member: false, viewer: false },
    { name: 'Delete Resources', admin: true, member: false, viewer: false },
    { name: 'View Billing', admin: true, member: true, viewer: false },
    { name: 'Manage Integrations', admin: true, member: false, viewer: false },
    { name: 'Access Logs', admin: true, member: true, viewer: true },
    { name: 'Admin Panel', admin: true, member: false, viewer: false },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold text-[var(--text-base)] font-display flex items-center gap-2"><Users size={24} className="text-cyan-accent" /> Team</h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">{members.length} members · {20 - members.length} seats remaining</p>
          <div className="w-32 h-1.5 rounded-full bg-[var(--bg-elevated)] mt-1"><div className="h-full rounded-full bg-cyan-accent" style={{ width: `${(members.length / 20) * 100}%` }} /></div>
        </div>
        <div className="flex gap-2">
          <button className="px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] text-[var(--text-muted)] text-sm hover:text-[var(--text-base)] focus:outline-none"><Upload size={14} /> Import CSV</button>
          <button onClick={() => setShowInviteModal(true)} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-accent to-purple-accent text-white font-medium text-sm focus:outline-none"><Plus size={14} /> Invite Member</button>
        </div>
      </div>

      <div className="flex gap-2 mb-6">
        {([['members', `Members (${members.length})`], ['pending', `Pending (${pendingInvites.length})`], ['roles', 'Roles & Permissions']] as const).map(([key, label]) => (
          <button key={key} onClick={() => setTab(key as 'members')} className={cn('px-4 py-2 rounded-lg text-sm font-medium transition focus:outline-none', tab === key ? 'bg-cyan-accent/15 text-cyan-accent' : 'bg-[var(--bg-surface)] text-[var(--text-muted)]')}>{label}</button>
        ))}
      </div>

      {tab === 'members' && (<div>
        <div className="flex gap-3 mb-4">
          <div className="relative flex-1"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" /><input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search members..." className="w-full pl-10 pr-4 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] text-[var(--text-base)] text-sm focus:outline-none focus:ring-2 focus:ring-cyan-accent/50" /></div>
          <div className="flex gap-2">{['all', 'admin', 'member', 'viewer'].map(r => (<button key={r} onClick={() => setRoleFilter(r)} className={cn('px-3 py-1.5 rounded-lg text-xs font-medium capitalize focus:outline-none', roleFilter === r ? 'bg-cyan-accent/15 text-cyan-accent' : 'bg-[var(--bg-surface)] text-[var(--text-muted)]')}>{r}</button>))}</div>
        </div>
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredMembers.map((member) => (
            <motion.div key={member.id} layout className="group p-5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] hover:border-cyan-accent/20 transition-all">
              <div className="flex items-center gap-3 mb-3">
                <div className="relative"><div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-accent to-purple-accent flex items-center justify-center text-white font-bold text-lg">{member.name.split(' ').map(n => n[0]).join('')}</div>
                  <span className={cn('absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-[var(--bg-surface)]', member.online ? 'bg-success' : 'bg-[var(--text-muted)]')} /></div>
                <div className="flex-1 min-w-0"><div className="text-sm font-semibold text-[var(--text-base)]">{member.name}</div><div className="text-xs text-[var(--text-muted)] truncate">{member.email}</div></div>
                <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium capitalize', roleColors[member.role])}>{member.role}</span>
              </div>
              <div className="text-xs text-[var(--text-muted)] flex items-center gap-1"><Clock size={10} /> Active {new Date(member.lastActive).toLocaleDateString()}</div>
              <div className="flex gap-2 mt-3 pt-3 border-t border-[var(--border-color)] opacity-0 group-hover:opacity-100 transition-opacity">
                <select value={member.role} onChange={e => updateRole(member.id, e.target.value)} className="text-xs px-2 py-1 rounded bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-base)] focus:outline-none">
                  <option value="admin">Admin</option><option value="member">Member</option><option value="viewer">Viewer</option>
                </select>
                <button onClick={() => setShowRemoveModal(member.id)} className="text-xs text-critical hover:underline focus:outline-none">Remove</button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>)}

      {tab === 'pending' && (<div className="space-y-3">
        {pendingInvites.length === 0 ? (
          <div className="text-center py-12 text-[var(--text-muted)]"><Mail size={40} className="mx-auto mb-3 opacity-30" /><p>No pending invitations. Invite your team members above.</p></div>
        ) : pendingInvites.map(inv => (
          <div key={inv.id} className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[var(--bg-elevated)] flex items-center justify-center text-[var(--text-muted)]"><Mail size={16} /></div>
              <div><div className="text-sm font-medium text-[var(--text-base)]">{inv.email}</div><div className="text-xs text-[var(--text-muted)]">Invited by {inv.invitedBy} · <span className={cn(roleColors[inv.role])}>{inv.role}</span></div></div>
            </div>
            <div className="flex items-center gap-3">
              <span className={cn('text-xs', inv.expiresIn <= 1 ? 'text-critical' : 'text-[var(--text-muted)]')}>{inv.expiresIn > 0 ? `${inv.expiresIn}d remaining` : 'Expired'}</span>
              <button onClick={() => addToast({ type: 'info', message: `Invitation resent to ${inv.email}` })} className="p-1.5 rounded-md bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-base)] focus:outline-none"><RefreshCw size={12} /></button>
              <button className="p-1.5 rounded-md bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-critical focus:outline-none"><Trash2 size={12} /></button>
            </div>
          </div>
        ))}
      </div>)}

      {tab === 'roles' && (<div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] overflow-hidden">
        <div className="grid grid-cols-4 gap-4 px-5 py-3 border-b border-[var(--border-color)] text-xs font-semibold text-[var(--text-muted)] uppercase"><div>Permission</div><div className="text-center">Admin</div><div className="text-center">Member</div><div className="text-center">Viewer</div></div>
        {permissions.map(p => (<div key={p.name} className="grid grid-cols-4 gap-4 px-5 py-3 border-b border-[var(--border-color)] last:border-0 items-center">
          <div className="text-sm text-[var(--text-base)]">{p.name}</div>
          {[p.admin, p.member, p.viewer].map((allowed, i) => (<div key={i} className="text-center">{allowed ? <Check size={16} className="text-success mx-auto" /> : <X size={16} className="text-[var(--text-muted)] opacity-30 mx-auto" />}</div>))}</div>))}
      </div>)}

      {/* Invite Modal with role cards */}
      {showInviteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={e => { if (e.target === e.currentTarget) setShowInviteModal(false); }}>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-md p-6 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] shadow-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4"><h3 className="text-lg font-semibold text-[var(--text-base)]">Invite Members</h3><button onClick={() => setShowInviteModal(false)} className="text-[var(--text-muted)] focus:outline-none"><X size={18} /></button></div>
            <div className="space-y-5">
              {/* Email chips */}
              <div><label className="block text-sm font-medium text-[var(--text-base)] mb-1">Email Addresses</label>
                <div className="flex gap-2"><input value={inviteEmailInput} onChange={e => setInviteEmailInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addInviteEmail(); } }} placeholder="email@example.com" className="flex-1 px-3 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-base)] text-sm focus:outline-none focus:ring-2 focus:ring-cyan-accent/50" /><button onClick={addInviteEmail} className="px-3 py-2 rounded-lg bg-cyan-accent/15 text-cyan-accent text-sm focus:outline-none">Add</button></div>
                {inviteEmails.length > 0 && <div className="flex flex-wrap gap-1.5 mt-2">{inviteEmails.map(e => (<span key={e} className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[var(--bg-elevated)] text-xs text-[var(--text-base)]">{e}<button onClick={() => removeInviteEmail(e)} className="text-[var(--text-muted)] hover:text-critical focus:outline-none"><X size={10} /></button></span>))}</div>}
              </div>
              {/* Role cards with permissions */}
              <div><label className="block text-sm font-medium text-[var(--text-base)] mb-2">Role</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['admin', 'member', 'viewer'] as const).map(r => (
                    <button key={r} onClick={() => setInviteRole(r)} className={cn('p-3 rounded-lg border text-left transition focus:outline-none',
                      inviteRole === r ? 'bg-cyan-accent/10 border-cyan-accent/40' : 'bg-[var(--bg-elevated)] border-[var(--border-color)]')}>
                      <div className={cn('text-sm font-semibold capitalize mb-1', inviteRole === r ? 'text-cyan-accent' : 'text-[var(--text-base)]')}>{r}</div>
                      <div className="text-[10px] text-[var(--text-muted)] mb-2">{roleDescriptions[r].desc}</div>
                      <ul className="space-y-0.5">{roleDescriptions[r].perms.map(p => (<li key={p} className="text-[10px] text-[var(--text-muted)] flex items-center gap-1"><Check size={8} className="text-success" />{p}</li>))}</ul>
                    </button>
                  ))}
                </div>
              </div>
              {/* Message */}
              <div><label className="block text-sm font-medium text-[var(--text-base)] mb-1">Personal Message (optional)</label><textarea value={inviteMessage} onChange={e => setInviteMessage(e.target.value)} rows={2} maxLength={300} className="w-full px-3 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-base)] text-sm focus:outline-none focus:ring-2 focus:ring-cyan-accent/50" /><span className="text-xs text-[var(--text-muted)]">{inviteMessage.length}/300</span></div>
              {/* Expiry */}
              <div><label className="block text-sm font-medium text-[var(--text-base)] mb-2">Invitation Expires</label>
                <div className="flex gap-2">{[7, 14, 30].map(d => (<button key={d} onClick={() => setInviteExpiry(d)} className={cn('px-3 py-1.5 rounded-lg text-xs font-medium focus:outline-none', inviteExpiry === d ? 'bg-cyan-accent/15 text-cyan-accent' : 'bg-[var(--bg-elevated)] text-[var(--text-muted)]')}>{d} days</button>))}<button onClick={() => setInviteExpiry(0)} className={cn('px-3 py-1.5 rounded-lg text-xs font-medium focus:outline-none', inviteExpiry === 0 ? 'bg-cyan-accent/15 text-cyan-accent' : 'bg-[var(--bg-elevated)] text-[var(--text-muted)]')}>Never</button></div>
              </div>
              <div className="flex gap-3 pt-2"><button onClick={() => setShowInviteModal(false)} className="px-4 py-2 rounded-lg bg-[var(--bg-elevated)] text-[var(--text-base)] text-sm focus:outline-none">Cancel</button>
                <button onClick={sendInvites} disabled={inviteEmails.length === 0} className={cn('px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-accent to-purple-accent text-white text-sm font-medium flex items-center gap-2 focus:outline-none', inviteEmails.length === 0 && 'opacity-40')}><Send size={14} /> Send {inviteEmails.length || ''} Invitation{inviteEmails.length !== 1 ? 's' : ''}</button></div>
            </div>
          </motion.div>
        </div>
      )}

      <ConfirmModal open={!!showRemoveModal} title="Remove Member" message={`Remove ${members.find(m => m.id === showRemoveModal)?.name} from the team? They will lose access to all projects and resources immediately.`}
        variant="destructive" confirmLabel="Remove" onConfirm={() => showRemoveModal && removeMember(showRemoveModal)} onCancel={() => setShowRemoveModal(null)} />
    </div>
  );
};

// ─── SETTINGS PAGE ─────────────────────────────────────
const integrationCatalog = [
  { id: 'github', name: 'GitHub', icon: '🐙', category: 'DevOps', desc: 'Source code + webhook triggers', connected: true, detail: 'Connected to neural-command org · 12 repos · Last sync 2m ago', configFields: ['GitHub App installation', 'Org/repo scope', 'Webhook secret', 'Events: push, PR, tag'] },
  { id: 'gitlab', name: 'GitLab', icon: '🦊', category: 'DevOps', desc: 'Self-hosted or cloud', connected: false, detail: 'Connect to manage repos and triggers', configFields: ['Host URL', 'Personal access token', 'Project IDs'] },
  { id: 'aws', name: 'AWS', icon: '☁️', category: 'Cloud', desc: 'ECS / EKS / Lambda', connected: true, detail: 'Account 4821-7293 · ECS, EKS, S3 · US-East-1', configFields: ['Region', 'Access Key ID', 'Secret (masked)', 'IAM Role ARN'] },
  { id: 'gcp', name: 'GCP', icon: '🔵', category: 'Cloud', desc: 'GKE / Cloud Run', connected: false, detail: 'Upload service account JSON', configFields: ['Service account JSON', 'Project ID'] },
  { id: 'azure', name: 'Azure', icon: '🔷', category: 'Cloud', desc: 'AKS / Functions', connected: false, detail: 'Connect Azure account', configFields: ['Client ID', 'Tenant ID', 'Client secret'] },
  { id: 'datadog', name: 'Datadog', icon: '📊', category: 'Monitoring', desc: 'Metrics + dashboards', connected: false, detail: 'API key + app key required', configFields: ['API Key', 'App Key', 'Site (US/EU)'] },
  { id: 'pagerduty', name: 'PagerDuty', icon: '🔔', category: 'Monitoring', desc: 'Incident management', connected: false, detail: 'Integration key required', configFields: ['Integration Key', 'Escalation Policy'] },
  { id: 'grafana', name: 'Grafana', icon: '📈', category: 'Monitoring', desc: 'Dashboards + visualization', connected: false, detail: 'URL + API token', configFields: ['Grafana URL', 'API Token'] },
  { id: 'slack', name: 'Slack', icon: '💬', category: 'Messaging', desc: 'Team notifications', connected: false, detail: 'OAuth2 channel mapping', configFields: ['OAuth2 Connect', 'Channel mappings', 'Test message'] },
  { id: 'teams', name: 'Microsoft Teams', icon: '🟦', category: 'Messaging', desc: 'Incoming webhook', connected: false, detail: 'Webhook URL required', configFields: ['Incoming Webhook URL'] },
  { id: 'n8n', name: 'n8n', icon: '⚙️', category: 'Automation', desc: 'Workflow automation — primary integration', connected: true, detail: 'n8n.yourcompany.com · 12 active workflows · Last exec 5m ago', configFields: ['n8n Host URL', 'API Key', 'Default workflow tag'] },
  { id: 'zapier', name: 'Zapier', icon: '⚡', category: 'Automation', desc: 'Connect 5000+ apps', connected: false, detail: 'Webhook URL integration', configFields: ['Webhook URL'] },
];

const webhookEventGroups = [
  { group: 'Deployments', events: ['deployment.started', 'deployment.succeeded', 'deployment.failed', 'deployment.rollback'] },
  { group: 'Pipelines', events: ['pipeline.triggered', 'pipeline.stage_completed', 'pipeline.failed'] },
  { group: 'Infrastructure', events: ['cluster.alert', 'node.warning', 'autoscale.triggered'] },
  { group: 'Team', events: ['member.invited', 'member.joined', 'member.removed'] },
  { group: 'Billing', events: ['invoice.created', 'subscription.changed'] },
];

export const SettingsPage: React.FC = () => {
  const { addToast } = useToast();
  const [tab, setTab] = useState<'general' | 'integrations' | 'billing'>('general');
  const path = window.location.pathname;
  const activeTab = path.includes('/integrations') ? 'integrations' : path.includes('/billing') ? 'billing' : tab;
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [showIntegratonModal, setShowIntegrationModal] = useState<string | null>(null);
  const [showWebhookModal, setShowWebhookModal] = useState(false);
  const [showDeleteWorkspace, setShowDeleteWorkspace] = useState(false);
  const [showSSOModal, setShowSSOModal] = useState(false);
  const [webhookUrl, setWebhookUrl] = useState('');
  const [selectedWebhookEvents, setSelectedWebhookEvents] = useState<string[]>([]);
  const [webhookSecret, setWebhookSecret] = useState('');
  const [n8nTestResult, setN8nTestResult] = useState<'idle' | 'testing' | 'success' | 'fail'>('idle');

  const toggleWebhookEvent = (ev: string) => setSelectedWebhookEvents(prev => prev.includes(ev) ? prev.filter(x => x !== ev) : [...prev, ev]);
  const testN8n = () => { setN8nTestResult('testing'); setTimeout(() => { setN8nTestResult('success'); addToast({ type: 'success', message: 'n8n is reachable at n8n.yourcompany.com' }); }, 1500); };

  return (
    <div>
      <h1 className="text-2xl font-bold text-[var(--text-base)] font-display mb-6">Settings</h1>
      <div className="flex gap-2 mb-6">
        {(['general', 'integrations', 'billing'] as const).map(t => (<button key={t} onClick={() => setTab(t)} className={cn('px-4 py-2 rounded-lg text-sm font-medium capitalize transition focus:outline-none', activeTab === t ? 'bg-cyan-accent/15 text-cyan-accent' : 'bg-[var(--bg-surface)] text-[var(--text-muted)]')}>{t}</button>))}
      </div>

      {/* General Tab */}
      {activeTab === 'general' && (<div className="max-w-2xl space-y-6">
        <div className="p-5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] space-y-4">
          <h3 className="text-base font-semibold text-[var(--text-base)]">Organization</h3>
          {[
            { label: 'Workspace Name', value: 'Neural Command' },
            { label: 'Workspace Slug', value: 'neural-command', hint: 'app.neuralcommand.dev/neural-command' },
            { label: 'Industry', value: 'SaaS', type: 'select', options: ['SaaS', 'FinTech', 'HealthTech', 'E-commerce', 'Other'] },
            { label: 'Company Size', value: '11-50', type: 'select', options: ['1-10', '11-50', '51-200', '201-500', '500+'] },
            { label: 'Website URL', value: 'https://neuralcommand.dev' },
          ].map(f => (<div key={f.label}><label className="block text-sm font-medium text-[var(--text-base)] mb-1">{f.label}</label>
            {f.type === 'select' ? <select defaultValue={f.value} className="w-full px-4 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-base)] text-sm focus:outline-none">{f.options?.map(o => <option key={o}>{o}</option>)}</select>
              : <><input defaultValue={f.value} className="w-full px-4 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-base)] text-sm focus:outline-none focus:ring-2 focus:ring-cyan-accent/50" />
                {f.hint && <p className="text-xs text-[var(--text-muted)] mt-1">{f.hint}</p>}</>}
          </div>))}
          <div><label className="block text-sm font-medium text-[var(--text-base)] mb-2">Organization Logo</label>
            <div className="w-24 h-24 rounded-xl border-2 border-dashed border-[var(--border-color)] flex items-center justify-center text-[var(--text-muted)] hover:border-cyan-accent/40 transition cursor-pointer"><Upload size={20} /></div>
          </div>
        </div>

        <div className="p-5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] space-y-4">
          <h3 className="text-base font-semibold text-[var(--text-base)]">Localization</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-[var(--text-base)] mb-1">Timezone</label><select className="w-full px-4 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-base)] text-sm focus:outline-none"><option>UTC-5 (Eastern)</option><option>UTC-8 (Pacific)</option><option>UTC+0 (GMT)</option><option>UTC+1 (CET)</option><option>UTC+9 (JST)</option></select></div>
            <div><label className="block text-sm font-medium text-[var(--text-base)] mb-1">Date Format</label><select className="w-full px-4 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-base)] text-sm focus:outline-none"><option>YYYY-MM-DD</option><option>MM/DD/YYYY</option><option>DD/MM/YYYY</option></select></div>
            <div><label className="block text-sm font-medium text-[var(--text-base)] mb-1">Time Format</label><select className="w-full px-4 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-base)] text-sm focus:outline-none"><option>24-hour</option><option>12-hour</option></select></div>
            <div><label className="block text-sm font-medium text-[var(--text-base)] mb-1">Language</label><select className="w-full px-4 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-base)] text-sm focus:outline-none"><option>English</option><option>Español</option><option>Deutsch</option><option>Français</option><option>日本語</option></select></div>
          </div>
        </div>

        <div className="p-5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] space-y-4">
          <h3 className="text-base font-semibold text-[var(--text-base)]">Security</h3>
          <label className="flex items-center justify-between"><span className="text-sm text-[var(--text-base)]">Enforce MFA for all members</span><input type="checkbox" defaultChecked className="rounded" /></label>
          <div><label className="block text-sm font-medium text-[var(--text-base)] mb-1">Session Timeout</label><select className="w-full px-4 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-base)] text-sm focus:outline-none"><option>1 hour</option><option>4 hours</option><option>8 hours</option><option>24 hours</option><option>Never</option></select></div>
          <div><label className="block text-sm font-medium text-[var(--text-base)] mb-1">IP Allowlist</label><textarea defaultValue="10.0.0.0/8\n172.16.0.0/12\n192.168.0.0/16" rows={3} placeholder="One CIDR range per line" className="w-full px-4 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-base)] font-mono text-sm focus:outline-none focus:ring-2 focus:ring-cyan-accent/50" /><p className="text-xs text-[var(--text-muted)] mt-1">One CIDR range per line. Leave empty to allow all IPs.</p></div>
          <div><label className="block text-sm font-medium text-[var(--text-base)] mb-1">Audit Log Retention</label><select className="w-full px-4 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-base)] text-sm focus:outline-none"><option>30 days</option><option>60 days</option><option>90 days</option><option>180 days</option><option>365 days</option></select></div>
          <button onClick={() => setShowSSOModal(true)} className="flex items-center gap-2 text-sm text-cyan-accent hover:underline focus:outline-none"><Shield size={14} /> Configure SSO / SAML</button>
        </div>

        <div className="p-5 rounded-xl bg-critical/5 border border-critical/20 space-y-4">
          <h3 className="text-base font-semibold text-critical">Danger Zone</h3>
          <div className="flex gap-3">
            <button onClick={() => addToast({ type: 'success', message: 'Data export started — you will receive a download link via email.' })} className="px-4 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] text-sm text-[var(--text-base)] focus:outline-none flex items-center gap-1"><Download size={14} /> Export All Data</button>
            <button onClick={() => setShowDeleteWorkspace(true)} className="px-4 py-2 rounded-lg bg-critical/10 text-critical text-sm focus:outline-none">Delete Workspace</button>
          </div>
        </div>
        <button onClick={() => addToast({ type: 'success', message: 'Settings saved' })} className="px-6 py-2 rounded-lg bg-gradient-to-r from-cyan-accent to-purple-accent text-white font-medium text-sm focus:outline-none">Save Changes</button>
      </div>)}

      {/* Integrations Tab */}
      {activeTab === 'integrations' && (<div className="space-y-6">
        <h3 className="text-base font-semibold text-[var(--text-base)]">Integrations</h3>
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {integrationCatalog.map(int => (<div key={int.id} className="p-5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] hover:border-cyan-accent/20 transition">
            <div className="flex items-start gap-3 mb-3"><span className="text-2xl">{int.icon}</span>
              <div className="flex-1"><div className="flex items-center gap-2"><span className="text-sm font-semibold text-[var(--text-base)]">{int.name}</span><span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] text-[var(--text-muted)]">{int.category}</span></div>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">{int.desc}</p></div>
            </div>
            <p className="text-xs text-[var(--text-muted)] mb-3">{int.detail}</p>
            <div className="flex gap-2">
              <button onClick={() => setShowIntegrationModal(int.id)} className={cn('flex-1 py-1.5 rounded-lg text-sm font-medium transition focus:outline-none',
                int.connected ? 'bg-success/10 text-success' : 'bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-base)]'
              )}>{int.connected ? '✓ Configure' : 'Connect'}</button>
              {int.id === 'n8n' && int.connected && (
                <button onClick={testN8n} disabled={n8nTestResult === 'testing'} className="px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] text-xs text-[var(--text-muted)] hover:text-[var(--text-base)] focus:outline-none disabled:opacity-50">
                  {n8nTestResult === 'testing' ? 'Testing...' : n8nTestResult === 'success' ? '✓ Reachable' : 'Test'}
                </button>
              )}
            </div>
          </div>))}
        </div>

        {/* Webhooks */}
        <div className="mt-8">
          <div className="flex items-center justify-between mb-4"><h3 className="text-base font-semibold text-[var(--text-base)] flex items-center gap-2"><Webhook size={18} /> Webhooks</h3><button onClick={() => setShowWebhookModal(true)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-cyan-accent/15 text-cyan-accent text-sm focus:outline-none"><Plus size={14} /> Add Webhook</button></div>
          <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] overflow-hidden">
            <div className="grid grid-cols-5 gap-4 px-5 py-3 border-b border-[var(--border-color)] text-xs font-semibold text-[var(--text-muted)] uppercase"><div className="col-span-2">Endpoint</div><div>Events</div><div>Status</div><div>Actions</div></div>
            {[{ url: 'https://api.myapp.com/webhooks/nc', events: ['deploy.success', 'deploy.failed'] },
              { url: 'https://n8n.company.com/webhook/nc-trigger', events: ['pipeline.failed', 'anomaly.detected'] },
            ].map((wh, i) => (<div key={i} className="grid grid-cols-5 gap-4 px-5 py-3 border-b border-[var(--border-color)] last:border-0 items-center">
              <div className="col-span-2 font-mono text-xs text-[var(--text-base)] truncate flex items-center gap-2">{wh.url}<button className="text-[var(--text-muted)] hover:text-cyan-accent focus:outline-none"><Copy size={12} /></button></div>
              <div className="flex flex-wrap gap-1">{wh.events.map(e => (<span key={e} className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] text-[var(--text-muted)]">{e}</span>))}</div>
              <div><span className="text-xs text-success">● Active</span></div>
              <div className="flex gap-1"><button className="text-xs text-[var(--text-muted)] hover:text-[var(--text-base)] focus:outline-none">Edit</button><button className="text-xs text-critical hover:underline focus:outline-none">Delete</button></div>
            </div>))}
          </div>
        </div>
      </div>)}

      {/* Billing Tab */}
      {activeTab === 'billing' && (<div className="space-y-6">
        <div className="flex items-center gap-3 mb-4">
          <span className={billingCycle === 'monthly' ? 'text-[var(--text-base)] font-medium text-sm' : 'text-[var(--text-muted)] text-sm'}>Monthly</span>
          <button onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'annual' : 'monthly')} className={cn('relative w-10 h-5 rounded-full transition focus:outline-none', billingCycle === 'annual' ? 'bg-cyan-accent' : 'bg-[var(--bg-elevated)]')}>
            <div className={cn('absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform', billingCycle === 'annual' ? 'translate-x-5' : 'translate-x-0.5')} />
          </button>
          <span className={billingCycle === 'annual' ? 'text-[var(--text-base)] font-medium text-sm' : 'text-[var(--text-muted)] text-sm'}>Annual <span className="text-success text-xs">Save 20%</span></span>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {[
            { id: 'starter', name: 'Starter', price: 0, features: ['5 members', '3 projects', '10 deploys/day', 'Community support'], current: false },
            { id: 'pro', name: 'Pro', price: billingCycle === 'annual' ? 39 : 49, features: ['25 members', 'Unlimited projects', 'Unlimited deploys', 'Priority support', 'Advanced analytics', 'Webhooks', 'Secrets management'], current: true },
            { id: 'enterprise', name: 'Enterprise', price: -1, features: ['Unlimited everything', '24/7 SLA support', 'SSO/SAML', 'Audit logs', 'On-premise option', 'Custom contracts'], current: false },
          ].map(plan => (<div key={plan.id} className={cn('p-6 rounded-xl border transition', plan.current ? 'bg-[var(--bg-surface)] border-cyan-accent/50' : 'bg-[var(--bg-surface)] border-[var(--border-color)]')}>
            {plan.current && <span className="inline-block px-2 py-0.5 rounded-full bg-cyan-accent/15 text-cyan-accent text-xs font-medium mb-3">Current Plan</span>}
            <h4 className="text-lg font-bold text-[var(--text-base)]">{plan.name}</h4>
            <div className="mt-2 mb-4">{plan.price >= 0 ? <span className="text-2xl font-bold text-[var(--text-base)]">${plan.price}<span className="text-sm font-normal text-[var(--text-muted)]">/mo</span></span> : <span className="text-lg text-[var(--text-muted)]">Custom</span>}</div>
            <ul className="space-y-2 mb-4">{plan.features.map(f => (<li key={f} className="text-xs text-[var(--text-muted)] flex items-center gap-1.5"><Check size={12} className="text-success" />{f}</li>))}</ul>
            <button className={cn('w-full py-2 rounded-lg text-sm font-medium focus:outline-none', plan.current ? 'bg-[var(--bg-elevated)] text-[var(--text-muted)]' : plan.price === -1 ? 'bg-[var(--bg-elevated)] text-[var(--text-base)]' : 'bg-gradient-to-r from-cyan-accent to-purple-accent text-white')}
              onClick={() => !plan.current && plan.price > 0 && setShowUpgradeModal(true)}>
              {plan.current ? 'Current Plan' : plan.price === -1 ? 'Contact Sales' : `Upgrade to ${plan.name}`}
            </button>
          </div>))}
        </div>

        {/* Payment Method */}
        <div className="p-5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)]">
          <h3 className="text-sm font-semibold text-[var(--text-base)] mb-3">Payment Method</h3>
          <div className="flex items-center justify-between p-3 rounded-lg bg-[var(--bg-elevated)]">
            <div className="flex items-center gap-3">
              <div className="px-2 py-1 rounded bg-[var(--bg-surface)] text-xs font-bold text-[var(--text-base)]">VISA</div>
              <div><span className="text-sm text-[var(--text-base)]">•••• •••• •••• 4242</span><span className="text-xs text-[var(--text-muted)] ml-3">Expires 12/26</span></div>
            </div>
            <button className="text-xs text-critical hover:underline focus:outline-none">Remove</button>
          </div>
        </div>

        {/* Usage */}
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { label: 'Deployments', current: 847, max: 1000 },
            { label: 'Artifact Storage', current: 23.4, max: 50, unit: 'GB' },
            { label: 'Team Members', current: 6, max: 25 },
          ].map(u => { const pct = (u.current / u.max) * 100; return (
            <div key={u.label} className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)]">
              <div className="flex justify-between text-sm mb-2"><span className="text-[var(--text-muted)]">{u.label}</span><span className="text-[var(--text-base)]">{u.current} / {u.max}{u.unit || ''}</span></div>
              <div className="h-2 rounded-full bg-[var(--bg-elevated)]"><div className={cn('h-full rounded-full', pct > 90 ? 'bg-critical' : pct > 70 ? 'bg-warning' : 'bg-success')} style={{ width: `${pct}%` }} /></div>
              {pct > 80 && <a href="#" className="text-xs text-cyan-accent hover:underline mt-1 block focus:outline-none">Upgrade for more →</a>}
            </div>
          ); })}
        </div>

        {/* Invoices */}
        <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)]">
          <div className="p-5 border-b border-[var(--border-color)]"><h3 className="text-base font-semibold text-[var(--text-base)]">Recent Invoices</h3></div>
          {['January 2025', 'December 2024', 'November 2024'].map((month, i) => (<div key={month} className="flex items-center justify-between px-5 py-3 border-b border-[var(--border-color)] last:border-0">
            <div><div className="text-sm font-medium text-[var(--text-base)]">{month}</div><div className="text-xs text-[var(--text-muted)]">Pro Plan · Invoice #NC-{(10000 - i)}</div></div>
            <div className="flex items-center gap-3"><span className="text-sm text-[var(--text-base)]">$49.00</span><span className="text-xs text-success flex items-center gap-1"><CheckCircle size={12} /> Paid</span></div>
          </div>))}
        </div>
      </div>)}

      {/* Integration Config Modal */}
      {showIntegratonModal && (() => {
        const int = integrationCatalog.find(i => i.id === showIntegratonModal);
        if (!int) return null;
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setShowIntegrationModal(null)}>
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-md p-6 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] shadow-2xl max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3"><span className="text-2xl">{int.icon}</span><div><h3 className="text-lg font-semibold text-[var(--text-base)]">{int.name}</h3><span className="text-xs text-[var(--text-muted)]">{int.category}</span></div></div>
                <button onClick={() => setShowIntegrationModal(null)} className="text-[var(--text-muted)] hover:text-[var(--text-base)] focus:outline-none"><X size={18} /></button>
              </div>
              <p className="text-sm text-[var(--text-muted)] mb-4">{int.detail}</p>
              {int.configFields && (<div className="space-y-3 mb-4">
                <h4 className="text-sm font-medium text-[var(--text-base)]">Configuration</h4>
                {int.configFields.map((field, i) => (<div key={i}><label className="block text-xs text-[var(--text-muted)] mb-1">{field}</label>
                  <input placeholder={`Enter ${field.toLowerCase()}`} className="w-full px-3 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-base)] text-sm focus:outline-none focus:ring-2 focus:ring-cyan-accent/50" /></div>))}
              </div>)}
              <div className="flex gap-3">
                <button onClick={() => setShowIntegrationModal(null)} className="px-4 py-2 rounded-lg bg-[var(--bg-elevated)] text-[var(--text-base)] text-sm focus:outline-none">Cancel</button>
                <button onClick={() => { setShowIntegrationModal(null); addToast({ type: 'success', message: `${int.name} ${int.connected ? 'updated' : 'connected'} successfully` }); }} className="px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-accent to-purple-accent text-white text-sm font-medium focus:outline-none">{int.connected ? 'Save Changes' : 'Connect'}</button>
              </div>
            </motion.div>
          </div>
        );
      })()}

      {/* Webhook Add Modal */}
      {showWebhookModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setShowWebhookModal(false)}>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-lg p-6 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] shadow-2xl max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4"><h3 className="text-lg font-semibold text-[var(--text-base)]">Add Webhook</h3><button onClick={() => setShowWebhookModal(false)} className="text-[var(--text-muted)] hover:text-[var(--text-base)] focus:outline-none"><X size={18} /></button></div>
            <div className="space-y-4">
              <div><label className="block text-sm font-medium text-[var(--text-base)] mb-1">Endpoint URL <span className="text-critical">*</span></label>
                <input value={webhookUrl} onChange={e => setWebhookUrl(e.target.value)} placeholder="https://..." className="w-full px-3 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-base)] font-mono text-sm focus:outline-none focus:ring-2 focus:ring-cyan-accent/50" />
                {webhookUrl && !webhookUrl.startsWith('https://') && <p className="text-xs text-critical mt-1">URL must start with https://</p>}</div>
              <div><label className="block text-sm font-medium text-[var(--text-base)] mb-2">Events to Subscribe</label>
                <div className="space-y-3">{webhookEventGroups.map(group => (<div key={group.group}>
                  <div className="text-xs font-semibold text-[var(--text-muted)] uppercase mb-1.5">{group.group}</div>
                  <div className="flex flex-wrap gap-1.5">{group.events.map(ev => (<label key={ev} className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-[var(--bg-elevated)] text-xs text-[var(--text-base)] cursor-pointer"><input type="checkbox" checked={selectedWebhookEvents.includes(ev)} onChange={() => toggleWebhookEvent(ev)} className="rounded" />{ev.split('.')[1] || ev}</label>))}</div>
                </div>))}</div>
              </div>
              <div><label className="block text-sm font-medium text-[var(--text-base)] mb-1">Secret (optional)</label><input value={webhookSecret} onChange={e => setWebhookSecret(e.target.value)} placeholder="For HMAC-SHA256 signing" className="w-full px-3 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-base)] font-mono text-sm focus:outline-none focus:ring-2 focus:ring-cyan-accent/50" />
                {webhookSecret && <p className="text-xs text-[var(--text-muted)] mt-1">Payloads signed with <code className="text-cyan-accent">X-NC-Signature</code> header</p>}</div>
              <div className="flex gap-3">
                <button onClick={() => setShowWebhookModal(false)} className="px-4 py-2 rounded-lg bg-[var(--bg-elevated)] text-[var(--text-base)] text-sm focus:outline-none">Cancel</button>
                <button onClick={() => { setShowWebhookModal(false); addToast({ type: 'success', message: 'Webhook created successfully' }); }} disabled={!webhookUrl.startsWith('https://')} className={cn('px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-accent to-purple-accent text-white text-sm font-medium focus:outline-none', !webhookUrl.startsWith('https://') && 'opacity-40')}>Create Webhook</button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* SSO Modal */}
      {showSSOModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setShowSSOModal(false)}>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-md p-6 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4"><h3 className="text-lg font-semibold text-[var(--text-base)]">SSO / SAML Configuration</h3><button onClick={() => setShowSSOModal(false)} className="text-[var(--text-muted)] hover:text-[var(--text-base)] focus:outline-none"><X size={18} /></button></div>
            <div className="space-y-3">
              {['SSO Provider', 'Entity ID', 'ACS URL', 'Certificate'].map(f => (<div key={f}><label className="block text-sm font-medium text-[var(--text-base)] mb-1">{f}</label><input placeholder={`Enter ${f.toLowerCase()}`} className="w-full px-3 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-base)] text-sm focus:outline-none focus:ring-2 focus:ring-cyan-accent/50" /></div>))}
              <div className="p-3 rounded-lg bg-[var(--bg-elevated)] flex items-center gap-2"><Shield size={16} className="text-cyan-accent" /><span className="text-sm text-[var(--text-muted)]">SSO configuration is available on Enterprise plans.</span></div>
              <div className="flex gap-3"><button onClick={() => setShowSSOModal(false)} className="px-4 py-2 rounded-lg bg-[var(--bg-elevated)] text-[var(--text-base)] text-sm focus:outline-none">Cancel</button><button className="px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-accent to-purple-accent text-white text-sm font-medium focus:outline-none flex items-center gap-1"><ExternalLink size={14} /> Contact Sales</button></div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Delete Workspace Modal */}
      <ConfirmModal open={showDeleteWorkspace} title="Delete Workspace" message="This will permanently delete your workspace and all associated data. This action cannot be undone." requireTyping="neural-command" variant="destructive" confirmLabel="Delete Workspace" onConfirm={() => { setShowDeleteWorkspace(false); addToast({ type: 'success', message: 'Workspace deleted' }); }} onCancel={() => setShowDeleteWorkspace(false)} />

      {/* Upgrade Modal */}
      {showUpgradeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setShowUpgradeModal(false)}>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-md p-6 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] shadow-2xl max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4"><h3 className="text-lg font-semibold text-[var(--text-base)]">Upgrade to Pro</h3><button onClick={() => setShowUpgradeModal(false)} className="text-[var(--text-muted)] hover:text-[var(--text-base)] focus:outline-none"><X size={18} /></button></div>
            <div className="space-y-4">
              <div className="p-3 rounded-lg bg-[var(--bg-elevated)] space-y-2 text-sm"><div className="flex justify-between"><span className="text-[var(--text-muted)]">Pro Plan ({billingCycle})</span><span className="text-[var(--text-base)] font-medium">${billingCycle === 'annual' ? 39 : 49}/mo</span></div>
                <div className="flex justify-between"><span className="text-[var(--text-muted)]">Tax</span><span className="text-[var(--text-base)]">$0.00</span></div>
                <div className="flex justify-between border-t border-[var(--border-color)] pt-2 font-semibold"><span className="text-[var(--text-base)]">Total</span><span className="text-[var(--text-base)]">${billingCycle === 'annual' ? 39 : 49}/mo</span></div>
              </div>
              <div><label className="block text-sm text-[var(--text-base)] mb-1">Card Number</label><input placeholder="4242 4242 4242 4242" className="w-full px-3 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-base)] text-sm focus:outline-none focus:ring-2 focus:ring-cyan-accent/50" /></div>
              <div className="grid grid-cols-3 gap-3">
                <div><label className="block text-sm text-[var(--text-base)] mb-1">Expiry</label><input placeholder="MM/YY" className="w-full px-3 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-base)] text-sm focus:outline-none focus:ring-2 focus:ring-cyan-accent/50" /></div>
                <div><label className="block text-sm text-[var(--text-base)] mb-1">CVV</label><input placeholder="123" className="w-full px-3 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-base)] text-sm focus:outline-none focus:ring-2 focus:ring-cyan-accent/50" /></div>
                <div><label className="block text-sm text-[var(--text-base)] mb-1">ZIP</label><input placeholder="10001" className="w-full px-3 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-base)] text-sm focus:outline-none focus:ring-2 focus:ring-cyan-accent/50" /></div>
              </div>
              <div className="flex gap-2"><input placeholder="Promo code" className="flex-1 px-3 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-base)] text-sm focus:outline-none" /><button className="px-4 py-2 rounded-lg bg-[var(--bg-elevated)] text-[var(--text-muted)] text-sm hover:text-[var(--text-base)] focus:outline-none">Apply</button></div>
              <div className="flex gap-3"><button onClick={() => setShowUpgradeModal(false)} className="px-4 py-2 rounded-lg bg-[var(--bg-elevated)] text-[var(--text-base)] text-sm focus:outline-none">Cancel</button>
                <button onClick={() => { setShowUpgradeModal(false); addToast({ type: 'success', message: 'Subscription updated successfully' }); }} className="px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-accent to-purple-accent text-white text-sm font-medium focus:outline-none">Subscribe to Pro</button></div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

// ─── NOTIFICATIONS PAGE ────────────────────────────────
export const NotificationsPage: React.FC = () => {
  const [notifications, setNotifications] = useState(mockNotifications);
  const markAllRead = () => setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  const markRead = (id: string) => setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  const typeIcons: Record<string, string> = { deployment: '🚀', pipeline: '🔀', alert: '⚠️', system: '⚙️' };
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold text-[var(--text-base)] font-display flex items-center gap-2"><Bell size={24} className="text-cyan-accent" /> Notifications</h1><p className="text-sm text-[var(--text-muted)] mt-1">{notifications.filter(n => !n.read).length} unread</p></div>
        <button onClick={markAllRead} className="px-4 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] text-sm text-[var(--text-muted)] hover:text-[var(--text-base)] focus:outline-none">Mark all read</button>
      </div>
      <div className="space-y-2">{notifications.map(notif => (<motion.div key={notif.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} onClick={() => markRead(notif.id)}
        className={cn('p-4 rounded-xl border transition cursor-pointer focus:outline-none', !notif.read ? 'bg-[var(--bg-surface)] border-cyan-accent/20' : 'bg-[var(--bg-surface)] border-[var(--border-color)] opacity-60')}>
        <div className="flex items-start gap-3"><span className="text-lg">{typeIcons[notif.type]}</span><div className="flex-1 min-w-0"><div className="text-sm font-medium text-[var(--text-base)]">{notif.title}</div><div className="text-xs text-[var(--text-muted)] mt-0.5">{notif.message}</div><div className="text-xs text-[var(--text-muted)] mt-1 opacity-60">{new Date(notif.createdAt).toLocaleString()}</div></div>{!notif.read && <div className="w-2 h-2 rounded-full bg-cyan-accent mt-2" />}</div>
      </motion.div>))}</div>
    </div>
  );
};

// ─── PROFILE PAGE ──────────────────────────────────────
export const ProfilePage: React.FC = () => {
  const { addToast } = useToast();
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [mfaEnabled, setMfaEnabled] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || file.size > 5 * 1024 * 1024) { addToast({ type: 'error', message: 'File must be under 5MB' }); return; }
    const reader = new FileReader();
    reader.onload = () => { setPhotoUrl(reader.result as string); setShowPhotoModal(true); };
    reader.readAsDataURL(file);
  };

  const confirmPhoto = () => { setShowPhotoModal(false); addToast({ type: 'success', message: 'Profile photo updated' }); };
  const removePhoto = () => { setPhotoUrl(null); addToast({ type: 'info', message: 'Photo removed' }); };

  return (
    <div>
      <h1 className="text-2xl font-bold text-[var(--text-base)] font-display mb-6">Profile</h1>
      <div className="max-w-2xl space-y-6">
        {/* Avatar */}
        <div className="p-6 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)]">
          <div className="flex items-center gap-6">
            <div className="relative group">
              {photoUrl ? <img src={photoUrl} alt="Avatar" className="w-20 h-20 rounded-full object-cover" /> :
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-cyan-accent to-purple-accent flex items-center justify-center text-white text-2xl font-bold">SC</div>}
              <button onClick={() => fileRef.current?.click()} className="absolute inset-0 w-20 h-20 rounded-full bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center focus:outline-none"><Camera size={20} className="text-white" /></button>
              {photoUrl && <button onClick={removePhoto} className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-critical/20 text-critical flex items-center justify-center focus:outline-none"><X size={12} /></button>}
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} className="hidden" />
            </div>
            <div><h3 className="text-lg font-semibold text-[var(--text-base)]">Sarah Chen</h3><p className="text-sm text-[var(--text-muted)]">sarah@neuralcommand.dev</p>
              <button onClick={() => fileRef.current?.click()} className="mt-2 px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] text-sm text-[var(--text-muted)] hover:text-[var(--text-base)] transition focus:outline-none">Change Photo</button></div>
          </div>
        </div>

        {showPhotoModal && photoUrl && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="p-6 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] shadow-2xl">
              <h3 className="text-lg font-semibold text-[var(--text-base)] mb-4">Preview Photo</h3>
              <img src={photoUrl} alt="Preview" className="w-24 h-24 rounded-full object-cover mx-auto mb-4" />
              <div className="flex gap-3 justify-center"><button onClick={() => setShowPhotoModal(false)} className="px-4 py-2 rounded-lg bg-[var(--bg-elevated)] text-sm focus:outline-none">Cancel</button><button onClick={confirmPhoto} className="px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-accent to-purple-accent text-white text-sm font-medium focus:outline-none">Upload Photo</button></div>
            </motion.div>
          </div>
        )}

        {/* Profile fields */}
        {[
          { label: 'Full Name', value: 'Sarah Chen' },
          { label: 'Email', value: 'sarah@neuralcommand.dev' },
          { label: 'Role', value: 'Admin' },
          { label: 'Job Title', value: 'VP Engineering' },
          { label: 'Phone', value: '+1 (555) 123-4567' },
        ].map(f => (<div key={f.label} className="p-5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)]">
          <label className="block text-sm font-medium text-[var(--text-muted)] mb-2">{f.label}</label>
          <input defaultValue={f.value} className="w-full px-4 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-base)] text-sm focus:outline-none focus:ring-2 focus:ring-cyan-accent/50" />
        </div>))}

        {/* Bio */}
        <div className="p-5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)]">
          <label className="block text-sm font-medium text-[var(--text-muted)] mb-2">Bio</label>
          <textarea defaultValue="Engineering leader passionate about DevOps and developer experience." rows={3} maxLength={200} className="w-full px-4 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-base)] text-sm focus:outline-none focus:ring-2 focus:ring-cyan-accent/50" />
        </div>

        {/* 2FA */}
        <div className="p-5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)]">
          <div className="flex items-center justify-between mb-2"><h3 className="text-sm font-semibold text-[var(--text-base)]">Two-Factor Authentication</h3>
            <button onClick={() => { setMfaEnabled(!mfaEnabled); addToast({ type: 'success', message: `2FA ${!mfaEnabled ? 'enabled' : 'disabled'}` }); }}
              className={cn('px-3 py-1 rounded-lg text-xs font-medium focus:outline-none', mfaEnabled ? 'bg-success/15 text-success' : 'bg-[var(--bg-elevated)] text-[var(--text-muted)]')}>{mfaEnabled ? 'Enabled' : 'Enable'}</button></div>
          {mfaEnabled && (<div className="mt-3 space-y-3">
            {/* Mock QR code */}
            <div className="p-4 rounded-lg bg-[var(--bg-elevated)] inline-block">
              <svg viewBox="0 0 100 100" width="120" height="120">
                <rect x="5" y="5" width="25" height="25" rx="2" fill="var(--text-base)" /><rect x="8" y="8" width="19" height="19" rx="1" fill="var(--bg-elevated)" /><rect x="12" y="12" width="11" height="11" fill="var(--text-base)" />
                <rect x="70" y="5" width="25" height="25" rx="2" fill="var(--text-base)" /><rect x="73" y="8" width="19" height="19" rx="1" fill="var(--bg-elevated)" /><rect x="77" y="12" width="11" height="11" fill="var(--text-base)" />
                <rect x="5" y="70" width="25" height="25" rx="2" fill="var(--text-base)" /><rect x="8" y="73" width="19" height="19" rx="1" fill="var(--bg-elevated)" /><rect x="12" y="77" width="11" height="11" fill="var(--text-base)" />
                <rect x="35" y="5" width="5" height="5" fill="var(--text-base)" /><rect x="45" y="5" width="5" height="5" fill="var(--text-base)" /><rect x="55" y="5" width="5" height="5" fill="var(--text-base)" />
                <rect x="35" y="15" width="5" height="5" fill="var(--text-base)" /><rect x="50" y="15" width="5" height="5" fill="var(--text-base)" /><rect x="60" y="15" width="5" height="5" fill="var(--text-base)" />
                <rect x="35" y="25" width="5" height="5" fill="var(--text-base)" /><rect x="45" y="25" width="5" height="5" fill="var(--text-base)" /><rect x="55" y="25" width="10" height="5" fill="var(--text-base)" />
                <rect x="5" y="35" width="5" height="5" fill="var(--text-base)" /><rect x="15" y="35" width="10" height="5" fill="var(--text-base)" /><rect x="30" y="35" width="5" height="5" fill="var(--text-base)" />
                <rect x="40" y="35" width="20" height="5" fill="var(--text-base)" /><rect x="65" y="35" width="5" height="5" fill="var(--text-base)" /><rect x="75" y="35" width="5" height="5" fill="var(--text-base)" /><rect x="90" y="35" width="5" height="5" fill="var(--text-base)" />
                <rect x="5" y="45" width="15" height="5" fill="var(--text-base)" /><rect x="25" y="45" width="5" height="5" fill="var(--text-base)" /><rect x="35" y="45" width="10" height="5" fill="var(--text-base)" /><rect x="55" y="45" width="5" height="5" fill="var(--text-base)" /><rect x="70" y="45" width="10" height="5" fill="var(--text-base)" /><rect x="85" y="45" width="10" height="5" fill="var(--text-base)" />
                <rect x="5" y="55" width="5" height="5" fill="var(--text-base)" /><rect x="15" y="55" width="5" height="5" fill="var(--text-base)" /><rect x="30" y="55" width="15" height="5" fill="var(--text-base)" /><rect x="50" y="55" width="5" height="5" fill="var(--text-base)" /><rect x="60" y="55" width="10" height="5" fill="var(--text-base)" /><rect x="75" y="55" width="5" height="5" fill="var(--text-base)" /><rect x="85" y="55" width="5" height="5" fill="var(--text-base)" />
                <rect x="5" y="65" width="5" height="5" fill="var(--text-base)" /><rect x="20" y="65" width="10" height="5" fill="var(--text-base)" /><rect x="40" y="65" width="5" height="5" fill="var(--text-base)" /><rect x="55" y="65" width="5" height="5" fill="var(--text-base)" /><rect x="65" y="65" width="5" height="5" fill="var(--text-base)" /><rect x="80" y="65" width="5" height="5" fill="var(--text-base)" />
                <rect x="40" y="70" width="5" height="5" fill="var(--text-base)" /><rect x="50" y="70" width="5" height="5" fill="var(--text-base)" /><rect x="60" y="70" width="5" height="5" fill="var(--text-base)" /><rect x="75" y="70" width="5" height="5" fill="var(--text-base)" /><rect x="85" y="70" width="10" height="5" fill="var(--text-base)" />
                <rect x="35" y="80" width="10" height="5" fill="var(--text-base)" /><rect x="55" y="80" width="5" height="5" fill="var(--text-base)" /><rect x="65" y="80" width="5" height="5" fill="var(--text-base)" /><rect x="80" y="80" width="5" height="5" fill="var(--text-base)" /><rect x="90" y="80" width="5" height="5" fill="var(--text-base)" />
                <rect x="35" y="90" width="5" height="5" fill="var(--text-base)" /><rect x="45" y="90" width="5" height="5" fill="var(--text-base)" /><rect x="55" y="90" width="10" height="5" fill="var(--text-base)" /><rect x="70" y="90" width="10" height="5" fill="var(--text-base)" /><rect x="85" y="90" width="10" height="5" fill="var(--text-base)" />
              </svg>
            </div>
            <p className="text-xs text-[var(--text-muted)] mb-2">Scan with your authenticator app. Save these recovery codes:</p>
            <div className="grid grid-cols-2 gap-1 font-mono text-xs text-[var(--text-base)]">{['a1b2-c3d4', 'e5f6-g7h8', 'i9j0-k1l2', 'm3n4-o5p6', 'q7r8-s9t0', 'u1v2-w3x4'].map(c => <div key={c} className="p-1.5 rounded bg-[var(--bg-elevated)]">{c}</div>)}</div>
          </div>)}
        </div>

        {/* Sessions */}
        <div className="p-5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)]">
          <h3 className="text-sm font-semibold text-[var(--text-base)] mb-3">Active Sessions</h3>
          <div className="space-y-3">
            {[
              { device: 'Chrome on macOS', ip: '192.168.1.1', location: 'New York, US', lastSeen: 'Now', current: true },
              { device: 'Safari on iPhone', ip: '10.0.0.5', location: 'New York, US', lastSeen: '2h ago', current: false },
              { device: 'Firefox on Windows', ip: '172.16.0.22', location: 'London, UK', lastSeen: '1d ago', current: false },
            ].map(s => (<div key={s.device} className="flex items-center justify-between p-3 rounded-lg bg-[var(--bg-elevated)]">
              <div><div className="text-sm text-[var(--text-base)]">{s.device} {s.current && <span className="text-xs text-success ml-1">(Current)</span>}</div><div className="text-xs text-[var(--text-muted)]">{s.ip} · {s.location} · {s.lastSeen}</div></div>
              {!s.current && <button className="text-xs text-critical hover:underline focus:outline-none">Revoke</button>}
            </div>))}
          </div>
        </div>

        <button onClick={() => addToast({ type: 'success', message: 'Profile saved' })} className="px-6 py-2 rounded-lg bg-gradient-to-r from-cyan-accent to-purple-accent text-white font-medium text-sm focus:outline-none">Save Changes</button>
      </div>
    </div>
  );
};
