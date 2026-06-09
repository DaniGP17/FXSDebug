import { useState } from 'react';

interface ActionButtonProps {
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'default' | 'sm';
  onClick: () => Promise<unknown> | unknown;
  disabled?: boolean;
  children: React.ReactNode;
}

export function ActionButton({
  variant = 'secondary',
  size = 'default',
  onClick,
  disabled,
  children,
}: ActionButtonProps) {
  const [busy, setBusy] = useState(false);

  const handleClick = async () => {
    if (busy || disabled) return;
    setBusy(true);
    try {
      await onClick();
    } finally {
      setBusy(false);
    }
  };

  const cls = [
    'btn',
    `btn-${variant}`,
    size === 'sm' ? 'btn-sm' : '',
  ].filter(Boolean).join(' ');

  return (
    <button className={cls} onClick={handleClick} disabled={busy || disabled}>
      {busy ? '...' : children}
    </button>
  );
}
