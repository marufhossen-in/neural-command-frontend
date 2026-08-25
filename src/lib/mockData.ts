import type {
  Deployment, Pipeline, PipelineStage, InfraCluster, InfraNode,
  AIAnomaly, AIRecommendation, AlertRule, LogEntry, Secret,
  TeamMember, Notification, TimeSeriesPoint, PricingPlan
} from '@/types';

export const mockDeployments: Deployment[] = [
  { id: 'dep-1', name: 'api-gateway-v3.2.1', environment: 'production', status: 'success', service: 'API Gateway', version: 'v3.2.1', commit: 'a1b2c3d', branch: 'main', author: 'Sarah Chen', startedAt: '2025-01-15T10:30:00Z', finishedAt: '2025-01-15T10:35:00Z', duration: '5m 12s' },
  { id: 'dep-2', name: 'auth-service-v2.1.0', environment: 'production', status: 'running', service: 'Auth Service', version: 'v2.1.0', commit: 'e4f5g6h', branch: 'main', author: 'Marcus Johnson', startedAt: '2025-01-15T11:00:00Z' },
  { id: 'dep-3', name: 'frontend-v4.0.0', environment: 'staging', status: 'pending', service: 'Frontend', version: 'v4.0.0', commit: 'i7j8k9l', branch: 'feature/redesign', author: 'Emily Rodriguez', startedAt: '2025-01-15T11:15:00Z' },
  { id: 'dep-4', name: 'payment-processor-v1.8.3', environment: 'production', status: 'failed', service: 'Payment', version: 'v1.8.3', commit: 'm0n1o2p', branch: 'hotfix/payment-fix', author: 'David Kim', startedAt: '2025-01-15T09:00:00Z', finishedAt: '2025-01-15T09:03:00Z', duration: '3m 45s' },
  { id: 'dep-5', name: 'notification-svc-v1.2.0', environment: 'development', status: 'success', service: 'Notifications', version: 'v1.2.0', commit: 'q3r4s5t', branch: 'develop', author: 'Lisa Park', startedAt: '2025-01-15T08:00:00Z', finishedAt: '2025-01-15T08:02:30Z', duration: '2m 30s' },
  { id: 'dep-6', name: 'ml-pipeline-v2.0.1', environment: 'staging', status: 'success', service: 'ML Pipeline', version: 'v2.0.1', commit: 'u6v7w8x', branch: 'main', author: 'Alex Thompson', startedAt: '2025-01-14T16:00:00Z', finishedAt: '2025-01-14T16:12:00Z', duration: '12m 00s' },
  { id: 'dep-7', name: 'data-ingester-v3.1.0', environment: 'production', status: 'cancelled', service: 'Data Ingester', version: 'v3.1.0', commit: 'y9z0a1b', branch: 'feature/kafka-upgrade', author: 'Sarah Chen', startedAt: '2025-01-14T14:00:00Z' },
  { id: 'dep-8', name: 'cache-layer-v1.5.2', environment: 'production', status: 'success', service: 'Cache Layer', version: 'v1.5.2', commit: 'c2d3e4f', branch: 'main', author: 'Marcus Johnson', startedAt: '2025-01-14T12:00:00Z', finishedAt: '2025-01-14T12:01:45Z', duration: '1m 45s' },
];

const makeStages = (statuses: Array<PipelineStage['status']>): PipelineStage[] => {
  const names = ['Lint', 'Test', 'Build', 'Deploy', 'Verify'];
  return names.map((name, i) => ({
    id: `stage-${i}`,
    name,
    status: statuses[i] || 'pending',
    duration: statuses[i] === 'pending' ? '-' : `${Math.floor(Math.random() * 5) + 1}m ${Math.floor(Math.random() * 60)}s`,
    startedAt: `2025-01-15T${10 + i}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')}:00Z`,
  }));
};

export const mockPipelines: Pipeline[] = [
  { id: 'pipe-1', name: 'API Gateway CI/CD', status: 'success', stages: makeStages(['success','success','success','success','success']), lastRun: '2025-01-15T10:30:00Z', runs: 342, successRate: 98.2, avgDuration: '4m 32s', branch: 'main' },
  { id: 'pipe-2', name: 'Auth Service Deploy', status: 'running', stages: makeStages(['success','success','running','pending','pending']), lastRun: '2025-01-15T11:00:00Z', runs: 256, successRate: 95.7, avgDuration: '6m 15s', branch: 'main' },
  { id: 'pipe-3', name: 'Frontend Build', status: 'failed', stages: makeStages(['success','failed','pending','pending','pending']), lastRun: '2025-01-15T09:45:00Z', runs: 189, successRate: 91.5, avgDuration: '8m 03s', branch: 'feature/redesign' },
  { id: 'pipe-4', name: 'Payment Processor', status: 'success', stages: makeStages(['success','success','success','success','success']), lastRun: '2025-01-15T08:00:00Z', runs: 412, successRate: 99.1, avgDuration: '3m 48s', branch: 'main' },
  { id: 'pipe-5', name: 'ML Training Pipeline', status: 'running', stages: makeStages(['success','success','success','running','pending']), lastRun: '2025-01-15T07:00:00Z', runs: 78, successRate: 87.2, avgDuration: '45m 12s', branch: 'main' },
  { id: 'pipe-6', name: 'Data Sync Job', status: 'pending', stages: makeStages(['pending','pending','pending','pending','pending']), lastRun: '2025-01-14T23:00:00Z', runs: 156, successRate: 96.8, avgDuration: '12m 30s', branch: 'develop' },
];

export const mockClusters: InfraCluster[] = [
  { id: 'cl-1', name: 'prod-us-east-1', region: 'US East (Virginia)', status: 'healthy', nodes: 12, cpu: 67, memory: 72, version: 'v1.29.2' },
  { id: 'cl-2', name: 'prod-eu-west-1', region: 'EU West (Ireland)', status: 'healthy', nodes: 8, cpu: 45, memory: 58, version: 'v1.29.2' },
  { id: 'cl-3', name: 'staging-us-east-1', region: 'US East (Virginia)', status: 'warning', nodes: 4, cpu: 82, memory: 88, version: 'v1.28.7' },
  { id: 'cl-4', name: 'prod-ap-south-1', region: 'AP South (Mumbai)', status: 'healthy', nodes: 6, cpu: 34, memory: 41, version: 'v1.29.2' },
];

export const mockNodes: InfraNode[] = [
  { id: 'node-1', name: 'worker-prod-01', clusterId: 'cl-1', status: 'healthy', cpu: 72, memory: 68, disk: 45, pods: 24, uptime: '45d 12h' },
  { id: 'node-2', name: 'worker-prod-02', clusterId: 'cl-1', status: 'healthy', cpu: 55, memory: 74, disk: 52, pods: 20, uptime: '45d 12h' },
  { id: 'node-3', name: 'worker-prod-03', clusterId: 'cl-1', status: 'warning', cpu: 91, memory: 87, disk: 78, pods: 32, uptime: '12d 6h' },
  { id: 'node-4', name: 'worker-staging-01', clusterId: 'cl-3', status: 'critical', cpu: 95, memory: 96, disk: 89, pods: 38, uptime: '3d 2h' },
  { id: 'node-5', name: 'worker-eu-01', clusterId: 'cl-2', status: 'healthy', cpu: 42, memory: 51, disk: 33, pods: 16, uptime: '60d 8h' },
  { id: 'node-6', name: 'worker-ap-01', clusterId: 'cl-4', status: 'healthy', cpu: 31, memory: 39, disk: 28, pods: 12, uptime: '30d 4h' },
];

export const mockAnomalies: AIAnomaly[] = [
  { id: 'ano-1', title: 'Unusual CPU Spike on worker-staging-01', description: 'CPU usage exceeded 95% for over 30 minutes. Pattern matches memory leak behavior.', severity: 'critical', detectedAt: '2025-01-15T11:00:00Z', source: 'Infrastructure Monitor', status: 'active' },
  { id: 'ano-2', title: 'Payment service latency anomaly', description: 'API response time increased 340% in the last hour. Correlation with recent deployment detected.', severity: 'high', detectedAt: '2025-01-15T10:30:00Z', source: 'APM Analysis', status: 'investigating' },
  { id: 'ano-3', title: 'Irregular deployment frequency', description: 'Deployment cadence increased 5x compared to baseline. May indicate hotfix cycle.', severity: 'medium', detectedAt: '2025-01-15T09:00:00Z', source: 'DevOps Analytics', status: 'active' },
  { id: 'ano-4', title: 'Disk I/O bottleneck on prod cluster', description: 'Sequential read patterns suggest log rotation issue on worker-prod-03.', severity: 'low', detectedAt: '2025-01-14T22:00:00Z', source: 'Storage Monitor', status: 'resolved' },
  { id: 'ano-5', title: 'Memory pressure on staging environment', description: 'Staging nodes showing consistent memory pressure above 85%. Recommend scaling.', severity: 'high', detectedAt: '2025-01-14T18:00:00Z', source: 'Resource Analyzer', status: 'active' },
];

export const mockRecommendations: AIRecommendation[] = [
  { id: 'rec-1', title: 'Scale staging cluster nodes', description: 'Add 2 nodes to staging-us-east-1 to reduce memory pressure below 70%.', impact: 'high', category: 'performance', effort: 'easy' },
  { id: 'rec-2', title: 'Enable pod autoscaling', description: 'Configure HPA for payment service to handle traffic spikes automatically.', impact: 'high', category: 'reliability', effort: 'moderate' },
  { id: 'rec-3', title: 'Rotate staging secrets', description: 'Staging secrets are 45 days old. Recommend rotation within 7 days.', impact: 'medium', category: 'security', effort: 'easy' },
  { id: 'rec-4', title: 'Optimize CI cache usage', description: 'Frontend build can reduce from 8m to ~3m by implementing layer caching.', impact: 'medium', category: 'cost', effort: 'moderate' },
  { id: 'rec-5', title: 'Consolidate dev namespaces', description: 'Merging unused dev namespaces could save ~$240/month in cluster costs.', impact: 'low', category: 'cost', effort: 'complex' },
  { id: 'rec-6', title: 'Implement blue-green deployments', description: 'Reduce deployment downtime by 90% with blue-green strategy for production services.', impact: 'high', category: 'reliability', effort: 'complex' },
];

export const mockAlerts: AlertRule[] = [
  { id: 'alert-1', name: 'High CPU Usage', condition: 'CPU > 90% for 5m', severity: 'critical', status: 'active', lastTriggered: '2025-01-15T11:00:00Z' },
  { id: 'alert-2', name: 'Memory Pressure', condition: 'Memory > 85% for 10m', severity: 'warning', status: 'active', lastTriggered: '2025-01-15T09:30:00Z' },
  { id: 'alert-3', name: 'Pod CrashLoop', condition: 'Restart count > 3 in 5m', severity: 'critical', status: 'silenced' },
  { id: 'alert-4', name: 'Deployment Failed', condition: 'Deployment status = failed', severity: 'warning', status: 'active', lastTriggered: '2025-01-15T09:03:00Z' },
  { id: 'alert-5', name: 'Disk Usage', condition: 'Disk > 80%', severity: 'info', status: 'active' },
];

export const mockLogs: LogEntry[] = [
  { id: 'log-1', timestamp: '2025-01-15T11:05:32.123Z', level: 'info', source: 'api-gateway', message: 'Request processed: GET /api/v2/users - 200 OK (45ms)' },
  { id: 'log-2', timestamp: '2025-01-15T11:05:31.891Z', level: 'warn', source: 'auth-service', message: 'Token refresh rate exceeding threshold: 120 req/min' },
  { id: 'log-3', timestamp: '2025-01-15T11:05:30.456Z', level: 'error', source: 'payment-svc', message: 'Connection timeout to payment provider: retry 3/5' },
  { id: 'log-4', timestamp: '2025-01-15T11:05:29.789Z', level: 'info', source: 'deploy-agent', message: 'Deployment auth-service-v2.1.0: stage Build completed (2m 14s)' },
  { id: 'log-5', timestamp: '2025-01-15T11:05:28.234Z', level: 'debug', source: 'cache-layer', message: 'Cache hit ratio: 94.2% (12,847 hits / 13,631 requests)' },
  { id: 'log-6', timestamp: '2025-01-15T11:05:27.567Z', level: 'info', source: 'api-gateway', message: 'WebSocket connection established: client-id=ws-892' },
  { id: 'log-7', timestamp: '2025-01-15T11:05:26.123Z', level: 'warn', source: 'ml-pipeline', message: 'GPU memory utilization at 92% on training node' },
  { id: 'log-8', timestamp: '2025-01-15T11:05:25.890Z', level: 'info', source: 'data-ingester', message: 'Batch processed: 15,234 records in 3.2s' },
  { id: 'log-9', timestamp: '2025-01-15T11:05:24.456Z', level: 'error', source: 'notification-svc', message: 'Failed to send push notification: device token expired' },
  { id: 'log-10', timestamp: '2025-01-15T11:05:23.123Z', level: 'info', source: 'deploy-agent', message: 'Health check passed: api-gateway-v3.2.1 on prod-us-east-1' },
  { id: 'log-11', timestamp: '2025-01-15T11:05:22.789Z', level: 'debug', source: 'auth-service', message: 'Session created: user-id=u-4521, ttl=3600s' },
  { id: 'log-12', timestamp: '2025-01-15T11:05:21.456Z', level: 'info', source: 'api-gateway', message: 'Rate limiter engaged: IP 203.0.113.42 - 429 Too Many Requests' },
];

export const mockSecrets: Secret[] = [
  { id: 'sec-1', name: 'DATABASE_URL', environment: 'production', lastRotated: '2025-01-10T00:00:00Z', createdBy: 'Sarah Chen' },
  { id: 'sec-2', name: 'JWT_SECRET', environment: 'production', lastRotated: '2025-01-01T00:00:00Z', createdBy: 'Marcus Johnson' },
  { id: 'sec-3', name: 'AWS_ACCESS_KEY_ID', environment: 'production', lastRotated: '2024-12-15T00:00:00Z', createdBy: 'David Kim' },
  { id: 'sec-4', name: 'STRIPE_API_KEY', environment: 'production', lastRotated: '2025-01-12T00:00:00Z', createdBy: 'Emily Rodriguez' },
  { id: 'sec-5', name: 'REDIS_URL', environment: 'staging', lastRotated: '2025-01-08T00:00:00Z', createdBy: 'Lisa Park' },
  { id: 'sec-6', name: 'SENDGRID_API_KEY', environment: 'production', lastRotated: '2024-12-20T00:00:00Z', createdBy: 'Alex Thompson' },
];

export const mockTeam: TeamMember[] = [
  { id: 'tm-1', name: 'Sarah Chen', email: 'sarah@neuralcommand.dev', role: 'admin', joinedAt: '2024-06-15', lastActive: '2025-01-15T11:00:00Z' },
  { id: 'tm-2', name: 'Marcus Johnson', email: 'marcus@neuralcommand.dev', role: 'admin', joinedAt: '2024-06-20', lastActive: '2025-01-15T10:45:00Z' },
  { id: 'tm-3', name: 'Emily Rodriguez', email: 'emily@neuralcommand.dev', role: 'member', joinedAt: '2024-08-01', lastActive: '2025-01-15T09:30:00Z' },
  { id: 'tm-4', name: 'David Kim', email: 'david@neuralcommand.dev', role: 'member', joinedAt: '2024-09-10', lastActive: '2025-01-14T18:00:00Z' },
  { id: 'tm-5', name: 'Lisa Park', email: 'lisa@neuralcommand.dev', role: 'member', joinedAt: '2024-10-05', lastActive: '2025-01-15T08:00:00Z' },
  { id: 'tm-6', name: 'Alex Thompson', email: 'alex@neuralcommand.dev', role: 'viewer', joinedAt: '2024-11-15', lastActive: '2025-01-13T16:00:00Z' },
];

export const mockNotifications: Notification[] = [
  { id: 'notif-1', title: 'Deployment Succeeded', message: 'api-gateway-v3.2.1 deployed to production', type: 'deployment', read: false, createdAt: '2025-01-15T10:35:00Z' },
  { id: 'notif-2', title: 'Pipeline Running', message: 'Auth Service Deploy pipeline is in Build stage', type: 'pipeline', read: false, createdAt: '2025-01-15T11:02:00Z' },
  { id: 'notif-3', title: 'Critical Alert', message: 'CPU usage on worker-staging-01 exceeded 95%', type: 'alert', read: false, createdAt: '2025-01-15T11:00:00Z' },
  { id: 'notif-4', title: 'Deployment Failed', message: 'payment-processor-v1.8.3 failed during Verify stage', type: 'deployment', read: true, createdAt: '2025-01-15T09:03:00Z' },
  { id: 'notif-5', title: 'New Team Member', message: 'Alex Thompson joined as viewer', type: 'system', read: true, createdAt: '2024-11-15T10:00:00Z' },
  { id: 'notif-6', title: 'Secret Rotation Reminder', message: 'AWS_ACCESS_KEY_ID is 30+ days old', type: 'alert', read: false, createdAt: '2025-01-14T09:00:00Z' },
];

export const generateTimeSeries = (points: number, base: number, variance: number): TimeSeriesPoint[] => {
  const now = Date.now();
  return Array.from({ length: points }, (_, i) => ({
    time: new Date(now - (points - i) * 60000).toISOString(),
    value: base + (Math.random() - 0.5) * variance * 2,
  })).map(p => ({ ...p, value: Math.max(0, Math.round(p.value * 10) / 10) }));
};

export const pricingPlans: PricingPlan[] = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    annualPrice: 0,
    features: ['Up to 3 pipelines', '5 deployments/day', '1 cluster monitoring', 'Community support', 'Basic logs (7 days)'],
    cta: 'Get Started Free',
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 49,
    annualPrice: 39,
    features: ['Unlimited pipelines', 'Unlimited deployments', '10 clusters', 'AI-powered insights', 'Advanced monitoring', 'Priority support', 'Custom alerts', 'Team collaboration (up to 10)'],
    highlighted: true,
    cta: 'Start Pro Trial',
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 199,
    annualPrice: 159,
    features: ['Everything in Pro', 'Unlimited clusters', 'SSO / SAML', 'Audit logs', 'Custom integrations', 'Dedicated support', 'SLA guarantee (99.99%)', 'Unlimited team members', 'On-premise option'],
    cta: 'Contact Sales',
  },
];

export const metricsData = {
  deploysPerDay: 847,
  uptime: 99.97,
  activePipelines: 2847,
  responseTime: 42,
};

export const testimonials = [
  { id: 1, name: 'Jennifer Walsh', role: 'VP Engineering, TechCorp', quote: 'Neural Command reduced our deployment failures by 73%. The AI insights are genuinely predictive, not just reactive.', avatar: '👩‍💼' },
  { id: 2, name: 'Raj Patel', role: 'DevOps Lead, ScaleUp Inc', quote: 'We went from 2-hour deployment windows to 15 minutes. The pipeline visualization alone saved us countless hours of debugging.', avatar: '👨‍💻' },
  { id: 3, name: 'Maria Santos', role: 'CTO, CloudFirst', quote: 'The infrastructure monitoring with AI anomaly detection caught issues before they became incidents. Game changer for our team.', avatar: '👩‍🔬' },
  { id: 4, name: 'Tom Anderson', role: 'Platform Engineer, DataFlow', quote: 'Best DevOps tool investment we have made. The command bar alone saves me 30 minutes a day navigating between services.', avatar: '🧑‍💻' },
];

export const helpArticles = [
  { id: 'h-1', title: 'Getting Started with Neural Command', category: 'Getting Started', content: 'Learn the basics of setting up your first pipeline and deployment.' },
  { id: 'h-2', title: 'Creating Your First Pipeline', category: 'Deployments', content: 'Step-by-step guide to creating and configuring CI/CD pipelines.' },
  { id: 'h-3', title: 'Understanding AI Insights', category: 'AI Insights', content: 'How Neural Command uses ML to detect anomalies and provide recommendations.' },
  { id: 'h-4', title: 'Managing Infrastructure Clusters', category: 'Infrastructure', content: 'Add, configure, and monitor your Kubernetes clusters.' },
  { id: 'h-5', title: 'Setting Up Alerts and Notifications', category: 'Monitoring', content: 'Configure alert rules and notification channels for your team.' },
  { id: 'h-6', title: 'Billing and Plan Management', category: 'Billing', content: 'Manage your subscription, view invoices, and upgrade your plan.' },
  { id: 'h-7', title: 'API Authentication', category: 'API', content: 'How to generate and manage API keys for programmatic access.' },
  { id: 'h-8', title: 'Team Management and Roles', category: 'Getting Started', content: 'Invite team members and manage permissions and roles.' },
  { id: 'h-9', title: 'Secrets Management Best Practices', category: 'Infrastructure', content: 'Securely manage environment variables and secrets across environments.' },
  { id: 'h-10', title: 'Webhook Integrations', category: 'API', content: 'Set up webhooks to trigger workflows from external events.' },
];
