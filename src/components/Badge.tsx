interface BadgeProps {
  variant: 'active' | 'expired' | 'warning' | 'info';
  children: React.ReactNode;
}

export function Badge({ variant, children }: BadgeProps) {
  return <span className={`badge badge-${variant}`}>{children}</span>;
}
