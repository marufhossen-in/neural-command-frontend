import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { MarketingNav, MarketingFooter } from '@/components/layout/MarketingLayout';
import { PageHero } from '@/components/shared';
import { Rocket, GitBranch, Brain, Server, Shield, Activity, Users, ArrowRight, Check } from 'lucide-react';

const categories = ['All', 'Deployments', 'Pipelines', 'Infrastructure', 'AI & Insights', 'Security', 'Monitoring'];

const features = [
  { icon: Rocket, title: 'Zero-Downtime Deployments', description: 'Rolling updates with automatic health checks and instant rollback capabilities. Deploy with confidence to any environment.', category: 'Deployments' },
  { icon: Rocket, title: 'Multi-Environment Support', description: 'Manage dev, staging, and production environments with distinct configurations and promotion workflows.', category: 'Deployments' },
  { icon: Rocket, title: 'Deployment Timeline', description: 'Visual timeline of every deployment with commit details, author, duration, and status tracking.', category: 'Deployments' },
  { icon: GitBranch, title: 'Visual Pipeline Builder', description: 'Drag-and-drop pipeline creation with parallel stages, conditional gates, and approval workflows.', category: 'Pipelines' },
  { icon: GitBranch, title: 'Real-time Pipeline Monitoring', description: 'Watch your pipelines execute in real-time with live logs, stage timing, and instant failure alerts.', category: 'Pipelines' },
  { icon: GitBranch, title: 'YAML Configuration', description: 'Full YAML support with syntax highlighting, validation, and IntelliSense for advanced users.', category: 'Pipelines' },
  { icon: Server, title: 'Multi-Cluster Management', description: 'Monitor and manage Kubernetes clusters across regions from a single unified dashboard.', category: 'Infrastructure' },
  { icon: Server, title: 'Resource Optimization', description: 'AI-driven resource right-sizing recommendations to reduce costs without sacrificing performance.', category: 'Infrastructure' },
  { icon: Server, title: 'Node Health Monitoring', description: 'Per-node metrics for CPU, memory, disk, and pod count with configurable alerting thresholds.', category: 'Infrastructure' },
  { icon: Brain, title: 'Anomaly Detection', description: 'ML-powered anomaly detection that identifies unusual patterns before they become incidents.', category: 'AI & Insights' },
  { icon: Brain, title: 'Root Cause Analysis', description: 'Automatic correlation of events across services to identify the root cause of issues.', category: 'AI & Insights' },
  { icon: Brain, title: 'Predictive Scaling', description: 'AI predictions for traffic patterns and resource needs, enabling proactive scaling decisions.', category: 'AI & Insights' },
  { icon: Shield, title: 'Secrets Vault', description: 'Encrypted environment variable management with automatic rotation policies and access auditing.', category: 'Security' },
  { icon: Shield, title: 'RBAC & Permissions', description: 'Fine-grained role-based access control for teams with custom permission sets.', category: 'Security' },
  { icon: Activity, title: 'Distributed Tracing', description: 'End-to-end request tracing across microservices with latency analysis and bottleneck detection.', category: 'Monitoring' },
  { icon: Activity, title: 'Intelligent Alerting', description: 'Context-aware alert rules that reduce noise and surface actionable incidents.', category: 'Monitoring' },
  { icon: Activity, title: 'Log Aggregation', description: 'Centralized log management with powerful search, filtering, and pattern recognition.', category: 'Monitoring' },
  { icon: Users, title: 'Team Collaboration', description: 'Built-in team management with activity feeds, shared views, and deployment approvals.', category: 'Deployments' },
];

const comparisonData = [
  { feature: 'AI-Powered Insights', manual: false, nc: true },
  { feature: 'Zero-Downtime Deploys', manual: false, nc: true },
  { feature: 'Pipeline Automation', manual: false, nc: true },
  { feature: 'Real-time Monitoring', manual: true, nc: true },
  { feature: 'Anomaly Detection', manual: false, nc: true },
  { feature: 'Secrets Management', manual: true, nc: true },
  { feature: 'Multi-Cluster Support', manual: false, nc: true },
  { feature: 'Command Bar (⌘K)', manual: false, nc: true },
  { feature: 'Infrastructure as Code', manual: true, nc: true },
  { feature: 'Team Collaboration', manual: true, nc: true },
];

const FeaturesPage: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState('All');
  const filtered = activeCategory === 'All' ? features : features.filter(f => f.category === activeCategory);

  return (
    <>
      <MarketingNav />
      <PageHero title="Features" subtitle="Everything you need for intelligent DevOps — from deployment to monitoring." />
      <div className="max-w-6xl mx-auto px-6 py-12">
        {/* Category tabs */}
        <div className="flex flex-wrap gap-2 mb-10">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                activeCategory === cat
                  ? 'bg-cyan-accent/15 text-cyan-accent border border-cyan-accent/30'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-base)] border border-transparent'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Feature cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-20">
          {filtered.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="p-6 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] hover:border-cyan-accent/30 transition-all group"
            >
              <div className="p-3 rounded-xl bg-[var(--bg-elevated)] w-fit mb-4 text-cyan-accent">
                <feature.icon size={22} />
              </div>
              <h3 className="text-base font-semibold text-[var(--text-base)] mb-2">{feature.title}</h3>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">{feature.description}</p>
              <span className="inline-block mt-3 text-xs text-[var(--text-muted)] bg-[var(--bg-elevated)] px-2 py-1 rounded">{feature.category}</span>
            </motion.div>
          ))}
        </div>

        {/* Comparison table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-20"
        >
          <h2 className="text-2xl font-bold text-[var(--text-base)] text-center mb-8 font-display">
            Neural Command vs Manual DevOps
          </h2>
          <div className="max-w-2xl mx-auto rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] overflow-hidden">
            <div className="grid grid-cols-3 gap-4 p-4 border-b border-[var(--border-color)] bg-[var(--bg-elevated)] font-semibold text-sm text-[var(--text-base)]">
              <span>Feature</span>
              <span className="text-center">Manual</span>
              <span className="text-center text-cyan-accent">Neural Command</span>
            </div>
            {comparisonData.map(row => (
              <div key={row.feature} className="grid grid-cols-3 gap-4 p-4 border-b border-[var(--border-color)] last:border-0 text-sm">
                <span className="text-[var(--text-base)]">{row.feature}</span>
                <span className="text-center">{row.manual ? <Check size={16} className="text-success mx-auto" /> : <span className="text-[var(--text-muted)]">✗</span>}</span>
                <span className="text-center"><Check size={16} className="text-cyan-accent mx-auto" /></span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* CTA */}
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-[var(--text-base)] mb-4">Ready to get started?</h2>
          <Link to="/signup" className="inline-flex items-center gap-2 px-8 py-3 rounded-xl bg-gradient-to-r from-cyan-accent to-purple-accent text-white font-semibold hover:opacity-90 transition">
            Start Free Trial <ArrowRight size={18} />
          </Link>
        </div>
      </div>
      <MarketingFooter />
    </>
  );
};

export default FeaturesPage;
