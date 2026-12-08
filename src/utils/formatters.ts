import type { MaintenanceRequest } from '../types';

export function formatRelativeTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;

  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function exportRequestsCsv(requests: MaintenanceRequest[], techNameMap: Map<string, string>): void {
  const headers = [
    'ID',
    'Title',
    'Building',
    'Location',
    'Category',
    'Priority',
    'Status',
    'Assigned Technician',
    'Reported By',
    'Created At',
    'Updated At',
    'Dataset',
  ];

  const escapeCell = (value: string) => `"${value.replace(/"/g, '""')}"`;

  const rows = requests.map((req) => [
    req.id,
    req.title,
    req.building,
    req.location,
    req.category,
    req.priority,
    req.status,
    req.assignedTechId ? (techNameMap.get(req.assignedTechId) ?? 'Unassigned') : 'Unassigned',
    req.reportedBy,
    req.createdAt,
    req.updatedAt,
    req.isDemo ? 'Demo' : 'User Created',
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map((cell) => escapeCell(String(cell))).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `fixflow-requests-${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
