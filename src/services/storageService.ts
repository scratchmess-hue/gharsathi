import { INITIAL_APP_STATE } from '../data/seedData';
import { AppState } from '../types';

const STORAGE_KEY = 'gharsathi_app_state_v1';

/**
 * Backend-ready storage abstraction.
 * Currently backed by localStorage; swap methods with Supabase/Firebase REST or SDK calls.
 */
export const storageService = {
  loadState(): AppState {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_APP_STATE));
        return INITIAL_APP_STATE;
      }
      const parsed = JSON.parse(raw) as AppState;
      if (!parsed || !Array.isArray(parsed.tasks) || !Array.isArray(parsed.parents)) {
        return INITIAL_APP_STATE;
      }
      return parsed;
    } catch {
      return INITIAL_APP_STATE;
    }
  },

  saveState(state: AppState): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  },

  resetState(): AppState {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_APP_STATE));
    } catch {
      // Ignore
    }
    return INITIAL_APP_STATE;
  },
};
