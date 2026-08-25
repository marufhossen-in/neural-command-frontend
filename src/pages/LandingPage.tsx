import React from 'react';
import { MarketingNav, MarketingFooter } from '@/components/layout/MarketingLayout';
import { HeroSection } from '@/components/landing/HeroSection';
import { MetricsBar, FeaturesGrid, PipelineDemo, AIInsightsPreview, TestimonialsCarousel, PricingTeaser, CTASection } from '@/components/landing/LandingSections';
import type { BillingCycle } from '@/types';

const LandingPage: React.FC = () => {
  const [billingCycle, setBillingCycle] = React.useState<BillingCycle>('monthly');

  return (
    <>
      <MarketingNav />
      <main>
        <HeroSection />
        <MetricsBar />
        <FeaturesGrid />
        <PipelineDemo />
        <AIInsightsPreview />
        <TestimonialsCarousel />
        <PricingTeaser billingCycle={billingCycle} onBillingChange={setBillingCycle} />
        <CTASection />
      </main>
      <MarketingFooter />
    </>
  );
};

export default LandingPage;
