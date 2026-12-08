import { Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useFixFlow } from '../context/useFixFlow';

export function DemoNoticeBanner() {
  const { settings } = useFixFlow();

  if (!settings.showDemoBanners) return null;

  return (
    <div className="demo-banner" role="note">
      <div className="demo-banner-content">
        <Info size={17} />
        <span>
          <strong>Demonstration Environment:</strong> Pre-loaded campus records and analytics
          use simulated sample data. New issues and edits persist in your browser&apos;s{' '}
          <code>localStorage</code>. No external AI service is connected.
        </span>
      </div>
      <Link to="/settings" className="btn btn-secondary btn-sm">
        Manage Data
      </Link>
    </div>
  );
}
