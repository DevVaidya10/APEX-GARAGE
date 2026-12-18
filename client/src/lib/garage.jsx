import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

const GarageContext = createContext(null);

const KEYS = {
  saved: 'apex.garage.saved.v1',
  recent: 'apex.garage.recent.v1',
  compare: 'apex.garage.compare.v1',
};

function readList(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v) => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

function readCompare() {
  const list = readList(KEYS.compare);
  return [list[0] || null, list[1] || null];
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage may be blocked (private mode); state still works for the session */
  }
}

export function GarageProvider({ children }) {
  const [saved, setSaved] = useState(() => readList(KEYS.saved));
  const [recent, setRecent] = useState(() => readList(KEYS.recent));
  const [compare, setCompare] = useState(() => readCompare());
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  useEffect(() => write(KEYS.saved, saved), [saved]);
  useEffect(() => write(KEYS.recent, recent), [recent]);
  useEffect(() => write(KEYS.compare, compare), [compare]);

  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    []
  );

  const notify = useCallback((message, tone = 'default') => {
    setToast({ message, tone, id: Date.now() });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(null);
  }, []);

  const toggleSaved = useCallback(
    (id, label) => {
      setSaved((prev) => {
        const exists = prev.includes(id);
        const next = exists ? prev.filter((x) => x !== id) : [id, ...prev];
        notify(exists ? `${label || 'Vehicle'} removed from your garage.` : `${label || 'Vehicle'} saved to your garage.`);
        return next;
      });
    },
    [notify]
  );

  const isSaved = useCallback((id) => saved.includes(id), [saved]);

  const addRecent = useCallback((id) => {
    setRecent((prev) => [id, ...prev.filter((x) => x !== id)].slice(0, 6));
  }, []);

  const clearRecent = useCallback(() => setRecent([]), []);

  const toggleCompare = useCallback(
    (id, label) => {
      setCompare((prev) => {
        if (prev.includes(id)) {
          const next = prev.map((x) => (x === id ? null : x));
          notify(`${label || 'Vehicle'} removed from comparison.`);
          return next;
        }
        if (!prev[0]) {
          notify(`${label || 'Vehicle'} added as vehicle A.`);
          return [id, prev[1]];
        }
        if (!prev[1]) {
          notify(`${label || 'Vehicle'} added as vehicle B — ready to compare.`);
          return [prev[0], id];
        }
        notify(`${label || 'Vehicle'} replaces vehicle B in the comparison.`);
        return [prev[0], id];
      });
    },
    [notify]
  );

  const setCompareSlot = useCallback((index, id) => {
    setCompare((prev) => {
      const next = [...prev];
      next[index] = id || null;
      if (index === 1 && id && next[0] === id) next[0] = null;
      if (index === 0 && id && next[1] === id) next[1] = null;
      return next;
    });
  }, []);

  const clearCompare = useCallback(() => setCompare([null, null]), []);

  const value = useMemo(
    () => ({
      saved,
      recent,
      compare,
      toast,
      notify,
      dismissToast,
      toggleSaved,
      isSaved,
      addRecent,
      clearRecent,
      toggleCompare,
      setCompareSlot,
      clearCompare,
    }),
    [saved, recent, compare, toast, notify, dismissToast, toggleSaved, isSaved, addRecent, clearRecent, toggleCompare, setCompareSlot, clearCompare]
  );

  return <GarageContext.Provider value={value}>{children}</GarageContext.Provider>;
}

export function useGarage() {
  const ctx = useContext(GarageContext);
  if (!ctx) throw new Error('useGarage must be used inside <GarageProvider>');
  return ctx;
}
