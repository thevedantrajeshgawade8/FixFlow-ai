import { useState, type FormEvent } from 'react';
import { Database, Download, RotateCcw, Save, ShieldCheck } from 'lucide-react';
import { Modal } from '../components/Modal';
import { useFixFlow } from '../context/useFixFlow';
import { CAMPUS_BUILDINGS } from '../data/demoData';
import { exportRequestsCsv } from '../utils/formatters';

export function SettingsPage() {
  const {
    requests,
    assets,
    technicians,
    settings,
    updateSettings,
    resetDemoData,
    addToast,
  } = useFixFlow();

  const [campusName, setCampusName] = useState(settings.campusName);
  const [defaultBuilding, setDefaultBuilding] = useState(settings.defaultBuilding);
  const [criticalSlaHours, setCriticalSlaHours] = useState(
    String(settings.criticalSlaHours),
  );
  const [highSlaHours, setHighSlaHours] = useState(String(settings.highSlaHours));
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const handleSaveGeneral = (e: FormEvent) => {
    e.preventDefault();
    const crit = Number(criticalSlaHours);
    const high = Number(highSlaHours);
    if (!campusName.trim()) {
      addToast('Campus name cannot be empty', 'error');
      return;
    }
    if (Number.isNaN(crit) || crit < 1 || Number.isNaN(high) || high < 1) {
      addToast('SLA target hours must be positive numbers', 'error');
      return;
    }

    updateSettings({
      campusName: campusName.trim(),
      defaultBuilding,
      criticalSlaHours: crit,
      highSlaHours: high,
    });
  };

  const handleExportCsv = () => {
    const techMap = new Map(technicians.map((t) => [t.id, t.name]));
    exportRequestsCsv(requests, techMap);
    addToast('Work orders exported to CSV', 'success');
  };

  return (
    <>
      <section className="page-header">
        <div>
          <h1>Workspace Settings</h1>
          <p>
            Configure local campus defaults, SLA thresholds, and manage browser{' '}
            <code>localStorage</code> data.
          </p>
        </div>
      </section>

      <div className="two-col-split">
        <form className="card" onSubmit={handleSaveGeneral}>
          <div className="card-header">
            <div>
              <h2 className="card-title">Campus &amp; SLA Configuration</h2>
              <p className="card-subtitle">
                Saved locally in your browser without external APIs
              </p>
            </div>
          </div>

          <div className="form-grid">
            <div className="form-field full-span">
              <label className="form-label" htmlFor="settings-campus-name">
                Campus / Organization Label
              </label>
              <input
                id="settings-campus-name"
                type="text"
                className="input"
                value={campusName}
                onChange={(e) => setCampusName(e.target.value)}
              />
            </div>

            <div className="form-field full-span">
              <label className="form-label" htmlFor="settings-default-building">
                Default Building for Issue Reporting
              </label>
              <select
                id="settings-default-building"
                className="select"
                value={defaultBuilding}
                onChange={(e) => setDefaultBuilding(e.target.value)}
              >
                {CAMPUS_BUILDINGS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="settings-crit-sla">
                Critical SLA Target (Hours)
              </label>
              <input
                id="settings-crit-sla"
                type="number"
                min={1}
                max={72}
                className="input"
                value={criticalSlaHours}
                onChange={(e) => setCriticalSlaHours(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="settings-high-sla">
                High Priority SLA Target (Hours)
              </label>
              <input
                id="settings-high-sla"
                type="number"
                min={1}
                max={168}
                className="input"
                value={highSlaHours}
                onChange={(e) => setHighSlaHours(e.target.value)}
              />
            </div>
          </div>

          <div style={{ marginTop: 18, display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary">
              <Save size={15} />
              Save Configuration
            </button>
          </div>

          <div style={{ marginTop: 22, paddingTop: 18, borderTop: '1px solid var(--border-subtle)' }}>
            <h3 style={{ fontSize: 14.5, fontWeight: 600, marginBottom: 6 }}>
              Workflow Preferences
            </h3>

            <div className="switch-row">
              <div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>
                  Auto-Assign Technician by Category
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Automatically route new issues to an available specialist matching the
                  selected trade.
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.autoAssignByCategory}
                aria-label="Auto-Assign Technician by Category"
                className="switch-btn"
                onClick={() =>
                  updateSettings({
                    autoAssignByCategory: !settings.autoAssignByCategory,
                  })
                }
              >
                <span className="switch-knob" />
              </button>
            </div>

            <div className="switch-row">
              <div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>Compact Table Density</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Reduce row padding across Dashboard and Maintenance Requests tables.
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.compactTables}
                aria-label="Compact Table Density"
                className="switch-btn"
                onClick={() => updateSettings({ compactTables: !settings.compactTables })}
              >
                <span className="switch-knob" />
              </button>
            </div>

            <div className="switch-row">
              <div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>
                  Show Demonstration Data Banner
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Display the top banner clarifying that sample data is local-only.
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.showDemoBanners}
                aria-label="Show Demonstration Data Banner"
                className="switch-btn"
                onClick={() =>
                  updateSettings({ showDemoBanners: !settings.showDemoBanners })
                }
              >
                <span className="switch-knob" />
              </button>
            </div>
          </div>
        </form>

        <div className="dashboard-side-stack">
          <article className="card">
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <ShieldCheck size={18} color="var(--accent-blue)" />
                <h2 className="card-title">AI &amp; Backend Status</h2>
              </div>
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
              FIXFLOW AI is running as a standalone frontend prototype. All triage
              previews, health scores, and analytics charts use deterministic local rules
              and seeded demonstration data. No external AI model, backend database, or
              API credentials are connected or stored.
            </p>
          </article>

          <article className="card">
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Database size={18} color="var(--accent-cyan-dark)" />
                <h2 className="card-title">Local Storage &amp; Data Controls</h2>
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: 10,
                marginBottom: 16,
              }}
            >
              <div
                style={{
                  padding: 12,
                  borderRadius: 10,
                  background: 'var(--bg-surface-muted)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Requests</div>
                <strong style={{ fontSize: 18 }}>{requests.length}</strong>
              </div>
              <div
                style={{
                  padding: 12,
                  borderRadius: 10,
                  background: 'var(--bg-surface-muted)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Assets</div>
                <strong style={{ fontSize: 18 }}>{assets.length}</strong>
              </div>
              <div
                style={{
                  padding: 12,
                  borderRadius: 10,
                  background: 'var(--bg-surface-muted)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Technicians</div>
                <strong style={{ fontSize: 18 }}>{technicians.length}</strong>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleExportCsv}
              >
                <Download size={15} />
                Export All Requests (CSV)
              </button>

              <button
                type="button"
                className="btn btn-danger-outline"
                onClick={() => setConfirmResetOpen(true)}
              >
                <RotateCcw size={15} />
                Reset to Demonstration Data
              </button>
            </div>
          </article>
        </div>
      </div>

      <Modal
        isOpen={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        title="Reset Demonstration Data?"
        subtitle="This will restore the original sample requests, assets, technicians, and settings."
      >
        <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
          Any custom maintenance requests or assets you created in{' '}
          <code>localStorage</code> will be replaced with the default demonstration
          dataset.
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setConfirmResetOpen(false)}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              resetDemoData();
              setCampusName('Northbridge University Campus (Demo)');
              setDefaultBuilding(CAMPUS_BUILDINGS[0]);
              setCriticalSlaHours('2');
              setHighSlaHours('8');
              setConfirmResetOpen(false);
            }}
          >
            Confirm Reset
          </button>
        </div>
      </Modal>
    </>
  );
}
