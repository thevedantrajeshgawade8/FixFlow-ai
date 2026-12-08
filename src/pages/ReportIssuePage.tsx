import { useMemo, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Cpu,
  RotateCcw,
  Send,
  Sparkles,
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { DemoBadge, PriorityBadge, StatusBadge } from '../components/Badges';
import { useFixFlow } from '../context/useFixFlow';
import {
  CAMPUS_BUILDINGS,
  ISSUE_CATEGORIES,
  ISSUE_PRIORITIES,
} from '../data/demoData';
import type { IssueCategory, IssuePriority } from '../types';
import { formatRelativeTime } from '../utils/formatters';

interface ReportPrefillState {
  assetId?: string;
  building?: string;
  location?: string;
  category?: IssueCategory;
  title?: string;
}

interface FormErrors {
  title?: string;
  description?: string;
  building?: string;
  location?: string;
}

function getLocalHeuristicSuggestion(
  title: string,
  description: string,
): { category: IssueCategory; priority: IssuePriority; reason: string } {
  const text = `${title} ${description}`.toLowerCase();

  let category: IssueCategory = 'Structural';
  let reason = 'Default structural/facilities routing';

  if (/(hvac|chiller|air|ac|cooling|heating|thermostat|vent|humidity)/.test(text)) {
    category = 'HVAC';
    reason = 'Matched climate/HVAC keywords';
  } else if (/(power|breaker|outlet|light|electric|panel|voltage|ups|flicker)/.test(text)) {
    category = 'Electrical';
    reason = 'Matched electrical/power keywords';
  } else if (/(water|leak|pipe|drain|sink|shower|boiler|pump|flood)/.test(text)) {
    category = 'Plumbing';
    reason = 'Matched plumbing/water keywords';
  } else if (/(projector|hdmi|av|wifi|network|audio|screen|lectern)/.test(text)) {
    category = 'IT & AV';
    reason = 'Matched IT/audiovisual keywords';
  } else if (/(badge|lock|fire|alarm|camera|security|door|access)/.test(text)) {
    category = 'Safety & Security';
    reason = 'Matched access/safety keywords';
  } else if (/(trash|spill|lawn|walkway|custodial|snow|clean)/.test(text)) {
    category = 'Grounds & Custodial';
    reason = 'Matched grounds/custodial keywords';
  }

  let priority: IssuePriority = 'Medium';
  if (/(fire|smoke|flood|spark|offline|outage|critical|urgent|hazard|gas)/.test(text)) {
    priority = 'Critical';
  } else if (/(broken|failed|no hot water|security|intermittent|trip|loss)/.test(text)) {
    priority = 'High';
  } else if (/(minor|cosmetic|squeak|scuff|routine)/.test(text)) {
    priority = 'Low';
  }

  return { category, priority, reason };
}

export function ReportIssuePage() {
  const routeState = useLocation().state as ReportPrefillState | null;
  const navigate = useNavigate();
  const { assets, requests, settings, createRequest, addToast } = useFixFlow();

  const [title, setTitle] = useState(routeState?.title ?? '');
  const [description, setDescription] = useState('');
  const [building, setBuilding] = useState(
    routeState?.building ?? settings.defaultBuilding,
  );
  const [location, setLocation] = useState(routeState?.location ?? '');
  const [category, setCategory] = useState<IssueCategory>(
    routeState?.category ?? 'HVAC',
  );
  const [priority, setPriority] = useState<IssuePriority>('Medium');
  const [reportedBy, setReportedBy] = useState('');
  const [assetId, setAssetId] = useState(routeState?.assetId ?? '');
  const [errors, setErrors] = useState<FormErrors>({});

  const localPreview = useMemo(
    () => getLocalHeuristicSuggestion(title, description),
    [title, description],
  );

  const userSubmittedRecent = useMemo(
    () => requests.filter((r) => !r.isDemo).slice(0, 4),
    [requests],
  );

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};
    if (title.trim().length < 5) {
      nextErrors.title = 'Please enter a concise title (at least 5 characters).';
    }
    if (description.trim().length < 12) {
      nextErrors.description =
        'Please describe the issue and impact (at least 12 characters).';
    }
    if (!building.trim()) {
      nextErrors.building = 'Please select a campus building.';
    }
    if (location.trim().length < 3) {
      nextErrors.location = 'Please specify a room, floor, or zone (min 3 characters).';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!validate()) {
      addToast('Please check highlighted fields', 'error', 'Some required details are missing.');
      return;
    }

    createRequest({
      title,
      description,
      building,
      location,
      category,
      priority,
      reportedBy,
      assetId: assetId || null,
    });

    setTitle('');
    setDescription('');
    setLocation('');
    setReportedBy('');
    setAssetId('');
    setErrors({});
  };

  const handleResetForm = () => {
    setTitle('');
    setDescription('');
    setBuilding(settings.defaultBuilding);
    setLocation('');
    setCategory('HVAC');
    setPriority('Medium');
    setReportedBy('');
    setAssetId('');
    setErrors({});
  };

  return (
    <>
      <section className="page-header">
        <div>
          <h1>Report a Maintenance Issue</h1>
          <p>
            Submitted requests are validated, assigned a ticket ID, and persisted in{' '}
            <code>localStorage</code>.
          </p>
        </div>
        <div className="page-header-actions">
          <Link to="/requests" className="btn btn-secondary">
            View Request Queue ({requests.length})
          </Link>
        </div>
      </section>

      <div className="two-col-split">
        <form className="card" onSubmit={handleSubmit} noValidate>
          <div className="card-header">
            <div>
              <h2 className="card-title">Issue Details</h2>
              <p className="card-subtitle">
                Complete all required fields marked with *
              </p>
            </div>
          </div>

          <div className="form-grid">
            <div className="form-field full-span">
              <label className="form-label" htmlFor="issue-title">
                Issue Title<span className="required-star">*</span>
              </label>
              <input
                id="issue-title"
                type="text"
                className={`input ${errors.title ? 'error' : ''}`}
                placeholder="e.g., Lecture Hall 202 air handler making loud rattling noise"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
                }}
              />
              {errors.title && <span className="field-error">{errors.title}</span>}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="issue-building">
                Campus Building<span className="required-star">*</span>
              </label>
              <select
                id="issue-building"
                className={`select ${errors.building ? 'error' : ''}`}
                value={building}
                onChange={(e) => setBuilding(e.target.value)}
              >
                {CAMPUS_BUILDINGS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
              {errors.building && <span className="field-error">{errors.building}</span>}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="issue-location">
                Room / Exact Location<span className="required-star">*</span>
              </label>
              <input
                id="issue-location"
                type="text"
                className={`input ${errors.location ? 'error' : ''}`}
                placeholder="e.g., Floor 3, Mechanical Room 304B"
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  if (errors.location) {
                    setErrors((prev) => ({ ...prev, location: undefined }));
                  }
                }}
              />
              {errors.location && <span className="field-error">{errors.location}</span>}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="issue-category">
                Category<span className="required-star">*</span>
              </label>
              <select
                id="issue-category"
                className="select"
                value={category}
                onChange={(e) => setCategory(e.target.value as IssueCategory)}
              >
                {ISSUE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="issue-priority">
                Priority<span className="required-star">*</span>
              </label>
              <select
                id="issue-priority"
                className="select"
                value={priority}
                onChange={(e) => setPriority(e.target.value as IssuePriority)}
              >
                {ISSUE_PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="issue-asset">
                Linked Campus Asset (Optional)
              </label>
              <select
                id="issue-asset"
                className="select"
                value={assetId}
                onChange={(e) => setAssetId(e.target.value)}
              >
                <option value="">No specific asset selected</option>
                {assets.map((asset) => (
                  <option key={asset.id} value={asset.id}>
                    {asset.assetTag} — {asset.name} ({asset.building})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="issue-reporter">
                Reported By (Optional)
              </label>
              <input
                id="issue-reporter"
                type="text"
                className="input"
                placeholder="Your name or department"
                value={reportedBy}
                onChange={(e) => setReportedBy(e.target.value)}
              />
            </div>

            <div className="form-field full-span">
              <label className="form-label" htmlFor="issue-description">
                Detailed Description<span className="required-star">*</span>
              </label>
              <textarea
                id="issue-description"
                className={`textarea ${errors.description ? 'error' : ''}`}
                placeholder="Describe symptoms, safety risks, when it started, and any affected classes or equipment..."
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (errors.description) {
                    setErrors((prev) => ({ ...prev, description: undefined }));
                  }
                }}
              />
              {errors.description ? (
                <span className="field-error">{errors.description}</span>
              ) : (
                <span className="field-hint">
                  Minimum 12 characters. Auto-routing by category is currently{' '}
                  {settings.autoAssignByCategory ? 'enabled' : 'disabled'} in Settings.
                </span>
              )}
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: 20,
              paddingTop: 16,
              borderTop: '1px solid var(--border-subtle)',
              gap: 12,
              flexWrap: 'wrap',
            }}
          >
            <button type="button" className="btn btn-secondary" onClick={handleResetForm}>
              <RotateCcw size={15} />
              Clear Form
            </button>

            <div style={{ display: 'flex', gap: 10 }}>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => navigate('/requests')}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                <Send size={15} />
                Submit Request
              </button>
            </div>
          </div>
        </form>

        <div className="dashboard-side-stack">
          <article className="card">
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Cpu size={17} color="var(--accent-blue)" />
                <h2 className="card-title">Local Triage Preview</h2>
              </div>
              <DemoBadge label="Rule-Based • No AI Connected" />
            </div>
            <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginBottom: 14 }}>
              As you type, local keyword rules preview a suggested trade category and
              urgency level. No external AI model or API is called.
            </p>

            <div
              style={{
                padding: 14,
                borderRadius: 12,
                background: 'var(--bg-surface-muted)',
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                <span style={{ color: 'var(--text-muted)' }}>Suggested Category</span>
                <strong>{localPreview.category}</strong>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: 12.5,
                }}
              >
                <span style={{ color: 'var(--text-muted)' }}>Suggested Priority</span>
                <PriorityBadge priority={localPreview.priority} />
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                Basis: {localPreview.reason}
              </div>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setCategory(localPreview.category);
                  setPriority(localPreview.priority);
                  addToast('Applied local suggestion', 'info');
                }}
              >
                <Sparkles size={14} />
                Apply Suggestion to Form
              </button>
            </div>
          </article>

          <article className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Your Saved Submissions</h2>
                <p className="card-subtitle">Created in this browser session</p>
              </div>
            </div>

            {userSubmittedRecent.length === 0 ? (
              <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                No custom issues submitted yet. Submit the form to see your persisted
                work orders appear here and in the Maintenance Requests queue.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {userSubmittedRecent.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      padding: '10px 12px',
                      borderRadius: 10,
                      border: '1px solid var(--border-subtle)',
                      background: 'var(--bg-surface-muted)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 5,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 8,
                      }}
                    >
                      <span className="mono-id">{item.id}</span>
                      <StatusBadge status={item.status} />
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{item.title}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                      {item.building} • {formatRelativeTime(item.createdAt)}
                    </div>
                  </div>
                ))}
                <Link
                  to="/requests"
                  className="btn btn-ghost btn-sm"
                  style={{ alignSelf: 'flex-start' }}
                >
                  <CheckCircle2 size={14} />
                  Open Full Queue
                </Link>
              </div>
            )}
          </article>
        </div>
      </div>
    </>
  );
}
