import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { DomainError } from '../models/enums.js';
import { STORAGE_KEY, clearState, loadState, saveState } from '../services/storage.js';
import { createSeedState } from '../services/seed.js';

const AppContext = createContext(null);
let toastCounter = 0;

export function AppProvider({ children }) {
  const [state, setState] = useState(() => loadState());
  const stateRef = useRef(state);
  const [toasts, setToasts] = useState([]);

  const commit = useCallback((next) => {
    stateRef.current = next;
    setState(next);
    saveState(next);
  }, []);

  const notify = useCallback((message, type = 'success') => {
    const id = ++toastCounter;
    setToasts((t) => [...t.slice(-3), { id, message, type }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);

  const dismissToast = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  /**
   * Run a service function against a deep-cloned draft. Commit only on success.
   * Returns { ok, result?, error? }.
   */
  const act = useCallback(
    (fn, success) => {
      try {
        const draft = structuredClone(stateRef.current);
        const result = fn(draft);
        commit(draft);
        if (success) notify(typeof success === 'function' ? success(result) : success, 'success');
        return { ok: true, result };
      } catch (err) {
        if (err instanceof DomainError) {
          notify(err.message, 'error');
          return { ok: false, error: err.message };
        }
        console.error(err);
        notify('Something went wrong. Please try again.', 'error');
        return { ok: false, error: 'Unexpected error' };
      }
    },
    [commit, notify],
  );

  const resetDemo = useCallback(() => {
    clearState();
    commit(createSeedState());
    notify('Demo data has been reset.', 'info');
  }, [commit, notify]);

  // Keep several browser tabs in sync (e.g. customer in one tab, restaurant in another).
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key !== STORAGE_KEY) return;
      const next = loadState();
      stateRef.current = next;
      setState(next);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const value = useMemo(
    () => ({ state, act, notify, toasts, dismissToast, resetDemo }),
    [state, act, notify, toasts, dismissToast, resetDemo],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>');
  return ctx;
}
