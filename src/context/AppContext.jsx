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
  const [dashboardSummary, setDashboardSummary] = useState(EMPTY_SUMMARY);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [weeklyTrend, setWeeklyTrend] = useState([]);
  const [user, setUser] = useState(authService.getCurrentUser);
  const [authLoading, setAuthLoading] = useState(true);

  const loadDashboardSummary = useCallback(async () => {
    try {
      const response = await reportService.getDashboardSummary();
      setDashboardSummary(response.summary || EMPTY_SUMMARY);
      return response;
    } catch (error) {
      console.error('Unable to load dashboard summary:', error);
      return null;
    }
  }, []);

  const loadWeeklyTrend = useCallback(async () => {
    try {
      const response = await reportService.getWeeklyTrend();
      setWeeklyTrend(response.trend || []);
      return response;
    } catch (error) {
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
    try {
      const response = await readingService.getAll({
        page: 1,
        limit: 100
      });
      setReadings(response.readings || []);
      return response;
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
    const response = await authService.register(details);
    setUser(response.user);
    await refreshUserData();
    return response;
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    setReadings([]);
    setDashboardSummary(EMPTY_SUMMARY);
    setWeeklyTrend([]);
  };

  const addReading = async (reading) => {
    const response = await readingService.create(reading);
    setReadings(prev => [response.reading, ...prev]);
    await loadDashboardData();
    return response;
  };

  const updateReading = async (id, updated) => {
    const response = await readingService.update(id, updated);
    setReadings(prev =>
      prev.map(r =>
        String(r.id) === String(id) ? response.reading : r
      )
    );
    await loadDashboardData();
    return response;
  };

  const deleteReading = async (id) => {
    await readingService.remove(id);
    setReadings(prev =>
      prev.filter(r => String(r.id) !== String(id))
    );
    await loadDashboardData();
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
          setDashboardSummary(EMPTY_SUMMARY);
          setWeeklyTrend([]);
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
