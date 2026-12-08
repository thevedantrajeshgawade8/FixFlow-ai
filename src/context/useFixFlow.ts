import { createContext, useContext } from 'react';
import type {
  ActivityEvent,
  AssetStatus,
  CampusAsset,
  IssueCategory,
  IssuePriority,
  IssueStatus,
  MaintenanceRequest,
  Technician,
  TechnicianStatus,
  ToastMessage,
  ToastVariant,
  WorkspaceSettings,
} from '../types';

export interface CreateRequestInput {
  title: string;
  description: string;
  building: string;
  location: string;
  category: IssueCategory;
  priority: IssuePriority;
  reportedBy?: string;
  assetId?: string | null;
}

export interface CreateAssetInput {
  assetTag: string;
  name: string;
  category: IssueCategory;
  building: string;
  location: string;
  status: AssetStatus;
  healthScore: number;
  manufacturer: string;
}

export interface FixFlowContextValue {
  requests: MaintenanceRequest[];
  assets: CampusAsset[];
  technicians: Technician[];
  activityFeed: ActivityEvent[];
  settings: WorkspaceSettings;
  toasts: ToastMessage[];
  createRequest: (input: CreateRequestInput) => MaintenanceRequest;
  updateRequestStatus: (id: string, status: IssueStatus) => void;
  updateRequestPriority: (id: string, priority: IssuePriority) => void;
  assignTechnician: (requestId: string, techId: string | null) => void;
  deleteRequest: (id: string) => void;
  createAsset: (input: CreateAssetInput) => CampusAsset;
  updateAssetStatus: (assetId: string, status: AssetStatus) => void;
  updateTechnicianStatus: (techId: string, status: TechnicianStatus) => void;
  updateSettings: (next: Partial<WorkspaceSettings>) => void;
  resetDemoData: () => void;
  addToast: (title: string, variant?: ToastVariant, description?: string) => void;
  dismissToast: (id: string) => void;
}

export const FixFlowContext = createContext<FixFlowContextValue | null>(null);

export function useFixFlow(): FixFlowContextValue {
  const ctx = useContext(FixFlowContext);
  if (!ctx) {
    throw new Error('useFixFlow must be used inside FixFlowProvider');
  }
  return ctx;
}
