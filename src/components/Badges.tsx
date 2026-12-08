import type {
  AssetStatus,
  IssuePriority,
  IssueStatus,
  TechnicianStatus,
} from '../types';

export function PriorityBadge({ priority }: { priority: IssuePriority }) {
  const cls =
    priority === 'Critical'
      ? 'badge-critical'
      : priority === 'High'
        ? 'badge-high'
        : priority === 'Medium'
          ? 'badge-medium'
          : 'badge-low';

  return (
    <span className={`badge ${cls}`}>
      <span className="badge-dot" aria-hidden="true" />
      {priority}
    </span>
  );
}

export function StatusBadge({ status }: { status: IssueStatus }) {
  const cls =
    status === 'Open'
      ? 'badge-open'
      : status === 'In Progress'
        ? 'badge-progress'
        : status === 'Pending Parts'
          ? 'badge-pending'
          : 'badge-resolved';

  return (
    <span className={`badge ${cls}`}>
      <span className="badge-dot" aria-hidden="true" />
      {status}
    </span>
  );
}

export function AssetStatusBadge({ status }: { status: AssetStatus }) {
  const cls =
    status === 'Operational'
      ? 'badge-resolved'
      : status === 'Needs Inspection'
        ? 'badge-pending'
        : status === 'Maintenance'
          ? 'badge-progress'
          : 'badge-critical';

  return (
    <span className={`badge ${cls}`}>
      <span className="badge-dot" aria-hidden="true" />
      {status}
    </span>
  );
}

export function TechStatusBadge({ status }: { status: TechnicianStatus }) {
  const cls =
    status === 'Available'
      ? 'badge-resolved'
      : status === 'On Assignment'
        ? 'badge-progress'
        : 'badge-low';

  return (
    <span className={`badge ${cls}`}>
      <span className="badge-dot" aria-hidden="true" />
      {status}
    </span>
  );
}

export function DemoBadge({ label = 'Demo Data' }: { label?: string }) {
  return <span className="badge badge-demo">{label}</span>;
}
