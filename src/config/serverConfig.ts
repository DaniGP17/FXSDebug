const STORAGE_KEY = 'fxsdebug_server';

export interface ServerConfig {
  host: string;
  port: number;
  token: string;
}

const DEFAULT: ServerConfig = { host: 'localhost', port: 30120, token: '' };

function load(): ServerConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT };
    const parsed = JSON.parse(raw);
    if (typeof parsed.host === 'string' && typeof parsed.port === 'number') {
      return { host: parsed.host, port: parsed.port, token: parsed.token ?? '' };
    }
  } catch {}
  return { ...DEFAULT };
}

let _config: ServerConfig = load();

export const getServerConfig = (): ServerConfig => ({ ..._config });
export const getServerUrl = (): string => `http://${_config.host}:${_config.port}`;
export const getServerToken = (): string => _config.token;
export const hasSavedConfig = (): boolean => localStorage.getItem(STORAGE_KEY) !== null;

export function saveServerConfig(config: ServerConfig): void {
  _config = { ...config };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
}
