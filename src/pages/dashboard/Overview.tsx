import React from 'react';
import { OverviewCards, RecentDeployments, PipelineStatusBoard, MetricsChart, ActivityFeed } from '@/components/dashboard/OverviewComponents';

const DashboardOverview: React.FC = () => (
  <div className="space-y-6">
    <div>
      <h1 className="text-2xl font-bold text-[var(--text-base)] font-display">Dashboard</h1>
      <p className="text-sm text-[var(--text-muted)] mt-1">Welcome back, Sarah. Here's your infrastructure overview.</p>
    </div>

    <OverviewCards />

    <div className="grid lg:grid-cols-2 gap-6">
      <MetricsChart label="CPU Usage (%)" color="#06B6D4" />
      <MetricsChart label="Memory Usage (%)" color="#8B5CF6" />
    </div>

    <div className="grid lg:grid-cols-2 gap-6">
      <RecentDeployments />
      <PipelineStatusBoard />
    </div>

    <ActivityFeed />
  </div>
);

export default DashboardOverview;
