import { useMemo, useState } from 'react';
import { Download, Eye, PlusCircle, RotateCcw, Search } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { DemoBadge, PriorityBadge } from '../components/Badges';
import { EmptyState } from '../components/EmptyState';
import { RequestDetailModal } from '../components/RequestDetailModal';
import { useFixFlow } from '../context/useFixFlow';
import {
  ISSUE_CATEGORIES,
  ISSUE_PRIORITIES,
  ISSUE_STATUSES,
} from '../data/demoData';
import type {
  IssueCategory,
  IssuePriority,
  IssueStatus,
  MaintenanceRequest,
} from '../types';
import { exportRequestsCsv, formatRelativeTime } from '../utils/formatters';

export function MaintenanceRequestsPage() {
  const {
    requests,
    technicians,
    settings,
    updateRequestStatus,
    assignTechnician,
    addToast,
  } = useFixFlow();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'newest' | 'priority'>('newest');
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);

  const rawPriorityParam = searchParams.get('priority');
  const priorityFilter =
    rawPriorityParam && ISSUE_PRIORITIES.includes(rawPriorityParam as IssuePriority)
      ? rawPriorityParam
      : 'ALL';

  const handlePriorityFilterChange = (nextPriority: string) => {
    const nextParams = new URLSearchParams(searchParams);
    if (nextPriority === 'ALL') {
      nextParams.delete('priority');
    } else {
      nextParams.set('priority', nextPriority);
    }
    setSearchParams(nextParams, { replace: true });
  };

  const selectedRequest = useMemo(
    () => requests.find((r) => r.id === selectedRequestId) ?? null,
    [requests, selectedRequestId],
  );

  const techNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const tech of technicians) map.set(tech.id, tech.name);
    return map;
  }, [technicians]);

  const filteredRequests = useMemo(() => {
    const priorityWeight: Record<IssuePriority, number> = {
      Critical: 4,
      High: 3,
      Medium: 2,
      Low: 1,
    };

    const q = query.trim().toLowerCase();

    return [...requests]
      .filter((req) => {
        if (statusFilter !== 'ALL' && req.status !== statusFilter) return false;
        if (priorityFilter !== 'ALL' && req.priority !== priorityFilter) return false;
        if (categoryFilter !== 'ALL' && req.category !== (categoryFilter as IssueCategory)) {
          return false;
        }
        if (q) {
          const hay =
            `${req.id} ${req.title} ${req.description} ${req.building} ${req.location} ${req.reportedBy}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'priority') {
          const diff = priorityWeight[b.priority] - priorityWeight[a.priority];
          if (diff !== 0) return diff;
        }
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [requests, query, statusFilter, priorityFilter, categoryFilter, sortBy]);

  const clearFilters = () => {
    setQuery('');
    setStatusFilter('ALL');
    setCategoryFilter('ALL');
    setSearchParams({});
  };

  const hasActiveFilters =
    query.trim() !== '' ||
    statusFilter !== 'ALL' ||
    priorityFilter !== 'ALL' ||
    categoryFilter !== 'ALL';

  const handleExport = () => {
    exportRequestsCsv(filteredRequests, techNameMap);
    addToast(
      'Filtered CSV exported',
      'success',
      `Exported ${filteredRequests.length} matching requests.`,
    );
  };

  return (
    <>
      <section className="page-header">
        <div>
          <h1>Maintenance Requests</h1>
          <p>
            Showing {filteredRequests.length} of {requests.length} total campus work orders.
          </p>
        </div>
        <div className="page-header-actions">
          <button type="button" className="btn btn-secondary" onClick={handleExport}>
            <Download size={16} />
            Export Filtered CSV
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate('/report')}
          >
            <PlusCircle size={16} />
            New Request
          </button>
        </div>
      </section>

      <section className="card">
        <div className="filter-toolbar">
          <div className="search-box">
            <Search size={16} />
            <input
              type="search"
              className="input"
              placeholder="Search by ID, title, building, room, or reporter..."
              aria-label="Search maintenance requests"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <select
            className="select"
            style={{ width: 'auto', minWidth: 145 }}
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Statuses</option>
            {ISSUE_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            className="select"
            style={{ width: 'auto', minWidth: 140 }}
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) => handlePriorityFilterChange(e.target.value)}
          >
            <option value="ALL">All Priorities</option>
            {ISSUE_PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <select
            className="select"
            style={{ width: 'auto', minWidth: 165 }}
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="ALL">All Categories</option>
            {ISSUE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            className="select"
            style={{ width: 'auto', minWidth: 145 }}
            aria-label="Sort requests"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'newest' | 'priority')}
          >
            <option value="newest">Sort: Newest First</option>
            <option value="priority">Sort: Highest Priority</option>
          </select>

          {hasActiveFilters && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={clearFilters}>
              <RotateCcw size={14} />
              Reset
            </button>
          )}
        </div>
      </section>

      <section className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {filteredRequests.length === 0 ? (
          <EmptyState
            title="No matching maintenance requests"
            description="Adjust your search query or filters, or submit a new campus issue."
            action={
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={clearFilters}>
                  Clear Filters
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => navigate('/report')}
                >
                  Report an Issue
                </button>
              </div>
            }
          />
        ) : (
          <div className="table-wrap">
            <table className={`data-table ${settings.compactTables ? 'compact' : ''}`}>
              <thead>
                <tr>
                  <th>Ticket</th>
                  <th>Issue &amp; Location</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Technician</th>
                  <th>Logged</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRequests.map((req: MaintenanceRequest) => (
                  <tr key={req.id}>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                        <span className="mono-id">{req.id}</span>
                        {req.isDemo && <DemoBadge label="Demo" />}
                      </div>
                    </td>
                    <td style={{ maxWidth: 320 }}>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                        {req.title}
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                        {req.building} — {req.location}
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-low">{req.category}</span>
                    </td>
                    <td>
                      <PriorityBadge priority={req.priority} />
                    </td>
                    <td>
                      <select
                        aria-label={`Status for ${req.id}`}
                        className="inline-select"
                        value={req.status}
                        onChange={(e) =>
                          updateRequestStatus(req.id, e.target.value as IssueStatus)
                        }
                      >
                        {ISSUE_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <select
                        aria-label={`Assign technician for ${req.id}`}
                        className="inline-select"
                        value={req.assignedTechId ?? ''}
                        onChange={(e) =>
                          assignTechnician(req.id, e.target.value ? e.target.value : null)
                        }
                      >
                        <option value="">Unassigned</option>
                        {technicians.map((tech) => (
                          <option key={tech.id} value={tech.id}>
                            {tech.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      {formatRelativeTime(req.createdAt)}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setSelectedRequestId(req.id)}
                      >
                        <Eye size={14} />
                        Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <RequestDetailModal
        request={selectedRequest}
        onClose={() => setSelectedRequestId(null)}
      />
    </>
  );
}
