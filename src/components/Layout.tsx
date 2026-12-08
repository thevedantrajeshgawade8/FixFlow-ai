import { useEffect, useState } from 'react';
import {
  BarChart3,
  Boxes,
  ClipboardList,
  Cpu,
  LayoutDashboard,
  Menu,
  PlusCircle,
  Settings,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useFixFlow } from '../context/useFixFlow';
import { DemoNoticeBanner } from './DemoNoticeBanner';
import { ToastContainer } from './ToastContainer';

interface RouteMeta {
  title: string;
  subtitle: string;
}

const ROUTE_META: Record<string, RouteMeta> = {
  '/': {
    title: 'Operations Dashboard',
    subtitle: 'Campus maintenance overview, live queues, and simulated telemetry',
  },
  '/report': {
    title: 'Report an Issue',
    subtitle: 'Log a campus facility or equipment fault to the work-order queue',
  },
  '/requests': {
    title: 'Maintenance Requests',
    subtitle: 'Search, filter, assign technicians, and update ticket statuses',
  },
  '/assets': {
    title: 'Asset Management',
    subtitle: 'Track campus infrastructure health, inspections, and service intervals',
  },
  '/technicians': {
    title: 'Technician Management',
    subtitle: 'Monitor engineering coverage, availability, and active assignments',
  },
  '/analytics': {
    title: 'Analytics & Insights',
    subtitle: 'Trend visualization across categories, buildings, and SLA response targets',
  },
  '/settings': {
    title: 'Workspace Settings',
    subtitle: 'Configure local preferences, SLA thresholds, and demonstration dataset',
  },
};

export function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { requests, settings } = useFixFlow();

  const openCount = requests.filter((r) => r.status !== 'Resolved').length;
  const criticalOpenCount = requests.filter(
    (r) => r.priority === 'Critical' && r.status !== 'Resolved',
  ).length;

  useEffect(() => {
    if (!sidebarOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sidebarOpen]);

  const closeSidebar = () => setSidebarOpen(false);

  const meta = ROUTE_META[pathname] ?? ROUTE_META['/'];

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`} aria-label="Primary Navigation">
        <div className="sidebar-header">
          <div className="brand-lockup">
            <div className="brand-icon" aria-hidden="true">
              <Cpu size={20} />
            </div>
            <div className="brand-text">
              <span className="brand-title">FIXFLOW AI</span>
              <span className="brand-subtitle">Campus Asset Intelligence</span>
            </div>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={17} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div>
            <div className="sidebar-section-label">Operations</div>
            <div className="sidebar-nav-list">
              <NavLink
                to="/"
                end
                onClick={closeSidebar}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <LayoutDashboard size={18} />
                <span>Dashboard</span>
              </NavLink>

              <NavLink
                to="/report"
                onClick={closeSidebar}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <PlusCircle size={18} />
                <span>Report an Issue</span>
              </NavLink>

              <NavLink
                to="/requests"
                onClick={closeSidebar}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <ClipboardList size={18} />
                <span>Maintenance Requests</span>
                {openCount > 0 && (
                  <span
                    className="nav-badge"
                    title={
                      criticalOpenCount > 0
                        ? `${criticalOpenCount} critical open`
                        : `${openCount} active requests`
                    }
                  >
                    {openCount}
                  </span>
                )}
              </NavLink>
            </div>
          </div>

          <div>
            <div className="sidebar-section-label">Infrastructure & Team</div>
            <div className="sidebar-nav-list">
              <NavLink
                to="/assets"
                onClick={closeSidebar}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <Boxes size={18} />
                <span>Asset Management</span>
              </NavLink>

              <NavLink
                to="/technicians"
                onClick={closeSidebar}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <Users size={18} />
                <span>Technician Management</span>
              </NavLink>
            </div>
          </div>

          <div>
            <div className="sidebar-section-label">Intelligence</div>
            <div className="sidebar-nav-list">
              <NavLink
                to="/analytics"
                onClick={closeSidebar}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <BarChart3 size={18} />
                <span>Analytics</span>
              </NavLink>

              <NavLink
                to="/settings"
                onClick={closeSidebar}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <Settings size={18} />
                <span>Settings</span>
              </NavLink>
            </div>
          </div>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-demo-note">
            <Sparkles size={16} />
            <div>
              <strong style={{ color: '#f8fafc', display: 'block', marginBottom: 2 }}>
                Local Prototype Mode
              </strong>
              Sample data &amp; local rule previews only — no live AI backend connected.
            </div>
          </div>
        </div>
      </aside>

      <div className="workspace-main">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={19} />
            </button>
            <div className="topbar-breadcrumb">
              <div className="topbar-title">{meta.title}</div>
              <div className="topbar-subtitle">
                {settings.campusName} — {meta.subtitle}
              </div>
            </div>
          </div>

          <div className="topbar-actions">
            <span className="demo-pill" title="Simulated dataset stored in localStorage">
              <Sparkles size={13} />
              Demo Mode • LocalStorage
            </span>
            {pathname !== '/report' && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => navigate('/report')}
              >
                <PlusCircle size={15} />
                <span className="btn-label-desktop">Report Issue</span>
              </button>
            )}
          </div>
        </header>

        <main className="page-content">
          <DemoNoticeBanner />
          <Outlet />
        </main>
      </div>

      <ToastContainer />
    </div>
  );
}
