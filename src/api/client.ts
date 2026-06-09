import { fetch } from '@tauri-apps/plugin-http';
import { getServerUrl, getServerToken } from '../config/serverConfig';

export class AuthRequiredError extends Error {
  constructor() { super('Authentication required'); }
}

function authHeaders(): Record<string, string> {
  const token = getServerToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function apiGet<T>(path: string): Promise<T> {
  const response = await fetch(`${getServerUrl()}${path}`, {
    method: 'GET',
    headers: { Accept: 'application/json', ...authHeaders() },
  });
  if (response.status === 403) throw new AuthRequiredError();
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json() as Promise<T>;
}

export async function apiPost<T>(path: string, body?: unknown): Promise<T> {
  const response = await fetch(`${getServerUrl()}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (response.status === 403) throw new AuthRequiredError();
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json() as Promise<T>;
}
