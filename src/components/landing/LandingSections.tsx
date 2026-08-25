import React, { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Rocket, GitBranch, Brain, Shield, Activity, Server, Zap, ArrowRight, ChevronLeft, ChevronRight, Check, Star
} from 'lucide-react';
import { metricsData, testimonials, pricingPlans } from '@/lib/mockData';
import type { BillingCycle } from '@/types';

// ─── Metrics Bar ───────────────────────────────────────
export const MetricsBar: React.FC = () => {
  const [counts, setCounts] = useState({ deploys: 0, uptime: 0, pipelines: 0, response: 0 });
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          const duration = 2000;
          const start = Date.now();
          const animate = () => {
            const elapsed = Date.now() - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCounts({
              deploys: Math.round(metricsData.deploysPerDay * eased),
              uptime: Math.round(metricsData.uptime * 100 * eased) / 100,
              pipelines: Math.round(metricsData.activePipelines * eased),
              response: Math.round(metricsData.responseTime * eased),
            });
            if (progress < 1) requestAnimationFrame(animate);
          };
          animate();
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const items = [
    { label: 'Deploys / Day', value: counts.deploys.toLocaleString(), suffix: '' },
    { label: 'Uptime', value: counts.uptime.toFixed(2), suffix: '%' },
    { label: 'Active Pipelines', value: counts.pipelines.toLocaleString(), suffix: '' },
    { label: 'Avg Response', value: counts.response, suffix: 'ms' },
  ];

  return (
    <div ref={ref} className="py-16 px-6 border-y border-[var(--border-color)] bg-[var(--bg-surface)]/50">
      <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
        {items.map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="text-center"
          >
            <div className="text-3xl md:text-4xl font-bold text-[var(--text-base)] font-display">
              {item.value}<span className="text-cyan-accent text-xl">{item.suffix}</span>
            </div>
            <div className="text-sm text-[var(--text-muted)] mt-1">{item.label}</div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

// ─── Features Grid ─────────────────────────────────────
const features = [
  { icon: Rocket, title: 'Smart Deployments', description: 'Zero-downtime deployments with automatic rollback. AI predicts failure before it happens.', color: 'text-cyan-accent' },
  { icon: GitBranch, title: 'Pipeline Automation', description: 'Visual pipeline builder with parallel stages, conditional gates, and real-time monitoring.', color: 'text-purple-accent' },
  { icon: Brain, title: 'AI-Powered Insights', description: 'Anomaly detection, root cause analysis, and proactive recommendations powered by ML models.', color: 'text-cyan-accent' },
  { icon: Server, title: 'Infrastructure as Code', description: 'Manage clusters, nodes, and resources with a unified control plane across any cloud.', color: 'text-purple-accent' },
  { icon: Shield, title: 'Secrets Management', description: 'Encrypted vault for environment variables with automatic rotation and access auditing.', color: 'text-cyan-accent' },
  { icon: Activity, title: 'Real-time Monitoring', description: 'Live metrics, distributed tracing, and intelligent alerting with zero configuration.', color: 'text-purple-accent' },
];

export const FeaturesGrid: React.FC = () => (
  <section className="py-24 px-6">
    <div className="max-w-6xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-center mb-16"
      >
        <h2 className="text-3xl md:text-4xl font-bold text-[var(--text-base)] mb-4 font-display">
          Everything you need for <span className="gradient-text">modern DevOps</span>
        </h2>
        <p className="text-lg text-[var(--text-muted)] max-w-2xl mx-auto">
          A unified platform that combines deployment automation, pipeline orchestration, infrastructure management, and AI-driven insights.
        </p>
      </motion.div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((feature, i) => (
          <motion.div
            key={feature.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="group p-6 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] hover:border-cyan-accent/30 transition-all hover:shadow-lg hover:shadow-cyan-accent/5"
          >
            <div className={`p-3 rounded-xl bg-[var(--bg-elevated)] w-fit mb-4 ${feature.color}`}>
              <feature.icon size={24} />
            </div>
            <h3 className="text-lg font-semibold text-[var(--text-base)] mb-2">{feature.title}</h3>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">{feature.description}</p>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

// ─── Testimonials Carousel ─────────────────────────────
export const TestimonialsCarousel: React.FC = () => {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setActive(p => (p + 1) % testimonials.length), 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="py-24 px-6 bg-[var(--bg-surface)]/50 border-y border-[var(--border-color)]">
      <div className="max-w-4xl mx-auto">
        <motion.h2
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-3xl font-bold text-center text-[var(--text-base)] mb-12 font-display"
        >
          Trusted by engineering teams
        </motion.h2>

        <div className="relative">
          <motion.div
            key={active}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            className="text-center px-8"
          >
            <div className="text-4xl mb-6">{testimonials[active].avatar}</div>
            <blockquote className="text-xl md:text-2xl text-[var(--text-base)] font-medium leading-relaxed mb-8">
              "{testimonials[active].quote}"
            </blockquote>
            <div>
              <div className="font-semibold text-[var(--text-base)]">{testimonials[active].name}</div>
              <div className="text-sm text-[var(--text-muted)]">{testimonials[active].role}</div>
            </div>
          </motion.div>

          <div className="flex items-center justify-center gap-4 mt-8">
            <button onClick={() => setActive(p => (p - 1 + testimonials.length) % testimonials.length)} className="p-2 rounded-lg hover:bg-[var(--bg-elevated)] text-[var(--text-muted)] transition">
              <ChevronLeft size={20} />
            </button>
            <div className="flex gap-2">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActive(i)}
                  className={`w-2 h-2 rounded-full transition-all ${i === active ? 'bg-cyan-accent w-6' : 'bg-[var(--text-muted)]/30'}`}
                />
              ))}
            </div>
            <button onClick={() => setActive(p => (p + 1) % testimonials.length)} className="p-2 rounded-lg hover:bg-[var(--bg-elevated)] text-[var(--text-muted)] transition">
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

// ─── Pricing Teaser ────────────────────────────────────
export const PricingTeaser: React.FC<{ billingCycle: BillingCycle; onBillingChange: (v: BillingCycle) => void }> = ({ billingCycle, onBillingChange }) => (
  <section className="py-24 px-6">
    <div className="max-w-6xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-center mb-12"
      >
        <h2 className="text-3xl md:text-4xl font-bold text-[var(--text-base)] mb-4 font-display">
          Simple, transparent <span className="gradient-text">pricing</span>
        </h2>
        <p className="text-lg text-[var(--text-muted)]">Start free. Scale as you grow.</p>

        <div className="flex items-center justify-center gap-3 mt-8">
          <span className={billingCycle === 'monthly' ? 'text-[var(--text-base)] font-medium' : 'text-[var(--text-muted)]'}>Monthly</span>
          <button
            onClick={() => onBillingChange(billingCycle === 'monthly' ? 'annual' : 'monthly')}
            className={`relative w-12 h-6 rounded-full transition-colors ${billingCycle === 'annual' ? 'bg-cyan-accent' : 'bg-[var(--bg-elevated)]'}`}
          >
            <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${billingCycle === 'annual' ? 'translate-x-7' : 'translate-x-1'}`} />
          </button>
          <span className={billingCycle === 'annual' ? 'text-[var(--text-base)] font-medium' : 'text-[var(--text-muted)]'}>
            Annual <span className="text-success text-sm">Save 20%</span>
          </span>
        </div>
      </motion.div>

      <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
        {pricingPlans.map((plan, i) => (
          <motion.div
            key={plan.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className={`relative p-8 rounded-2xl border transition-all ${
              plan.highlighted
                ? 'bg-[var(--bg-surface)] border-cyan-accent/40 shadow-lg shadow-cyan-accent/10 scale-105'
                : 'bg-[var(--bg-surface)] border-[var(--border-color)]'
            }`}
          >
            {plan.highlighted && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-gradient-to-r from-cyan-accent to-purple-accent text-white text-xs font-semibold">
                Most Popular
              </div>
            )}
            <h3 className="text-xl font-bold text-[var(--text-base)] mb-2">{plan.name}</h3>
            <div className="flex items-baseline gap-1 mb-1">
              <span className="text-4xl font-bold text-[var(--text-base)]">
                ${billingCycle === 'annual' ? plan.annualPrice : plan.price}
              </span>
              {plan.price > 0 && <span className="text-[var(--text-muted)]">/mo</span>}
            </div>
            {billingCycle === 'annual' && plan.price > 0 && (
              <p className="text-sm text-success mb-4">Billed annually</p>
            )}
            <ul className="space-y-3 my-6">
              {plan.features.map(f => (
                <li key={f} className="flex items-start gap-2 text-sm text-[var(--text-muted)]">
                  <Check size={16} className="text-success mt-0.5 flex-shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <Link
              to={`/signup?plan=${plan.id}`}
              className={`block w-full text-center py-2.5 rounded-lg font-medium text-sm transition ${
                plan.highlighted
                  ? 'bg-gradient-to-r from-cyan-accent to-purple-accent text-white hover:opacity-90'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-base)] hover:bg-[var(--bg-primary)]'
              }`}
            >
              {plan.cta}
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

// ─── CTA Section ───────────────────────────────────────
export const CTASection: React.FC = () => (
  <section className="py-24 px-6 relative overflow-hidden">
    <div className="absolute inset-0" style={{
      background: 'radial-gradient(ellipse at 50% 50%, rgba(6,182,212,0.1) 0%, transparent 60%)'
    }} />
    <div className="relative max-w-3xl mx-auto text-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        <h2 className="text-3xl md:text-5xl font-bold text-[var(--text-base)] mb-6 font-display">
          Ready to transform your DevOps?
        </h2>
        <p className="text-lg text-[var(--text-muted)] mb-10 max-w-xl mx-auto">
          Join thousands of engineering teams already using Neural Command to ship faster, safer, and smarter.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/signup"
            className="group flex items-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-cyan-accent to-purple-accent text-white font-semibold text-lg hover:opacity-90 transition-all shadow-lg shadow-cyan-accent/25"
          >
            Get Started Free
            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link to="/features" className="px-8 py-4 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-base)] font-medium text-lg transition">
            Learn More →
          </Link>
        </div>
        <p className="text-sm text-[var(--text-muted)] mt-6">No credit card required · Free plan available · Setup in 5 minutes</p>
      </motion.div>
    </div>
  </section>
);

// ─── Pipeline Demo (simplified) ─────────────────────────
export const PipelineDemo: React.FC = () => {
  const stages = ['Lint', 'Test', 'Build', 'Deploy', 'Verify'];
  const statuses = ['success', 'success', 'success', 'running', 'pending'];

  return (
    <section className="py-24 px-6 bg-[var(--bg-surface)]/50 border-y border-[var(--border-color)]">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-[var(--text-base)] mb-4 font-display">
            Visualize every <span className="gradient-text">pipeline stage</span>
          </h2>
          <p className="text-lg text-[var(--text-muted)]">Track progress in real-time with intuitive stage visualization.</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-color)]"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <GitBranch size={18} className="text-cyan-accent" />
              <span className="font-semibold text-[var(--text-base)]">api-gateway-ci-cd</span>
            </div>
            <span className="text-sm text-[var(--text-muted)]">main · a1b2c3d</span>
          </div>
          <div className="flex items-center gap-2">
            {stages.map((stage, i) => (
              <React.Fragment key={stage}>
                <div className={`flex items-center gap-2 px-4 py-2 rounded-lg border ${
                  statuses[i] === 'success' ? 'bg-success/10 border-success/30 text-success' :
                  statuses[i] === 'running' ? 'bg-cyan-accent/10 border-cyan-accent/30 text-cyan-accent' :
                  'bg-[var(--bg-elevated)] border-[var(--border-color)] text-[var(--text-muted)]'
                }`}>
                  <span className="text-sm font-medium">{stage}</span>
                  {statuses[i] === 'success' && <Check size={14} />}
                  {statuses[i] === 'running' && <Zap size={14} className="animate-pulse" />}
                </div>
                {i < stages.length - 1 && (
                  <div className={`w-8 h-0.5 ${
                    statuses[i] === 'success' ? 'bg-success/40' : 'bg-[var(--border-color)]'
                  }`} />
                )}
              </React.Fragment>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

// ─── AI Insights Preview ───────────────────────────────
export const AIInsightsPreview: React.FC = () => {
  const insights = [
    { icon: Brain, title: 'Anomaly Detected', desc: 'Unusual CPU spike on prod cluster. AI predicts 87% chance of memory leak.', severity: 'critical' },
    { icon: Star, title: 'Optimization Found', desc: 'Frontend build can be reduced from 8m to 3m with layer caching.', severity: 'success' },
    { icon: Shield, title: 'Security Alert', desc: 'Staging secrets are 45 days old. Rotation recommended within 7 days.', severity: 'warning' },
  ];

  return (
    <section className="py-24 px-6">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-[var(--text-base)] mb-4 font-display">
            AI that works <span className="gradient-text">for you</span>
          </h2>
          <p className="text-lg text-[var(--text-muted)] max-w-2xl mx-auto">
            Neural Command's AI continuously monitors your infrastructure, catches issues before they become incidents, and suggests optimizations.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6">
          {insights.map((insight, i) => (
            <motion.div
              key={insight.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="group p-6 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] hover:border-cyan-accent/30 transition-all"
            >
              <div className={`p-2 rounded-lg w-fit mb-4 ${
                insight.severity === 'critical' ? 'bg-critical/10 text-critical' :
                insight.severity === 'warning' ? 'bg-warning/10 text-warning' :
                'bg-success/10 text-success'
              }`}>
                <insight.icon size={20} />
              </div>
              <h3 className="text-lg font-semibold text-[var(--text-base)] mb-2">{insight.title}</h3>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">{insight.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
