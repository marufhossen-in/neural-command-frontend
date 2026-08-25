import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MarketingNav, MarketingFooter } from '@/components/layout/MarketingLayout';
import { PageHero } from '@/components/shared';
import { ArrowRight, Heart, Globe, Zap, Shield } from 'lucide-react';

const team = [
  { name: 'Alex Rivera', role: 'CEO & Co-founder', avatar: '👨‍💼', bio: 'Former VP Engineering at ScaleUp. 15+ years in DevOps and cloud infrastructure.' },
  { name: 'Dr. Priya Sharma', role: 'CTO & Co-founder', avatar: '👩‍🔬', bio: 'PhD in Machine Learning. Led AI research at top tech companies.' },
  { name: 'Jordan Chen', role: 'Head of Product', avatar: '🧑‍💻', bio: 'Product leader with deep expertise in developer tools and platform engineering.' },
  { name: 'Maya Johnson', role: 'Head of Engineering', avatar: '👩‍💻', bio: 'Built and scaled distributed systems serving millions of users.' },
  { name: 'Sam Patel', role: 'Head of Design', avatar: '🎨', bio: 'Award-winning designer passionate about developer experience.' },
  { name: 'Chris Wong', role: 'Head of Security', avatar: '🔐', bio: 'Cybersecurity veteran with experience securing Fortune 500 infrastructure.' },
];

const milestones = [
  { year: '2023', title: 'Founded', desc: 'Neural Command founded with a vision to bring AI to DevOps.' },
  { year: '2023', title: 'Seed Funding', desc: 'Raised $4.2M seed round led by top-tier VCs.' },
  { year: '2024', title: 'Public Beta', desc: 'Launched public beta with 1,000+ early adopters.' },
  { year: '2024', title: 'Series A', desc: 'Raised $18M Series A. Team grew to 25 people.' },
  { year: '2025', title: 'GA Launch', desc: 'General availability launch with enterprise customers.' },
  { year: '2025', title: 'Global Scale', desc: 'Serving 10,000+ teams across 40 countries.' },
];

const values = [
  { icon: Zap, title: 'Speed', desc: 'Ship faster without sacrificing reliability.' },
  { icon: Shield, title: 'Security', desc: 'Security-first approach in everything we build.' },
  { icon: Heart, title: 'Empathy', desc: 'Deep understanding of developer pain points.' },
  { icon: Globe, title: 'Open', desc: 'Open standards, transparent pricing, no lock-in.' },
];

const AboutPage: React.FC = () => (
  <>
    <MarketingNav />
    <PageHero title="About Neural Command" subtitle="We're on a mission to make DevOps intelligent, reliable, and accessible for every engineering team." />

    <div className="max-w-6xl mx-auto px-6">
      {/* Mission */}
      <section className="py-20">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-[var(--text-base)] mb-6 font-display">Our Mission</h2>
          <p className="text-lg text-[var(--text-muted)] leading-relaxed">
            The gap between software development and operations continues to grow. Teams spend more time managing infrastructure than building products. 
            Neural Command bridges this gap with AI that understands your systems, predicts problems, and automates the mundane — so engineers can focus on what matters.
          </p>
        </motion.div>
      </section>

      {/* Values */}
      <section className="py-16 border-y border-[var(--border-color)]">
        <h2 className="text-2xl font-bold text-[var(--text-base)] text-center mb-12 font-display">Our Values</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {values.map((v, i) => (
            <motion.div key={v.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className="text-center p-6 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)]">
              <div className="w-12 h-12 rounded-xl bg-cyan-accent/10 flex items-center justify-center mx-auto mb-4 text-cyan-accent">
                <v.icon size={24} />
              </div>
              <h3 className="text-base font-semibold text-[var(--text-base)] mb-2">{v.title}</h3>
              <p className="text-sm text-[var(--text-muted)]">{v.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Team */}
      <section className="py-20">
        <h2 className="text-2xl font-bold text-[var(--text-base)] text-center mb-12 font-display">Leadership Team</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {team.map((member, i) => (
            <motion.div key={member.name} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className="p-6 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] text-center">
              <div className="text-4xl mb-4">{member.avatar}</div>
              <h3 className="text-base font-semibold text-[var(--text-base)]">{member.name}</h3>
              <p className="text-sm text-cyan-accent font-medium mb-2">{member.role}</p>
              <p className="text-sm text-[var(--text-muted)]">{member.bio}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Timeline */}
      <section className="py-20 border-t border-[var(--border-color)]">
        <h2 className="text-2xl font-bold text-[var(--text-base)] text-center mb-12 font-display">Our Journey</h2>
        <div className="max-w-2xl mx-auto">
          {milestones.map((m, i) => (
            <motion.div key={m.year + m.title} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className="flex gap-6 mb-8 last:mb-0">
              <div className="flex flex-col items-center">
                <div className="w-3 h-3 rounded-full bg-cyan-accent flex-shrink-0" />
                {i < milestones.length - 1 && <div className="w-px flex-1 bg-[var(--border-color)]" />}
              </div>
              <div className="pb-8">
                <span className="text-sm font-semibold text-cyan-accent">{m.year}</span>
                <h3 className="text-base font-semibold text-[var(--text-base)]">{m.title}</h3>
                <p className="text-sm text-[var(--text-muted)] mt-1">{m.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <div className="text-center py-16">
        <h2 className="text-2xl font-bold text-[var(--text-base)] mb-4">Join us on our mission</h2>
        <p className="text-[var(--text-muted)] mb-6">We're always looking for talented people who share our passion.</p>
        <div className="flex gap-4 justify-center">
          <Link to="/signup" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-accent to-purple-accent text-white font-semibold hover:opacity-90 transition">
            Get Started <ArrowRight size={18} />
          </Link>
          <a href="#" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-base)] font-medium hover:bg-[var(--bg-surface)] transition">
            View Careers
          </a>
        </div>
      </div>
    </div>
    <MarketingFooter />
  </>
);

export default AboutPage;
