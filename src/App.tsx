import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { FixFlowProvider } from './context/FixFlowContext';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { AssetManagementPage } from './pages/AssetManagementPage';
import { DashboardPage } from './pages/DashboardPage';
import { MaintenanceRequestsPage } from './pages/MaintenanceRequestsPage';
import { ReportIssuePage } from './pages/ReportIssuePage';
import { SettingsPage } from './pages/SettingsPage';
import { TechnicianManagementPage } from './pages/TechnicianManagementPage';

export function App() {
  return (
    <FixFlowProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<DashboardPage />} />
            <Route path="report" element={<ReportIssuePage />} />
            <Route path="requests" element={<MaintenanceRequestsPage />} />
            <Route path="assets" element={<AssetManagementPage />} />
            <Route path="technicians" element={<TechnicianManagementPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </FixFlowProvider>
  );
}

export default App;
