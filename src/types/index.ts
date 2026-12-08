export type IssueCategory =
  | 'HVAC'
  | 'Electrical'
  | 'Plumbing'
  | 'Structural'
  | 'IT & AV'
  | 'Safety & Security'
  | 'Grounds & Custodial';

export type IssuePriority = 'Critical' | 'High' | 'Medium' | 'Low';

export type IssueStatus = 'Open' | 'In Progress' | 'Pending Parts' | 'Resolved';

export type AssetStatus = 'Operational' | 'Needs Inspection' | 'Maintenance' | 'Offline';

export type TechnicianStatus = 'Available' | 'On Assignment' | 'Off Shift';

export interface MaintenanceRequest {
  id: string;
  title: string;
  description: string;
  location: string;
  building: string;
  category: IssueCategory;
  priority: IssuePriority;
  status: IssueStatus;
  reportedBy: string;
  assignedTechId: string | null;
  assetId: string | null;
  createdAt: string;
  updatedAt: string;
  isDemo?: boolean;
}

export interface CampusAsset {
  id: string;
  assetTag: string;
  name: string;
  category: IssueCategory;
  building: string;
  location: string;
  status: AssetStatus;
  healthScore: number;
  lastInspected: string;
  nextServiceDue: string;
  manufacturer: string;
  isDemo?: boolean;
}

export interface Technician {
  id: string;
  name: string;
  role: string;
  specialty: IssueCategory;
  status: TechnicianStatus;
  email: string;
  phone: string;
  zone: string;
  resolvedCount: number;
  avgResponseHours: number;
  isDemo?: boolean;
}

export interface ActivityEvent {
  id: string;
  type: 'created' | 'status_changed' | 'assigned' | 'asset_updated' | 'system';
  message: string;
  actor: string;
  timestamp: string;
  requestId?: string;
}

export interface WorkspaceSettings {
  campusName: string;
  defaultBuilding: string;
  criticalSlaHours: number;
  highSlaHours: number;
  autoAssignByCategory: boolean;
  emailAlertsEnabled: boolean;
  compactTables: boolean;
  showDemoBanners: boolean;
}

export type ToastVariant = 'success' | 'info' | 'warning' | 'error';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
}

export interface HistoricalActivityPoint {
  label: string;
  reported: number;
  resolved: number;
  preventive: number;
}
