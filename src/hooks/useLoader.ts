// src/hooks/useLoader.ts — fetch-on-mount (+ optional polling) with loading / error state.
// Polling skips while the tab is hidden and never overlaps itself; background failures
// keep the old data on screen instead of blowing the page up.
import { useCallback, useEffect, useRef, useState } from 'react';
import { errorMessage } from '../api/api';

export function useLoader<T>(fn: () => Promise<T>, deps: unknown[] = [], intervalMs = 0) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const fnRef = useRef(fn);
  fnRef.current = fn;
  const busy = useRef(false);
  const alive = useRef(true);

  const reload = useCallback(async (silent = false) => {
    if (busy.current) return;
    busy.current = true;
    if (!silent) setLoading(true);
    try {
      const result = await fnRef.current();
      if (alive.current) { setData(result); setError(''); }
    } catch (e) {
      if (alive.current) setError(errorMessage(e));
    } finally {
      busy.current = false;
      if (alive.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    alive.current = true;
    reload();
    let t: ReturnType<typeof setInterval> | undefined;
    if (intervalMs > 0) {
      t = setInterval(() => { if (!document.hidden) reload(true); }, intervalMs);
    }
    return () => { alive.current = false; if (t) clearInterval(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { data, loading, error, reload: () => reload(false), refresh: () => reload(true), setData };
}
