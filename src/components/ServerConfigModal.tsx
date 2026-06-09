import { useState, useEffect } from 'react';
import { fetch } from '@tauri-apps/plugin-http';
import type { ServerConfig } from '../config/serverConfig';

interface Props {
  current: ServerConfig;
  onSave: (config: ServerConfig) => void;
  canClose: boolean;
  onClose: () => void;
}

type ProbeState = 'checking' | 'found' | 'not-found';

export function ServerConfigModal({ current, onSave, canClose, onClose }: Props) {
  const [host, setHost] = useState(current.host);
  const [port, setPort] = useState(String(current.port));
  const [token, setToken] = useState(current.token);
  const [probe, setProbe] = useState<ProbeState>('checking');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const headers: Record<string, string> = { Accept: 'application/json' };
        if (token.trim()) headers['Authorization'] = `Bearer ${token.trim()}`;
        const res = await fetch(`http://${host.trim() || 'localhost'}:${port || '30120'}/statebags.json`, {
          method: 'GET',
          headers,
        });
        if (!cancelled) setProbe(res.ok ? 'found' : 'not-found');
      } catch {
        if (!cancelled) setProbe('not-found');
      }
    })();
    return () => { cancelled = true; };
  }, [host, port, token]);

  const handleSave = () => {
    const portNum = parseInt(port, 10);
    if (!host.trim() || isNaN(portNum) || portNum < 1 || portNum > 65535) return;
    onSave({ host: host.trim(), port: portNum, token: token.trim() });
  };

  const isUsingAutoDetect = host.trim() === 'localhost' && port === '30120';

  return (
    <div className="modal-overlay" onClick={canClose ? onClose : undefined}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>

        <div className="modal-line" />

        <div className="modal-content">

          <div className="modal-icon-area">
            <svg className="modal-big-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="2" width="20" height="8" rx="2" ry="2"/>
              <rect x="2" y="14" width="20" height="8" rx="2" ry="2"/>
              <line x1="6" y1="6" x2="6.01" y2="6"/>
              <line x1="6" y1="18" x2="6.01" y2="18"/>
            </svg>
            <div className="modal-title">Server Configuration</div>
            <div className="modal-desc">Enter the IP and port of your server to connect.</div>
          </div>

          <div className="autodetect-row">
            {probe === 'checking' && (
              <span className="autodetect-status">
                <span className="spinner-sm" />
                Scanning localhost:30120…
              </span>
            )}
            {probe === 'found' && (
              <div className="autodetect-found">
                <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
                Server detected at <strong>localhost:30120</strong>
                {isUsingAutoDetect
                  ? <span className="autodetect-badge">Auto-detected</span>
                  : <button className="btn btn-sm btn-secondary" style={{ padding: '0 8px', height: 22 }} onClick={() => { setHost('localhost'); setPort('30120'); }}>Use</button>
                }
              </div>
            )}
            {probe === 'not-found' && (
              <span className="autodetect-not-found">No server found on localhost:30120</span>
            )}
          </div>

          <div className="modal-fields">
            <div className="modal-field">
              <label className="modal-field-label">Host / IP</label>
              <input
                className="modal-input"
                value={host}
                onChange={e => setHost(e.target.value)}
                placeholder="localhost"
                onKeyDown={e => e.key === 'Enter' && handleSave()}
                autoFocus
              />
            </div>
            <div className="modal-field modal-field-port">
              <label className="modal-field-label">Port</label>
              <input
                className="modal-input"
                value={port}
                onChange={e => setPort(e.target.value)}
                placeholder="30120"
                type="number"
                min="1"
                max="65535"
                onKeyDown={e => e.key === 'Enter' && handleSave()}
              />
            </div>
          </div>

          <div className="modal-fields">
            <div className="modal-field">
              <label className="modal-field-label">Auth Token <span style={{ opacity: 0.45, textTransform: 'none', letterSpacing: 0, fontWeight: 400 }}>, optional</span></label>
              <input
                className="modal-input"
                value={token}
                onChange={e => setToken(e.target.value)}
                placeholder="sv_stateBagsDebugToken value, leave empty if not required"
                type="password"
                onKeyDown={e => e.key === 'Enter' && handleSave()}
              />
            </div>
          </div>

          <div className="modal-actions">
            {canClose && (
              <button className="btn btn-secondary modal-btn" onClick={onClose}>Cancel</button>
            )}
            <button className="btn btn-primary modal-btn" onClick={handleSave}>Connect</button>
          </div>

        </div>
      </div>
    </div>
  );
}
