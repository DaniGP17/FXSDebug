import { apiGet, apiPost } from './client';
import type { StateBagsSnapshot, BagDetail } from '../types/statebags';

export const getStateBags = () =>
  apiGet<StateBagsSnapshot>('/statebags.json');

export const getStateBagDetail = (id: string) =>
  apiGet<BagDetail>(`/statebag.json?id=${id}`);

export const clearOrphaned = () =>
  apiPost<{ success: boolean }>('/statebags/clear-orphaned');

export const forceUpdates = () =>
  apiPost<{ success: boolean }>('/statebags/force-updates');

export const resetRateLimit = (netId: number) =>
  apiPost<{ success: boolean }>('/statebags/reset-ratelimit', { netId });

export const resetAllRateLimits = () =>
  apiPost<{ success: boolean }>('/statebags/reset-ratelimit', { all: true });
