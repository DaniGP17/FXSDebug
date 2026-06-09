import { useState, useCallback } from 'react';
import { getStateBagDetail } from '../api/statebags';
import type { BagDetail } from '../types/statebags';

export interface StateBagDetailState {
  detail: BagDetail | null;
  loading: boolean;
  error: string | null;
  fetch: (id: string) => Promise<void>;
  clear: () => void;
}

export function useStateBagDetail(): StateBagDetailState {
  const [detail, setDetail] = useState<BagDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDetail = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const result = await getStateBagDetail(id);
      setDetail(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load bag');
    } finally {
      setLoading(false);
    }
  }, []);

  const clear = useCallback(() => {
    setDetail(null);
    setError(null);
  }, []);

  return { detail, loading, error, fetch: fetchDetail, clear };
}
