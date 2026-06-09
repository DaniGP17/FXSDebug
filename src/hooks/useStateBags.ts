import { useState, useEffect, useRef } from 'react';
import { getStateBags } from '../api/statebags';
import { AuthRequiredError } from '../api/client';
import type { StateBagsSnapshot } from '../types/statebags';
import { useServerConfig } from '../context/ServerConfigContext';

export interface StateBagsState {
  data: StateBagsSnapshot | null;
  isConnected: boolean;
  lastUpdated: Date | null;
  error: string | null;
}

export function useStateBags(): StateBagsState {
  const { serverUrl, connectionVersion, openAuthModal } = useServerConfig();
  const [data, setData] = useState<StateBagsSnapshot | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setData(null);
    setIsConnected(false);
    setError(null);

    const poll = async () => {
      try {
        const result = await getStateBags();
        setData(result);
        setIsConnected(true);
        setLastUpdated(new Date());
        setError(null);
      } catch (e) {
        if (e instanceof AuthRequiredError) {
          setIsConnected(false);
          setError('Authentication required');
          openAuthModal();
          return;
        }
        setIsConnected(false);
        setError(e instanceof Error ? e.message : 'Connection failed');
      }
    };

    poll();
    intervalRef.current = setInterval(poll, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [serverUrl, connectionVersion]);

  return { data, isConnected, lastUpdated, error };
}
