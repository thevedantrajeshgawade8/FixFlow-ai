import { useMemo, useState } from 'react';
import { BarChart3, Building2, CheckCircle2, Gauge } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DemoBadge } from '../components/Badges';
import { StatCard } from '../components/StatCard';
import { useFixFlow } from '../context/useFixFlow';
import {
  CAMPUS_BUILDINGS,
  HISTORICAL_ACTIVITY_30D,
  HISTORICAL_ACTIVITY_7D,
  HISTORICAL_ACTIVITY_90D,
  ISSUE_PRIORITIES,
} from '../data/demoData';

const PRIORITY_COLORS: Record<string, string> = {
  Critical: '#dc2626',
  High: '#ea580c',
  Medium: '#2563eb',
  Low: '#64748b',
};

export function AnalyticsPage() {
  const { requests, assets, settings } = useFixFlow();
  const [range, setRange] = useState<'7d' | '30d' | '90d'>('30d');

  const trendSeries =
    range === '7d'
      ? HISTORICAL_ACTIVITY_7D
      : range === '30d'
        ? HISTORICAL_ACTIVITY_30D
        : HISTORICAL_ACTIVITY_90D;

  const buildingBacklog = useMemo(() => {
    return CAMPUS_BUILDINGS.map((building) => {
      const buildingReqs = requests.filter((r) => r.building === building);
      const open = buildingReqs.filter((r) => r.status !== 'Resolved').length;
      const resolved = buildingReqs.filter((r) => r.status === 'Resolved').length;
      return {
        building: building.replace(' & ', '/').replace('Science/Engineering', 'Sci & Eng'),
        fullBuilding: building,
        open,
        resolved,
      };
    });
  }, [requests]);

  const priorityPieData = useMemo(() => {
    return ISSUE_PRIORITIES.map((priority) => ({
      name: priority,
      value: requests.filter((r) => r.priority === priority).length,
      color: PRIORITY_COLORS[priority],
    })).filter((entry) => entry.value > 0);
  }, [requests]);

  const liveMetrics = useMemo(() => {
    const resolved = requests.filter((r) => r.status === 'Resolved').length;
    const resolutionRate =
      requests.length > 0 ? Math.round((resolved / requests.length) * 100) : 0;
    const avgHealth =
      assets.length > 0
        ? Math.round(assets.reduce((acc, a) => acc + a.healthScore, 0) / assets.length)
        : 0;
    const hotspot = [...buildingBacklog].sort((a, b) => b.open - a.open)[0];

    return {
      resolutionRate,
      avgHealth,
      hotspotName: hotspot ? hotspot.fullBuilding : 'None',
      hotspotCount: hotspot ? hotspot.open : 0,
    };
  }, [requests, assets, buildingBacklog]);

  return (
    <>
      <section className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <h1>Campus Analytics &amp; Asset Intelligence</h1>
            <DemoBadge label="Simulated Analytics Dataset" />
          </div>
          <p>
            Combines live local work-order counts with simulated historical campus trends.
            No predictive ML model is connected.
          </p>
        </div>

        <div className="page-header-actions">
          {(['7d', '30d', '90d'] as const).map((opt) => (
            <button
              key={opt}
              type="button"
              className={`btn btn-sm ${range === opt ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setRange(opt)}
            >
              {opt.toUpperCase()}
            </button>
          ))}
        </div>
      </section>

      <section className="kpi-grid">
        <StatCard
          label="Resolution Rate"
          value={`${liveMetrics.resolutionRate}%`}
          subtitle="Computed from current work orders"
          icon={<CheckCircle2 size={20} />}
          accent="emerald"
        />
        <StatCard
          label="Critical SLA Target"
          value={`${settings.criticalSlaHours} hrs`}
          subtitle={`High priority target: ${settings.highSlaHours} hrs`}
          icon={<Gauge size={20} />}
          accent="blue"
        />
        <StatCard
          label="Avg Asset Health"
          value={`${liveMetrics.avgHealth}%`}
          subtitle={`${assets.length} tracked campus assets`}
          icon={<BarChart3 size={20} />}
          accent="cyan"
        />
        <StatCard
          label="Top Open Hotspot"
          value={`${liveMetrics.hotspotCount} open`}
          subtitle={liveMetrics.hotspotName}
          icon={<Building2 size={20} />}
          accent="amber"
        />
      </section>

      <section className="dashboard-charts-grid">
        <article className="card">
          <div className="card-header">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <h2 className="card-title">Workload &amp; Preventive Trend ({range.toUpperCase()})</h2>
                <DemoBadge label="Simulated History" />
              </div>
              <p className="card-subtitle">
                Reported incidents, completed repairs, and preventive checks
              </p>
            </div>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={trendSeries}
                margin={{ top: 10, right: 16, left: -14, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 10,
                    border: '1px solid #e2e8f0',
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area
                  type="monotone"
                  dataKey="reported"
                  name="Reported"
                  stroke="#2563eb"
                  fill="rgba(37, 99, 235, 0.16)"
                  strokeWidth={2.2}
                />
                <Area
                  type="monotone"
                  dataKey="resolved"
                  name="Resolved"
                  stroke="#06b6d4"
                  fill="rgba(6, 182, 212, 0.16)"
                  strokeWidth={2.2}
                />
                <Area
                  type="monotone"
                  dataKey="preventive"
                  name="Preventive"
                  stroke="#10b981"
                  fill="rgba(16, 185, 129, 0.12)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Live Priority Mix</h2>
              <p className="card-subtitle">Proportional severity across active &amp; resolved tickets</p>
            </div>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={priorityPieData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={56}
                  outerRadius={92}
                  paddingAngle={3}
                >
                  {priorityPieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => [`${value} requests`, 'Count']}
                  contentStyle={{
                    borderRadius: 10,
                    border: '1px solid #e2e8f0',
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </article>
      </section>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Building Backlog Comparison</h2>
            <p className="card-subtitle">
              Live open vs. resolved requests grouped by campus facility
            </p>
          </div>
        </div>
        <div className="chart-container">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={buildingBacklog}
              margin={{ top: 10, right: 16, left: -12, bottom: 10 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="building" tick={{ fontSize: 11.5, fill: '#475569' }} />
              <YAxis tick={{ fontSize: 12, fill: '#64748b' }} allowDecimals={false} />
              <Tooltip
                contentStyle={{
                  borderRadius: 10,
                  border: '1px solid #e2e8f0',
                  fontSize: 12,
                }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="open" name="Active / Pending" fill="#2563eb" radius={[6, 6, 0, 0]} />
              <Bar dataKey="resolved" name="Resolved" fill="#06b6d4" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </>
  );
}
