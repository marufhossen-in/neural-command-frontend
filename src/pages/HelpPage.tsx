import React, { useState } from 'react';

import { motion } from 'framer-motion';
import { MarketingNav, MarketingFooter } from '@/components/layout/MarketingLayout';
import { PageHero } from '@/components/shared';
import { Search, Book, Rocket, CreditCard, Server, Brain, ArrowRight, ExternalLink } from 'lucide-react';
import { helpArticles } from '@/lib/mockData';

const categories = [
  { icon: Book, name: 'Getting Started', desc: 'Setup guides and quickstarts', color: 'text-cyan-accent' },
  { icon: Rocket, name: 'Deployments', desc: 'Deployment guides and troubleshooting', color: 'text-purple-accent' },
  { icon: CreditCard, name: 'Billing', desc: 'Plans, invoices, and payments', color: 'text-success' },
  { icon: Server, name: 'Infrastructure', desc: 'Cluster setup and management', color: 'text-warning' },
  { icon: Brain, name: 'AI Insights', desc: 'Understanding AI features', color: 'text-cyan-accent' },
];

const HelpPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const filtered = helpArticles.filter(a => {
    const matchSearch = !search || a.title.toLowerCase().includes(search.toLowerCase()) || a.content.toLowerCase().includes(search.toLowerCase());
    const matchCat = !activeCategory || a.category === activeCategory;
    return matchSearch && matchCat;
  });

  return (
    <>
      <MarketingNav />
      <PageHero title="Help Center" subtitle="Find answers to common questions and get the support you need." />

      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Search */}
        <div className="relative mb-12">
          <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search articles..."
            className="w-full pl-12 pr-4 py-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] text-[var(--text-base)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-cyan-accent/50 focus:ring-1 focus:ring-cyan-accent/30 transition text-base"
          />
        </div>

        {/* Categories */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-12">
          {categories.map(cat => (
            <button
              key={cat.name}
              onClick={() => setActiveCategory(activeCategory === cat.name ? null : cat.name)}
              className={`p-4 rounded-xl border text-center transition ${
                activeCategory === cat.name
                  ? 'bg-cyan-accent/10 border-cyan-accent/30'
                  : 'bg-[var(--bg-surface)] border-[var(--border-color)] hover:border-cyan-accent/20'
              }`}
            >
              <cat.icon size={24} className={`mx-auto mb-2 ${cat.color}`} />
              <div className="text-xs font-semibold text-[var(--text-base)]">{cat.name}</div>
            </button>
          ))}
        </div>

        {/* Articles */}
        <div className="space-y-3 mb-16">
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-[var(--text-muted)]">No articles found. Try a different search term.</div>
          ) : (
            filtered.map(article => (
              <motion.div
                key={article.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] hover:border-cyan-accent/20 transition cursor-pointer"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-base font-semibold text-[var(--text-base)] mb-1">{article.title}</h3>
                    <p className="text-sm text-[var(--text-muted)]">{article.content}</p>
                    <span className="inline-block mt-2 text-xs text-[var(--text-muted)] bg-[var(--bg-elevated)] px-2 py-1 rounded">{article.category}</span>
                  </div>
                  <ArrowRight size={16} className="text-[var(--text-muted)] flex-shrink-0 mt-1" />
                </div>
              </motion.div>
            ))
          )}
        </div>

        {/* Support CTA */}
        <div className="text-center py-12 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-color)]">
          <h3 className="text-xl font-bold text-[var(--text-base)] mb-2">Still need help?</h3>
          <p className="text-[var(--text-muted)] mb-6">Our support team is here to assist you.</p>
          <div className="flex gap-4 justify-center">
            <button className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-cyan-accent to-purple-accent text-white font-medium text-sm hover:opacity-90 transition">
              Contact Support
            </button>
            <a href="#" className="px-6 py-2.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-base)] font-medium text-sm hover:bg-[var(--bg-primary)] transition inline-flex items-center gap-2">
              Status Page <ExternalLink size={14} />
            </a>
          </div>
        </div>
      </div>
      <MarketingFooter />
    </>
  );
};

export default HelpPage;
