import { useState } from 'react';
import { fetch } from '@tauri-apps/plugin-http';
import { getServerUrl } from '../config/serverConfig';

interface Props {
  onSave: (token: string) => void;
  onClose: () => void;
}

type TestState = 'idle' | 'testing' | 'ok' | 'invalid' | 'error';

export function AuthTokenModal({ onSave, onClose }: Props) {
  const [token, setToken] = useState('');
  const [showToken, setShowToken] = useState(false);
  const [testState, setTestState] = useState<TestState>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleTest = async () => {
    if (!token.trim()) return;
    setTestState('testing');
    setErrorMsg('');
    try {
      const res = await fetch(`${getServerUrl()}/statebags.json`, {
        method: 'GET',
        headers: { Accept: 'application/json', Authorization: `Bearer ${token.trim()}` },
      });
      if (res.ok) {
        setTestState('ok');
        onSave(token.trim());
      } else if (res.status === 403) {
        setTestState('invalid');
      } else {
        setTestState('error');
        setErrorMsg(`HTTP ${res.status}`);
      }
    } catch (e) {
      setTestState('error');
      setErrorMsg(e instanceof Error ? e.message : 'Connection failed');
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>

        <div className="modal-line" style={{ background: 'var(--status-warning)' }} />

        <div className="modal-content">

          <div className="modal-icon-area">
            <svg className="modal-big-icon" style={{ color: 'var(--status-warning)' }} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
            <div className="modal-title">Authentication Required</div>
            <div className="modal-desc">This server requires a Bearer token. Enter it below to connect.</div>
          </div>

          <div className="modal-fields" style={{ flexDirection: 'column' }}>
            <div className="modal-field" style={{ flex: 'unset', width: '100%' }}>
              <label className="modal-field-label">Auth Token</label>
              <div style={{ position: 'relative' }}>
                <input
                  className="modal-input"
                  type={showToken ? 'text' : 'password'}
                  value={token}
                  onChange={e => { setToken(e.target.value); setTestState('idle'); }}
                  placeholder="Bearer token…"
                  onKeyDown={e => e.key === 'Enter' && handleTest()}
                  autoFocus
                  style={{ paddingRight: 44 }}
                />
                <button
                  onClick={() => setShowToken(s => !s)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', opacity: 0.6, padding: 0, display: 'flex' }}
                >
                  {showToken
                    ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                    : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  }
                </button>
              </div>
            </div>

            {testState === 'invalid' && (
              <div className="auth-token-feedback auth-token-feedback-error">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                Invalid token, server returned 403
              </div>
            )}
            {testState === 'error' && (
              <div className="auth-token-feedback auth-token-feedback-error">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                {errorMsg}
              </div>
            )}
            {testState === 'ok' && (
              <div className="auth-token-feedback auth-token-feedback-ok">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                Token valid, connected successfully
              </div>
            )}
          </div>

          <div className="modal-actions">
            <button className="btn btn-secondary modal-btn" onClick={onClose}>Cancel</button>
            <button
              className="btn btn-primary modal-btn"
              onClick={handleTest}
              disabled={!token.trim() || testState === 'testing' || testState === 'ok'}
            >
              {testState === 'testing'
                ? <><span className="spinner-sm" />Testing…</>
                : 'Test & Save'
              }
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
