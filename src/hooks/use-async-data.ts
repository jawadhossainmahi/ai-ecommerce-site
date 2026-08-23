import { useEffect, useState } from "react";

/**
 * Replaces the old `useMemo(() => Service.getX(...), [deps, refreshKey])` +
 * manual `refreshKey` bump idiom now that repositories hit Supabase and
 * return Promises. `refresh()` is the new `refreshKey` bump.
 */
export function useAsyncData<T>(fetcher: () => Promise<T>, deps: unknown[], initial: T) {
  const [data, setData] = useState<T>(initial);
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetcher()
      .then((result) => {
        if (!cancelled) {
          setData(result);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);

  return { data, loading, refresh: () => setTick((t) => t + 1) };
}
