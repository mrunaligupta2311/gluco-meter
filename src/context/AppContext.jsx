import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { authService } from '../services/authService';
import { readingService } from '../services/readingService';
import { reportService } from '../services/reportService';

const AppContext = createContext(null);

const EMPTY_SUMMARY = {
  count: 0,
  highest: null,
  lowest: null,
  average: null
};

export function AppProvider({ children }) {
  const [readings, setReadings] = useState([]);
  const [readingsLoading, setReadingsLoading] = useState(false);
  const [readingsError, setReadingsError] = useState('');
  const [dashboardSummary, setDashboardSummary] = useState(EMPTY_SUMMARY);
  const [dashboardSummaryError, setDashboardSummaryError] = useState('');
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [weeklyTrend, setWeeklyTrend] = useState([]);
  const [weeklyTrendError, setWeeklyTrendError] = useState('');
  const [user, setUser] = useState(authService.getCurrentUser);
  const [authLoading, setAuthLoading] = useState(true);

  const loadDashboardSummary = useCallback(async () => {
    setDashboardSummaryError('');
    try {
      const response = await reportService.getDashboardSummary();

      if (!response?.summary || typeof response.summary !== 'object') {
        throw new Error('The server returned an invalid dashboard summary.');
      }

      setDashboardSummary(response.summary);
      return response;
    } catch (error) {
      setDashboardSummary(EMPTY_SUMMARY);
      setDashboardSummaryError(error.message || 'Unable to load dashboard summary.');
      console.error('Unable to load dashboard summary:', error);
      return null;
    }
  }, []);

  const loadWeeklyTrend = useCallback(async () => {
    setWeeklyTrendError('');
    try {
      const response = await reportService.getWeeklyTrend();

      if (!Array.isArray(response?.trend)) {
        throw new Error('The server returned an invalid glucose trend.');
      }

      setWeeklyTrend(response.trend);
      return response;
    } catch (error) {
      setWeeklyTrend([]);
      setWeeklyTrendError(error.message || 'Unable to load glucose trend.');
      console.error('Unable to load weekly trend:', error);
      return null;
    }
  }, []);

  const loadDashboardData = useCallback(async () => {
    setDashboardLoading(true);
    try {
      await Promise.all([
        loadDashboardSummary(),
        loadWeeklyTrend()
      ]);
    } finally {
      setDashboardLoading(false);
    }
  }, [loadDashboardSummary, loadWeeklyTrend]);

  const loadReadings = useCallback(async () => {
    setReadingsLoading(true);
    setReadingsError('');
    try {
      const response = await readingService.getAll({
        page: 1,
        limit: 100
      });

      if (!Array.isArray(response?.readings)) {
        throw new Error('The server returned invalid reading data.');
      }

      setReadings(response.readings);
      return response;
    } catch (error) {
      setReadings([]);
      setReadingsError(error.message || 'Unable to load readings.');
      throw error;
    } finally {
      setReadingsLoading(false);
    }
  }, []);

  const refreshUserData = useCallback(async () => {
    try {
      await Promise.all([
        loadReadings(),
        loadDashboardData()
      ]);
    } catch (error) {
      console.error('Unable to refresh user data:', error);
    }
  }, [loadReadings, loadDashboardData]);

  const login = async (credentials) => {
    const response = await authService.login(credentials);
    setUser(response.user);
    await refreshUserData();
    return response;
  };

  const register = async (details) => {
    return authService.register(details);
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    setReadings([]);
    setReadingsError('');
    setDashboardSummary(EMPTY_SUMMARY);
    setDashboardSummaryError('');
    setWeeklyTrend([]);
    setWeeklyTrendError('');
  };

  const addReading = async (reading) => {
    const response = await readingService.create(reading);
    await Promise.all([loadReadings(), loadDashboardData()]);
    window.dispatchEvent(new Event('gm:readings-updated'));
    return response;
  };

  const updateReading = async (id, updated) => {
    const response = await readingService.update(id, updated);
    await Promise.all([loadReadings(), loadDashboardData()]);
    window.dispatchEvent(new Event('gm:readings-updated'));
    return response;
  };

  const deleteReading = async (id) => {
    await readingService.remove(id);
    await Promise.all([loadReadings(), loadDashboardData()]);
    window.dispatchEvent(new Event('gm:readings-updated'));
  };

  useEffect(() => {
    const handleSessionExpired = () => {
      logout();
    };

    window.addEventListener('gm:session-expired', handleSessionExpired);

    return () => {
      window.removeEventListener('gm:session-expired', handleSessionExpired);
    };
  }, []);

  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      if (!authService.isAuthenticated()) {
        if (active) setAuthLoading(false);
        return;
      }

      try {
        const response = await authService.getProfile();

        if (!active) return;

        if (response.user) {
          setUser(response.user);
          authService.setSession(response);

          try {
            await Promise.all([
              loadReadings(),
              loadDashboardData()
            ]);
          } catch (error) {
            console.error('Unable to restore user data:', error);
          }
        }
      } catch {
        authService.logout();
        if (active) {
          setUser(null);
          setReadings([]);
          setReadingsError('');
          setDashboardSummary(EMPTY_SUMMARY);
          setDashboardSummaryError('');
          setWeeklyTrend([]);
          setWeeklyTrendError('');
        }
      } finally {
        if (active) setAuthLoading(false);
      }
    };

    restoreSession();

    return () => {
      active = false;
    };
  }, [loadReadings, loadDashboardData]);

  return (
    <AppContext.Provider value={{
      readings,
      setReadings,
      addReading,
      updateReading,
      deleteReading,
      dashboardSummary,
      dashboardLoading,
      loadDashboardSummary,
      weeklyTrend,
      loadWeeklyTrend,
      loadDashboardData,
      user,
      setUser,
      login,
      register,
      logout,
      authLoading,
      readingsLoading,
      readingsError,
      dashboardSummaryError,
      weeklyTrendError,
      loadReadings
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error('useApp must be used inside AppProvider');
  }

  return context;
}
