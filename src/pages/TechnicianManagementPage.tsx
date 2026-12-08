import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
  Search,
  UserCheck,
  Users,
  Wrench,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { DemoBadge, PriorityBadge, TechStatusBadge } from '../components/Badges';
import { EmptyState } from '../components/EmptyState';
import { StatCard } from '../components/StatCard';
import { useFixFlow } from '../context/useFixFlow';
import { ISSUE_CATEGORIES } from '../data/demoData';
import type { Technician, TechnicianStatus } from '../types';

const TECH_STATUSES: readonly TechnicianStatus[] = [
  'Available',
  'On Assignment',
  'Off Shift',
] as const;

export function TechnicianManagementPage() {
  const { technicians, requests, updateTechnicianStatus } = useFixFlow();
  const [query, setQuery] = useState('');
  const [specialtyFilter, setSpecialtyFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const assignedOpenMap = useMemo(() => {
    const map = new Map<string, typeof requests>();
    for (const req of requests) {
      if (req.assignedTechId && req.status !== 'Resolved') {
        const list = map.get(req.assignedTechId) ?? [];
        list.push(req);
        map.set(req.assignedTechId, list);
      }
    }
    return map;
  }, [requests]);

  const filteredTechs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return technicians.filter((tech) => {
      if (specialtyFilter !== 'ALL' && tech.specialty !== specialtyFilter) return false;
      if (statusFilter !== 'ALL' && tech.status !== statusFilter) return false;
      if (q) {
        const hay = `${tech.name} ${tech.role} ${tech.specialty} ${tech.zone}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [technicians, query, specialtyFilter, statusFilter]);

  const stats = useMemo(() => {
    const available = technicians.filter((t) => t.status === 'Available').length;
    const onAssignment = technicians.filter((t) => t.status === 'On Assignment').length;
    const totalResolved = technicians.reduce((sum, t) => sum + t.resolvedCount, 0);
    return {
      total: technicians.length,
      available,
      onAssignment,
      totalResolved,
    };
  }, [technicians]);

  return (
    <>
      <section className="page-header">
        <div>
          <h1>Technician Management</h1>
          <p>
            Manage campus trade specialists, availability status, and live ticket
            workloads.
          </p>
        </div>
        <div className="page-header-actions">
          <Link to="/requests" className="btn btn-secondary">
            Assign Work Orders
          </Link>
        </div>
      </section>

      <section className="kpi-grid">
        <StatCard
          label="Total Roster"
          value={stats.total}
          subtitle="Campus facilities specialists"
          icon={<Users size={20} />}
          accent="blue"
        />
        <StatCard
          label="Available Now"
          value={stats.available}
          subtitle="Ready for immediate dispatch"
          icon={<UserCheck size={20} />}
          accent="emerald"
        />
        <StatCard
          label="On Assignment"
          value={stats.onAssignment}
          subtitle="Actively servicing campus zones"
          icon={<Wrench size={20} />}
          accent="cyan"
        />
        <StatCard
          label="Tickets Resolved"
          value={stats.totalResolved}
          subtitle="Cumulative roster completions (demo)"
          icon={<CheckCircle2 size={20} />}
          accent="amber"
        />
      </section>

      <section className="card">
        <div className="filter-toolbar">
          <div className="search-box">
            <Search size={16} />
            <input
              type="search"
              className="input"
              placeholder="Search technician name, role, or campus zone..."
              aria-label="Search technicians"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <select
            className="select"
            style={{ width: 'auto', minWidth: 165 }}
            aria-label="Filter by specialty"
            value={specialtyFilter}
            onChange={(e) => setSpecialtyFilter(e.target.value)}
          >
            <option value="ALL">All Specialties</option>
            {ISSUE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            className="select"
            style={{ width: 'auto', minWidth: 155 }}
            aria-label="Filter by technician status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Statuses</option>
            {TECH_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </section>

      {filteredTechs.length === 0 ? (
        <section className="card">
          <EmptyState
            title="No matching technicians"
            description="Try clearing the specialty or availability filters."
            action={
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setQuery('');
                  setSpecialtyFilter('ALL');
                  setStatusFilter('ALL');
                }}
              >
                Reset Filters
              </button>
            }
          />
        </section>
      ) : (
        <section className="cards-grid-2">
          {filteredTechs.map((tech: Technician) => {
            const activeTickets = assignedOpenMap.get(tech.id) ?? [];
            const initials = tech.name
              .split(' ')
              .map((p) => p[0])
              .join('')
              .slice(0, 2)
              .toUpperCase();

            return (
              <article
                key={tech.id}
                className="card"
                style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 12,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 12,
                        background:
                          'linear-gradient(135deg, var(--bg-sidebar) 0%, #1d4ed8 100%)',
                        color: '#ffffff',
                        display: 'grid',
                        placeItems: 'center',
                        fontWeight: 700,
                        fontSize: 15,
                        flexShrink: 0,
                      }}
                    >
                      {initials}
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <h2 style={{ fontSize: 16, fontWeight: 700 }}>{tech.name}</h2>
                        {tech.isDemo && <DemoBadge label="Demo" />}
                      </div>
                      <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                        {tech.role} • <strong>{tech.specialty}</strong>
                      </div>
                    </div>
                  </div>
                  <TechStatusBadge status={tech.status} />
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                    gap: 10,
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: 'var(--bg-surface-muted)',
                    border: '1px solid var(--border-subtle)',
                    fontSize: 12,
                  }}
                >
                  <div>
                    <span style={{ color: 'var(--text-muted)', display: 'block' }}>
                      Active Queue
                    </span>
                    <strong style={{ fontSize: 15 }}>{activeTickets.length} open</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)', display: 'block' }}>
                      Resolved
                    </span>
                    <strong style={{ fontSize: 15 }}>{tech.resolvedCount}</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)', display: 'block' }}>
                      Avg Response
                    </span>
                    <strong style={{ fontSize: 15 }}>{tech.avgResponseHours}h</strong>
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 14,
                    fontSize: 12,
                    color: 'var(--text-secondary)',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <MapPin size={14} color="var(--accent-blue)" />
                    {tech.zone}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <Mail size={14} color="var(--accent-cyan-dark)" />
                    {tech.email}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <Phone size={14} color="var(--text-muted)" />
                    {tech.phone}
                  </span>
                </div>

                <div
                  style={{
                    borderTop: '1px solid var(--border-subtle)',
                    paddingTop: 12,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)' }}>
                      Assigned Active Requests
                    </span>
                    <select
                      aria-label={`Shift status for ${tech.name}`}
                      className="inline-select"
                      value={tech.status}
                      onChange={(e) =>
                        updateTechnicianStatus(tech.id, e.target.value as TechnicianStatus)
                      }
                    >
                      {TECH_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  {activeTickets.length === 0 ? (
                    <div
                      style={{
                        fontSize: 12,
                        color: 'var(--text-muted)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      <Clock size={13} />
                      No active work orders currently assigned.
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {activeTickets.slice(0, 3).map((ticket) => (
                        <div
                          key={ticket.id}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 8,
                            padding: '7px 10px',
                            borderRadius: 8,
                            background: 'var(--bg-surface-muted)',
                            border: '1px solid var(--border-subtle)',
                            fontSize: 12,
                          }}
                        >
                          <div style={{ minWidth: 0 }}>
                            <span className="mono-id" style={{ marginRight: 6 }}>
                              {ticket.id}
                            </span>
                            <span style={{ fontWeight: 500 }}>{ticket.title}</span>
                          </div>
                          <PriorityBadge priority={ticket.priority} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </>
  );
}
