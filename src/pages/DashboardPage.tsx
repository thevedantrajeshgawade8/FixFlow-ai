import { useMemo, useState } from 'react';
import {
  AlertOctagon,
  ArrowRight,
  Boxes,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Download,
  Eye,
  PlusCircle,
  ShieldAlert,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DemoBadge, PriorityBadge } from '../components/Badges';
import { RequestDetailModal } from '../components/RequestDetailModal';
import { StatCard } from '../components/StatCard';
import { useFixFlow } from '../context/useFixFlow';
import {
  HISTORICAL_ACTIVITY_30D,
  HISTORICAL_ACTIVITY_7D,
  ISSUE_CATEGORIES,
  ISSUE_PRIORITIES,
  ISSUE_STATUSES,
} from '../data/demoData';
import type { IssueStatus, MaintenanceRequest } from '../types';
import { exportRequestsCsv, formatRelativeTime } from '../utils/formatters';

const CATEGORY_COLORS = [
  '#2563eb',
  '#06b6d4',
  '#0284c7',
  '#3b82f6',
  '#0891b2',
  '#6366f1',
  '#0ea5e9',
];

export function DashboardPage() {
  const {
    requests,
    assets,
    technicians,
    activityFeed,
    settings,
    updateRequestStatus,
    addToast,
  } = useFixFlow();
  const navigate = useNavigate();
  const [chartWindow, setChartWindow] = useState<'7d' | '30d'>('7d');
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);

  const selectedRequest = useMemo(
    () => requests.find((r) => r.id === selectedRequestId) ?? null,
    [requests, selectedRequestId],
  );

  const techNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const tech of technicians) map.set(tech.id, tech.name);
    return map;
  }, [technicians]);

  const metrics = useMemo(() => {
    const total = requests.length;
    const pending = requests.filter((r) => r.status !== 'Resolved').length;
    const resolved = requests.filter((r) => r.status === 'Resolved').length;
    const criticalActive = requests.filter(
      (r) => r.priority === 'Critical' && r.status !== 'Resolved',
    ).length;
    const criticalTotal = requests.filter((r) => r.priority === 'Critical').length;
    return { total, pending, resolved, criticalActive, criticalTotal };
  }, [requests]);

  const categoryChartData = useMemo(() => {
    const counts = new Map<string, number>();
    for (const cat of ISSUE_CATEGORIES) counts.set(cat, 0);
    for (const req of requests) {
      counts.set(req.category, (counts.get(req.category) ?? 0) + 1);
    }
    return ISSUE_CATEGORIES.map((cat) => ({
      name: cat.replace(' & ', '/'),
      fullName: cat,
      count: counts.get(cat) ?? 0,
    }));
  }, [requests]);

  const priorityDistribution = useMemo(() => {
    const total = Math.max(requests.length, 1);
    return ISSUE_PRIORITIES.map((priority) => {
      const count = requests.filter((r) => r.priority === priority).length;
      const pct = Math.round((count / total) * 100);
      const color =
        priority === 'Critical'
          ? '#dc2626'
          : priority === 'High'
            ? '#ea580c'
            : priority === 'Medium'
              ? '#2563eb'
              : '#64748b';
      return { priority, count, pct, color };
    });
  }, [requests]);

  const recentRequests = useMemo(() => {
    return [...requests]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      .slice(0, 6);
  }, [requests]);

  const flaggedAssetsCount = useMemo(
    () => assets.filter((a) => a.status !== 'Operational').length,
    [assets],
  );

  const activitySeries =
    chartWindow === '7d' ? HISTORICAL_ACTIVITY_7D : HISTORICAL_ACTIVITY_30D;

  const handleExport = () => {
    exportRequestsCsv(requests, techNameMap);
    addToast('CSV exported', 'success', `Downloaded ${requests.length} maintenance records.`);
  };

  return (
    <>
      <section className="page-header">
        <div>
          <h1>Campus Maintenance Overview</h1>
          <p>
            Real-time local work-order metrics combined with simulated campus facility
            telemetry.
          </p>
        </div>
        <div className="page-header-actions">
          <button type="button" className="btn btn-secondary" onClick={handleExport}>
            <Download size={16} />
            Export CSV
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate('/report')}
          >
            <PlusCircle size={16} />
            Report an Issue
          </button>
        </div>
      </section>

      <section className="kpi-grid" aria-label="Key Performance Indicators">
        <StatCard
          label="Total Issues"
          value={metrics.total}
          subtitle={`${requests.filter((r) => !r.isDemo).length} user-submitted • ${requests.filter((r) => r.isDemo).length} demo`}
          icon={<ClipboardList size={20} />}
          accent="blue"
        />
        <StatCard
          label="Pending Requests"
          value={metrics.pending}
          subtitle="Open, in progress, or awaiting parts"
          icon={<Clock3 size={20} />}
          accent="amber"
        />
        <StatCard
          label="Resolved Issues"
          value={metrics.resolved}
          subtitle={`${metrics.total > 0 ? Math.round((metrics.resolved / metrics.total) * 100) : 0}% completion rate`}
          icon={<CheckCircle2 size={20} />}
          accent="emerald"
        />
        <StatCard
          label="Critical Issues"
          value={metrics.criticalActive}
          subtitle={`${metrics.criticalTotal} total critical • SLA target ${settings.criticalSlaHours}h`}
          icon={<AlertOctagon size={20} />}
          accent="red"
        />
      </section>

      <section className="dashboard-charts-grid">
        <article className="card">
          <div className="card-header">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <h2 className="card-title">Maintenance Activity</h2>
                <DemoBadge label="Simulated Series" />
              </div>
              <p className="card-subtitle">
                Reported vs. resolved work orders and preventive checks
              </p>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className={`btn btn-sm ${chartWindow === '7d' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setChartWindow('7d')}
              >
                7D
              </button>
              <button
                type="button"
                className={`btn btn-sm ${chartWindow === '30d' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setChartWindow('30d')}
              >
                30D
              </button>
            </div>
          </div>

          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={activitySeries}
                margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="reportedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="resolvedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 10,
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 8px 20px rgba(15, 23, 42, 0.08)',
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="reported"
                  name="Reported"
                  stroke="#2563eb"
                  strokeWidth={2.4}
                  fill="url(#reportedGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="resolved"
                  name="Resolved"
                  stroke="#06b6d4"
                  strokeWidth={2.4}
                  fill="url(#resolvedGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Issues by Category</h2>
              <p className="card-subtitle">Live distribution across campus trades</p>
            </div>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categoryChartData}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 10, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11.5, fill: '#64748b' }} allowDecimals={false} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={108}
                  tick={{ fontSize: 11.5, fill: '#334155' }}
                />
                <Tooltip
                  formatter={(value) => [`${value} requests`, 'Count']}
                  contentStyle={{
                    borderRadius: 10,
                    border: '1px solid #e2e8f0',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={18}>
                  {categoryChartData.map((entry, idx) => (
                    <Cell
                      key={entry.fullName}
                      fill={CATEGORY_COLORS[idx % CATEGORY_COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>
      </section>

      <section className="dashboard-bottom-grid">
        <article className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Recent Maintenance Requests</h2>
              <p className="card-subtitle">
                Update status inline or inspect full ticket details
              </p>
            </div>
            <Link to="/requests" className="btn btn-secondary btn-sm">
              View All
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="table-wrap">
            <table className={`data-table ${settings.compactTables ? 'compact' : ''}`}>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Issue &amp; Location</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Details</th>
                </tr>
              </thead>
              <tbody>
                {recentRequests.map((req: MaintenanceRequest) => (
                  <tr key={req.id}>
                    <td>
                      <span className="mono-id">{req.id}</span>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                        {req.title}
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                        {req.building} • {req.category}
                      </div>
                    </td>
                    <td>
                      <PriorityBadge priority={req.priority} />
                    </td>
                    <td>
                      <select
                        aria-label={`Update status for ${req.id}`}
                        className="inline-select"
                        value={req.status}
                        onChange={(e) =>
                          updateRequestStatus(req.id, e.target.value as IssueStatus)
                        }
                      >
                        {ISSUE_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => setSelectedRequestId(req.id)}
                      >
                        <Eye size={14} />
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <div className="dashboard-side-stack">
          <article className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Priority Distribution</h2>
                <p className="card-subtitle">Share of all {metrics.total} logged issues</p>
              </div>
            </div>
            <div className="priority-list">
              {priorityDistribution.map((item) => (
                <div key={item.priority} className="priority-row">
                  <div className="priority-row-head">
                    <span>{item.priority}</span>
                    <span style={{ color: 'var(--text-muted)', fontVariantNumeric: 'tabular-nums' }}>
                      {item.count} ({item.pct}%)
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${item.pct}%`, backgroundColor: item.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </article>

          <article className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Quick Actions</h2>
                <p className="card-subtitle">Jump directly to common workflows</p>
              </div>
            </div>
            <div className="quick-actions-grid">
              <button
                type="button"
                className="quick-action-btn"
                onClick={() => navigate('/report')}
              >
                <div className="quick-action-icon">
                  <PlusCircle size={17} />
                </div>
                <span className="quick-action-title">Log New Issue</span>
                <span className="quick-action-sub">Submit &amp; route ticket</span>
              </button>

              <button
                type="button"
                className="quick-action-btn"
                onClick={() => navigate('/requests?priority=Critical')}
              >
                <div className="quick-action-icon" style={{ color: '#dc2626' }}>
                  <ShieldAlert size={17} />
                </div>
                <span className="quick-action-title">Critical Queue</span>
                <span className="quick-action-sub">
                  {metrics.criticalActive} active critical
                </span>
              </button>

              <button
                type="button"
                className="quick-action-btn"
                onClick={() => navigate('/assets?filter=attention')}
              >
                <div className="quick-action-icon" style={{ color: '#0891b2' }}>
                  <Boxes size={17} />
                </div>
                <span className="quick-action-title">Flagged Assets</span>
                <span className="quick-action-sub">
                  {flaggedAssetsCount} require attention
                </span>
              </button>

              <button
                type="button"
                className="quick-action-btn"
                onClick={handleExport}
              >
                <div className="quick-action-icon">
                  <Download size={17} />
                </div>
                <span className="quick-action-title">Export Report</span>
                <span className="quick-action-sub">Download CSV ledger</span>
              </button>
            </div>
          </article>

          <article className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Activity Feed</h2>
                <p className="card-subtitle">Latest campus dispatch &amp; status events</p>
              </div>
            </div>
            <div className="activity-list">
              {activityFeed.slice(0, 5).map((event) => (
                <div key={event.id} className="activity-item">
                  <span className="activity-dot" aria-hidden="true" />
                  <div>
                    <div className="activity-msg">{event.message}</div>
                    <div className="activity-meta">
                      {event.actor} • {formatRelativeTime(event.timestamp)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </article>
        </div>
      </section>

      <RequestDetailModal
        request={selectedRequest}
        onClose={() => setSelectedRequestId(null)}
      />
    </>
  );
}
