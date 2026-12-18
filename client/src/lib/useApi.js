import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Fetch helper with loading / error / retry state and abort on dependency change.
 * `loader` receives an AbortSignal and should return a promise.
 */
export function useApi(loader, deps = [], { enabled = true } = {}) {
  const [state, setState] = useState({ data: null, loading: enabled, error: null });
  const [tick, setTick] = useState(0);
  const loaderRef = useRef(loader);
  loaderRef.current = loader;

  useEffect(() => {
    if (!enabled) {
      setState({ data: null, loading: false, error: null });
      return undefined;
    }
    const controller = new AbortController();
    let alive = true;
    setState((prev) => ({ ...prev, loading: true, error: null }));
    Promise.resolve()
      .then(() => loaderRef.current(controller.signal))
      .then((data) => {
        if (alive) setState({ data, loading: false, error: null });
      })
      .catch((err) => {
        if (!alive || err?.name === 'AbortError') return;
        setState({ data: null, loading: false, error: err });
      });
    return () => {
      alive = false;
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, enabled, tick]);

  const retry = useCallback(() => setTick((t) => t + 1), []);
  return { ...state, retry };
}

export function usePageTitle(title) {
  useEffect(() => {
    const base = 'APEX GARAGE';
    document.title = title ? `${title} · ${base}` : `${base} — Automotive Exploration Platform`;
    return () => {
      document.title = `${base} — Automotive Exploration Platform`;
    };
  }, [title]);
}
