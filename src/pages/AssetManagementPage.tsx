import { useMemo, useState, type FormEvent } from 'react';
import {
  Activity,
  Building2,
  MapPin,
  Plus,
  RotateCcw,
  Search,
  Wrench,
} from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AssetStatusBadge, DemoBadge } from '../components/Badges';
import { EmptyState } from '../components/EmptyState';
import { Modal } from '../components/Modal';
import { StatCard } from '../components/StatCard';
import { useFixFlow } from '../context/useFixFlow';
import { CAMPUS_BUILDINGS, ISSUE_CATEGORIES } from '../data/demoData';
import type { AssetStatus, CampusAsset, IssueCategory } from '../types';

const ASSET_STATUSES: readonly AssetStatus[] = [
  'Operational',
  'Needs Inspection',
  'Maintenance',
  'Offline',
] as const;

export function AssetManagementPage() {
  const { assets, requests, createAsset, updateAssetStatus, addToast } = useFixFlow();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState('');
  const [buildingFilter, setBuildingFilter] = useState('ALL');
  const [localStatusFilter, setLocalStatusFilter] = useState<string | null>(null);

  const statusFilter =
    localStatusFilter ??
    (searchParams.get('filter') === 'attention' ? 'ATTENTION' : 'ALL');

  const [modalOpen, setModalOpen] = useState(false);
  const [assetTag, setAssetTag] = useState('');
  const [assetName, setAssetName] = useState('');
  const [assetCategory, setAssetCategory] = useState<IssueCategory>('HVAC');
  const [assetBuilding, setAssetBuilding] = useState<string>(CAMPUS_BUILDINGS[0]);
  const [assetLocation, setAssetLocation] = useState('');
  const [assetStatus, setAssetStatus] = useState<AssetStatus>('Operational');
  const [assetHealth, setAssetHealth] = useState('92');
  const [assetManufacturer, setAssetManufacturer] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const openTicketCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const req of requests) {
      if (req.assetId && req.status !== 'Resolved') {
        map.set(req.assetId, (map.get(req.assetId) ?? 0) + 1);
      }
    }
    return map;
  }, [requests]);

  const filteredAssets = useMemo(() => {
    const q = query.trim().toLowerCase();
    return assets.filter((asset) => {
      if (buildingFilter !== 'ALL' && asset.building !== buildingFilter) return false;
      if (statusFilter === 'ATTENTION' && asset.status === 'Operational') return false;
      if (
        statusFilter !== 'ALL' &&
        statusFilter !== 'ATTENTION' &&
        asset.status !== statusFilter
      ) {
        return false;
      }
      if (q) {
        const hay =
          `${asset.assetTag} ${asset.name} ${asset.building} ${asset.location} ${asset.manufacturer}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [assets, query, buildingFilter, statusFilter]);

  const summary = useMemo(() => {
    const operational = assets.filter((a) => a.status === 'Operational').length;
    const attention = assets.filter((a) => a.status !== 'Operational').length;
    const avgHealth =
      assets.length > 0
        ? Math.round(assets.reduce((sum, a) => sum + a.healthScore, 0) / assets.length)
        : 0;
    return { total: assets.length, operational, attention, avgHealth };
  }, [assets]);

  const handleCreateAsset = (e: FormEvent) => {
    e.preventDefault();
    if (assetTag.trim().length < 3 || assetName.trim().length < 3 || assetLocation.trim().length < 3) {
      setFormError('Asset Tag, Name, and Location are required (min 3 characters each).');
      addToast('Missing required asset details', 'error');
      return;
    }

    createAsset({
      assetTag,
      name: assetName,
      category: assetCategory,
      building: assetBuilding,
      location: assetLocation,
      status: assetStatus,
      healthScore: Number(assetHealth) || 90,
      manufacturer: assetManufacturer,
    });

    setModalOpen(false);
    setAssetTag('');
    setAssetName('');
    setAssetLocation('');
    setAssetManufacturer('');
    setFormError(null);
  };

  const resetFilters = () => {
    setQuery('');
    setBuildingFilter('ALL');
    setLocalStatusFilter(null);
    setSearchParams({});
  };

  return (
    <>
      <section className="page-header">
        <div>
          <h1>Campus Asset Management</h1>
          <p>
            Track critical campus equipment, simulated health scores, and linked work
            orders.
          </p>
        </div>
        <div className="page-header-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setModalOpen(true)}
          >
            <Plus size={16} />
            Register Asset
          </button>
        </div>
      </section>

      <section className="kpi-grid">
        <StatCard
          label="Tracked Assets"
          value={summary.total}
          subtitle="Campus equipment registry"
          icon={<Building2 size={20} />}
          accent="blue"
        />
        <StatCard
          label="Operational"
          value={summary.operational}
          subtitle="Running within normal range"
          icon={<Activity size={20} />}
          accent="emerald"
        />
        <StatCard
          label="Needs Attention"
          value={summary.attention}
          subtitle="Inspection, maintenance, or offline"
          icon={<Wrench size={20} />}
          accent="amber"
        />
        <StatCard
          label="Avg. Health Score"
          value={`${summary.avgHealth}%`}
          subtitle="Simulated composite index"
          icon={<Activity size={20} />}
          accent="cyan"
        />
      </section>

      <section className="card">
        <div className="filter-toolbar">
          <div className="search-box">
            <Search size={16} />
            <input
              type="search"
              className="input"
              placeholder="Search by asset tag, equipment name, or manufacturer..."
              aria-label="Search assets"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <select
            className="select"
            style={{ width: 'auto', minWidth: 195 }}
            aria-label="Filter by building"
            value={buildingFilter}
            onChange={(e) => setBuildingFilter(e.target.value)}
          >
            <option value="ALL">All Buildings</option>
            {CAMPUS_BUILDINGS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>

          <select
            className="select"
            style={{ width: 'auto', minWidth: 165 }}
            aria-label="Filter by asset status"
            value={statusFilter}
            onChange={(e) => {
              const val = e.target.value;
              setLocalStatusFilter(val);
              if (val !== 'ATTENTION' && searchParams.has('filter')) {
                setSearchParams({}, { replace: true });
              }
            }}
          >
            <option value="ALL">All Statuses</option>
            <option value="ATTENTION">Flagged (Non-Operational)</option>
            {ASSET_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          {(query !== '' || buildingFilter !== 'ALL' || statusFilter !== 'ALL') && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={resetFilters}>
              <RotateCcw size={14} />
              Reset
            </button>
          )}
        </div>
      </section>

      {filteredAssets.length === 0 ? (
        <section className="card">
          <EmptyState
            title="No assets match your filters"
            description="Reset the filters or register a new campus asset."
            action={
              <button type="button" className="btn btn-secondary" onClick={resetFilters}>
                Reset Filters
              </button>
            }
          />
        </section>
      ) : (
        <section className="cards-grid-3">
          {filteredAssets.map((asset: CampusAsset) => {
            const linkedOpenCount = openTicketCounts.get(asset.id) ?? 0;
            const healthColor =
              asset.healthScore >= 80
                ? '#10b981'
                : asset.healthScore >= 60
                  ? '#f59e0b'
                  : '#dc2626';

            return (
              <article
                key={asset.id}
                className="card"
                style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 8,
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span className="mono-id">{asset.assetTag}</span>
                      {asset.isDemo && <DemoBadge label="Demo" />}
                    </div>
                    <h2 style={{ fontSize: 15.5, fontWeight: 700, marginTop: 6 }}>
                      {asset.name}
                    </h2>
                  </div>
                  <AssetStatusBadge status={asset.status} />
                </div>

                <div
                  style={{
                    fontSize: 12.5,
                    color: 'var(--text-secondary)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 5,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Building2 size={14} color="var(--accent-blue)" />
                    <span>{asset.building}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <MapPin size={14} color="var(--accent-cyan-dark)" />
                    <span>{asset.location}</span>
                  </div>
                </div>

                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: 12,
                      fontWeight: 600,
                      marginBottom: 6,
                    }}
                  >
                    <span style={{ color: 'var(--text-muted)' }}>
                      Condition Score (Simulated)
                    </span>
                    <span style={{ color: healthColor }}>{asset.healthScore}%</span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${asset.healthScore}%`,
                        backgroundColor: healthColor,
                      }}
                    />
                  </div>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                    gap: 8,
                    fontSize: 11.5,
                    color: 'var(--text-muted)',
                    paddingTop: 8,
                    borderTop: '1px solid var(--border-subtle)',
                  }}
                >
                  <div>
                    <strong style={{ display: 'block', color: 'var(--text-secondary)' }}>
                      Category
                    </strong>
                    {asset.category}
                  </div>
                  <div>
                    <strong style={{ display: 'block', color: 'var(--text-secondary)' }}>
                      Active Tickets
                    </strong>
                    {linkedOpenCount} open
                  </div>
                  <div>
                    <strong style={{ display: 'block', color: 'var(--text-secondary)' }}>
                      Manufacturer
                    </strong>
                    {asset.manufacturer}
                  </div>
                  <div>
                    <strong style={{ display: 'block', color: 'var(--text-secondary)' }}>
                      Next Service
                    </strong>
                    {asset.nextServiceDue}
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    marginTop: 'auto',
                    paddingTop: 6,
                  }}
                >
                  <select
                    aria-label={`Status for ${asset.assetTag}`}
                    className="inline-select"
                    value={asset.status}
                    onChange={(e) =>
                      updateAssetStatus(asset.id, e.target.value as AssetStatus)
                    }
                  >
                    {ASSET_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() =>
                      navigate('/report', {
                        state: {
                          assetId: asset.id,
                          building: asset.building,
                          location: asset.location,
                          category: asset.category,
                          title: `Issue reported on ${asset.assetTag} (${asset.name})`,
                        },
                      })
                    }
                  >
                    Report Issue
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setFormError(null);
        }}
        title="Register Campus Asset"
        subtitle="Add equipment to your local campus asset inventory"
      >
        <form onSubmit={handleCreateAsset} className="form-grid" noValidate>
          <div className="form-field">
            <label className="form-label" htmlFor="new-asset-tag">
              Asset Tag<span className="required-star">*</span>
            </label>
            <input
              id="new-asset-tag"
              type="text"
              className="input"
              placeholder="e.g., HVAC-CLB-08"
              value={assetTag}
              onChange={(e) => setAssetTag(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="new-asset-category">
              Category
            </label>
            <select
              id="new-asset-category"
              className="select"
              value={assetCategory}
              onChange={(e) => setAssetCategory(e.target.value as IssueCategory)}
            >
              {ISSUE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field full-span">
            <label className="form-label" htmlFor="new-asset-name">
              Equipment Name<span className="required-star">*</span>
            </label>
            <input
              id="new-asset-name"
              type="text"
              className="input"
              placeholder="e.g., Rooftop Air Handler AHU-08"
              value={assetName}
              onChange={(e) => setAssetName(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="new-asset-building">
              Building
            </label>
            <select
              id="new-asset-building"
              className="select"
              value={assetBuilding}
              onChange={(e) => setAssetBuilding(e.target.value)}
            >
              {CAMPUS_BUILDINGS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="new-asset-location">
              Location<span className="required-star">*</span>
            </label>
            <input
              id="new-asset-location"
              type="text"
              className="input"
              placeholder="e.g., Roof Bay North"
              value={assetLocation}
              onChange={(e) => setAssetLocation(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="new-asset-status">
              Initial Status
            </label>
            <select
              id="new-asset-status"
              className="select"
              value={assetStatus}
              onChange={(e) => setAssetStatus(e.target.value as AssetStatus)}
            >
              {ASSET_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="new-asset-health">
              Health Score (0–100)
            </label>
            <input
              id="new-asset-health"
              type="number"
              min={0}
              max={100}
              className="input"
              value={assetHealth}
              onChange={(e) => setAssetHealth(e.target.value)}
            />
          </div>

          <div className="form-field full-span">
            <label className="form-label" htmlFor="new-asset-mfg">
              Manufacturer (Optional)
            </label>
            <input
              id="new-asset-mfg"
              type="text"
              className="input"
              placeholder="e.g., Carrier Commercial"
              value={assetManufacturer}
              onChange={(e) => setAssetManufacturer(e.target.value)}
            />
          </div>

          {formError && (
            <div className="form-field full-span">
              <span className="field-error">{formError}</span>
            </div>
          )}

          <div
            className="form-field full-span"
            style={{
              flexDirection: 'row',
              justifyContent: 'flex-end',
              gap: 10,
              marginTop: 6,
            }}
          >
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save Asset
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
