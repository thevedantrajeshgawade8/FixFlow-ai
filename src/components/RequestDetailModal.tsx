import { Building2, Calendar, MapPin, Trash2, User } from 'lucide-react';
import { useFixFlow } from '../context/useFixFlow';
import { ISSUE_PRIORITIES, ISSUE_STATUSES } from '../data/demoData';
import type { IssuePriority, IssueStatus, MaintenanceRequest } from '../types';
import { formatDateTime } from '../utils/formatters';
import { DemoBadge, PriorityBadge, StatusBadge } from './Badges';
import { Modal } from './Modal';

interface RequestDetailModalProps {
  request: MaintenanceRequest | null;
  onClose: () => void;
}

export function RequestDetailModal({ request, onClose }: RequestDetailModalProps) {
  const {
    technicians,
    assets,
    updateRequestStatus,
    updateRequestPriority,
    assignTechnician,
    deleteRequest,
  } = useFixFlow();

  if (!request) return null;

  const linkedAsset = request.assetId
    ? assets.find((a) => a.id === request.assetId)
    : undefined;

  return (
    <Modal
      isOpen={Boolean(request)}
      onClose={onClose}
      title={`${request.id} — ${request.title}`}
      subtitle={`Logged ${formatDateTime(request.createdAt)} • Last updated ${formatDateTime(request.updatedAt)}`}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        <StatusBadge status={request.status} />
        <PriorityBadge priority={request.priority} />
        <span className="badge badge-low">{request.category}</span>
        {request.isDemo && <DemoBadge label="Simulated Demo Ticket" />}
      </div>

      <div
        style={{
          padding: '12px 14px',
          borderRadius: 12,
          background: 'var(--bg-surface-muted)',
          border: '1px solid var(--border-subtle)',
          fontSize: 13.5,
          color: 'var(--text-primary)',
          lineHeight: 1.55,
        }}
      >
        {request.description}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          gap: 12,
          fontSize: 12.5,
          color: 'var(--text-secondary)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Building2 size={15} color="var(--accent-blue)" />
          <span>
            <strong>Building:</strong> {request.building}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <MapPin size={15} color="var(--accent-cyan-dark)" />
          <span>
            <strong>Location:</strong> {request.location}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <User size={15} color="var(--accent-blue)" />
          <span>
            <strong>Reported By:</strong> {request.reportedBy}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Calendar size={15} color="var(--accent-cyan-dark)" />
          <span>
            <strong>Linked Asset:</strong>{' '}
            {linkedAsset ? `${linkedAsset.assetTag} (${linkedAsset.name})` : 'None'}
          </span>
        </div>
      </div>

      <div className="form-grid" style={{ paddingTop: 6, borderTop: '1px solid var(--border-subtle)' }}>
        <div className="form-field">
          <label className="form-label" htmlFor="modal-status-select">
            Workflow Status
          </label>
          <select
            id="modal-status-select"
            className="select"
            value={request.status}
            onChange={(e) => updateRequestStatus(request.id, e.target.value as IssueStatus)}
          >
            {ISSUE_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="modal-priority-select">
            Priority Level
          </label>
          <select
            id="modal-priority-select"
            className="select"
            value={request.priority}
            onChange={(e) =>
              updateRequestPriority(request.id, e.target.value as IssuePriority)
            }
          >
            {ISSUE_PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field full-span">
          <label className="form-label" htmlFor="modal-tech-select">
            Assigned Technician
          </label>
          <select
            id="modal-tech-select"
            className="select"
            value={request.assignedTechId ?? ''}
            onChange={(e) =>
              assignTechnician(request.id, e.target.value ? e.target.value : null)
            }
          >
            <option value="">Unassigned</option>
            {technicians.map((tech) => (
              <option key={tech.id} value={tech.id}>
                {tech.name} — {tech.specialty} ({tech.status})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          paddingTop: 6,
        }}
      >
        <button
          type="button"
          className="btn btn-danger-outline btn-sm"
          onClick={() => {
            deleteRequest(request.id);
            onClose();
          }}
        >
          <Trash2 size={14} />
          Remove Request
        </button>

        <button type="button" className="btn btn-primary" onClick={onClose}>
          Done
        </button>
      </div>
    </Modal>
  );
}
