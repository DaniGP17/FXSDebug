import { useState } from 'react';
import { ActionButton } from '../../components/ActionButton';
import { Badge } from '../../components/Badge';
import { resetRateLimit, resetAllRateLimits } from '../../api/statebags';
import type { ClientInfo } from '../../types/statebags';

interface RateLimitsProps {
  clients: ClientInfo[];
  droppedUpdatesTotal: number;
}

const RATE_LIMIT = 75;
const RATE_WARN_THRESHOLD = RATE_LIMIT * 0.8;

function formatTimeSinceDrop(secs: number): string {
  if (secs < 0) return '-';
  if (secs < 60) return `${secs}s ago`;
  return `${Math.floor(secs / 60)}m ${secs % 60}s ago`;
}

function RateBar({ rate }: { rate: number }) {
  const pct = Math.min(100, (rate / RATE_LIMIT) * 100);
  const color = pct >= 80 ? 'var(--status-error)' : pct >= 60 ? 'var(--status-warning)' : 'var(--status-success)';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{
        width: 52, height: 4, background: 'var(--border-muted)',
        borderRadius: 2, overflow: 'hidden', flexShrink: 0,
      }}>
        <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: 2, transition: 'width 0.3s' }} />
      </div>
      <span style={{ color: pct >= 80 ? 'var(--status-warning)' : 'var(--text-secondary)', fontVariantNumeric: 'tabular-nums', fontSize: 12 }}>
        {rate}
      </span>
    </div>
  );
}

export function RateLimits({ clients, droppedUpdatesTotal }: RateLimitsProps) {
  const [open, setOpen] = useState(true);
  const hasDrops = droppedUpdatesTotal > 0;

  return (
    <div className="collapsible-section">
      <button className="collapsible-toggle" onClick={() => setOpen(o => !o)}>
        <span className={`collapsible-arrow ${open ? 'open' : ''}`}>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
        </span>
        <div
          className="section-header"
          style={{ marginBottom: 0, paddingBottom: 10, ...(hasDrops ? { color: 'var(--status-error)', opacity: 1 } : {}) }}
        >
          Rate Limiting
          {hasDrops && (
            <span style={{ marginLeft: 6 }}>
              <Badge variant="expired">{droppedUpdatesTotal} drops</Badge>
            </span>
          )}
        </div>
      </button>

      {open && (
        <div className="collapsible-body">
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 10 }}>
            <ActionButton variant="danger" onClick={resetAllRateLimits}>
              Reset All Rate Limits
            </ActionButton>
          </div>

          {clients.length === 0 ? (
            <div className="state-placeholder">
              <div className="state-placeholder-body">No connected clients</div>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Net ID</th>
                    <th>Rate / s</th>
                    <th>Burst</th>
                    <th>Dropped</th>
                    <th>Last Dropped Bag</th>
                    <th>Time Since Drop</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {clients.map(client => {
                    const hasClientDrops = client.droppedUpdates > 0;
                    const isHighRate = client.currentRate >= RATE_WARN_THRESHOLD;
                    const rowClass = hasClientDrops ? 'row-danger' : isHighRate ? 'row-warning' : '';
                    return (
                      <tr key={client.netId} className={rowClass}>
                        <td className="mono" style={{ color: 'var(--text-primary)' }}>{client.netId}</td>
                        <td><RateBar rate={client.currentRate} /></td>
                        <td style={{ color: 'var(--text-secondary)', fontVariantNumeric: 'tabular-nums' }}>{client.burstCount}</td>
                        <td>
                          {hasClientDrops ? (
                            <Badge variant="expired">{client.droppedUpdates}</Badge>
                          ) : (
                            <span style={{ color: 'var(--text-secondary)', opacity: 0.5 }}>0</span>
                          )}
                        </td>
                        <td className="mono">{client.lastDroppedBag || '-'}</td>
                        <td style={{ color: 'var(--text-secondary)', fontSize: 12 }}>
                          {formatTimeSinceDrop(client.secondsSinceLastDrop)}
                        </td>
                        <td>
                          <ActionButton variant="secondary" size="sm" onClick={() => resetRateLimit(client.netId)}>
                            Reset
                          </ActionButton>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
