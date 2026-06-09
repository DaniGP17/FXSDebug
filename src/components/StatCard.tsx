interface StatCardProps {
  label: string;
  value: number | string;
  variant?: 'normal' | 'warn' | 'error';
}

export function StatCard({ label, value, variant = 'normal' }: StatCardProps) {
  const valueClass = variant === 'warn' ? 'stat-card-value warn'
    : variant === 'error' ? 'stat-card-value error'
    : 'stat-card-value';
  return (
    <div className={`stat-card${variant !== 'normal' ? ` stat-card-${variant}` : ''}`}>
      <div className={valueClass}>{value}</div>
      <div className="stat-card-label">{label}</div>
    </div>
  );
}
