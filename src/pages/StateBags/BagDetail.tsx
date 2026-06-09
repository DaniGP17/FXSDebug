import { useEffect } from 'react';
import { Badge } from '../../components/Badge';
import { ActionButton } from '../../components/ActionButton';
import { JsonTree } from '../../components/JsonTree';
import { forceUpdates } from '../../api/statebags';
import type { BagDetail as BagDetailType } from '../../types/statebags';
import { useStateBagDetail } from '../../hooks/useStateBagDetail';

interface BagDetailProps {
  bagId: string;
  onClose: () => void;
}

function jsonSize(val: unknown): string {
  return `${JSON.stringify(val).length} B`;
}

export function BagDetail({ bagId, onClose }: BagDetailProps) {
  const { detail, loading, error, fetch, clear } = useStateBagDetail();

  useEffect(() => {
    fetch(bagId);
    return () => clear();
  }, [bagId]);

  return (
    <div className="detail-panel">
      <div className="detail-panel-header">
        <div>
          <div className="detail-panel-title">{bagId}</div>
          {detail && (
            <div style={{ marginTop: 6 }}>
              <Badge variant={detail.isExpired ? 'expired' : 'active'}>
                {detail.isExpired ? 'Expired' : 'Active'}
              </Badge>
            </div>
          )}
        </div>
        <button
          className="btn btn-secondary btn-sm"
          onClick={onClose}
          style={{ flexShrink: 0 }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 4, verticalAlign: 'middle' }}><polyline points="15 18 9 12 15 6"/></svg>Close
        </button>
      </div>

      {loading && (
        <div className="state-placeholder">
          <div className="state-placeholder-body">Loading bag details…</div>
        </div>
      )}

      {error && (
        <div className="alert-banner">{error}</div>
      )}

      {detail && !loading && (
        <>
          <DetailProperties detail={detail} />
          <StoredDataSection data={detail.storedData} title="Stored Data" />
          <QueuedDataSection data={detail.queuedData} />
        </>
      )}
    </div>
  );
}

function DetailProperties({ detail }: { detail: BagDetailType }) {
  return (
    <div className="detail-section">
      <div className="detail-section-label">Properties</div>
      <div className="detail-row">
        <span className="detail-row-label">Owning Peer</span>
        <span className="mono">{detail.owningPeer !== null ? detail.owningPeer : 'None'}</span>
      </div>
      <div className="detail-row">
        <span className="detail-row-label">Replication</span>
        <Badge variant={detail.replicationEnabled ? 'active' : 'info'}>
          {detail.replicationEnabled ? 'Enabled' : 'Disabled'}
        </Badge>
      </div>
      <div className="detail-row">
        <span className="detail-row-label">Use Parent Targets</span>
        <Badge variant={detail.useParentTargets ? 'active' : 'info'}>
          {detail.useParentTargets ? 'Yes' : 'No'}
        </Badge>
      </div>
      <div className="detail-row">
        <span className="detail-row-label">Routing Targets</span>
        <span className="mono" style={{ textAlign: 'right', maxWidth: '60%', wordBreak: 'break-all' }}>
          {detail.routingTargets.length > 0 ? detail.routingTargets.join(', ') : '-'}
        </span>
      </div>
    </div>
  );
}

function parseStoredValue(raw: unknown): unknown {
  if (typeof raw !== 'string') return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return raw;
  }
}

function StoredDataSection({ data, title }: { data: Record<string, unknown>; title: string }) {
  const entries = Object.entries(data);
  return (
    <div className="detail-section">
      <div className="detail-section-label">{title} ({entries.length} keys)</div>
      {entries.length === 0 ? (
        <div style={{ color: 'var(--text-secondary)', fontSize: 12 }}>No data</div>
      ) : (
        <table className="kv-table">
          <tbody>
            {entries.map(([k, v]) => {
              const parsed = parseStoredValue(v);
              return (
                <tr key={k}>
                  <td>{k}</td>
                  <td><JsonTree value={parsed} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}

function QueuedDataSection({ data }: { data: Record<string, unknown> }) {
  const entries = Object.entries(data);
  const hasData = entries.length > 0;

  return (
    <div className="detail-section">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <div className="detail-section-label" style={{ marginBottom: 0 }}>
          Queued Data ({entries.length} keys)
        </div>
        {hasData && (
          <ActionButton variant="primary" size="sm" onClick={forceUpdates}>
            Send Queued Updates
          </ActionButton>
        )}
      </div>
      {!hasData ? (
        <div style={{ color: 'var(--text-secondary)', fontSize: 12 }}>No queued data</div>
      ) : (
        <table className="kv-table">
          <tbody>
            {entries.map(([k, v]) => (
              <tr key={k}>
                <td>{k}</td>
                <td>{jsonSize(v)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
