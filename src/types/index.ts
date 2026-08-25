export type Status = 'running' | 'success' | 'failed' | 'pending' | 'cancelled';

export interface Deployment {
  id: string;
  name: string;
  environment: 'production' | 'staging' | 'development';
  status: Status;
  service: string;
  version: string;
  commit: string;
  branch: string;
  author: string;
  startedAt: string;
  finishedAt?: string;
  duration?: string;
}

export interface Pipeline {
  id: string;
  name: string;
  status: Status;
  stages: PipelineStage[];
  lastRun: string;
  runs: number;
  successRate: number;
  avgDuration: string;
  branch: string;
}

export interface PipelineStage {
  id: string;
  name: string;
  status: Status;
  duration: string;
  startedAt: string;
}

export interface InfraCluster {
  id: string;
  name: string;
  region: string;
  status: 'healthy' | 'warning' | 'critical';
  nodes: number;
  cpu: number;
  memory: number;
  version: string;
}

export interface InfraNode {
  id: string;
  name: string;
  clusterId: string;
  status: 'healthy' | 'warning' | 'critical';
  cpu: number;
  memory: number;
  disk: number;
  pods: number;
  uptime: string;
}

export interface AIAnomaly {
  id: string;
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  detectedAt: string;
  source: string;
  status: 'active' | 'investigating' | 'resolved';
}

export interface AIRecommendation {
  id: string;
  title: string;
  description: string;
  impact: 'low' | 'medium' | 'high';
  category: 'performance' | 'cost' | 'security' | 'reliability';
  effort: 'easy' | 'moderate' | 'complex';
}

export interface AlertRule {
  id: string;
  name: string;
  condition: string;
  severity: 'info' | 'warning' | 'critical';
  status: 'active' | 'silenced';
  lastTriggered?: string;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'debug';
  source: string;
  message: string;
}

export interface Secret {
  id: string;
  name: string;
  environment: string;
  lastRotated: string;
  createdBy: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'member' | 'viewer';
  avatar?: string;
  joinedAt: string;
  lastActive: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'deployment' | 'pipeline' | 'alert' | 'system';
  read: boolean;
  createdAt: string;
}

export interface TimeSeriesPoint {
  time: string;
  value: number;
}

export type ThemeMode = 'dark' | 'light';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: string;
}

export type BillingCycle = 'monthly' | 'annual';

export interface PricingPlan {
  id: string;
  name: string;
  price: number;
  annualPrice: number;
  features: string[];
  highlighted?: boolean;
  cta: string;
}
