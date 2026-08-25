import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MarketingNav, MarketingFooter } from '@/components/layout/MarketingLayout';
import { PageHero } from '@/components/shared';
import { Check, ArrowRight, HelpCircle } from 'lucide-react';
import { pricingPlans } from '@/lib/mockData';
import type { BillingCycle } from '@/types';

const faqs = [
  { q: 'Can I switch plans anytime?', a: 'Yes! You can upgrade or downgrade your plan at any time. Changes take effect immediately and billing is prorated.' },
  { q: 'Is there a free trial?', a: 'The Free plan is free forever with generous limits. Pro and Enterprise plans come with a 14-day free trial.' },
  { q: 'What happens if I exceed my plan limits?', a: 'We will notify you before you hit limits. You can upgrade seamlessly or optimize your usage with our AI recommendations.' },
  { q: 'Do you offer discounts for startups?', a: 'Yes! We offer special pricing for qualifying startups. Contact our sales team for details.' },
  { q: 'Is my data secure?', a: 'Absolutely. All data is encrypted at rest and in transit. We are SOC 2 Type II compliant and undergo regular security audits.' },
  { q: 'Can I self-host Neural Command?', a: 'Enterprise plan includes an on-premise deployment option with full air-gapped support.' },
];

const PricingPage: React.FC = () => {
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [selectedPlan, setSelectedPlan] = useState('pro');
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <>
      <MarketingNav />
      <PageHero title="Simple, Transparent Pricing" subtitle="Start free. Scale as your team grows. No hidden fees." />

      <div className="max-w-6xl mx-auto px-6 py-12">
        {/* Billing toggle */}
        <div className="flex items-center justify-center gap-3 mb-12">
          <span className={billingCycle === 'monthly' ? 'text-[var(--text-base)] font-medium' : 'text-[var(--text-muted)]'}>Monthly</span>
          <button
            onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'annual' : 'monthly')}
            className={`relative w-12 h-6 rounded-full transition-colors ${billingCycle === 'annual' ? 'bg-cyan-accent' : 'bg-[var(--bg-elevated)]'}`}
          >
            <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${billingCycle === 'annual' ? 'translate-x-7' : 'translate-x-1'}`} />
          </button>
          <span className={billingCycle === 'annual' ? 'text-[var(--text-base)] font-medium' : 'text-[var(--text-muted)]'}>
            Annual <span className="text-success text-sm font-medium">Save 20%</span>
          </span>
        </div>

        {/* Plan cards */}
        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto mb-20">
          {pricingPlans.map((plan, i) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              onClick={() => setSelectedPlan(plan.id)}
              className={`relative p-8 rounded-2xl border cursor-pointer transition-all ${
                plan.id === selectedPlan
                  ? 'bg-[var(--bg-surface)] border-cyan-accent/50 shadow-lg shadow-cyan-accent/10'
                  : plan.highlighted
                    ? 'bg-[var(--bg-surface)] border-cyan-accent/30'
                    : 'bg-[var(--bg-surface)] border-[var(--border-color)] hover:border-cyan-accent/20'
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
                <p className="text-sm text-success mb-4">Billed annually (${(billingCycle === 'annual' ? plan.annualPrice : plan.price) * 12}/yr)</p>
              )}
              <ul className="space-y-3 my-6">
                {plan.features.map(f => (
                  <li key={f} className="flex items-start gap-2 text-sm text-[var(--text-muted)]">
                    <Check size={16} className="text-success mt-0.5 flex-shrink-0" />{f}
                  </li>
                ))}
              </ul>
              <Link
                to={`/signup?plan=${plan.id}&cycle=${billingCycle}`}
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

        {/* FAQ */}
        <div className="max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold text-[var(--text-base)] text-center mb-8 font-display">Frequently Asked Questions</h2>
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <div key={i} className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between p-4 text-left"
                >
                  <span className="text-sm font-medium text-[var(--text-base)] flex items-center gap-2">
                    <HelpCircle size={16} className="text-cyan-accent flex-shrink-0" />
                    {faq.q}
                  </span>
                  <span className={`text-[var(--text-muted)] transition-transform ${openFaq === i ? 'rotate-45' : ''}`}>+</span>
                </button>
                {openFaq === i && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: 'auto' }}
                    className="px-4 pb-4 text-sm text-[var(--text-muted)] leading-relaxed"
                  >
                    {faq.a}
                  </motion.div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center py-16">
          <h2 className="text-2xl font-bold text-[var(--text-base)] mb-4">Ready to start?</h2>
          <p className="text-[var(--text-muted)] mb-6">Join thousands of teams using Neural Command</p>
          <Link to="/signup" className="inline-flex items-center gap-2 px-8 py-3 rounded-xl bg-gradient-to-r from-cyan-accent to-purple-accent text-white font-semibold hover:opacity-90 transition">
            Get Started <ArrowRight size={18} />
          </Link>
        </div>
      </div>
      <MarketingFooter />
    </>
  );
};

export default PricingPage;
