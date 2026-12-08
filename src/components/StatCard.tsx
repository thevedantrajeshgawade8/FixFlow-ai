import type { ReactNode } from 'react';

interface StatCardProps {
  label: string;
  value: number | string;
  subtitle: string;
  icon: ReactNode;
  accent: 'blue' | 'cyan' | 'amber' | 'emerald' | 'red';
}

export function StatCard({ label, value, subtitle, icon, accent }: StatCardProps) {
  return (
    <article className="stat-card">
      <div className="stat-card-top">
        <span className="stat-label">{label}</span>
        <div className={`stat-icon ${accent}`} aria-hidden="true">
          {icon}
        </div>
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-foot">{subtitle}</div>
    </article>
  );
}
