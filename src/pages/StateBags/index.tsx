import { useState, useMemo } from 'react';
import { StatCard } from '../../components/StatCard';
import { Badge } from '../../components/Badge';
import { SearchInput } from '../../components/SearchInput';
import { ActionButton } from '../../components/ActionButton';
import { BagDetail } from './BagDetail';
import { RateLimits } from './RateLimits';
import { useStateBags } from '../../hooks/useStateBags';
import { clearOrphaned, forceUpdates } from '../../api/statebags';
import { useServerConfig } from '../../context/ServerConfigContext';
import dangerIcon from '../../assets/danger.svg';

function formatTime(d: Date): string {
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export function StateBagsPage() {
  const { data, isConnected, lastUpdated, error } = useStateBags();
  const { config } = useServerConfig();
  const [filter, setFilter] = useState('');
  const [selectedBagId, setSelectedBagId] = useState<string | null>(null);
  const [prefixesOpen, setPrefixesOpen] = useState(true);
  const [targetsOpen, setTargetsOpen] = useState(true);

  const filteredBags = useMemo(() => {
    if (!data) return [];
    const q = filter.trim().toLowerCase();
    if (!q) return data.bags;
    return data.bags.filter(b => b.id.toLowerCase().includes(q));
  }, [data, filter]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="page-header">
        <div className="page-title-group">
          <div className="page-title">
            State Bags
          </div>
          <div className="page-subtitle">Real-time monitoring &amp; management</div>
        </div>
        <div className="page-actions">
          <ConnectionStatus isConnected={isConnected} lastUpdated={lastUpdated} />
          <div className="page-actions-divider" />
          <ActionButton variant="secondary" onClick={clearOrphaned}>Clear Orphaned</ActionButton>
          <ActionButton variant="primary" onClick={forceUpdates}>Force Updates</ActionButton>
        </div>
      </div>

      <div className="page-content">

        {error && !data && (
          <div className="alert-banner" style={{ marginBottom: 16 }}>
            <img src={dangerIcon} alt="warning" width="16" height="16" className="alert-banner-icon" />
            <span>Cannot connect to server at <code style={{ fontFamily: 'monospace', opacity: 0.8 }}>{config.host}:{config.port}</code>: {error}</span>
          </div>
        )}

        {data && data.droppedUpdatesTotal > 0 && (
          <div className="alert-banner" style={{ marginBottom: 16 }}>
            <img src={dangerIcon} alt="warning" width="16" height="16" className="alert-banner-icon" />
            <span>
              Rate limiting active: <strong>{data.clientsWithDrops}</strong> client{data.clientsWithDrops !== 1 ? 's' : ''} dropping updates
              ({data.droppedUpdatesTotal} total dropped)
            </span>
          </div>
        )}

        <div className="stats-row">
          <StatCard label="Total Bags" value={data?.totalBags ?? '-'} />
          <StatCard label="Active" value={data?.activeBags ?? '-'} />
          <StatCard
            label="Expired"
            value={data?.expiredBags ?? '-'}
            variant={(data?.expiredBags ?? 0) > 0 ? 'warn' : 'normal'}
          />
          <StatCard label="Targets" value={data?.targetCount ?? '-'} />
          <StatCard label="Pre-created" value={data?.preCreatedBags ?? '-'} />
          <StatCard
            label="Erasure Queue"
            value={data?.erasureListCount ?? '-'}
            variant={(data?.erasureListCount ?? 0) > 0 ? 'warn' : 'normal'}
          />
        </div>

        <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', marginBottom: 24 }}>
          <div style={{ flex: selectedBagId ? '0 0 50%' : '1', minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <div className="section-header" style={{ flex: 1, marginBottom: 0, paddingBottom: 0 }}>
                Bags
                {data && (
                  <span style={{ fontWeight: 400, opacity: 0.6, textTransform: 'none', letterSpacing: 0, fontSize: 11 }}>
                    : {' '} {filteredBags.length}{filter ? ` of ${data.bags.length}` : ''}
                  </span>
                )}
              </div>
              <div style={{ width: 220, flexShrink: 0 }}>
                <SearchInput value={filter} onChange={setFilter} placeholder="Filter by ID…" />
              </div>
            </div>

            {!data ? (
              <div className="state-placeholder">
                <div className="spinner" />
                <div className="state-placeholder-title">Connecting…</div>
                <div className="state-placeholder-body">Waiting for server data…</div>
              </div>
            ) : filteredBags.length === 0 ? (
              <div className="state-placeholder">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.3 }}>
                  <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
                  <polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>
                </svg>
                <div className="state-placeholder-title">No bags found</div>
                <div className="state-placeholder-body">
                  {filter ? 'Try a different filter term' : 'No state bags are currently tracked'}
                </div>
              </div>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Bag ID</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Keys</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBags.map(bag => (
                      <tr
                        key={bag.id}
                        className={[
                          'row-clickable',
                          bag.isExpired ? 'row-expired' : '',
                          selectedBagId === bag.id ? 'row-selected' : '',
                        ].join(' ')}
                        onClick={() => setSelectedBagId(bag.id === selectedBagId ? null : bag.id)}
                      >
                        <td className="mono" style={{ color: 'var(--text-primary)' }}>{bag.id}</td>
                        <td>
                          <Badge variant={bag.isExpired ? 'expired' : 'active'}>
                            {bag.isExpired ? 'Expired' : 'Active'}
                          </Badge>
                        </td>
                        <td style={{ color: 'var(--text-secondary)', textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                          {bag.keyCount}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {selectedBagId && (
            <div style={{ flex: 1, minWidth: 0 }}>
              <BagDetail bagId={selectedBagId} onClose={() => setSelectedBagId(null)} />
            </div>
          )}
        </div>

        {data && (
          <div className="collapsible-section">
            <button className="collapsible-toggle" onClick={() => setTargetsOpen(o => !o)}>
              <span className={`collapsible-arrow ${targetsOpen ? 'open' : ''}`}><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg></span>
              <div className="section-header" style={{ marginBottom: 0, paddingBottom: 10 }}>
                Routing Targets
                <span style={{ opacity: 0.5, fontWeight: 400, textTransform: 'none', letterSpacing: 0, fontSize: 11 }}>
                  {' '}({data.targets.length})
                </span>
              </div>
            </button>
            {targetsOpen && (
              <div className="collapsible-body">
                {data.targets.length === 0 ? (
                  <div style={{ color: 'var(--text-secondary)', fontSize: 12, padding: '6px 0', opacity: 0.6 }}>
                    No routing targets configured
                  </div>
                ) : (
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Target ID</th>
                          <th style={{ textAlign: 'right' }}>Bag Count</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.targets.map(t => (
                          <tr key={t.id}>
                            <td className="mono">{t.id}</td>
                            <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{t.bagCount}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {data && (
          <div className="collapsible-section">
            <button className="collapsible-toggle" onClick={() => setPrefixesOpen(o => !o)}>
              <span className={`collapsible-arrow ${prefixesOpen ? 'open' : ''}`}><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg></span>
              <div className="section-header" style={{ marginBottom: 0, paddingBottom: 10 }}>
                Pre-create Prefixes
                <span style={{ opacity: 0.5, fontWeight: 400, textTransform: 'none', letterSpacing: 0, fontSize: 11 }}>
                  {' '}({data.prefixes.length})
                </span>
              </div>
            </button>
            {prefixesOpen && (
              <div className="collapsible-body">
                {data.prefixes.length === 0 ? (
                  <div style={{ color: 'var(--text-secondary)', fontSize: 12, padding: '6px 0', opacity: 0.6 }}>
                    No prefixes configured
                  </div>
                ) : (
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Prefix</th>
                          <th>Use Parent Targets</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.prefixes.map(p => (
                          <tr key={p.prefix}>
                            <td className="mono">{p.prefix}</td>
                            <td>
                              <Badge variant={p.useParentTargets ? 'active' : 'info'}>
                                {p.useParentTargets ? 'Yes' : 'No'}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {data && (
          <RateLimits clients={data.clients} droppedUpdatesTotal={data.droppedUpdatesTotal} />
        )}
      </div>
    </div>
  );
}

function ConnectionStatus({ isConnected, lastUpdated }: { isConnected: boolean; lastUpdated: Date | null }) {
  return (
    <div className="connection-indicator">
      <span className={`connection-dot ${isConnected ? 'connection-dot-connected' : 'connection-dot-disconnected'}`} />
      <span style={{ opacity: 0.8 }}>
        {isConnected
          ? (lastUpdated ? formatTime(lastUpdated) : 'Connected')
          : 'Disconnected'}
      </span>
    </div>
  );
}
