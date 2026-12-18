import { useEffect, useState } from 'react';

export function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => (typeof window !== 'undefined' ? window.matchMedia(query).matches : false));
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setMatches(mq.matches);
    onChange();
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, [query]);
  return matches;
}

export function usePrefersReducedMotion() {
  return useMediaQuery('(prefers-reduced-motion: reduce)');
}

/** True on small/mobile devices or when the browser reports little CPU / data-saver. */
export function useLowPowerDevice() {
  const coarse = useMediaQuery('(max-width: 767px)');
  const [low, setLow] = useState(false);
  useEffect(() => {
    const nav = navigator;
    const cores = nav.hardwareConcurrency || 8;
    const mem = nav.deviceMemory || 8;
    const saveData = Boolean(nav.connection?.saveData);
    setLow(saveData || cores <= 4 || mem <= 4 || coarse);
  }, [coarse]);
  return low;
}
