import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  DEFAULT_SETTINGS,
  DEMO_ACTIVITY_FEED,
  DEMO_ASSETS,
  DEMO_REQUESTS,
  DEMO_TECHNICIANS,
} from '../data/demoData';
import type {
  ActivityEvent,
  AssetStatus,
  CampusAsset,
  IssuePriority,
  IssueStatus,
  MaintenanceRequest,
  Technician,
  TechnicianStatus,
  ToastMessage,
  ToastVariant,
  WorkspaceSettings,
} from '../types';
import {
  FixFlowContext,
  type CreateAssetInput,
  type CreateRequestInput,
  type FixFlowContextValue,
} from './useFixFlow';

const STORAGE_KEYS = {
  REQUESTS: 'fixflow_requests_v1',
  ASSETS: 'fixflow_assets_v1',
  TECHNICIANS: 'fixflow_technicians_v1',
  ACTIVITY: 'fixflow_activity_v1',
  SETTINGS: 'fixflow_settings_v1',
} as const;

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export function FixFlowProvider({ children }: { children: ReactNode }) {
  const [requests, setRequests] = useState<MaintenanceRequest[]>(() =>
    readStorage<MaintenanceRequest[]>(STORAGE_KEYS.REQUESTS, DEMO_REQUESTS),
  );
  const [assets, setAssets] = useState<CampusAsset[]>(() =>
    readStorage<CampusAsset[]>(STORAGE_KEYS.ASSETS, DEMO_ASSETS),
  );
  const [technicians, setTechnicians] = useState<Technician[]>(() =>
    readStorage<Technician[]>(STORAGE_KEYS.TECHNICIANS, DEMO_TECHNICIANS),
  );
  const [activityFeed, setActivityFeed] = useState<ActivityEvent[]>(() =>
    readStorage<ActivityEvent[]>(STORAGE_KEYS.ACTIVITY, DEMO_ACTIVITY_FEED),
  );
  const [settings, setSettings] = useState<WorkspaceSettings>(() =>
    readStorage<WorkspaceSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS),
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.REQUESTS, requests);
  }, [requests]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.ASSETS, assets);
  }, [assets]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.TECHNICIANS, technicians);
  }, [technicians]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.ACTIVITY, activityFeed);
  }, [activityFeed]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.SETTINGS, settings);
  }, [settings]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const addToast = useCallback(
    (title: string, variant: ToastVariant = 'info', description?: string) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 4200);
    },
    [],
  );

  const pushActivity = useCallback((event: Omit<ActivityEvent, 'id' | 'timestamp'>) => {
    const entry: ActivityEvent = {
      ...event,
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
    };
    setActivityFeed((prev) => [entry, ...prev].slice(0, 30));
  }, []);

  const createRequest = useCallback(
    (input: CreateRequestInput): MaintenanceRequest => {
      const now = new Date().toISOString();
      const maxNumericId = requests.reduce((max, item) => {
        const match = /(\d+)$/.exec(item.id);
        const num = match ? Number.parseInt(match[1], 10) : 2048;
        return Math.max(max, num);
      }, 2048);

      let autoTechId: string | null = null;
      if (settings.autoAssignByCategory) {
        const matchedTech =
          technicians.find(
            (t) => t.specialty === input.category && t.status !== 'Off Shift',
          ) ?? technicians.find((t) => t.status === 'Available');
        autoTechId = matchedTech ? matchedTech.id : null;
      }

      const newRequest: MaintenanceRequest = {
        id: `REQ-${maxNumericId + 1}`,
        title: input.title.trim(),
        description: input.description.trim(),
        building: input.building.trim(),
        location: input.location.trim(),
        category: input.category,
        priority: input.priority,
        status: 'Open',
        reportedBy: input.reportedBy?.trim() || 'Campus Operations User',
        assignedTechId: autoTechId,
        assetId: input.assetId ?? null,
        createdAt: now,
        updatedAt: now,
        isDemo: false,
      };

      setRequests((prev) => [newRequest, ...prev]);

      const assignedName = autoTechId
        ? technicians.find((t) => t.id === autoTechId)?.name
        : null;

      pushActivity({
        type: 'created',
        message: `${newRequest.id} created: ${newRequest.title}${assignedName ? ` (auto-routed to ${assignedName})` : ''}`,
        actor: newRequest.reportedBy,
        requestId: newRequest.id,
      });

      addToast(
        `Issue ${newRequest.id} submitted`,
        'success',
        assignedName
          ? `Saved locally and routed to ${assignedName}.`
          : 'Saved to your local campus request queue.',
      );

      return newRequest;
    },
    [requests, settings.autoAssignByCategory, technicians, pushActivity, addToast],
  );

  const updateRequestStatus = useCallback(
    (id: string, status: IssueStatus) => {
      const target = requests.find((r) => r.id === id);
      if (!target || target.status === status) return;

      const now = new Date().toISOString();
      setRequests((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status, updatedAt: now } : item)),
      );

      if (status === 'Resolved' && target.assignedTechId) {
        setTechnicians((prev) =>
          prev.map((tech) =>
            tech.id === target.assignedTechId
              ? { ...tech, resolvedCount: tech.resolvedCount + 1 }
              : tech,
          ),
        );
      }

      pushActivity({
        type: 'status_changed',
        message: `${id} status updated from ${target.status} to ${status}`,
        actor: 'Operations Console',
        requestId: id,
      });

      addToast(`${id} marked ${status}`, 'success');
    },
    [requests, pushActivity, addToast],
  );

  const updateRequestPriority = useCallback(
    (id: string, priority: IssuePriority) => {
      const target = requests.find((r) => r.id === id);
      if (!target || target.priority === priority) return;

      setRequests((prev) =>
        prev.map((item) =>
          item.id === id
            ? { ...item, priority, updatedAt: new Date().toISOString() }
            : item,
        ),
      );

      pushActivity({
        type: 'status_changed',
        message: `${id} priority adjusted to ${priority}`,
        actor: 'Operations Console',
        requestId: id,
      });

      addToast(`${id} priority set to ${priority}`, 'info');
    },
    [requests, pushActivity, addToast],
  );

  const assignTechnician = useCallback(
    (requestId: string, techId: string | null) => {
      const target = requests.find((r) => r.id === requestId);
      if (!target) return;

      const tech = techId ? technicians.find((t) => t.id === techId) : null;
      setRequests((prev) =>
        prev.map((item) =>
          item.id === requestId
            ? { ...item, assignedTechId: techId, updatedAt: new Date().toISOString() }
            : item,
        ),
      );

      pushActivity({
        type: 'assigned',
        message: tech
          ? `${requestId} assigned to ${tech.name}`
          : `${requestId} unassigned`,
        actor: 'Dispatch Coordinator',
        requestId,
      });

      addToast(
        tech ? `Assigned to ${tech.name}` : `Technician unassigned from ${requestId}`,
        'info',
      );
    },
    [requests, technicians, pushActivity, addToast],
  );

  const deleteRequest = useCallback(
    (id: string) => {
      setRequests((prev) => prev.filter((item) => item.id !== id));
      pushActivity({
        type: 'system',
        message: `${id} removed from active workspace`,
        actor: 'Operations Console',
      });
      addToast(`${id} removed`, 'warning');
    },
    [pushActivity, addToast],
  );

  const createAsset = useCallback(
    (input: CreateAssetInput): CampusAsset => {
      const newAsset: CampusAsset = {
        id: `asset-${Date.now().toString(36)}`,
        assetTag: input.assetTag.trim().toUpperCase(),
        name: input.name.trim(),
        category: input.category,
        building: input.building.trim(),
        location: input.location.trim(),
        status: input.status,
        healthScore: Math.max(0, Math.min(100, Math.round(input.healthScore))),
        lastInspected: new Date().toISOString().slice(0, 10),
        nextServiceDue: new Date(Date.now() + 45 * 86400000).toISOString().slice(0, 10),
        manufacturer: input.manufacturer.trim() || 'Standard Campus Equipment',
        isDemo: false,
      };
      setAssets((prev) => [newAsset, ...prev]);
      pushActivity({
        type: 'asset_updated',
        message: `New asset registered: ${newAsset.assetTag} (${newAsset.name})`,
        actor: 'Asset Registry',
      });
      addToast(`Asset ${newAsset.assetTag} registered`, 'success');
      return newAsset;
    },
    [pushActivity, addToast],
  );

  const updateAssetStatus = useCallback(
    (assetId: string, status: AssetStatus) => {
      const target = assets.find((a) => a.id === assetId);
      if (!target || target.status === status) return;

      const scoreAdjustment =
        status === 'Operational'
          ? Math.max(target.healthScore, 88)
          : status === 'Offline'
            ? Math.min(target.healthScore, 42)
            : target.healthScore;

      setAssets((prev) =>
        prev.map((asset) =>
          asset.id === assetId
            ? {
                ...asset,
                status,
                healthScore: scoreAdjustment,
                lastInspected: new Date().toISOString().slice(0, 10),
              }
            : asset,
        ),
      );

      pushActivity({
        type: 'asset_updated',
        message: `Asset ${target.assetTag} status changed to ${status}`,
        actor: 'Asset Inspector',
      });
      addToast(`${target.assetTag} marked ${status}`, 'info');
    },
    [assets, pushActivity, addToast],
  );

  const updateTechnicianStatus = useCallback(
    (techId: string, status: TechnicianStatus) => {
      const target = technicians.find((t) => t.id === techId);
      if (!target || target.status === status) return;
      setTechnicians((prev) =>
        prev.map((tech) => (tech.id === techId ? { ...tech, status } : tech)),
      );
      addToast(`${target.name} is now ${status}`, 'info');
    },
    [technicians, addToast],
  );

  const updateSettings = useCallback(
    (next: Partial<WorkspaceSettings>) => {
      setSettings((prev) => ({ ...prev, ...next }));
      addToast('Workspace settings saved locally', 'success');
    },
    [addToast],
  );

  const resetDemoData = useCallback(() => {
    setRequests(DEMO_REQUESTS);
    setAssets(DEMO_ASSETS);
    setTechnicians(DEMO_TECHNICIANS);
    setActivityFeed(DEMO_ACTIVITY_FEED);
    setSettings(DEFAULT_SETTINGS);
    addToast(
      'Demonstration data restored',
      'info',
      'All sample campus requests, assets, and technicians have been reset.',
    );
  }, [addToast]);

  const value = useMemo<FixFlowContextValue>(
    () => ({
      requests,
      assets,
      technicians,
      activityFeed,
      settings,
      toasts,
      createRequest,
      updateRequestStatus,
      updateRequestPriority,
      assignTechnician,
      deleteRequest,
      createAsset,
      updateAssetStatus,
      updateTechnicianStatus,
      updateSettings,
      resetDemoData,
      addToast,
      dismissToast,
    }),
    [
      requests,
      assets,
      technicians,
      activityFeed,
      settings,
      toasts,
      createRequest,
      updateRequestStatus,
      updateRequestPriority,
      assignTechnician,
      deleteRequest,
      createAsset,
      updateAssetStatus,
      updateTechnicianStatus,
      updateSettings,
      resetDemoData,
      addToast,
      dismissToast,
    ],
  );

  return <FixFlowContext.Provider value={value}>{children}</FixFlowContext.Provider>;
}
